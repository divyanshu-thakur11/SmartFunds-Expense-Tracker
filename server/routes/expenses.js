const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const { sendEmail, expenseAssignedEmail } = require('../config/email');

// @route   GET /api/expenses
// @desc    Get expenses — admin gets all, user gets only theirs
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { assignedTo: req.user._id };
    const expenses = await Expense.find(filter)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: expenses.length, expenses });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/expenses/stats
// @desc    Dashboard stats
// @access  Private
router.get('/stats', protect, async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { assignedTo: req.user._id };
    const expenses = await Expense.find(filter);

    const stats = {
      total:      expenses.length,
      completed:  expenses.filter(e => e.status === 'Completed').length,
      inProgress: expenses.filter(e => e.status === 'In Progress').length,
      pending:    expenses.filter(e => e.status === 'Pending').length,
      totalAmount:     expenses.reduce((s, e) => s + e.amount, 0),
      completedAmount: expenses.filter(e => e.status === 'Completed').reduce((s, e) => s + e.amount, 0),
      avgProgress: expenses.length
        ? Math.round(expenses.reduce((s, e) => s + e.progress, 0) / expenses.length)
        : 0,
    };

    res.json({ success: true, stats });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/expenses/:id
// @desc    Get single expense
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name');

    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });

    // User can only view their own expense
    if (req.user.role !== 'admin' && expense.assignedTo._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this expense' });
    }

    res.json({ success: true, expense });
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/expenses
// @desc    Admin creates and assigns a new expense
// @access  Private + Admin
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { title, amount, description, dueDate, assignedTo, category, notes } = req.body;

    if (!title || !amount || !dueDate || !assignedTo) {
      return res.status(400).json({ success: false, message: 'Title, amount, due date and assignee are required' });
    }

    const assignee = await User.findById(assignedTo);
    if (!assignee) return res.status(404).json({ success: false, message: 'Assigned user not found' });

    const expense = await Expense.create({
      title, amount, description, dueDate, assignedTo, category, notes,
      createdBy: req.user._id,
      status: 'Assigned',
    });

    // Create in-app notification
    await Notification.create({
      recipient: assignedTo,
      message: `New expense assigned to you: "${title}" — ₹${Number(amount).toLocaleString('en-IN')}`,
      type: 'assignment',
      relatedExpense: expense._id,
    });

    // Send email notification (non-blocking)
    sendEmail({
      to: assignee.email,
      subject: `[SmartFunds] New Expense Assigned: ${title}`,
      html: expenseAssignedEmail(assignee.name, title, amount, dueDate),
    });

    const populated = await expense.populate([
      { path: 'assignedTo', select: 'name email role' },
      { path: 'createdBy', select: 'name' },
    ]);

    res.status(201).json({ success: true, message: 'Expense created and user notified', expense: populated });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/expenses/:id
// @desc    Admin edits expense details
// @access  Private + Admin
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const { title, amount, description, dueDate, assignedTo, category, notes } = req.body;

    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });

    const prevAssignee = expense.assignedTo.toString();

    if (title)       expense.title       = title;
    if (amount)      expense.amount      = amount;
    if (description !== undefined) expense.description = description;
    if (dueDate)     expense.dueDate     = dueDate;
    if (category)    expense.category    = category;
    if (notes !== undefined) expense.notes = notes;

    // If assignee changed — notify new assignee
    if (assignedTo && assignedTo !== prevAssignee) {
      const newAssignee = await User.findById(assignedTo);
      if (!newAssignee) return res.status(404).json({ success: false, message: 'New assignee not found' });

      expense.assignedTo = assignedTo;
      expense.progress = 0;
      expense.status = 'Assigned';

      await Notification.create({
        recipient: assignedTo,
        message: `Expense re-assigned to you: "${expense.title}"`,
        type: 'assignment',
        relatedExpense: expense._id,
      });

      sendEmail({
        to: newAssignee.email,
        subject: `[SmartFunds] Expense Re-assigned: ${expense.title}`,
        html: expenseAssignedEmail(newAssignee.name, expense.title, expense.amount, expense.dueDate),
      });
    }

    await expense.save();

    const updated = await Expense.findById(expense._id)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name');

    res.json({ success: true, message: 'Expense updated', expense: updated });
  } catch (err) {
    next(err);
  }
});

// @route   PATCH /api/expenses/:id/progress
// @desc    User updates their expense progress
// @access  Private
router.patch('/:id/progress', protect, async (req, res, next) => {
  try {
    const { progress } = req.body;

    if (progress === undefined || progress < 0 || progress > 100) {
      return res.status(400).json({ success: false, message: 'Progress must be 0–100' });
    }

    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });

    // Only admin or the assigned user can update
    if (req.user.role !== 'admin' && expense.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const prevStatus = expense.status;
    expense.progress = progress;
    await expense.save(); // pre-save hook updates status

    // Notify admin if expense just completed
    if (prevStatus !== 'Completed' && expense.status === 'Completed') {
      const admins = await User.find({ role: 'admin', isActive: true });
      for (const admin of admins) {
        await Notification.create({
          recipient: admin._id,
          message: `"${expense.title}" has been marked Completed by ${req.user.name}`,
          type: 'completion',
          relatedExpense: expense._id,
        });
      }
    }

    const updated = await Expense.findById(expense._id)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name');

    res.json({ success: true, message: 'Progress updated', expense: updated });
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Admin deletes an expense
// @access  Private + Admin
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });

    // Clean up notifications
    await Notification.deleteMany({ relatedExpense: req.params.id });

    res.json({ success: true, message: 'Expense deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
