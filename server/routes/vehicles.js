const router = require("express").Router();
const Vehicle = require("../models/Vehicle");
const { protect, adminOnly } = require("../middleware/auth");

// Vehicle types with lowest rate and max capacity (used by the booking form)
router.get("/types", protect, async (req, res) => {
  try {
    const types = await Vehicle.aggregate([
      {
        $group: {
          _id: "$type",
          ratePerKm: { $min: "$ratePerKm" },
          maxCapacityKg: { $max: "$capacityKg" },
        },
      },
      { $project: { _id: 0, type: "$_id", ratePerKm: 1, maxCapacityKg: 1 } },
      { $sort: { type: 1 } },
    ]);
    res.json(types);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/", protect, adminOnly, async (req, res) => {
  res.json(await Vehicle.find().sort({ createdAt: -1 }));
});

router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { vehicleNo, type, capacityKg, ratePerKm } = req.body;
    res.status(201).json(await Vehicle.create({ vehicleNo, type, capacityKg, ratePerKm }));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const { vehicleNo, type, capacityKg, ratePerKm } = req.body;
    const v = await Vehicle.findByIdAndUpdate(
      req.params.id,
      { vehicleNo, type, capacityKg, ratePerKm },
      { new: true, runValidators: true }
    );
    if (!v) return res.status(404).json({ message: "Vehicle not found" });
    res.json(v);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const v = await Vehicle.findById(req.params.id);
    if (!v) return res.status(404).json({ message: "Vehicle not found" });
    if (v.status === "on trip")
      return res.status(400).json({ message: "Vehicle is on a trip and cannot be deleted" });
    await v.deleteOne();
    res.json({ message: "Vehicle deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
