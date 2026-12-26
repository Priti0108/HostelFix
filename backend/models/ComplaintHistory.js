
const mongoose = require("mongoose");

const complaintHistorySchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Complaint",
      required: true
    },

    action: {
      type: String,
      required: true
    },

    oldStatus: {
      type: String,
      default: null
    },

    newStatus: {
      type: String,
      default: null
    },

    remarks: {
      type: String,
      trim: true
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "ComplaintHistory",
  complaintHistorySchema
);
