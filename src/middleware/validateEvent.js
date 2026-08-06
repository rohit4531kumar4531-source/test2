const { AppError } = require("./errorHandler");

/**
 * Validates the request body for POST /events.
 * Required fields: title, location, eventDate, organizer.
 */
function validateEvent(req, res, next) {
  const { title, location, eventDate, organizer } = req.body;
  const errors = [];

  if (!title || typeof title !== "string" || !title.trim()) {
    errors.push("title is required and must be a non-empty string.");
  }

  if (!location || typeof location !== "string" || !location.trim()) {
    errors.push("location is required and must be a non-empty string.");
  }

  if (!organizer || typeof organizer !== "string" || !organizer.trim()) {
    errors.push("organizer is required and must be a non-empty string.");
  }

  if (!eventDate) {
    errors.push("eventDate is required.");
  } else if (isNaN(Date.parse(eventDate))) {
    errors.push("eventDate must be a valid date (e.g. 2026-09-15T10:00:00Z).");
  }

  if (errors.length > 0) {
    return next(new AppError(errors.join(" "), 400));
  }

  next();
}

module.exports = { validateEvent };
