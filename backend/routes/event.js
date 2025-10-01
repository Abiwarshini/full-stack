const express = require("express");
const multer = require("multer");
const path = require("path");
const Event = require("../models/Event");

const router = express.Router();

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Create Event
router.post("/events", upload.single("eventImage"), async (req, res) => {
  try {
    const newEvent = new Event({
      eventName: req.body.eventName,
      date: req.body.date,
      time: req.body.time,
      location: req.body.location,
      description: req.body.description,
      category: req.body.category,
      tickets: {
        vip: {
          price: req.body.vip_price,
          capacity: req.body.vip_capacity,
        },
        normal: {
          price: req.body.normal_price,
          capacity: req.body.normal_capacity,
        },
      },
      image: req.file ? req.file.filename : null,
      createdBy: req.body.userId || null,
    });
    await newEvent.save();
    res.status(201).json({ message: "Event created successfully!", event: newEvent });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create event" });
  }
});

// Get all events
router.get("/events", async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
});

// Get single event by ID
router.get("/events/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch event" });
  }
});

module.exports = router;
