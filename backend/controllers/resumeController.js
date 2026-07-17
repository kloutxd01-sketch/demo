const fs = require('fs');
const path = require('path');
const axios = require('axios');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const Resume = require('../models/Resume');
const Log = require('../models/Log');
const MatchingResult = require('../models/MatchingResult');

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Fallback Javascript Parser in case Python service is down
const fallbackJSParser = (text) => {
  const emailMatch = text.match(/[\w\.-]+@[\w\.-]+\.\w+/);
  const email = emailMatch ? emailMatch[0] : '';

  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0] : '';

  const githubMatch = text.match(/github\.com\/[\w\.-]+/i);
  const github = githubMatch ? `https://${githubMatch[0]}` : '';

  const linkedinMatch = text.match(/linkedin\.com\/in\/[\w\.-]+/i);
  const linkedin = linkedinMatch ? `https://${linkedinMatch[0]}` : '';

  // Basic skill list extraction
  const commonSkills = ['python', 'javascript', 'typescript', 'java', 'c++', 'c#', 'html', 'css', 'react', 'node', 'express', 'mongodb', 'sql', 'aws', 'docker', 'git'];
  const skills = [];
  const textLower = text.toLowerCase();
  commonSkills.forEach(skill => {
    if (textLower.includes(skill)) {
      skills.push(skill);
    }
  });

  // Extract Name (First line check)
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  let name = 'Candidate Name';
  if (lines.length > 0 && lines[0].length < 40 && !lines[0].includes('@')) {
    name = lines[0];
  }

  return {
    name,
    email,
    phone,
    skills,
    github,
    linkedin,
    portfolio: '',
    location: 'Remote / Not Specified',
    education: [{ degree: 'Bachelor\'s Degree', school: 'Not Specified', year: null, rawContext: '' }],
    experience: [{ role: 'Not Specified', company: 'Not Specified', duration: 'Not Specified', description: '' }],
    projects: [],
    certifications: [],
    languages: ['English']
  };
};

// @desc    Upload and parse resume(s)
// @route   POST /api/resumes/upload
// @access  Private (Recruiter/Admin)
const uploadResumes = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Please upload at least one file' });
    }

    const uploadResults = [];

    for (const file of req.files) {
      const originalName = file.originalname;
      const filename = file.filename;
      const filepath = file.path;
      const ext = path.extname(originalName).toLowerCase();
      let fileType = '';
      let parsedText = '';

      if (ext === '.pdf') {
        fileType = 'pdf';
        const fileBuffer = fs.readFileSync(filepath);
        const data = await pdfParse(fileBuffer);
        parsedText = data.text;
      } else if (ext === '.docx') {
        fileType = 'docx';
        const fileBuffer = fs.readFileSync(filepath);
        const data = await mammoth.extractRawText({ buffer: fileBuffer });
        parsedText = data.value;
      } else {
        // Cleanup file if invalid extension
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }
        uploadResults.push({
          originalName,
          success: false,
          error: 'Only PDF and DOCX files are allowed'
        });
        continue;
      }

      if (!parsedText || parsedText.trim().length === 0) {
        uploadResults.push({
          originalName,
          success: false,
          error: 'Could not extract text from document (file may be empty or encrypted)'
        });
        continue;
      }

      // Send to FastAPI AI service for NLP Entity extraction
      let candidateInfo = {};
      try {
        const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL || 'http://localhost:5001'}/api/ai/parse`, {
          text: parsedText
        }, { timeout: 8000 }); // 8 second timeout

        candidateInfo = aiResponse.data;
      } catch (err) {
        console.warn(`AI Service parsing failed for ${originalName}: ${err.message}. Running Javascript fallback.`);
        candidateInfo = fallbackJSParser(parsedText);
      }

      // Save to MongoDB
      const resume = await Resume.create({
        originalName,
        filename,
        filepath,
        fileType,
        parsedText,
        candidateInfo,
        uploadedBy: req.user._id
      });

      // Log successful upload
      await Log.create({
        userId: req.user._id,
        action: 'RESUME_UPLOADED',
        details: `Uploaded and parsed: ${originalName} (ID: ${resume._id})`,
      });

      uploadResults.push({
        originalName,
        success: true,
        resumeId: resume._id,
        candidateName: resume.candidateInfo.name,
        email: resume.candidateInfo.email
      });
    }

    res.status(200).json({
      success: true,
      message: `${uploadResults.filter(r => r.success).length} of ${req.files.length} resumes uploaded successfully`,
      results: uploadResults
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all resumes uploaded by user
// @route   GET /api/resumes
// @access  Private
const getResumes = async (req, res) => {
  try {
    // If admin, show all resumes. If recruiter, show only uploadedBy recruiter.
    let query = {};
    if (req.user.role !== 'admin') {
      query = { uploadedBy: req.user._id };
    }

    const resumes = await Resume.find(query)
      .sort({ createdAt: -1 })
      .select('-parsedText'); // omit large text for list view efficiency

    res.status(200).json({
      success: true,
      count: resumes.length,
      resumes
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single resume detail (including text)
// @route   GET /api/resumes/:id
// @access  Private
const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Verify ownership or admin
    if (req.user.role !== 'admin' && resume.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this resume' });
    }

    res.status(200).json({
      success: true,
      resume
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete resume
// @route   DELETE /api/resumes/:id
// @access  Private
const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Verify ownership or admin
    if (req.user.role !== 'admin' && resume.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this resume' });
    }

    // Delete file from disk
    if (fs.existsSync(resume.filepath)) {
      fs.unlinkSync(resume.filepath);
    }

    // Delete database document
    await resume.deleteOne();

    // Delete associated matching results
    await MatchingResult.deleteMany({ resumeId: resume._id });

    // Log deletion
    await Log.create({
      userId: req.user._id,
      action: 'RESUME_DELETED',
      details: `Deleted resume: ${resume.originalName}`,
    });

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download original resume file
// @route   GET /api/resumes/:id/download
// @access  Private
const downloadResumeFile = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Verify ownership or admin
    if (req.user.role !== 'admin' && resume.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to download this file' });
    }

    if (!fs.existsSync(resume.filepath)) {
      return res.status(404).json({ success: false, message: 'File not found on server disk' });
    }

    res.download(resume.filepath, resume.originalName);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadResumes,
  getResumes,
  getResumeById,
  deleteResume,
  downloadResumeFile
};
