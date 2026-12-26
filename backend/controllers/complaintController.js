
const Complaint = require('../models/Complaint');
const ComplaintHistory = require('../models/ComplaintHistory');
const mongoose = require('mongoose');
const crypto = require('crypto');
const Assignment = require('../models/Assignment');
const User = require('../models/User');

const ALLOWED_CATEGORIES = [
  'plumbing',
  'electrical',
  'washroom',
  'furniture',
  'other'
];

// Generate a unique complaint ID
async function generateComplaintId() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  for (let attempt = 0; attempt < 5; attempt++) {
    const randomCode = crypto.randomBytes(4)
      .toString('hex')
      .substring(0, 6)
      .toUpperCase();

    const complaintId = `HF-${year}${month}${day}-${randomCode}`;

    if (!(await Complaint.exists({ complaintId }))) {
      return complaintId;
    }
  }

  throw new Error('Unable to generate a unique complaint ID');
}

// Create complaint
exports.createComplaint = async (req, res) => {
  try {
    const user = req.user;

    if (!user || user.role !== 'student') {
      return res.status(403).json({
        message: 'Only students can submit complaints'
      });
    }

    const { category, title, description } = req.body;

    if (!category || !ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Invalid or missing category' });
    }

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }

    if (typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({ message: 'Description is required' });
    }

    if (!user.hostel || !user.roomNumber) {
      return res.status(400).json({
        message: 'Please complete your hostel and room details'
      });
    }

    const complaintId = await generateComplaintId();

    const complaint = new Complaint({
      complaintId,
      student: user._id,
      hostel: user.hostel,
      roomNumber: user.roomNumber,
      category,
      title: title.trim(),
      description: description.trim(),
      priority: 'medium',
      status: 'submitted'
    });

    await complaint.save();

    return res.status(201).json({
      message: 'Complaint created successfully',
      complaint: {
        complaintId: complaint.complaintId,
        category: complaint.category,
        title: complaint.title,
        description: complaint.description,
        status: complaint.status,
        priority: complaint.priority,
        hostel: complaint.hostel,
        roomNumber: complaint.roomNumber,
        createdAt: complaint.createdAt
      }
    });
  } catch (error) {
    console.error('Complaint creation error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Complaint ID conflict. Please try again.'
      });
    }

    return res.status(500).json({
      message: 'Failed to create complaint'
    });
  }
};

// Get student complaints
exports.getMyComplaints = async (req, res) => {
  try {
    const user = req.user;

    if (!user || user.role !== 'student') {
      return res.status(403).json({
        message: 'Only students can view their complaints'
      });
    }

    const complaints = await Complaint.find({
      student: user._id
    })
      .sort({ createdAt: -1 })
      .exec();

    return res.status(200).json({
      message: 'Your complaints retrieved successfully',
      complaints
    });
  } catch (error) {
    console.error('Get complaints error:', error);

    return res.status(500).json({
      message: 'Failed to fetch complaints'
    });
  }
};

// Find a complaint belonging to the logged-in student
async function findStudentComplaint(req, res) {
  if (!req.user || req.user.role !== 'student') {
    res.status(403).json({
      message: 'Only students can access this complaint'
    });
    return null;
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ message: 'Invalid complaint ID' });
    return null;
  }

  const complaint = await Complaint.findOne({
    _id: req.params.id,
    student: req.user._id
  });

  if (!complaint) {
    res.status(404).json({ message: 'Complaint not found' });
    return null;
  }

  return complaint;
}

// Get complaint details
exports.getComplaintById = async (req, res) => {
  try {
    const complaint = await findStudentComplaint(req, res);
    if (!complaint) return;

    await complaint.populate([
      { path: 'hostel', select: 'name' },
      { path: 'assignedWorker', select: 'name' }
    ]);

    return res.status(200).json({
      message: 'Complaint details retrieved successfully',
      complaint
    });
  } catch (error) {
    console.error('Get complaint details error:', error);

    return res.status(500).json({
      message: 'Failed to fetch complaint details'
    });
  }
};

// Get complaint history
exports.getComplaintHistory = async (req, res) => {
  try {
    const complaint = await findStudentComplaint(req, res);
    if (!complaint) return;

    const history = await ComplaintHistory.find({
      complaint: complaint._id
    })
      .populate('performedBy', 'name role')
      .sort({ createdAt: 1 });

    return res.status(200).json({
      message: 'Complaint history retrieved successfully',
      history
    });
  } catch (error) {
    console.error('Complaint history error:', error);

    return res.status(500).json({
      message: 'Failed to fetch complaint history'
    });
  }
};

// Student confirms resolution
exports.confirmResolution = async (req, res) => {
  try {
    const complaint = await findStudentComplaint(req, res);
    if (!complaint) return;

    if (complaint.status !== 'resolution_submitted') {
      return res.status(400).json({
        message: 'Complaint is not awaiting resolution confirmation'
      });
    }

    const oldStatus = complaint.status;
    complaint.status = 'resolved';
    complaint.resolvedAt = new Date();

    await complaint.save();

    await ComplaintHistory.create({
      complaint: complaint._id,
      action: 'resolution_confirmed',
      oldStatus,
      newStatus: 'resolved',
      remarks: 'Student confirmed that the issue is resolved',
      performedBy: req.user._id
    });

    return res.status(200).json({
      message: 'Complaint marked as resolved',
      complaint
    });
  } catch (error) {
    console.error('Confirm resolution error:', error);

    return res.status(500).json({
      message: 'Failed to confirm resolution'
    });
  }
};

// Student reopens complaint
exports.reopenComplaint = async (req, res) => {
  try {
    const complaint = await findStudentComplaint(req, res);
    if (!complaint) return;

    if (!['resolution_submitted', 'resolved'].includes(complaint.status)) {
      return res.status(400).json({
        message: 'This complaint cannot be reopened at its current stage'
      });
    }

    const remarks = typeof req.body.remarks === 'string'
      ? req.body.remarks.trim()
      : '';

    if (!remarks) {
      return res.status(400).json({
        message: 'Please provide a reason for reopening the complaint'
      });
    }

    const oldStatus = complaint.status;
    complaint.status = 'reopened';
    complaint.resolvedAt = null;

    await complaint.save();

    await ComplaintHistory.create({
      complaint: complaint._id,
      action: 'complaint_reopened',
      oldStatus,
      newStatus: 'reopened',
      remarks,
      performedBy: req.user._id
    });

    return res.status(200).json({
      message: 'Complaint reopened successfully',
      complaint
    });
  } catch (error) {
    console.error('Reopen complaint error:', error);

    return res.status(500).json({
      message: 'Failed to reopen complaint'
    });
  }
};

// Caretaker views complaints from their hostel
exports.getHostelComplaints = async (req, res) => {
  try {
    const user = req.user;

    if (!user || user.role !== 'caretaker') {
      return res.status(403).json({
        message: 'Only caretakers can view hostel complaints'
      });
    }

    if (!user.hostel) {
      return res.status(400).json({
        message: 'No hostel assigned to this caretaker'
      });
    }

    const filter = { hostel: user.hostel };

    if (req.query.status) {
      const allowedStatuses = [
        'submitted', 'under_review', 'assigned', 'in_progress',
        'resolution_submitted', 'resolved', 'reopened', 'rejected'
      ];

      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({ message: 'Invalid status filter' });
      }

      filter.status = req.query.status;
    }

    if (req.query.category) {
      if (!ALLOWED_CATEGORIES.includes(req.query.category)) {
        return res.status(400).json({ message: 'Invalid category filter' });
      }

      filter.category = req.query.category;
    }

    const complaints = await Complaint.find(filter)
      .populate('student', 'name email')
      .populate('hostel', 'name')
      .sort({ createdAt: -1 })
      .exec();

    return res.status(200).json({
      message: 'Hostel complaints retrieved successfully',
      complaints
    });
  } catch (error) {
    console.error('Get hostel complaints error:', error);

    return res.status(500).json({
      message: 'Failed to fetch hostel complaints'
    });
  }
};

// Assign worker to complaint
exports.assignWorker = async (req, res) => {
  try {
    const { workerId } = req.body;
    const { id } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(workerId)
    ) {
      return res.status(400).json({
        message: 'Invalid complaint or worker ID'
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (String(complaint.hostel) !== String(req.user.hostel)) {
      return res.status(403).json({
        message: 'You cannot assign complaints from another hostel'
      });
    }

    if (!['submitted', 'under_review'].includes(complaint.status)) {
      return res.status(400).json({
        message: 'Complaint cannot be assigned in its current status'
      });
    }

    const worker = await User.findOne({
      _id: workerId,
      role: 'worker',
      isActive: true
    });

    if (!worker) {
      return res.status(404).json({
        message: 'Active worker not found'
      });
    }

    const assignment = await Assignment.create({
      complaint: complaint._id,
      worker: worker._id,
      assignedBy: req.user._id
    });

    const oldStatus = complaint.status;

    complaint.assignedWorker = worker._id;
    complaint.status = 'assigned';
    complaint.reviewedBy = req.user._id;

    await complaint.save();

    await ComplaintHistory.create({
      complaint: complaint._id,
      action: 'Worker assigned',
      oldStatus,
      newStatus: 'assigned',
      remarks: 'Complaint assigned to a maintenance worker',
      performedBy: req.user._id
    });

    return res.status(200).json({
      message: 'Worker assigned successfully',
      assignment
    });
  } catch (error) {
    console.error('Assign worker error:', error);

    return res.status(500).json({
      message: 'Failed to assign worker'
    });
  }
};

// Get active workers for caretaker assignment
exports.getAvailableWorkers = async (req, res) => {
  try {
    const workers = await User.find({
      role: 'worker',
      isActive: true
    })
      .select('_id name email hostel')
      .sort({ name: 1 });

    return res.status(200).json({ workers });
  } catch (error) {
    console.error('Get available workers error:', error);

    return res.status(500).json({
      message: 'Failed to fetch available workers'
    });
  }
};
