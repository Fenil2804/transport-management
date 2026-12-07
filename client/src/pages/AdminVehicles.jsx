import { useEffect, useState } from "react";
import api, { errMsg } from "../api.js";

const empty = { vehicleNo: "", type: "", capacityKg: "", ratePerKm: "" };

export default function AdminVehicles() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = () =>
    api.get("/vehicles").then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editId) await api.put(`/vehicles/${editId}`, form);
      else await api.post("/vehicles", form);
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const edit = (v) => {
    setEditId(v._id);
    setForm({ vehicleNo: v.vehicleNo, type: v.type, capacityKg: v.capacityKg, ratePerKm: v.ratePerKm });
    window.scrollTo(0, 0);
  };

  const remove = async (id) => {
    if (!confirm("Delete this vehicle?")) return;
    try {
      await api.delete(`/vehicles/${id}`);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div>
      <h2>Vehicles</h2>
      {error && <p className="error">{error}</p>}
      <form className="card form" onSubmit={submit}>
        <h3>{editId ? "Edit Vehicle" : "Add Vehicle"}</h3>
        <input name="vehicleNo" placeholder="Vehicle number (e.g. GJ01AB1234)" value={form.vehicleNo} onChange={change} required />
        <input name="type" list="vtypes" placeholder="Type (Mini Truck, Pickup, 6-Wheeler...)" value={form.type} onChange={change} required />
        <datalist id="vtypes">
          <option>Mini Truck</option>
          <option>Pickup</option>
          <option>Tempo</option>
          <option>6-Wheeler</option>
          <option>Container</option>
        </datalist>
        <input name="capacityKg" type="number" min="1" placeholder="Capacity (kg)" value={form.capacityKg} onChange={change} required />
        <input name="ratePerKm" type="number" min="1" placeholder="Rate per km (₹)" value={form.ratePerKm} onChange={change} required />
        <div className="row">
          <button className="btn">{editId ? "Update" : "Add"}</button>
          {editId && (
            <button type="button" className="btn outline" onClick={() => { setEditId(null); setForm(empty); }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Vehicle No</th><th>Type</th><th>Capacity (kg)</th><th>Rate/km</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {list.map((v) => (
              <tr key={v._id}>
                <td>{v.vehicleNo}</td>
                <td>{v.type}</td>
                <td>{v.capacityKg}</td>
                <td>₹{v.ratePerKm}</td>
                <td><span className={`badge ${v.status === "available" ? "Delivered" : "InTransit"}`}>{v.status}</span></td>
                <td className="row">
                  <button className="btn small" onClick={() => edit(v)}>Edit</button>
                  <button className="btn small danger" onClick={() => remove(v._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan="6">No vehicles yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
