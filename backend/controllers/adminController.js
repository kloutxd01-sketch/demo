const fs = require('fs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Resume = require('../models/Resume');
const MatchingResult = require('../models/MatchingResult');
const Log = require('../models/Log');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin only)
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!role || !['admin', 'recruiter'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid role (admin or recruiter)' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent removing own admin privileges
    if (user._id.toString() === req.user._id.toString() && role !== 'admin') {
      return res.status(400).json({ success: false, message: 'You cannot revoke your own admin rights' });
    }

    user.role = role;
    await user.save();

    await Log.create({
      userId: req.user._id,
      action: 'USER_ROLE_UPDATED',
      details: `Updated role of user ${user.username} to ${role}`,
    });

    res.status(200).json({ success: true, message: `Role updated to ${role} successfully`, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent deleting self
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account' });
    }

    // Find and delete all resumes uploaded by this user
    const resumes = await Resume.find({ uploadedBy: user._id });
    for (const resume of resumes) {
      if (fs.existsSync(resume.filepath)) {
        fs.unlinkSync(resume.filepath);
      }
      await MatchingResult.deleteMany({ resumeId: resume._id });
      await resume.deleteOne();
    }

    // Delete user
    await user.deleteOne();

    await Log.create({
      userId: req.user._id,
      action: 'USER_DELETED',
      details: `Deleted user account: ${user.username} and their uploaded resumes.`,
    });

    res.status(200).json({ success: true, message: 'User and all related resumes deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get activity logs
// @route   GET /api/admin/logs
// @access  Private (Admin only)
const getActivityLogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const totalLogs = await Log.countDocuments({});
    const logs = await Log.find({})
      .populate('userId', 'username email role')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      page,
      totalPages: Math.ceil(totalLogs / limit),
      totalLogs,
      logs
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get admin systems statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getSystemStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalResumes = await Resume.countDocuments({});
    const totalMatches = await MatchingResult.countDocuments({});
    const totalJDs = await JobDescription.countDocuments({});
    
    // Calculate folder size of uploads
    let uploadsSize = 0;
    const uploadsDir = path.join(__dirname, '../uploads');
    if (fs.existsSync(uploadsDir)) {
      const files = fs.readdirSync(uploadsDir);
      files.forEach(file => {
        const stats = fs.statSync(path.join(uploadsDir, file));
        uploadsSize += stats.size;
      });
    }

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalResumes,
        totalMatches,
        totalJDs,
        uploadsFolderSizeMB: (uploadsSize / (1024 * 1024)).toFixed(2),
        dbStatus: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUsers,
  updateUserRole,
  deleteUser,
  getActivityLogs,
  getSystemStats
};
