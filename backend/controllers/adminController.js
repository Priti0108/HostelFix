
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Hostel = require('../models/Hostel');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

// 1. Get all users
const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;

    const filter = {};
    if (role) {
      if (!['student', 'caretaker', 'worker', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Invalid role' });
      }
      filter.role = role;
    }

    const users = await User.find(filter)
      .select('-password')
      .populate('hostel', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

// 2. Create worker or caretaker
const createStaff = async (req, res) => {
  try {
    const { name, email, password, role, hostel } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: 'Name, email, password and role are required'
      });
    }

    if (!['worker', 'caretaker'].includes(role)) {
      return res.status(400).json({
        message: 'Only worker and caretaker accounts can be created here'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      });
    }

    if (role === 'caretaker') {
      if (!hostel || !mongoose.Types.ObjectId.isValid(hostel)) {
        return res.status(400).json({
          message: 'A valid hostel is required for a caretaker'
        });
      }

      const hostelExists = await Hostel.findById(hostel);
      if (!hostelExists) {
        return res.status(404).json({ message: 'Hostel not found' });
      }
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      hostel: role === 'caretaker' ? hostel : null,
      roomNumber: null
    });

    res.status(201).json({
      message: `${role} account created successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        hostel: user.hostel
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create staff account' });
  }
};

// 3. Activate or deactivate a user
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        message: 'isActive must be true or false'
      });
    }

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        message: 'You cannot deactivate your own account'
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { isActive },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      message: 'User status updated successfully',
      user
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user status' });
  }
};

// 4. Get all complaints
const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('student', 'name email')
      .populate('hostel', 'name')
      .populate('assignedWorker', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ complaints });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch complaints' });
  }
};

// 5. Dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalComplaints = await Complaint.countDocuments();

    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    const complaintsByStatus = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      totalUsers,
      totalComplaints,
      usersByRole,
      complaintsByStatus
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch dashboard statistics' });
  }
};

module.exports = {
  getAllUsers,
  createStaff,
  updateUserStatus,
  getAllComplaints,
  getDashboardStats
};
