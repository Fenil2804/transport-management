import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <Link to="/" className="brand">🚚 Goods Transport</Link>
      <div className="links">
        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
        {user?.role === "customer" && (
          <>
            <Link to="/book">Book Transport</Link>
            <Link to="/my-bookings">My Bookings</Link>
          </>
        )}
        {user?.role === "admin" && (
          <>
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/vehicles">Vehicles</Link>
            <Link to="/admin/bookings">Bookings</Link>
          </>
        )}
        {user && (
          <button
            className="btn small"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            Logout ({user.name})
          </button>
        )}
      </div>
    </nav>
  );
}
