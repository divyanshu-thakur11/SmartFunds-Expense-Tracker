const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Expense = require('../models/Expense');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/users
// @desc    Get all users (admin sees all, user sees only themselves)
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      const users = await User.find().select('-password').sort({ createdAt: -1 });
      return res.json({ success: true, count: users.length, users });
    }
    // Regular users only see their own profile
    const user = await User.findById(req.user._id).select('-password');
    res.json({ success: true, users: [user] });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/users/members
// @desc    Get only members (role: user) — for expense assignment dropdown
// @access  Private + Admin
router.get('/members', protect, adminOnly, async (req, res, next) => {
  try {
    const members = await User.find({ isActive: true }).select('name email role');
    res.json({ success: true, members });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/users/:id
// @desc    Get single user by ID
// @access  Private + Admin
router.get('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/users
// @desc    Admin creates a new user (member or group leader)
// @access  Private + Admin
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already in use' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      role: role === 'admin' ? 'admin' : 'user',
    });

    res.status(201).json({
      success: true,
      message: `${role === 'admin' ? 'Group Leader' : 'Member'} "${user.name}" added successfully`,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt },
    });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/users/:id
// @desc    Admin updates any user's name, email, role, password
// @access  Private + Admin
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const { name, email, role, password } = req.body;

    const user = await User.findById(req.params.id).select('+password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Prevent last admin from being demoted
    if (user.role === 'admin' && role === 'user') {
      const adminCount = await User.countDocuments({ role: 'admin', isActive: true });
      if (adminCount <= 1) {
        return res.status(400).json({ success: false, message: 'Cannot demote the only Group Leader' });
      }
    }

    if (name)  user.name  = name.trim();
    if (email) {
      const emailTaken = await User.findOne({ email: email.toLowerCase(), _id: { $ne: user._id } });
      if (emailTaken) return res.status(400).json({ success: false, message: 'Email already in use by another account' });
      user.email = email.toLowerCase();
    }
    if (role)     user.role = role;
    if (password && password.length >= 6) user.password = password;

    await user.save();

    res.json({
      success: true,
      message: 'User updated successfully',
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/users/:id
// @desc    Admin deletes a user (also removes their expenses)
// @access  Private + Admin
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Prevent deleting last admin
    if (user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin', isActive: true });
      if (adminCount <= 1) {
        return res.status(400).json({ success: false, message: 'Cannot delete the only Group Leader' });
      }
    }

    // Remove all expenses assigned to this user
    await Expense.deleteMany({ assignedTo: req.params.id });

    await User.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: `User "${user.name}" and their expenses have been removed` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
