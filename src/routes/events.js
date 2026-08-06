const express = require("express");
const router = express.Router();

const { requireApiKey } = require("../middleware/auth");
const { validateEvent } = require("../middleware/validateEvent");
const {
  createEvent,
  getEvents,
  getEventById,
} = require("../controllers/eventsController");

// POST /events - protected + validated
router.post("/", requireApiKey, validateEvent, createEvent);

// GET /events and GET /events?location=Jamshedpur
router.get("/", getEvents);

// GET /events/:id
router.get("/:id", getEventById);

module.exports = router;
