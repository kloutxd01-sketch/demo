const mongoose = require('mongoose');

const jobDescriptionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a job title'],
    trim: true,
  },
  requiredSkills: [{
    type: String,
    trim: true,
  }],
  preferredSkills: [{
    type: String,
    trim: true,
  }],
  experienceRequired: {
    type: Number,
    default: 0, // In years
  },
  education: {
    type: String,
    default: 'Bachelor\'s Degree',
  },
  location: {
    type: String,
    default: 'Remote',
  },
  keywords: [{
    type: String,
    trim: true,
  }],
  responsibilities: {
    type: String,
    default: '',
  },
  rawText: {
    type: String,
    required: [true, 'Please provide full job description text'],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('JobDescription', jobDescriptionSchema);
