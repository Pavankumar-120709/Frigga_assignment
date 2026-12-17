const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  res.status(200).json({
    success: true,
    data: { user },
  });
});

// @desc    Update current user profile & optional password
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  if (email && email.toLowerCase() !== user.email) {
    const emailTaken = await User.findOne({
      email: email.toLowerCase(),
      _id: { $ne: user._id },
    });
    if (emailTaken) {
      return res.status(400).json({
        success: false,
        message: 'Email address is already in use',
      });
    }
    user.email = email.toLowerCase();
  }

  if (name) {
    user.name = name;
  }

  if (newPassword) {
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }
    user.password = newPassword;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    },
  });
});

// @desc    Get list of team members (for task assignment)
// @route   GET /api/users
// @access  Private
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select('_id name email')
    .sort({ name: 1 })
    .lean();

  res.status(200).json({
    success: true,
    data: { users },
  });
});

module.exports = {
  getProfile,
  updateProfile,
  getUsers,
};
