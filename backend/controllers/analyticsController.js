const Resume = require('../models/Resume');
const MatchingResult = require('../models/MatchingResult');
const JobDescription = require('../models/JobDescription');

// @desc    Get dashboard aggregated analytics data
// @route   GET /api/analytics
// @access  Private
const getAnalytics = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query = { uploadedBy: req.user._id };
    }

    // 1. Total Resumes
    const totalResumes = await Resume.countDocuments(query);

    // 2. Total Job Descriptions
    const totalJDs = await JobDescription.countDocuments(req.user.role === 'admin' ? {} : { createdBy: req.user._id });

    // 3. Average Match Score & Suitability Funnel
    let avgMatchScore = 0;
    const funnel = {
      highlySuitable: 0,
      suitable: 0,
      lowSuitability: 0
    };

    // Filter match results based on resumes visible to this user
    let matchQuery = {};
    if (req.user.role !== 'admin') {
      const userResumes = await Resume.find({ uploadedBy: req.user._id }).select('_id');
      const userResumeIds = userResumes.map(r => r._id);
      matchQuery = { resumeId: { $in: userResumeIds } };
    }

    const matches = await MatchingResult.find(matchQuery);
    if (matches.length > 0) {
      const sum = matches.reduce((acc, curr) => acc + curr.overallMatch, 0);
      avgMatchScore = Math.round(sum / matches.length);

      matches.forEach(m => {
        if (m.overallMatch >= 75) funnel.highlySuitable++;
        else if (m.overallMatch >= 55) funnel.suitable++;
        else funnel.lowSuitability++;
      });
    }

    // 4. Skills distribution (Top 10 skills in resumes)
    const resumes = await Resume.find(query).select('candidateInfo.skills candidateInfo.experience candidateInfo.education');
    
    const skillCounts = {};
    const expCounts = {
      '0-1 years': 0,
      '1-3 years': 0,
      '3-5 years': 0,
      '5-8 years': 0,
      '8+ years': 0
    };
    const eduCounts = {
      "Bachelor's": 0,
      "Master's": 0,
      "PhD": 0,
      "Other": 0
    };

    resumes.forEach(resume => {
      // Skills count
      if (resume.candidateInfo.skills) {
        resume.candidateInfo.skills.forEach(skill => {
          const sLower = skill.charAt(0).toUpperCase() + skill.slice(1);
          skillCounts[sLower] = (skillCounts[sLower] || 0) + 1;
        });
      }

      // Education count
      if (resume.candidateInfo.education && resume.candidateInfo.education.length > 0) {
        let maxEdu = 'Other';
        resume.candidateInfo.education.forEach(edu => {
          const deg = edu.degree.toLowerCase();
          if (deg.includes('phd') || deg.includes('doctor')) {
            maxEdu = 'PhD';
          } else if (deg.includes('master') || deg.includes('mtech') || deg.includes('ms') || deg.includes('mba')) {
            if (maxEdu !== 'PhD') maxEdu = "Master's";
          } else if (deg.includes('bachelor') || deg.includes('btech') || deg.includes('bs') || deg.includes('bsc')) {
            if (maxEdu !== 'PhD' && maxEdu !== "Master's") maxEdu = "Bachelor's";
          }
        });
        eduCounts[maxEdu]++;
      } else {
        eduCounts['Other']++;
      }

      // Experience count estimation
      let expYears = 0;
      if (resume.candidateInfo.experience) {
        resume.candidateInfo.experience.forEach(exp => {
          const durationStr = exp.duration.toLowerCase();
          const yearMatches = durationStr.match(/\b(19|20)\d{2}\b/g);
          if (yearMatches && yearMatches.length === 2) {
            expYears += Math.abs(parseInt(yearMatches[1]) - parseInt(yearMatches[0]));
          } else if (durationStr.includes('year')) {
            const num = durationStr.match(/(\d+)\s*year/);
            if (num) expYears += parseFloat(num[1]);
          } else if (durationStr.includes('present') || durationStr.includes('current')) {
            const yearMatch = durationStr.match(/\b(20)\d{2}\b/);
            if (yearMatch) expYears += Math.max(0, 2026 - parseInt(yearMatch[0]));
          }
        });
        if (expYears === 0) {
          expYears = resume.candidateInfo.experience.length * 1.5;
        }
      }

      if (expYears < 1) expCounts['0-1 years']++;
      else if (expYears <= 3) expCounts['1-3 years']++;
      else if (expYears <= 5) expCounts['3-5 years']++;
      else if (expYears <= 8) expCounts['5-8 years']++;
      else expCounts['8+ years']++;
    });

    // Sort skills and take top 10
    const topSkills = Object.entries(skillCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    res.status(200).json({
      success: true,
      data: {
        totalResumes,
        totalJDs,
        avgMatchScore,
        funnel,
        topSkills,
        experienceDistribution: Object.entries(expCounts).map(([name, value]) => ({ name, value })),
        educationDistribution: Object.entries(eduCounts).map(([name, value]) => ({ name, value }))
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAnalytics
};
