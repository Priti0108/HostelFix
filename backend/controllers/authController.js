const User = require('../models/User');
const Hostel = require('../models/Hostel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '1h';
const COLLEGE_EMAIL_DOMAIN = process.env.COLLEGE_EMAIL_DOMAIN;

// Helper: build a safe user object (never include password or internal fields)
const toSafeUser = (user) => ({
  name: user.name,
  email: user.email,
  role: user.role,
  hostel: user.hostel,
  roomNumber: user.roomNumber
});

exports.register = async (req, res) => {
  try {
    // Only student accounts can be created publicly (requirement 6)
    if (req.body.role !== undefined && req.body.role !== 'student') {
      return res.status(400).json({ 
        message: 'Only student accounts can be registered publicly' 
      });
    }

    // Validate required inputs (requirement 9)
    if (!req.body.name || typeof req.body.name !== 'string') {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!req.body.email || typeof req.body.email !== 'string') {
      return res.status(400).json({ message: 'Email is required' });
    }
    if (!req.body.password || typeof req.body.password !== 'string') {
      return res.status(400).json({ message: 'Password is required' });
    }
    if (req.body.password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    if (!req.body.hostel || !mongoose.isValidObjectId(req.body.hostel)) {
      return res.status(400).json({ message: 'A valid hostel id is required' });
    }
    if (!req.body.roomNumber || typeof req.body.roomNumber !== 'string') {
      return res.status(400).json({ message: 'Room number is required' });
    }

    const email = req.body.email.toLowerCase();

    // Validate college email domain (requirement 8)
    if (!email.endsWith(`@${COLLEGE_EMAIL_DOMAIN}`)) {
      return res.status(400).json({ 
        message: `Email must be from ${COLLEGE_EMAIL_DOMAIN} domain` 
      });
    }

    // Validate hostel exists and is active (requirement 8)
    const hostel = await Hostel.findById(req.body.hostel).exec();
    if (!hostel || !hostel.isActive) {
      return res.status(400).json({ 
        message: 'Selected hostel does not exist or is inactive' 
      });
    }

    // Check for duplicate email (requirement 9)
    const existingUser = await User.findOne({ email }).exec();
    if (existingUser) {
      return res.status(409).json({ 
        message: 'Email already registered' 
      });
    }

    // Hash password before saving (requirement 3)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);

    // Create a new student user (requirement 6: role is always 'student')
    const user = new User({
      name: req.body.name,
      email,
      password: hashedPassword,
      role: 'student',
      hostel: req.body.hostel,
      roomNumber: req.body.roomNumber
    });

    await user.save();

    // Generate JWT token (requirement 3)
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Return safe user fields only (requirement 7)
    res.status(201).json({
      message: 'Registration successful',
      user: toSafeUser(user),
      token
    });
  } catch (error) {
    // Handle duplicate key errors that slip through the pre-check (requirement 9)
    if (error && error.code === 11000) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed' });
  }
};

exports.login = async (req, res) => {
  try {
    // Validate inputs (requirement 9)
    if (!req.body.email || typeof req.body.email !== 'string') {
      return res.status(400).json({ message: 'Email is required' });
    }
    if (!req.body.password || typeof req.body.password !== 'string') {
      return res.status(400).json({ message: 'Password is required' });
    }

    // Find user by email; explicitly select password (requirement 2)
    const user = await User.findOne({ email: req.body.email.toLowerCase() })
      .select('+password')
      .exec();

    if (!user) {
      return res.status(401).json({ 
        message: 'Invalid email or password' 
      });
    }

    // Check if user is active (requirement 4)
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    // Compare password (requirement 2)
    const isMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isMatch) {
      return res.status(401).json({ 
        message: 'Invalid email or password' 
      });
    }

    // Generate JWT token (requirement 3)
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Return safe user fields only (requirement 7)
    res.json({
      message: 'Login successful',
      user: toSafeUser(user),
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed' });
  }
};

exports.me = async (req, res) => {
  // req.user is already populated by verifyToken middleware
  const user = req.user;
  res.json({
    message: 'Profile retrieved',
    user: toSafeUser(user)
  });
};