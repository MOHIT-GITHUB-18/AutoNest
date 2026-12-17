
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Home.css";

function Navbar() {
  const location = useLocation();

  const [loggedUser, setLoggedUser] = useState(
    JSON.parse(localStorage.getItem("user"))
  );

  useEffect(() => {
    setLoggedUser(JSON.parse(localStorage.getItem("user")));
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setLoggedUser(null);
  };

  return (
    <nav className="marketplace-navbar">
      <Link to="/" className="marketplace-logo">
        AutoNest
      </Link>

      <div className="marketplace-nav-links">
        <Link to="/">Home</Link>
        <Link to="/#cars">Explore Cars</Link>
        <Link to="/wishlist">My Wishlist</Link>
        <Link to="/my-bookings">My Bookings</Link>
        <Link to="/admin">Admin</Link>
      </div>

      <div className="marketplace-account">
        {loggedUser ? (
          <>
            <span>Welcome, {loggedUser.name}</span>
            <Link to="/profile">
              My Profile
            </Link>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Signup</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
