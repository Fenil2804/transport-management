import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="hero">
      <h1>Goods Transport Management System</h1>
      <p>Book a vehicle to move your goods. Fast, simple and trackable.</p>
      {!user && (
        <div className="row center">
          <Link className="btn" to="/register">Get Started</Link>
          <Link className="btn outline" to="/login">Login</Link>
        </div>
      )}
      {user?.role === "customer" && <Link className="btn" to="/book">Book Transport</Link>}
      {user?.role === "admin" && <Link className="btn" to="/admin">Go to Dashboard</Link>}
    </div>
  );
}
