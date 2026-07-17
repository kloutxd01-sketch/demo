const express = require('express');
const router = express.Router();
const {
  createJobDescription,
  getJobDescriptions,
  getJobDescriptionById,
  deleteJobDescription,
  processMatching,
  getMatchingResults,
  emailShortlistedCandidates
} = require('../controllers/matchController');
const { protect } = require('../middleware/auth');

// All match routes are protected
router.post('/job-description', protect, createJobDescription);
router.get('/job-descriptions', protect, getJobDescriptions);
router.get('/job-descriptions/:id', protect, getJobDescriptionById);
router.delete('/job-descriptions/:id', protect, deleteJobDescription);
router.post('/process', protect, processMatching);
router.get('/results/:jobDescriptionId', protect, getMatchingResults);
router.post('/email-shortlisted', protect, emailShortlistedCandidates);

module.exports = router;
