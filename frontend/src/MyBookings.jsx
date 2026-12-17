
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./MyBookings.css";
import { API_URL } from "./config";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [isLoggedIn] = useState(Boolean(localStorage.getItem("token")));

  useEffect(() => {
    if (!isLoggedIn) return;

    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          `${API_URL}/api/cars/my-bookings`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();
        setBookings(data);
      } catch (error) {
        console.log("Failed to fetch bookings", error);
      }
    };

    fetchBookings();
  }, [isLoggedIn]);

  // Login required screen
  if (!isLoggedIn) {
    return (
      <div className="access-required-page">
        <div className="access-required-card">
          <div className="access-required-icon">↗</div>
          <h1>Login Required</h1>
          <p>
            Please log in to view your test drive bookings and track their status.
          </p>

          <div className="access-required-actions">
            <Link to="/login" className="access-login-button">
              Login
            </Link>

            <Link to="/signup" className="access-signup-button">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-container">

        <div className="my-bookings-heading">
          <div>
            <h1>My Bookings</h1>
            <p>Track and manage your test drive bookings.</p>
          </div>

          <span>{bookings.length} Total Bookings</span>
        </div>

        {bookings.length === 0 ? (
          <div className="bookings-empty">
            <h2>No bookings yet</h2>
            <p>You haven't booked any test drives yet.</p>
            <Link to="/" className="bookings-explore-button">
              Explore Cars
            </Link>
          </div>
        ) : (
          <div className="bookings-grid">
            {bookings.map((booking, index) => (
              <div className="booking-card" key={booking._id || index}>

                <div className="booking-card-top">
                  <div>
                    <span className="booking-label">TEST DRIVE</span>
                    <h2>{booking.carName}</h2>
                  </div>

                  <span
                    className={`booking-status ${booking.status?.toLowerCase()}`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="booking-date">
                  <span>Booking Date</span>
                  <strong>
                    {new Date(booking.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    })}
                  </strong>
                </div>

                <div className="booking-card-footer">
                  <span>Booking #{index + 1}</span>
                  <Link to="/" className="booking-browse-link">
                    Browse Cars
                  </Link>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default MyBookings;
