
const Assignment = require('../models/Assignment');
const Complaint = require('../models/Complaint');
const ComplaintHistory = require('../models/ComplaintHistory');
const mongoose = require('mongoose');

// 1. Get worker profile
exports.getWorkerProfile = async (req, res) => {
  try {
    const assignments = await Assignment.find({
      worker: req.user._id,
      isCurrent: true
    })
      .populate({
        path: 'complaint',
        populate: [
          { path: 'student', select: 'name email' },
          { path: 'hostel', select: 'name' }
        ]
      });

    return res.status(200).json({
      message: 'Worker profile retrieved successfully',
      worker: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
      },
      assignments
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to fetch worker profile' });
  }
};

// 2. Get assigned complaints
exports.getWorkerComplaints = async (req, res) => {
  try {
    console.log("GET WORKER COMPLAINTS ROUTE HIT");
    const assignments = await Assignment.find({
      worker: req.user._id,
      isCurrent: true
    }).populate({
      path: 'complaint',
      populate: [
        { path: 'student', select: 'name email' },
        { path: 'hostel', select: 'name' }
      ]
    });
    console.log("WORKER RESPONSE:", assignments.length);
    return res.status(200).json({
      message: 'Worker complaints retrieved successfully',
      assignments
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to fetch complaints' });
  }
};

// 3. Accept assignment
exports.acceptComplaint = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid complaint ID' });
    }

    const assignment = await Assignment.findOne({
      complaint: req.params.id,
      worker: req.user._id,
      isCurrent: true
    });

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    if (assignment.acceptedAt) {
      return res.status(400).json({ message: 'Assignment already accepted' });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint || complaint.status !== 'assigned') {
      return res.status(400).json({ message: 'Complaint is not available for acceptance' });
    }

    assignment.acceptedAt = new Date();
    await assignment.save();

    complaint.status = 'in_progress';
    await complaint.save();

    await ComplaintHistory.create({
      complaint: complaint._id,
      action: 'Worker accepted assignment',
      oldStatus: 'assigned',
      newStatus: 'in_progress',
      performedBy: req.user._id
    });

    return res.status(200).json({
      message: 'Complaint accepted successfully',
      complaint
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to accept complaint' });
  }
};

// 4. Submit resolution
exports.completeComplaint = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid complaint ID' });
    }

    const { remarks } = req.body;

    if (!remarks || !remarks.trim()) {
      return res.status(400).json({ message: 'Resolution remarks are required' });
    }

    const assignment = await Assignment.findOne({
      complaint: req.params.id,
      worker: req.user._id,
      isCurrent: true
    });

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    if (!assignment.acceptedAt || assignment.completedAt) {
      return res.status(400).json({ message: 'Assignment cannot be completed' });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint || complaint.status !== 'in_progress') {
      return res.status(400).json({ message: 'Complaint is not in progress' });
    }

    assignment.remarks = remarks.trim();
    assignment.completedAt = new Date();
    await assignment.save();

    complaint.status = 'resolution_submitted';
    await complaint.save();

    await ComplaintHistory.create({
      complaint: complaint._id,
      action: 'Worker submitted resolution',
      oldStatus: 'in_progress',
      newStatus: 'resolution_submitted',
      remarks: remarks.trim(),
      performedBy: req.user._id
    });

    return res.status(200).json({
      message: 'Resolution submitted successfully',
      complaint
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to submit resolution' });
  }
};
