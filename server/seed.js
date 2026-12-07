// Run once: npm run seed  -> creates an admin user and sample vehicles
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Vehicle = require("./models/Vehicle");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  if (!(await User.findOne({ email: "admin@transport.com" }))) {
    await User.create({
      name: "Admin",
      email: "admin@transport.com",
      password: "admin123",
      phone: "9999999999",
      role: "admin",
    });
    console.log("Admin created: admin@transport.com / admin123");
  } else {
    console.log("Admin already exists");
  }

  if ((await Vehicle.countDocuments()) === 0) {
    await Vehicle.insertMany([
      { vehicleNo: "GJ01AB1111", type: "Mini Truck", capacityKg: 1000, ratePerKm: 15 },
      { vehicleNo: "GJ01AB2222", type: "Pickup", capacityKg: 1500, ratePerKm: 18 },
      { vehicleNo: "GJ01AB3333", type: "6-Wheeler", capacityKg: 6000, ratePerKm: 30 },
    ]);
    console.log("Sample vehicles added");
  }

  await mongoose.disconnect();
})();
