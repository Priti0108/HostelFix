
const express = require('express');
const router = express.Router();

const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/roleBased');

const {
  getWorkerProfile,
  getWorkerComplaints,
  acceptComplaint,
  completeComplaint
} = require('../controllers/workerController');

// Worker profile
router.get('/me', verifyToken, authorizeRoles('worker'), getWorkerProfile);

// View assigned complaints
router.get('/complaints', verifyToken, authorizeRoles('worker'), getWorkerComplaints);

// Accept complaint
router.patch(
  '/complaint/:id/accept',
  verifyToken,
  authorizeRoles('worker'),
  acceptComplaint
);

// Submit resolution
router.patch(
  '/complaint/:id/complete',
  verifyToken,
  authorizeRoles('worker'),
  completeComplaint
);

module.exports = router;
