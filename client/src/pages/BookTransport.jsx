import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errMsg } from "../api.js";

export default function BookTransport() {
  const [types, setTypes] = useState([]);
  const [form, setForm] = useState({
    pickup: "", drop: "", date: "", goodsType: "", weightKg: "", vehicleType: "", distanceKm: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/vehicles/types").then((r) => setTypes(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const selected = types.find((t) => t.type === form.vehicleType);
  const estimate = selected && form.distanceKm > 0 ? Math.round(form.distanceKm * selected.ratePerKm) : null;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/bookings", form);
      navigate("/my-bookings");
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>Book Transport</h2>
      {error && <p className="error">{error}</p>}
      {types.length === 0 && <p>No vehicles available yet. Please check back later.</p>}
      <input name="pickup" placeholder="Pickup address" value={form.pickup} onChange={change} required />
      <input name="drop" placeholder="Drop address" value={form.drop} onChange={change} required />
      <input name="date" type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={change} required />
      <input name="goodsType" placeholder="Goods type (e.g. furniture, food)" value={form.goodsType} onChange={change} />
      <input name="weightKg" type="number" min="1" placeholder="Weight (kg)" value={form.weightKg} onChange={change} required />
      <select name="vehicleType" value={form.vehicleType} onChange={change} required>
        <option value="">Select vehicle type</option>
        {types.map((t) => (
          <option key={t.type} value={t.type}>
            {t.type} (up to {t.maxCapacityKg} kg, from ₹{t.ratePerKm}/km)
          </option>
        ))}
      </select>
      <input name="distanceKm" type="number" min="1" placeholder="Approx. distance (km)" value={form.distanceKm} onChange={change} required />
      {estimate !== null && <p className="estimate">Estimated fare: <b>₹{estimate}</b></p>}
      <button className="btn" disabled={types.length === 0}>Confirm Booking</button>
    </form>
  );
}
