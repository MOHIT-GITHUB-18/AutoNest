
const mongoose = require("mongoose");

const carSchema = new mongoose.Schema({
    brand: String,
    model: String,
    year: Number,
    price: Number,
    kilometers: Number,
    fuelType: String,
    transmission: String,
    description: String,
    image: String,
    available: {
        type: Boolean,
        default: true
    },
    bookings: [
        {
            customerName: String,
            customerId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            },
            phone: String,
            date: Date,
            status: {
                type: String,
                default: "Pending"
            }
        }
    ]
});

module.exports = mongoose.model("Car", carSchema);
