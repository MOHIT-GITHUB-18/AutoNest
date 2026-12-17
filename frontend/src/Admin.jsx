
import { useState, useEffect } from "react";
import "./App.css";

// Get authentication token
const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`
});

const initialCar = {
  brand: "",
  model: "",
  year: "",
  price: "",
  kilometers: "",
  fuelType: "",
  transmission: "",
  description: "",
  image: "",
  bodyType: "",
  color: "",
  owner: "",
  safety: [],
  features: []
};

function App() {
  const [car, setCar] = useState(initialCar);
  const [cars, setCars] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [bookings, setBookings] = useState([]);

  const [bookingToDelete, setBookingToDelete] = useState(null);
  const [carToDelete, setCarToDelete] = useState(null);

  const [deletingBooking, setDeletingBooking] = useState(false);
  const [deletingCar, setDeletingCar] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingCar, setSavingCar] = useState(false);

  const [notification, setNotification] = useState(null);

  // Show notification
  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
  };

  // Automatically hide notification
  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  // Fetch bookings
  const fetchBookings = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/cars/bookings", {
        headers: getAuthHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch bookings");
      }

      setBookings(Array.isArray(data) ? data : []);

    } catch (error) {
      console.log("Failed to fetch bookings", error);
      setBookings([]);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Fetch all cars
  const fetchCars = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/cars");
      const data = await response.json();

      setCars(Array.isArray(data) ? data : []);

    } catch (error) {
      console.log("Failed to fetch cars", error);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setCar({ ...car, [e.target.name]: e.target.value });
  };

  // Handle checkbox changes
  const handleCheckboxChange = (e, field) => {
    const { value, checked } = e.target;

    setCar((prev) => ({
      ...prev,
      [field]: checked
        ? [...prev[field], value]
        : prev[field].filter((item) => item !== value)
    }));
  };

  // Upload car image
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    setUploadingImage(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/cars/upload",
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed");
      }

      setCar((prev) => ({
        ...prev,
        image: data.imageUrl
      }));

      showNotification("Image uploaded successfully!");

    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  // Add or update car
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSavingCar(true);

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `http://localhost:5000/api/cars/${editingId}`
          : "http://localhost:5000/api/cars",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            ...getAuthHeaders(),
            "Content-Type": "application/json"
          },
          body: JSON.stringify(car)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      showNotification(
        isEditing
          ? "Car updated successfully!"
          : "Car added successfully!"
      );

      setCar(initialCar);
      setEditingId(null);
      fetchCars();

    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setSavingCar(false);
    }
  };

  // Edit car
  const handleEdit = (item) => {
    setEditingId(item._id);

    setCar({
      ...initialCar,
      ...item,
      safety: item.safety || [],
      features: item.features || []
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete car
  const handleDeleteCar = async () => {
    if (!carToDelete || deletingCar) return;

    setDeletingCar(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/cars/${carToDelete._id}`,
        {
          method: "DELETE",
          headers: getAuthHeaders()
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete car");
      }

      setCars((prev) =>
        prev.filter((item) => item._id !== carToDelete._id)
      );

      setCarToDelete(null);
      showNotification("Car deleted successfully!");

    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setDeletingCar(false);
    }
  };

  // Update booking status
  const updateBookingStatus = async (booking, status) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/cars/${booking.carId}/bookings/${booking.bookingId}`,
        {
          method: "PUT",
          headers: {
            ...getAuthHeaders(),
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update booking");
      }

      setBookings((prevBookings) =>
        prevBookings.map((item) =>
          item.bookingId === booking.bookingId
            ? { ...item, status }
            : item
        )
      );

      showNotification(data.message || `Booking ${status.toLowerCase()}!`);

    } catch (error) {
      showNotification(error.message, "error");
    }
  };

  // Permanently delete a booking
  const handleDeleteBooking = async () => {
    if (!bookingToDelete || deletingBooking) return;

    setDeletingBooking(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/cars/${bookingToDelete.carId}/bookings/${bookingToDelete.bookingId}`,
        {
          method: "DELETE",
          headers: getAuthHeaders()
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete booking");
      }

      setBookings((prevBookings) =>
        prevBookings.filter(
          (item) => item.bookingId !== bookingToDelete.bookingId
        )
      );

      setBookingToDelete(null);
      showNotification("Booking deleted successfully!");

    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setDeletingBooking(false);
    }
  };

  return (
    <div className="admin-container">

      {/* Notification */}
      {notification && (
        <div className={`admin-notification ${notification.type}`}>
          <span className="notification-icon">
            {notification.type === "success" ? "✓" : "!"}
          </span>

          <span>{notification.message}</span>

          <button
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}

      <h1>AutoNest Admin</h1>
      <h2>{editingId ? "Update Car" : "Add New Car"}</h2>

      <form className="car-form" onSubmit={handleSubmit}>
        <input name="brand" placeholder="Brand" value={car.brand} onChange={handleChange} required />

        <input name="model" placeholder="Model" value={car.model} onChange={handleChange} required />

        <input name="year" type="number" placeholder="Year" value={car.year} onChange={handleChange} required />

        <input name="price" type="number" placeholder="Price" value={car.price} onChange={handleChange} required />

        <input name="kilometers" type="number" placeholder="Kilometers" value={car.kilometers} onChange={handleChange} required />

        <select name="fuelType" value={car.fuelType} onChange={handleChange} required>
          <option value="">Select Fuel Type</option>
          <option value="Petrol">Petrol</option>
          <option value="Diesel">Diesel</option>
          <option value="Electric">Electric</option>
          <option value="CNG">CNG</option>
        </select>

        <select name="transmission" value={car.transmission} onChange={handleChange} required>
          <option value="">Select Transmission</option>
          <option value="Manual">Manual</option>
          <option value="Automatic">Automatic</option>
        </select>

        <select name="bodyType" value={car.bodyType} onChange={handleChange} required>
          <option value="">Select Body Type</option>
          <option value="Hatchback">Hatchback</option>
          <option value="Sedan">Sedan</option>
          <option value="SUV">SUV</option>
          <option value="MUV">MUV</option>
          <option value="Coupe">Coupe</option>
          <option value="Convertible">Convertible</option>
          <option value="Pickup Truck">Pickup Truck</option>
        </select>

        <input name="color" placeholder="Car Color" value={car.color} onChange={handleChange} required />

        <select name="owner" value={car.owner} onChange={handleChange} required>
          <option value="">Select Owner</option>
          <option value="1st Owner">1st Owner</option>
          <option value="2nd Owner">2nd Owner</option>
          <option value="3rd Owner">3rd Owner</option>
        </select>

        <div className="admin-options">
          <h3>Safety</h3>

          {["Airbags", "Fog Lamp", "Hill Hold Control"].map((item) => (
            <label key={item}>
              <input
                type="checkbox"
                value={item}
                checked={car.safety.includes(item)}
                onChange={(e) => handleCheckboxChange(e, "safety")}
              />
              {item}
            </label>
          ))}
        </div>

        <div className="admin-options">
          <h3>Features</h3>

          {[
            "Sunroof",
            "Wireless Phone Charging",
            "Air Quality Filter",
            "Touchscreen Infotainment",
            "Parking Sensors",
            "Rear Camera"
          ].map((item) => (
            <label key={item}>
              <input
                type="checkbox"
                value={item}
                checked={car.features.includes(item)}
                onChange={(e) => handleCheckboxChange(e, "features")}
              />
              {item}
            </label>
          ))}
        </div>

        <textarea
          name="description"
          placeholder="Car Description"
          value={car.description}
          onChange={handleChange}
        />

        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          disabled={uploadingImage}
        />

        {uploadingImage && (
          <p className="admin-loading-message">Uploading image...</p>
        )}

        <button type="submit" disabled={savingCar || uploadingImage}>
          {savingCar
            ? "Saving..."
            : editingId
              ? "Update Car"
              : "Add Car"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setCar(initialCar);
              setEditingId(null);
            }}
          >
            Cancel Edit
          </button>
        )}
      </form>

      <h2>All Cars ({cars.length})</h2>

      <div className="car-list">
        {cars.map((item) => (
          <div className="car-item" key={item._id}>
            <h3>{item.brand} {item.model}</h3>
            <p>Year: {item.year}</p>
            <p>Price: ₹{item.price}</p>
            <p>Kilometers: {item.kilometers}</p>
            <p>Body Type: {item.bodyType || "Not specified"}</p>
            <p>Color: {item.color || "Not specified"}</p>
            <p>Owner: {item.owner || "Not specified"}</p>

            <button onClick={() => handleEdit(item)}>Edit</button>

            <button
              className="car-delete-btn"
              onClick={() => setCarToDelete(item)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      <div className="bookings-section">
        <h2>Test Drive Bookings ({bookings.length})</h2>

        {bookings.length === 0 ? (
          <p className="no-bookings">No bookings yet.</p>
        ) : (
          <div className="bookings-grid">
            {bookings.map((booking) => (
              <div className="booking-card" key={booking.bookingId}>
                <button
                  type="button"
                  className="booking-delete-btn"
                  onClick={() => setBookingToDelete(booking)}
                  title="Delete booking"
                  aria-label="Delete booking"
                >
                  ×
                </button>

                <div className="booking-header">
                  <h3>{booking.carName}</h3>
                  <span className={`booking-status ${booking.status?.toLowerCase()}`}>
                    {booking.status}
                  </span>
                </div>

                <div className="booking-details">
                  <p><strong>Customer:</strong> {booking.customerName}</p>
                  <p><strong>Phone:</strong> {booking.phone}</p>
                  <p>
                    <strong>Test Drive Date:</strong>{" "}
                    {new Date(booking.date).toLocaleDateString()}
                  </p>
                </div>

                <div className="booking-actions">
                  <button
                    className="confirm-btn"
                    disabled={booking.status === "Confirmed"}
                    onClick={() => updateBookingStatus(booking, "Confirmed")}
                  >
                    Confirm
                  </button>

                  <button
                    className="cancel-btn"
                    disabled={booking.status === "Cancelled"}
                    onClick={() => updateBookingStatus(booking, "Cancelled")}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Car Confirmation */}
      {carToDelete && (
        <div className="booking-modal-overlay">
          <div className="booking-delete-modal">
            <h2>Delete Car?</h2>

            <p>
              Are you sure you want to permanently delete{" "}
              <strong>{carToDelete.brand} {carToDelete.model}</strong>?
            </p>

            <div className="booking-modal-actions">
              <button
                type="button"
                className="booking-modal-cancel"
                onClick={() => setCarToDelete(null)}
                disabled={deletingCar}
              >
                Keep Car
              </button>

              <button
                type="button"
                className="booking-modal-delete"
                onClick={handleDeleteCar}
                disabled={deletingCar}
              >
                {deletingCar ? "Deleting..." : "Delete Car"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Booking Confirmation */}
      {bookingToDelete && (
        <div className="booking-modal-overlay">
          <div className="booking-delete-modal">
            <h2>Delete Booking?</h2>

            <p>
              Are you sure you want to permanently delete the test drive
              booking for <strong>{bookingToDelete.carName}</strong>?
            </p>

            <div className="booking-modal-actions">
              <button
                type="button"
                className="booking-modal-cancel"
                onClick={() => setBookingToDelete(null)}
                disabled={deletingBooking}
              >
                Keep Booking
              </button>

              <button
                type="button"
                className="booking-modal-delete"
                onClick={handleDeleteBooking}
                disabled={deletingBooking}
              >
                {deletingBooking ? "Deleting..." : "Delete Booking"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
