
const express = require("express");
const router = express.Router();

const User = require("../models/user");
const bcrypt = require("bcryptjs");
const Car = require("../models/car");
const authMiddleware = require("../middleware/authMiddleware");

// Customer Signup
router.post("/signup", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: "Account created successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Signup failed"
        });
    }
});



const jwt = require("jsonwebtoken");

// Customer Login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed"
        });
    }
});


// Add car to wishlist
router.post("/wishlist/:carId", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const car = await Car.findById(req.params.carId);

        if (!car) {
            return res.status(404).json({ message: "Car not found" });
        }

        if (user.wishlist.includes(car._id)) {
            return res.status(400).json({ message: "Car already in wishlist" });
        }

        user.wishlist.push(car._id);
        await user.save();

        res.json({ message: "Car added to wishlist" });

    } catch (error) {
        res.status(500).json({ message: "Failed to add car" });
    }
});

// Get customer wishlist
router.get("/wishlist", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .populate("wishlist");

        res.json(user.wishlist);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch wishlist"
        });
    }
});

// Remove car from wishlist
router.delete("/wishlist/:carId", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.wishlist = user.wishlist.filter(
            (id) => id.toString() !== req.params.carId
        );

        await user.save();

        res.json({ message: "Car removed from wishlist" });

    } catch (error) {
        res.status(500).json({
            message: "Failed to remove car"
        });
    }
});

module.exports = router;
