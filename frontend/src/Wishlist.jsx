
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Wishlist.css";
import { API_URL } from "./config";

function Wishlist() {
  const [cars, setCars] = useState([]);
  const [isLoggedIn] = useState(Boolean(localStorage.getItem("token")));
  const [notification, setNotification] = useState(null);
  const [removingCar, setRemovingCar] = useState(null);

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
    if (!isLoggedIn) return;

    const fetchWishlist = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/users/wishlist`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`
            }
          }
        );

        const data = await response.json();
        setCars(data);
      } catch (error) {
        console.error("Failed to fetch wishlist:", error);
      }
    };

    fetchWishlist();
  }, [isLoggedIn]);

  const handleRemove = async (carId) => {
    if (removingCar) return;

    setRemovingCar(carId);
    setNotification(null);

    try {
      const response = await fetch(
        `${API_URL}/api/users/wishlist/${carId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setCars((previous) =>
        previous.filter((item) => item._id !== carId)
      );

      showNotification(data.message);

    } catch (error) {
      showNotification(
        error.message || "Something went wrong",
        "error"
      );
    } finally {
      setRemovingCar(null);
    }
  };

  // Login required screen
  if (!isLoggedIn) {
    return (
      <div className="access-required-page">
        <div className="access-required-card">
          <div className="access-required-icon">♡</div>
          <h1>Login Required</h1>
          <p>
            Please log in to access your wishlist and view your saved cars.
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
    <div className="wishlist-page">

      {notification && (
        <div className={`wishlist-notification ${notification.type}`}>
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

      <div className="wishlist-container">

        <div className="wishlist-heading">
          <div>
            <h1>My Wishlist</h1>
            <p>Your saved cars, all in one place.</p>
          </div>

          <span>{cars.length} Saved Cars</span>
        </div>

        {cars.length === 0 ? (
          <div className="wishlist-empty">
            <h2>Your wishlist is empty</h2>
            <p>You haven't saved any cars yet.</p>
            <Link to="/" className="wishlist-explore-button">
              Explore Cars
            </Link>
          </div>
        ) : (
          <div className="wishlist-grid">
            {cars.map((car) => (
              <div className="wishlist-card" key={car._id}>

                <div className="wishlist-image">
                  <img
                    src={car.image}
                    alt={`${car.brand} ${car.model}`}
                  />
                </div>

                <div className="wishlist-card-info">

                  <div className="wishlist-title-price">
                    <h3>{car.year} {car.brand} {car.model}</h3>
                    <h3>₹{car.price.toLocaleString("en-IN")}</h3>
                  </div>

                  <p className="wishlist-fuel">
                    {car.fuelType} | {car.transmission}
                  </p>

                  <div className="wishlist-meta">
                    <span>
                      {car.kilometers.toLocaleString("en-IN")} km
                    </span>
                    <span>{car.bodyType || "Car"}</span>
                    <span>{car.owner || "Owner N/A"}</span>
                  </div>

                  <div className="wishlist-actions">
                    <Link
                      to={`/car/${car._id}`}
                      className="wishlist-details-button"
                    >
                      View Details
                    </Link>

                    <button
                      className="wishlist-remove-button"
                      onClick={() => handleRemove(car._id)}
                      disabled={removingCar !== null}
                    >
                      {removingCar === car._id ? "Removing..." : "Remove"}
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default Wishlist;
