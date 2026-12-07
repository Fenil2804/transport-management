import { useEffect, useState } from "react";
import api, { errMsg } from "../api.js";

export default function MyBookings() {
  const [list, setList] = useState([]);
  const [error, setError] = useState("");

  const load = () =>
    api.get("/bookings/my").then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!confirm("Cancel this booking?")) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div>
      <h2>My Bookings</h2>
      {error && <p className="error">{error}</p>}
      {list.length === 0 && <p>No bookings yet.</p>}
      {list.map((b) => (
        <div className="card" key={b._id}>
          <div className="row between">
            <b>{b.pickup} → {b.drop}</b>
            <span className={`badge ${b.status.replace(" ", "")}`}>{b.status}</span>
          </div>
          <p>Date: {new Date(b.date).toLocaleDateString()} | Goods: {b.goodsType || "-"} ({b.weightKg} kg) | {b.vehicleType} | {b.distanceKm} km</p>
          <p>Fare: <b>₹{b.fare}</b></p>
          {b.vehicle && (
            <p>Vehicle: {b.vehicle.vehicleNo} ({b.vehicle.type}) | Driver: {b.driverName} {b.driverPhone && `(${b.driverPhone})`}</p>
          )}
          {b.status === "Pending" && (
            <button className="btn small danger" onClick={() => cancel(b._id)}>Cancel</button>
          )}
        </div>
      ))}
    </div>
  );
}
