import { useEffect, useState } from "react";
import api, { errMsg } from "../api.js";

function AssignForm({ booking, vehicles, onDone, onError }) {
  const [vehicleId, setVehicleId] = useState("");
  const [driverName, setDriverName] = useState("");
  const [driverPhone, setDriverPhone] = useState("");

  // only available vehicles that can carry the weight
  const options = vehicles.filter(
    (v) => v.status === "available" && v.capacityKg >= booking.weightKg
  );

  const assign = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/bookings/${booking._id}/assign`, { vehicleId, driverName, driverPhone });
      onDone();
    } catch (err) {
      onError(errMsg(err));
    }
  };

  return (
    <form className="row wrap" onSubmit={assign}>
      <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} required>
        <option value="">Select vehicle</option>
        {options.map((v) => (
          <option key={v._id} value={v._id}>
            {v.vehicleNo} - {v.type} ({v.capacityKg} kg)
          </option>
        ))}
      </select>
      <input placeholder="Driver name" value={driverName} onChange={(e) => setDriverName(e.target.value)} required />
      <input placeholder="Driver phone" value={driverPhone} onChange={(e) => setDriverPhone(e.target.value)} />
      <button className="btn small">Approve & Assign</button>
    </form>
  );
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [error, setError] = useState("");

  const load = () => {
    api.get("/bookings").then((r) => setBookings(r.data)).catch((e) => setError(errMsg(e)));
    api.get("/vehicles").then((r) => setVehicles(r.data)).catch((e) => setError(errMsg(e)));
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    setError("");
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div>
      <h2>All Bookings</h2>
      {error && <p className="error">{error}</p>}
      {bookings.length === 0 && <p>No bookings yet.</p>}
      {bookings.map((b) => (
        <div className="card" key={b._id}>
          <div className="row between">
            <b>{b.pickup} → {b.drop}</b>
            <span className={`badge ${b.status.replace(" ", "")}`}>{b.status}</span>
          </div>
          <p>Customer: {b.customer?.name} ({b.customer?.phone || b.customer?.email})</p>
          <p>
            {new Date(b.date).toLocaleDateString()} | {b.goodsType || "-"} ({b.weightKg} kg) | {b.vehicleType} | {b.distanceKm} km | Fare: <b>₹{b.fare}</b>
          </p>
          {b.vehicle && (
            <p>Assigned: {b.vehicle.vehicleNo} ({b.vehicle.type}) | Driver: {b.driverName} {b.driverPhone && `(${b.driverPhone})`}</p>
          )}

          {b.status === "Pending" && (
            <>
              <AssignForm booking={b} vehicles={vehicles} onDone={load} onError={setError} />
              <button className="btn small danger" style={{ marginTop: 8 }} onClick={() => setStatus(b._id, "Rejected")}>
                Reject
              </button>
            </>
          )}
          {b.status === "Approved" && (
            <button className="btn small" onClick={() => setStatus(b._id, "In Transit")}>Mark In Transit</button>
          )}
          {b.status === "In Transit" && (
            <button className="btn small" onClick={() => setStatus(b._id, "Delivered")}>Mark Delivered</button>
          )}
        </div>
      ))}
    </div>
  );
}
