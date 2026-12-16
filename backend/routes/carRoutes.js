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

// Delete a car
router.delete("/:id", async (req, res) => {
    try {
        const deletedCar = await Car.findByIdAndDelete(req.params.id);

        if (!deletedCar) {
            return res.status(404).json({ message: "Car not found" });
        }

        res.json({ message: "Car deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete car" });
    }
});


// Update a car
router.put("/:id", async (req, res) => {
    try {
        const updatedCar = await Car.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updatedCar) {
            return res.status(404).json({ message: "Car not found" });
        }

        res.json(updatedCar);
    } catch (error) {
        res.status(500).json({ message: "Failed to update car" });
    }
});

module.exports = router;