const mongoose = require('mongoose');

const matchingResultSchema = new mongoose.Schema({
  resumeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    required: true,
  },
  jobDescriptionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobDescription',
    required: true,
  },
  overallMatch: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  skillMatch: {
    type: Number,
    min: 0,
    max: 100,
  },
  experienceMatch: {
    type: Number,
    min: 0,
    max: 100,
  },
  educationMatch: {
    type: Number,
    min: 0,
    max: 100,
  },
  keywordMatch: {
    type: Number,
    min: 0,
    max: 100,
  },
  projectsMatch: {
    type: Number,
    min: 0,
    max: 100,
  },
  matchedSkills: [{
    type: String,
  }],
  missingSkills: [{
    type: String,
  }],
  matchedKeywords: [{
    type: String,
  }],
  strengths: [{
    type: String,
  }],
  weaknesses: [{
    type: String,
  }],
  aiRecommendation: {
    suitability: { type: String, default: 'Not evaluated' },
    summary: { type: String, default: '' },
    interviewQuestions: [{ type: String }],
    skillGaps: [{ type: String }],
    trainingRecommendation: { type: String, default: '' },
    hiringRecommendation: { type: String, default: '' },
  },
  emailSent: {
    type: Boolean,
    default: false,
  },
  emailSentAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Ensure uniqueness of matching per job description + resume
matchingResultSchema.index({ resumeId: 1, jobDescriptionId: 1 }, { unique: true });

module.exports = mongoose.model('MatchingResult', matchingResultSchema);
