
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Home.css";

function Navbar() {
  const location = useLocation();

  const [loggedUser, setLoggedUser] = useState(
    JSON.parse(localStorage.getItem("user"))
  );

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setLoggedUser(JSON.parse(localStorage.getItem("user")));
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
  document.body.style.overflow = menuOpen ? "hidden" : "auto";

  return () => {
    document.body.style.overflow = "auto";
  };
}, [menuOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setLoggedUser(null);
    setMenuOpen(false);
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <nav className="marketplace-navbar">

        <Link to="/" className="marketplace-logo" onClick={closeMenu}>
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
              <Link to="/profile">My Profile</Link>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Signup</Link>
            </>
          )}
        </div>

        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          ☰
        </button>

      </nav>

      {menuOpen && (
        <div
          className="mobile-menu-overlay"
          onClick={closeMenu}
        />
      )}

      <aside className={`mobile-sidebar ${menuOpen ? "open" : ""}`}>

        <div className="mobile-sidebar-header">
          <h2>AutoNest</h2>
          <button onClick={closeMenu}>✕</button>
        </div>

        {loggedUser && (
          <div className="mobile-user-info">
            <strong>Welcome, {loggedUser.name}</strong>
            <span>Manage your account</span>
          </div>
        )}

        <div className="mobile-sidebar-links">
          <Link to="/" onClick={closeMenu}>Home</Link>
          <Link to="/#cars" onClick={closeMenu}>Explore Cars</Link>
          <Link to="/wishlist" onClick={closeMenu}>My Wishlist</Link>
          <Link to="/my-bookings" onClick={closeMenu}>My Bookings</Link>
          <Link to="/admin" onClick={closeMenu}>Admin</Link>

          {loggedUser && (
            <Link to="/profile" onClick={closeMenu}>My Profile</Link>
          )}
        </div>

        <div className="mobile-sidebar-account">
          {loggedUser ? (
            <button onClick={handleLogout}>Logout</button>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>Login</Link>
              <Link to="/signup" onClick={closeMenu}>Create Account</Link>
            </>
          )}
        </div>

      </aside>
    </>
  );
}

export default Navbar;
