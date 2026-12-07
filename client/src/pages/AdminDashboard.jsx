import { useEffect, useState } from "react";
import api, { errMsg } from "../api.js";

export default function AdminDashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/stats").then((r) => setS(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  const cards = s && [
    ["Total Bookings", s.totalBookings],
    ["Pending", s.pending],
    ["In Transit", s.inTransit],
    ["Delivered", s.delivered],
    ["Total Vehicles", s.totalVehicles],
    ["Available Vehicles", s.availableVehicles],
  ];

  return (
    <div>
      <h2>Admin Dashboard</h2>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {cards?.map(([label, value]) => (
          <div className="card stat" key={label}>
            <h1>{value}</h1>
            <p>{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
