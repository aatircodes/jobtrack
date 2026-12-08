const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    company: {
      type: String,
      required: [true, "Company is required"],
      trim: true,
    },
    position: {
      type: String,
      required: [true, "Position is required"],
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    jobType: {
      type: String,
      enum: {
        values: ["On-site", "Hybrid", "Remote"],
        message: "Job type must be On-site, Hybrid or Remote",
      },
    },
    appliedDate: {
      type: Date,
      required: [true, "Applied date is required"],
    },
    status: {
      type: String,
      enum: {
        values: ["Applied", "Interview", "Selected", "Rejected"],
        message: "Status must be Applied, Interview, Selected or Rejected",
      },
      default: "Applied",
    },
    followUpDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Most reads are scoped to one user and sorted by applied date
applicationSchema.index({ userId: 1, appliedDate: -1 });

module.exports = mongoose.model("Application", applicationSchema);