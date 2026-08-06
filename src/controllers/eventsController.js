const prisma = require("../lib/prisma");
const { AppError, asyncHandler } = require("../middleware/errorHandler");

/**
 * POST /events
 * Creates a new event. Protected by requireApiKey middleware.
 */
const createEvent = asyncHandler(async (req, res) => {
  const { title, location, eventDate, organizer } = req.body;

  const event = await prisma.event.create({
    data: {
      title: title.trim(),
      location: location.trim(),
      organizer: organizer.trim(),
      eventDate: new Date(eventDate),
    },
  });

  res.status(201).json({
    success: true,
    message: "Event created successfully.",
    data: event,
  });
});

/**
 * GET /events
 * GET /events?location=Jamshedpur
 * Lists all events, optionally filtered by a case-insensitive
 * partial match on location.
 */
const getEvents = asyncHandler(async (req, res) => {
  const { location } = req.query;

  const events = await prisma.event.findMany({
    where: location
      ? { location: { contains: location, mode: "insensitive" } }
      : undefined,
    orderBy: { eventDate: "asc" },
  });

  res.status(200).json({
    success: true,
    count: events.length,
    data: events,
  });
});

/**
 * GET /events/:id
 * Returns a single event by id.
 */
const getEventById = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Event id must be a positive integer.", 400);
  }

  const event = await prisma.event.findUnique({ where: { id } });

  if (!event) {
    throw new AppError(`Event with id ${id} not found.`, 404);
  }

  res.status(200).json({
    success: true,
    data: event,
  });
});

module.exports = { createEvent, getEvents, getEventById };
