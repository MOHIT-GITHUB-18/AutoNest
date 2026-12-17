
const express = require("express");
const router = express.Router();

const Car = require("../models/car");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const cloudinary = require("../config/cloudinary");
const upload = require("../middleware/upload");

// Upload car image - Admin only
router.post("/upload", authMiddleware, adminMiddleware, upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Please select an image" });
        }

        const result = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream(
                { folder: "autonest" },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            ).end(req.file.buffer);
        });

        res.json({ imageUrl: result.secure_url });

    } catch (error) {
        res.status(500).json({ message: "Image upload failed" });
    }
});

// Get all cars - Public
router.get("/", async (req, res) => {
    try {
        const cars = await Car.find();
        res.json(cars);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch cars" });
    }
});

// Get all test drive bookings - Admin only
router.get("/bookings", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const cars = await Car.find();

        const bookings = cars.flatMap((car) =>
            car.bookings.map((booking) => ({
                carId: car._id,
                bookingId: booking._id,
                status: booking.status,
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

// Get logged-in customer's bookings
router.get("/my-bookings", authMiddleware, async (req, res) => {
    try {
        const cars = await Car.find({ "bookings.customerId": req.userId });

        const bookings = cars.flatMap((car) =>
            car.bookings
                .filter((booking) => booking.customerId?.toString() === req.userId)
                .map((booking) => ({
                    carId: car._id,
                    carName: `${car.brand} ${car.model}`,
                    date: booking.date,
                    status: booking.status
                }))
        );

        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch booking history" });
    }
});

// Add a new car - Admin only
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const newCar = new Car(req.body);
        const savedCar = await newCar.save();
        res.status(201).json(savedCar);
    } catch (error) {
        res.status(500).json({ message: "Failed to add car" });
    }
});

// Delete a car - Admin only
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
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

// Update a car - Admin only
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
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

// Get a single car by ID - Public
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

// Update booking status - Admin only
router.put("/:carId/bookings/:bookingId", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { status } = req.body;

        const car = await Car.findById(req.params.carId);

        if (!car) {
            return res.status(404).json({ message: "Car not found" });
        }

        const booking = car.bookings.id(req.params.bookingId);

        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }

        booking.status = status;
        await car.save();

        res.json({ message: "Booking status updated successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to update booking status" });
    }
});

// Delete a test drive booking - Admin only
router.delete("/:carId/bookings/:bookingId", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const car = await Car.findById(req.params.carId);

        if (!car) {
            return res.status(404).json({ message: "Car not found" });
        }

        const booking = car.bookings.id(req.params.bookingId);

        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }

        booking.deleteOne();
        await car.save();

        res.json({ message: "Booking deleted successfully" });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete booking"
        });
    }
});

// Book a test drive - Logged-in customers
router.post("/:id/book", authMiddleware, async (req, res) => {
    try {
        const { customerName, phone, date } = req.body;

        const car = await Car.findById(req.params.id);

        if (!car) {
            return res.status(404).json({ message: "Car not found" });
        }

        car.bookings.push({
            customerName,
            customerId: req.userId,
            phone,
            date
        });
        await car.save();

        res.status(201).json({
            message: "Test drive booked successfully"
        });
    } catch (error) {
        res.status(500).json({ message: "Booking failed" });
    }
});

module.exports = router;
