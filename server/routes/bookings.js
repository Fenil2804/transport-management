const router = require("express").Router();
const Booking = require("../models/Booking");
const Vehicle = require("../models/Vehicle");
const { protect, adminOnly } = require("../middleware/auth");

// Customer: create booking (fare = distance x lowest rate of suitable vehicles)
router.post("/", protect, async (req, res) => {
  try {
    const { pickup, drop, date, goodsType, weightKg, vehicleType, distanceKm } = req.body;
    const weight = Number(weightKg);
    const distance = Number(distanceKm);
    if (!pickup || !drop || !date || !vehicleType || !(weight > 0) || !(distance > 0))
      return res.status(400).json({ message: "Please fill all required fields correctly" });

    const options = await Vehicle.find({ type: vehicleType, capacityKg: { $gte: weight } });
    if (!options.length)
      return res.status(400).json({ message: "No vehicle of this type can carry that weight" });

    const rate = Math.min(...options.map((v) => v.ratePerKm));
    const booking = await Booking.create({
      customer: req.user._id,
      pickup,
      drop,
      date,
      goodsType,
      weightKg: weight,
      vehicleType,
      distanceKm: distance,
      fare: Math.round(distance * rate),
    });
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Customer: my bookings
router.get("/my", protect, async (req, res) => {
  const list = await Booking.find({ customer: req.user._id })
    .populate("vehicle", "vehicleNo type")
    .sort({ createdAt: -1 });
  res.json(list);
});

// Customer: cancel (only while Pending)
router.patch("/:id/cancel", protect, async (req, res) => {
  try {
    const b = await Booking.findOne({ _id: req.params.id, customer: req.user._id });
    if (!b) return res.status(404).json({ message: "Booking not found" });
    if (b.status !== "Pending")
      return res.status(400).json({ message: "Only pending bookings can be cancelled" });
    b.status = "Cancelled";
    await b.save();
    res.json(b);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: all bookings
router.get("/", protect, adminOnly, async (req, res) => {
  const list = await Booking.find()
    .populate("customer", "name email phone")
    .populate("vehicle", "vehicleNo type")
    .sort({ createdAt: -1 });
  res.json(list);
});

// Admin: approve + assign vehicle and driver
router.patch("/:id/assign", protect, adminOnly, async (req, res) => {
  try {
    const { vehicleId, driverName, driverPhone } = req.body;
    const b = await Booking.findById(req.params.id);
    if (!b) return res.status(404).json({ message: "Booking not found" });
    if (b.status !== "Pending")
      return res.status(400).json({ message: "Only pending bookings can be assigned" });

    const v = await Vehicle.findById(vehicleId);
    if (!v) return res.status(404).json({ message: "Vehicle not found" });
    if (v.status !== "available")
      return res.status(400).json({ message: "Vehicle is not available" });
    if (v.capacityKg < b.weightKg)
      return res.status(400).json({ message: "Goods weight exceeds vehicle capacity" });
    if (!driverName)
      return res.status(400).json({ message: "Driver name is required" });

    v.status = "on trip";
    await v.save();
    b.vehicle = v._id;
    b.driverName = driverName;
    b.driverPhone = driverPhone;
    b.status = "Approved";
    await b.save();
    res.json(b);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: update status (Pending->Rejected, Approved->In Transit, In Transit->Delivered)
const allowed = {
  Pending: ["Rejected"],
  Approved: ["In Transit"],
  "In Transit": ["Delivered"],
};
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const b = await Booking.findById(req.params.id);
    if (!b) return res.status(404).json({ message: "Booking not found" });
    if (!(allowed[b.status] || []).includes(status))
      return res.status(400).json({ message: `Cannot change ${b.status} to ${status}` });

    b.status = status;
    await b.save();
    if (status === "Delivered" && b.vehicle)
      await Vehicle.findByIdAndUpdate(b.vehicle, { status: "available" });
    res.json(b);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
