const router = require("express").Router();
const Booking = require("../models/Booking");
const Vehicle = require("../models/Vehicle");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", protect, adminOnly, async (req, res) => {
  const [totalBookings, pending, inTransit, delivered, totalVehicles, availableVehicles] =
    await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: "Pending" }),
      Booking.countDocuments({ status: "In Transit" }),
      Booking.countDocuments({ status: "Delivered" }),
      Vehicle.countDocuments(),
      Vehicle.countDocuments({ status: "available" }),
    ]);
  res.json({ totalBookings, pending, inTransit, delivered, totalVehicles, availableVehicles });
});

module.exports = router;
