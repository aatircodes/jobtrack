const Application = require("../models/Application");

// Accepts only a real calendar date in YYYY-MM-DD form.
// Returns a Date at UTC midnight, or null if the value is not valid.
const parseToday = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const date = new Date(value);
  if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return null;
  }
  return date;
};

// @desc    Get dashboard statistics, recent applications and follow-up reminders
// @route   GET /api/dashboard/summary
// @access  Private
const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // "Today" comes from the client so it matches the user's own calendar date.
    // If it is not sent, the server's current date is used.
    let today;
    if (req.query.today === undefined || req.query.today === "") {
      today = new Date(new Date().toISOString().slice(0, 10));
    } else {
      today = parseToday(req.query.today);
      if (!today) {
        const error = new Error("Invalid today date");
        error.statusCode = 400;
        throw error;
      }
    }

    // Counts by status, for this user only
    const counts = await Application.aggregate([
      { $match: { userId: userId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    // Every status is present in the response, even when its count is 0
    const byStatus = { Applied: 0, Interview: 0, Selected: 0, Rejected: 0 };
    counts.forEach((item) => {
      byStatus[item._id] = item.count;
    });

    const total =
      byStatus.Applied + byStatus.Interview + byStatus.Selected + byStatus.Rejected;

    // Selection rate = Selected / all applications, rounded to one decimal place
    const selectionRate =
      total === 0 ? 0 : Math.round((byStatus.Selected / total) * 1000) / 10;

    const recentApplications = await Application.find({ userId })
      .sort({ appliedDate: -1 })
      .limit(5);

    // Reminders are shown only for applications that are still open
    const openStatuses = ["Applied", "Interview"];

    // Upcoming means after today and up to and including 7 days from today
    const weekEnd = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    const overdue = await Application.find({
      userId,
      status: { $in: openStatuses },
      followUpDate: { $lt: today },
    }).sort({ followUpDate: 1 });

    const dueToday = await Application.find({
      userId,
      status: { $in: openStatuses },
      followUpDate: today,
    }).sort({ followUpDate: 1 });

    const upcoming = await Application.find({
      userId,
      status: { $in: openStatuses },
      followUpDate: { $gt: today, $lte: weekEnd },
    }).sort({ followUpDate: 1 });

    res.status(200).json({
      message: "Dashboard summary fetched successfully",
      total,
      byStatus,
      selectionRate,
      recentApplications,
      followUps: {
        overdue,
        today: dueToday,
        upcoming,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardSummary };