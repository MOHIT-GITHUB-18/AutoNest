
const express = require("express");
const carRoutes = require("./routes/carRoutes");
const cors = require("cors");
const dotenv = require("dotenv");
const userRoutes = require("./routes/userRoutes");

const connectDB = require("./config/db");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/cars", carRoutes);
app.use("/api/users", userRoutes);
// Test route
app.get("/", (req, res) => {
    res.send("AutoNest Backend is running!");
});

// Start server
const startServer = async () => {
    await connectDB();

    app.listen(process.env.PORT, () => {
        console.log(`Server running on port ${process.env.PORT}`);
    });
};

startServer();
