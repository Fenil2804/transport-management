import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { errMsg } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/register", form);
      login(data);
      navigate("/book");
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form className="card form narrow" onSubmit={submit}>
      <h2>Register</h2>
      {error && <p className="error">{error}</p>}
      <input name="name" placeholder="Full name" value={form.name} onChange={change} required />
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input name="phone" placeholder="Phone" value={form.phone} onChange={change} />
      <input name="password" type="password" placeholder="Password (min 6 chars)" minLength={6} value={form.password} onChange={change} required />
      <button className="btn">Create account</button>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
