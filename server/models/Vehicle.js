const mongoose = require("mongoose");

module.exports = mongoose.model(
  "Vehicle",
  new mongoose.Schema({
    vehicleNo: { type: String, required: true, unique: true },
    type: { type: String, required: true },
    capacityKg: { type: Number, required: true },
    ratePerKm: { type: Number, required: true },
    status: { type: String, enum: ["available", "on trip"], default: "available" },
  })
);
