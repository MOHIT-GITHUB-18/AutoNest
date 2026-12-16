const express = require("express");
const router = express.Router();

const Car = require("../models/car");

// Get all cars
router.get("/", async (req, res) => {
    try {
        const cars = await Car.find();
        res.json(cars);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch cars" });
    }
});

module.exports = router;