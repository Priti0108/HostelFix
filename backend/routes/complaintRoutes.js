
const express = require('express');
const router = express.Router();

const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/roleBased');

const {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  getComplaintHistory,
  confirmResolution,
  reopenComplaint,
  getHostelComplaints,
  assignWorker,
  getAvailableWorkers
} = require('../controllers/complaintController');

// Student routes
router.post('/', verifyToken, createComplaint);
router.get('/my', verifyToken, getMyComplaints);

// Caretaker routes
router.get('/hostel', verifyToken, authorizeRoles('caretaker'), getHostelComplaints);
router.get('/workers', verifyToken, authorizeRoles('caretaker'), getAvailableWorkers);

router.patch(
  '/:id/assign',
  verifyToken,
  authorizeRoles('caretaker'),
  assignWorker
);

// Student complaint routes
router.get('/:id/history', verifyToken, getComplaintHistory);
router.get('/:id', verifyToken, getComplaintById);

router.patch('/:id/confirm', verifyToken, confirmResolution);
router.patch('/:id/reopen', verifyToken, reopenComplaint);

module.exports = router;
