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

// Add a new car
router.post("/", async (req, res) => {
    try {
        const newCar = new Car(req.body);
        const savedCar = await newCar.save();

        res.status(201).json(savedCar);
    } catch (error) {
        res.status(500).json({ message: "Failed to add car" });
    }
});

module.exports = router;