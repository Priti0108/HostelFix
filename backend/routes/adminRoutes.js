
const express = require('express');
const router = express.Router();

const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/roleBased');

const {
  getAllUsers,
  createStaff,
  updateUserStatus,
  getAllComplaints,
  getDashboardStats
} = require('../controllers/adminController');

// All routes require Admin authentication
router.use(verifyToken, authorizeRoles('admin'));

router.get('/users', getAllUsers);
router.post('/users', createStaff);
router.patch('/users/:id/status', updateUserStatus);

router.get('/complaints', getAllComplaints);
router.get('/stats', getDashboardStats);

module.exports = router;
