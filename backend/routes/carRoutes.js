
const express = require("express");
const router = express.Router();

const Car = require("../models/car");
const authMiddleware = require("../middleware/authMiddleware");

// Get all cars
router.get("/", async (req, res) => {
    try {
        const cars = await Car.find();
        res.json(cars);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch cars" });
    }
});

// Get all test drive bookings
router.get("/bookings", async (req, res) => {
    try {
        const cars = await Car.find();

        const bookings = cars.flatMap((car) =>
            car.bookings.map((booking) => ({
                carName: `${car.brand} ${car.model}`,
                customerName: booking.customerName,
                phone: booking.phone,
                date: booking.date
            }))
        );

        res.json(bookings);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch bookings"
        });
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

// Get a single car by ID
router.get("/:id", async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);

        if (!car) {
            return res.status(404).json({ message: "Car not found" });
        }

        res.json(car);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch car" });
    }
});

// Book a test drive
router.post("/:id/book", authMiddleware, async (req, res) => {
    try {
        const { customerName, phone, date } = req.body;

        const car = await Car.findById(req.params.id);

        if (!car) {
            return res.status(404).json({ message: "Car not found" });
        }

        car.bookings.push({ customerName, phone, date });
        await car.save();

        res.status(201).json({
            message: "Test drive booked successfully"
        });
    } catch (error) {
        res.status(500).json({ message: "Booking failed" });
    }
});

module.exports = router;
