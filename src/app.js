const express = require("express");
const cors = require("cors");

const eventsRouter = require("./routes/events");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Events API is running.",
    endpoints: [
      "POST /events",
      "GET /events",
      "GET /events/:id",
      "GET /events?location=Jamshedpur",
    ],
  });
});

app.use("/events", eventsRouter);

// 404 for unmatched routes, then the central error handler.
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
