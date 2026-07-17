const axios = require('axios');
const JobDescription = require('../models/JobDescription');
const Resume = require('../models/Resume');
const MatchingResult = require('../models/MatchingResult');
const Log = require('../models/Log');
const { sendInvitationEmail } = require('../services/emailService');

// Fallback Javascript Matching Algorithm if Python service is down
const fallbackJSMatcher = (resume, jd) => {
  const rText = resume.parsedText.toLowerCase();
  const jdText = jd.rawText.toLowerCase();

  // 1. Skill Match
  const rSkills = resume.candidateInfo.skills.map(s => s.toLowerCase());
  const jdSkills = jd.requiredSkills.map(s => s.toLowerCase());
  
  let matchedSkills = [];
  let missingSkills = [];
  
  if (jdSkills.length > 0) {
    jdSkills.forEach(s => {
      if (rSkills.includes(s) || rText.includes(s)) {
        matchedSkills.push(s);
      } else {
        missingSkills.push(s);
      }
    });
  } else {
    // If no JD skills defined, match all skills mentioned in resume
    matchedSkills = rSkills.filter(s => jdText.includes(s));
  }
  
  const skillMatch = jdSkills.length > 0 ? Math.round((matchedSkills.length / jdSkills.length) * 100) : 50;

  // 2. Keyword Match
  const jdKeywords = jd.keywords.map(k => k.toLowerCase());
  let matchedKeywords = [];
  jdKeywords.forEach(k => {
    if (rText.includes(k)) {
      matchedKeywords.push(k);
    }
  });
  const keywordMatch = jdKeywords.length > 0 ? Math.round((matchedKeywords.length / jdKeywords.length) * 100) : 80;

  // 3. Experience Match
  // Simple check: count occurrences of numbers next to 'year'
  const expMatches = rText.match(/(\d+)\+?\s*years?\s*of?\s*experience/i);
  let candExp = expMatches ? parseFloat(expMatches[1]) : resume.candidateInfo.experience.length * 1.5;
  const reqExp = jd.experienceRequired;
  const experienceMatch = reqExp > 0 ? Math.min(100, Math.round((candExp / reqExp) * 100)) : 100;

  // 4. Education Match
  let educationMatch = 70; // default
  const resumeTextLower = resume.parsedText.toLowerCase();
  const reqEdu = jd.education.toLowerCase();
  
  if (reqEdu.includes('phd') || reqEdu.includes('doctor')) {
    if (resumeTextLower.includes('phd') || resumeTextLower.includes('ph.d')) educationMatch = 100;
    else if (resumeTextLower.includes('master') || resumeTextLower.includes('ms')) educationMatch = 70;
  } else if (reqEdu.includes('master') || reqEdu.includes('ms')) {
    if (resumeTextLower.includes('master') || resumeTextLower.includes('ms') || resumeTextLower.includes('phd')) educationMatch = 100;
    else if (resumeTextLower.includes('bachelor') || resumeTextLower.includes('bs')) educationMatch = 75;
  } else {
    if (resumeTextLower.includes('bachelor') || resumeTextLower.includes('bs') || resumeTextLower.includes('degree') || resumeTextLower.includes('university')) {
      educationMatch = 100;
    }
  }

  // 5. Projects Match
  const projectsMatch = resume.candidateInfo.projects.length > 0 ? 80 : 50;

  // Weighted score
  const overallMatch = Math.round(
    (skillMatch * 0.40) +
    (experienceMatch * 0.25) +
    (educationMatch * 0.15) +
    (keywordMatch * 0.10) +
    (projectsMatch * 0.10)
  );

  return {
    overallMatch,
    skillMatch,
    experienceMatch,
    educationMatch,
    keywordMatch,
    projectsMatch,
    matchedSkills,
    missingSkills,
    matchedKeywords,
    strengths: [
      `Matches ${matchedSkills.length} key skills required for the job.`,
      `Demonstrates professional track record.`
    ],
    weaknesses: missingSkills.length > 0 ? [
      `Missing explicit skills: ${missingSkills.slice(0, 3).join(', ')}`
    ] : ['No critical skills gap found.'],
    aiRecommendation: {
      suitability: overallMatch >= 75 ? 'Highly Suitable' : (overallMatch >= 55 ? 'Suitable' : 'Low Suitability'),
      summary: `The candidate has key strengths in ${resume.candidateInfo.skills.slice(0, 3).join(', ')} with an estimated match score of ${overallMatch}%.`,
      interviewQuestions: [
        `Can you describe your experience working with ${matchedSkills.slice(0, 2).join(' and ') || 'similar tools'}?`,
        `How do you plan to pick up missing competencies in ${missingSkills.slice(0, 2).join(' or ') || 'advanced tools'}?`
      ],
      skillGaps: missingSkills.slice(0, 5),
      trainingRecommendation: `Upskill in ${missingSkills.slice(0, 3).join(', ') || 'project specific methodologies'}.`,
      hiringRecommendation: overallMatch >= 75 ? 'Recommend to fast-track.' : (overallMatch >= 55 ? 'Recommend initial screening.' : 'Hold candidate.')
    }
  };
};

// @desc    Create/Save Job Description
// @route   POST /api/match/job-description
// @access  Private
const createJobDescription = async (req, res) => {
  try {
    const {
      title,
      requiredSkills,
      preferredSkills,
      experienceRequired,
      education,
      location,
      keywords,
      responsibilities,
      rawText
    } = req.body;

    if (!title || !rawText) {
      return res.status(400).json({ success: false, message: 'Job title and raw text description are required' });
    }

    const jobDescription = await JobDescription.create({
      title,
      requiredSkills: requiredSkills || [],
      preferredSkills: preferredSkills || [],
      experienceRequired: experienceRequired || 0,
      education: education || 'Bachelor\'s Degree',
      location: location || 'Remote',
      keywords: keywords || [],
      responsibilities: responsibilities || '',
      rawText,
      createdBy: req.user._id
    });

    // Log creation
    await Log.create({
      userId: req.user._id,
      action: 'JD_CREATED',
      details: `Created Job Description: ${title} (ID: ${jobDescription._id})`,
    });

    res.status(201).json({
      success: true,
      jobDescription
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all job descriptions
// @route   GET /api/match/job-descriptions
// @access  Private
const getJobDescriptions = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query = { createdBy: req.user._id };
    }

    const jds = await JobDescription.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jds.length,
      jobDescriptions: jds
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single job description
// @route   GET /api/match/job-descriptions/:id
// @access  Private
const getJobDescriptionById = async (req, res) => {
  try {
    const jd = await JobDescription.findById(req.params.id);
    if (!jd) {
      return res.status(404).json({ success: false, message: 'Job description not found' });
    }
    res.status(200).json({ success: true, jobDescription: jd });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete Job Description and its matching results
// @route   DELETE /api/match/job-descriptions/:id
// @access  Private
const deleteJobDescription = async (req, res) => {
  try {
    const jd = await JobDescription.findById(req.params.id);
    if (!jd) {
      return res.status(404).json({ success: false, message: 'Job description not found' });
    }

    // Verify ownership
    if (req.user.role !== 'admin' && jd.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this resource' });
    }

    // Delete related matching results
    await MatchingResult.deleteMany({ jobDescriptionId: jd._id });

    // Delete JD
    await jd.deleteOne();

    // Log deletion
    await Log.create({
      userId: req.user._id,
      action: 'JD_DELETED',
      details: `Deleted job description and matches: ${jd.title}`,
    });

    res.status(200).json({ success: true, message: 'Job Description and matching results deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Match all resumes against a specific Job Description
// @route   POST /api/match/process
// @access  Private
const processMatching = async (req, res) => {
  try {
    const { jobDescriptionId } = req.body;

    if (!jobDescriptionId) {
      return res.status(400).json({ success: false, message: 'Please provide jobDescriptionId' });
    }

    const jd = await JobDescription.findById(jobDescriptionId);
    if (!jd) {
      return res.status(404).json({ success: false, message: 'Job Description not found' });
    }

    // Get all resumes matching user's access
    let query = {};
    if (req.user.role !== 'admin') {
      query = { uploadedBy: req.user._id };
    }
    const resumes = await Resume.find(query);

    if (resumes.length === 0) {
      return res.status(400).json({ success: false, message: 'No resumes found. Please upload resumes first.' });
    }

    const results = [];

    for (const resume of resumes) {
      let matchDetails = {};

      try {
        const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL || 'http://localhost:5001'}/api/ai/match`, {
          resume_text: resume.parsedText,
          resume_skills: resume.candidateInfo.skills,
          resume_experience: resume.candidateInfo.experience,
          resume_education: resume.candidateInfo.education,
          resume_projects: resume.candidateInfo.projects,
          
          jd_text: jd.rawText,
          jd_skills: jd.requiredSkills,
          jd_experience_years: jd.experienceRequired,
          jd_education: jd.education,
          jd_keywords: jd.keywords
        }, { timeout: 8000 });

        matchDetails = aiResponse.data;
      } catch (err) {
        console.warn(`AI matching failed for resume ${resume._id}: ${err.message}. Using JavaScript fallback.`);
        matchDetails = fallbackJSMatcher(resume, jd);
      }

      // Upsert into MatchingResult collection
      const matchingResult = await MatchingResult.findOneAndUpdate(
        { resumeId: resume._id, jobDescriptionId: jd._id },
        {
          ...matchDetails,
          resumeId: resume._id,
          jobDescriptionId: jd._id,
          createdAt: Date.now()
        },
        { upsert: true, new: true }
      );

      results.push(matchingResult);
    }

    // Log match completion
    await Log.create({
      userId: req.user._id,
      action: 'MATCHING_COMPLETED',
      details: `Completed resume matching for Job Description: ${jd.title}. Matched ${resumes.length} resumes.`,
    });

    res.status(200).json({
      success: true,
      message: `Successfully calculated similarity for ${resumes.length} resumes.`,
      count: results.length
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get matching results for a specific job description
// @route   GET /api/match/results/:jobDescriptionId
// @access  Private
const getMatchingResults = async (req, res) => {
  try {
    const { jobDescriptionId } = req.params;

    const jd = await JobDescription.findById(jobDescriptionId);
    if (!jd) {
      return res.status(404).json({ success: false, message: 'Job Description not found' });
    }

    // Verify ownership
    if (req.user.role !== 'admin' && jd.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view matching results for this job' });
    }

    const results = await MatchingResult.find({ jobDescriptionId })
      .populate({
        path: 'resumeId',
        select: 'originalName candidateInfo fileType uploadedBy'
      })
      .sort({ overallMatch: -1 }); // Rank highest to lowest!

    res.status(200).json({
      success: true,
      jobDescription: jd,
      results
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send interview invitation emails to highly matched candidates (overallMatch >= 75%)
// @route   POST /api/match/email-shortlisted
// @access  Private
const emailShortlistedCandidates = async (req, res) => {
  try {
    const { jobDescriptionId } = req.body;

    if (!jobDescriptionId) {
      return res.status(400).json({ success: false, message: 'Please provide jobDescriptionId' });
    }

    const jd = await JobDescription.findById(jobDescriptionId);
    if (!jd) {
      return res.status(404).json({ success: false, message: 'Job Description not found' });
    }

    // Verify ownership
    if (req.user.role !== 'admin' && jd.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to perform this operation' });
    }

    const minScore = req.body.minScore !== undefined ? parseInt(req.body.minScore) : 75;

    // Find all matching results >= minScore for this job role
    const results = await MatchingResult.find({ 
      jobDescriptionId, 
      overallMatch: { $gte: minScore },
      emailSent: false 
    }).populate('resumeId');

    if (results.length === 0) {
      return res.status(200).json({ 
        success: true, 
        message: 'No new highly matched candidates to email (or they have already been emailed).' 
      });
    }

    let sentCount = 0;
    const errors = [];

    for (const match of results) {
      const resume = match.resumeId;
      if (!resume || !resume.candidateInfo || !resume.candidateInfo.email) {
        continue;
      }

      const email = resume.candidateInfo.email;
      const name = resume.candidateInfo.name || 'Candidate';
      const matchedSkills = match.matchedSkills || [];

      try {
        await sendInvitationEmail(email, name, jd.title, matchedSkills);
        match.emailSent = true;
        match.emailSentAt = Date.now();
        await match.save();

        sentCount++;
      } catch (err) {
        console.error(`Failed to send email to ${email}:`, err.message);
        errors.push({ email, error: err.message });
      }
    }

    // Log action
    if (sentCount > 0) {
      await Log.create({
        userId: req.user._id,
        action: 'EMAILS_SENT',
        details: `Sent invitation emails to ${sentCount} shortlisted candidates for Job: ${jd.title}`,
      });
    }

    res.status(200).json({
      success: true,
      message: `Emails sent successfully to ${sentCount} candidates.`,
      sentCount,
      failedCount: errors.length,
      errors
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createJobDescription,
  getJobDescriptions,
  getJobDescriptionById,
  deleteJobDescription,
  processMatching,
  getMatchingResults,
  emailShortlistedCandidates
};
