const Application = require("../models/Application");

// A value counts as empty if it is missing, null or only whitespace
const isEmpty = (value) => {
  return value === undefined || value === null || String(value).trim() === "";
};

// @desc    Create a new application
// @route   POST /api/applications
// @access  Private
const createApplication = async (req, res, next) => {
  try {
    const body = req.body || {};
    const { company, position, location, jobType, appliedDate, status, followUpDate } = body;

    // Only these fields are taken from the request. userId always comes from the token.
    const data = {
      userId: req.user._id,
      company,
      position,
      appliedDate,
    };

    // Optional fields are added only when they have a value,
    // so empty strings never reach enum or date validation
    if (!isEmpty(location)) data.location = location;
    if (!isEmpty(jobType)) data.jobType = jobType;
    if (!isEmpty(status)) data.status = status;
    if (!isEmpty(followUpDate)) data.followUpDate = followUpDate;

    const application = await Application.create(data);

    res.status(201).json({
      message: "Application created successfully",
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get the logged-in user's applications (search, status filter, sort)
// @route   GET /api/applications
// @access  Private
const getApplications = async (req, res, next) => {
  try {
    const { search, status, sort } = req.query;

    // Every query is scoped to the logged-in user
    const filter = { userId: req.user._id };

    if (!isEmpty(status)) {
      const validStatuses = ["Applied", "Interview", "Selected", "Rejected"];
      if (!validStatuses.includes(status)) {
        const error = new Error("Invalid status filter");
        error.statusCode = 400;
        throw error;
      }
      filter.status = status;
    }

    if (!isEmpty(search)) {
      // Escape regex special characters so the search text is matched literally
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ company: regex }, { position: regex }];
    }

    // newest is the default
    let sortOrder = -1;
    if (!isEmpty(sort)) {
      if (sort === "oldest") {
        sortOrder = 1;
      } else if (sort !== "newest") {
        const error = new Error("Invalid sort value");
        error.statusCode = 400;
        throw error;
      }
    }

    const applications = await Application.find(filter).sort({ appliedDate: sortOrder });

    res.status(200).json({
      message: "Applications fetched successfully",
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get one application owned by the logged-in user
// @route   GET /api/applications/:id
// @access  Private
const getApplicationById = async (req, res, next) => {
  try {
    // Matching on both _id and userId means another user's record is never found
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!application) {
      const error = new Error("Application not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      message: "Application fetched successfully",
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an application owned by the logged-in user
// @route   PUT /api/applications/:id
// @access  Private
const updateApplication = async (req, res, next) => {
  try {
    const body = req.body || {};

    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!application) {
      const error = new Error("Application not found");
      error.statusCode = 404;
      throw error;
    }

    // Only these fields can be updated. userId is not in either list.
    const requiredFields = ["company", "position", "appliedDate", "status"];
    const optionalFields = ["location", "jobType", "followUpDate"];

    // A required field that is sent is applied as it is, so an empty value fails validation
    requiredFields.forEach((field) => {
      if (body[field] !== undefined) {
        application[field] = body[field];
      }
    });

    // An optional field that is sent empty is removed from the record
    optionalFields.forEach((field) => {
      if (body[field] !== undefined) {
        application[field] = isEmpty(body[field]) ? undefined : body[field];
      }
    });

    await application.save();

    res.status(200).json({
      message: "Application updated successfully",
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an application owned by the logged-in user
// @route   DELETE /api/applications/:id
// @access  Private
const deleteApplication = async (req, res, next) => {
  try {
    // Matching on both _id and userId means only the owner can delete the record
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!application) {
      const error = new Error("Application not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      message: "Application deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
};