
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [car, setCar] = useState({
    brand: "",
    model: "",
    year: "",
    price: "",
    kilometers: "",
    fuelType: "",
    transmission: "",
    description: "",
    image: ""
  });

  const [cars, setCars] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/cars/bookings");
        const data = await response.json();
        setBookings(data);
      } catch (error) {
        console.log("Failed to fetch bookings", error);
      }
    };

    fetchBookings();
  }, []);

  // Fetch all cars
  const fetchCars = async () => {
    const response = await fetch("http://localhost:5000/api/cars");
    const data = await response.json();
    setCars(data);
  };

  useEffect(() => {
    fetchCars();
  }, []);

  const handleChange = (e) => {
    setCar({ ...car, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch(
        "http://localhost:5000/api/cars/upload",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setCar((prev) => ({
        ...prev,
        image: data.imageUrl
      }));

      alert("Image uploaded successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `http://localhost:5000/api/cars/${editingId}`
          : "http://localhost:5000/api/cars",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(car)
        }
      );

      if (!response.ok) {
        throw new Error("Operation failed");
      }

      alert(isEditing ? "Car updated successfully!" : "Car added successfully!");

      setCar({
        brand: "",
        model: "",
        year: "",
        price: "",
        kilometers: "",
        fuelType: "",
        transmission: "",
        description: "",
        image: ""
      });

      setEditingId(null);
      fetchCars();

    } catch (error) {
      alert(error.message);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setCar({
      brand: item.brand,
      model: item.model,
      year: item.year,
      price: item.price,
      kilometers: item.kilometers,
      fuelType: item.fuelType,
      transmission: item.transmission,
      description: item.description,
      image: item.image
    });
  };

  // Delete a car
  const handleDelete = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/cars/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Failed to delete car");
      }

      alert("Car deleted successfully!");
      fetchCars();
    } catch (error) {
      alert(error.message);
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
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert(data.message);

        setBookings((prevBookings) =>
          prevBookings.map((item) =>
            item.bookingId === booking.bookingId
              ? { ...item, status }
              : item
          )
        );
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert("Failed to update booking status");
    }
  };

  return (
    <div className="admin-container">
      <h1>AutoNest Admin</h1>
      <h2>Add New Car</h2>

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

        <textarea name="description" placeholder="Car Description" value={car.description} onChange={handleChange} />

        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
        />

        <button type="submit">
          {editingId ? "Update Car" : "Add Car"}
        </button>
      </form>

      <h2>All Cars ({cars.length})</h2>

      <div className="car-list">
        {cars.map((item) => (
          <div className="car-item" key={item._id}>
            <h3>{item.brand} {item.model}</h3>
            <p>Year: {item.year}</p>
            <p>Price: ₹{item.price}</p>
            <p>Kilometers: {item.kilometers}</p>

            <button onClick={() => handleEdit(item)}>
              Edit
            </button>

            <button onClick={() => handleDelete(item._id)}>
              Delete
            </button>
          </div>
        ))}
      </div>

      <h2>Test Drive Bookings</h2>

      {bookings.length === 0 ? (
        <p>No bookings yet.</p>
      ) : (
        bookings.map((booking, index) => (
          <div key={index}>
            <h3>{booking.carName}</h3>
            <p>Customer: {booking.customerName}</p>
            <p>Phone: {booking.phone}</p>
            <p>Date: {new Date(booking.date).toLocaleDateString()}</p>
            <p>Status: {booking.status}</p>

            <button onClick={() => updateBookingStatus(booking, "Confirmed")}>
              Confirm
            </button>

            <button onClick={() => updateBookingStatus(booking, "Cancelled")}>
              Cancel
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default App;
