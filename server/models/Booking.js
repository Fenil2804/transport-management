const mongoose = require("mongoose");

module.exports = mongoose.model(
  "Booking",
  new mongoose.Schema(
    {
      customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      pickup: { type: String, required: true },
      drop: { type: String, required: true },
      date: { type: Date, required: true },
      goodsType: String,
      weightKg: { type: Number, required: true },
      vehicleType: String,
      distanceKm: Number,
      fare: Number,
      vehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle" },
      driverName: String,
      driverPhone: String,
      status: {
        type: String,
        enum: ["Pending", "Approved", "In Transit", "Delivered", "Rejected", "Cancelled"],
        default: "Pending",
      },
    },
    { timestamps: true }
  )
);
