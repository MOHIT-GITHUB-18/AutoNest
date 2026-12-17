
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Profile.css";

function Profile() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) {
    return (
      <div className="profile-page">
        <div className="profile-empty">
          <h2>Please login to view your profile.</h2>
          <Link to="/login" className="profile-login-button">
            Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        <div className="profile-heading">
          <h1>My Profile</h1>
          <p>Manage your account information.</p>
        </div>

        <div className="profile-card">

          <div className="profile-top">
            <div className="profile-avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <h2>{user.name}</h2>
              <p>{user.email}</p>
            </div>
          </div>

          <div className="profile-divider"></div>

          <h3>Personal Information</h3>

          <div className="profile-details">
            <div className="profile-detail-item">
              <span>Full Name</span>
              <strong>{user.name}</strong>
            </div>

            <div className="profile-detail-item">
              <span>Email Address</span>
              <strong>{user.email}</strong>
            </div>
          </div>

          <div className="profile-divider"></div>

          <div className="profile-actions">
            <Link to="/my-bookings" className="profile-bookings-button">
              My Bookings
            </Link>

            <Link to="/wishlist" className="profile-wishlist-button">
              My Wishlist
            </Link>

            <button
              onClick={() => setShowLogoutModal(true)}
              className="profile-logout-button"
            >
              Logout
            </button>
          </div>

        </div>
      </div>
      {showLogoutModal && (
        <div className="logout-modal-overlay">
          <div className="logout-modal">
            <h2>Logout Confirmation</h2>
            <p>Are you sure you want to logout from your account?</p>

            <div className="logout-modal-actions">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="logout-cancel-button"
              >
                Cancel
              </button>

              <button
                onClick={handleLogout}
                className="logout-confirm-button"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
