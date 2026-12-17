
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./CarDetails.css";
import { API_URL } from "./config";

function CarDetails() {
  const { id } = useParams();

  const [car, setCar] = useState(null);

  const [booking, setBooking] = useState({
    customerName: "",
    phone: "",
    date: ""
  });

  const [notification, setNotification] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
  };

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const response = await fetch(`${API_URL}/api/cars/${id}`);
        const data = await response.json();
        setCar(data);
      } catch (error) {
        console.error("Failed to fetch car:", error);
      }
    };

    fetchCar();
  }, [id]);

  const handleBooking = async (e) => {
    e.preventDefault();

    if (bookingLoading) return;

    if (!localStorage.getItem("token")) {
      showNotification("Please login first to book a test drive.", "error");
      return;
    }

    setBookingLoading(true);
    setNotification(null);

    try {
      const response = await fetch(
        `${API_URL}/api/cars/${id}/book`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify(booking)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      showNotification("Test drive booked successfully!");

      setBooking({
        customerName: "",
        phone: "",
        date: ""
      });

    } catch (error) {
      showNotification(
        error.message || "Something went wrong.",
        "error"
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const handleWishlist = async () => {
    if (wishlistLoading) return;

    const token = localStorage.getItem("token");

    if (!token) {
      showNotification("Please login first!", "error");
      return;
    }

    setWishlistLoading(true);
    setNotification(null);

    try {
      const response = await fetch(
        `${API_URL}/api/users/wishlist/${id}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      showNotification(data.message);

    } catch (error) {
      showNotification(
        error.message || "Something went wrong.",
        "error"
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  const getColorCode = (color) => {
    const colors = {
      black: "#000000",
      white: "#ffffff",
      red: "#dc2626",
      blue: "#2563eb",
      silver: "#c0c0c0",
      grey: "#808080",
      gray: "#808080",
      green: "#16a34a",
      yellow: "#eab308",
      orange: "#f97316",
      brown: "#8b4513",
      maroon: "#800000",
      purple: "#9333ea",
      gold: "#d4af37",
      "pearl white": "#f5f5f0",
      "midnight blue": "#191970"
    };

    return colors[color?.toLowerCase()] || "#cccccc";
  };

  if (!car) {
    return (
      <div className="details-loading">
        Loading car details...
      </div>
    );
  }

  return (
    <div className="details-page">

      {notification && (
        <div className={`details-notification ${notification.type}`}>
          <span className="notification-icon">
            {notification.type === "success" ? "✓" : "!"}
          </span>

          <p>{notification.message}</p>

          <button
            type="button"
            onClick={() => setNotification(null)}
          >
            ×
          </button>
        </div>
      )}

      <div className="details-container">

        {/* Single Car Image */}
        <div className="details-image-wrapper">
          <img
            className="details-image"
            src={car.image}
            alt={car.model}
          />
        </div>

        <div className="details-info">

          {/* Car Heading */}
          <div className="details-heading">
            <div>
              <h1>{car.year} {car.brand} {car.model}</h1>
              <p className="details-subtitle">
                {car.kilometers?.toLocaleString("en-IN")} km
                {" · "}{car.fuelType}
                {" · "}{car.transmission}
              </p>
            </div>

            <button
              className="details-wishlist-button"
              onClick={handleWishlist}
              disabled={wishlistLoading}
              aria-label="Add to wishlist"
              title="Save to wishlist"
            >
              {wishlistLoading ? "..." : "♡"}
            </button>
          </div>

          {/* Price */}
          <div className="details-price-section">
            <h2 className="details-price">
              ₹{Number(car.price).toLocaleString("en-IN")}
            </h2>
            <span>Listed price</span>
          </div>

          {/* Specifications */}
          <div className="details-section">
            <h3>Car Overview</h3>

            <div className="details-specs">
              <div className="details-spec-item">
                <span>Year</span>
                <strong>{car.year}</strong>
              </div>

              <div className="details-spec-item">
                <span>Kilometers</span>
                <strong>{Number(car.kilometers).toLocaleString("en-IN")} km</strong>
              </div>

              <div className="details-spec-item">
                <span>Fuel</span>
                <strong>{car.fuelType}</strong>
              </div>

              <div className="details-spec-item">
                <span>Transmission</span>
                <strong>{car.transmission}</strong>
              </div>

              <div className="details-spec-item">
                <span>Body Type</span>
                <strong>{car.bodyType || "Not specified"}</strong>
              </div>

              <div className="details-spec-item">
                <span>Ownership</span>
                <strong>{car.owner || "Not specified"}</strong>
              </div>
            </div>
          </div>

          {/* Color */}
          <div className="details-section details-color-section">
            <h3>Color</h3>

            {car.color ? (
              <div className="car-color-details">
                <span
                  className="car-color-circle"
                  style={{
                    backgroundColor: getColorCode(car.color)
                  }}
                />
                <strong>{car.color}</strong>
              </div>
            ) : (
              <p className="details-muted">Not specified</p>
            )}
          </div>

          {/* Safety */}
          <div className="details-section">
            <h3>Safety</h3>

            {car.safety?.length > 0 ? (
              <ul className="car-feature-list">
                {car.safety.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="details-muted">Not specified</p>
            )}
          </div>

          {/* Features */}
          <div className="details-section">
            <h3>Features</h3>

            {car.features?.length > 0 ? (
              <ul className="car-feature-list">
                {car.features.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="details-muted">Not specified</p>
            )}
          </div>

          {/* Description */}
          <div className="details-section">
            <h3>Description</h3>
            <p className="details-description">
              {car.description || "No description available."}
            </p>
          </div>

          {/* Booking */}
          <div className="details-booking-section">
            <h3>Book Your Test Drive</h3>
            <p>Interested in this car? Schedule a test drive with us.</p>

            <form onSubmit={handleBooking} className="booking-form">

              <input
                type="text"
                placeholder="Your Name"
                value={booking.customerName}
                onChange={(e) =>
                  setBooking({
                    ...booking,
                    customerName: e.target.value
                  })
                }
                required
              />

              <input
                type="tel"
                placeholder="Phone Number"
                value={booking.phone}
                onChange={(e) =>
                  setBooking({
                    ...booking,
                    phone: e.target.value
                  })
                }
                required
              />

              <input
                type="date"
                value={booking.date}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) =>
                  setBooking({
                    ...booking,
                    date: e.target.value
                  })
                }
                required
              />

              <button type="submit" disabled={bookingLoading}>
                {bookingLoading ? "Booking..." : "Book Test Drive"}
              </button>

            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

export default CarDetails;
