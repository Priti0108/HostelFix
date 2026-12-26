const jwt = require('jsonwebtoken');
const User = require('../models/User');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    if (!JWT_SECRET) {
      console.error('verifyToken error: JWT_SECRET not configured');
      return res.status(401).json({ message: 'Authentication error: secret not configured' });
    }
    const decoded = jwt.verify(token, JWT_SECRET);

    // Retrieve the current user from MongoDB (requirement 4)
    const user = await User.findById(decoded.userId).exec();

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('verifyToken error:', error.name, error.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};