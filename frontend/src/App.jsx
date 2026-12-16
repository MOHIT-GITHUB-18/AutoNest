
import { useState } from "react";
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

  const handleChange = (e) => {
    setCar({ ...car, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:5000/api/cars", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(car)
      });

      if (!response.ok) {
        throw new Error("Failed to add car");
      }

      alert("Car added successfully!");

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

    } catch (error) {
      alert(error.message);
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

        <input name="image" placeholder="Image URL (temporary)" value={car.image} onChange={handleChange} />

        <button type="submit">Add Car</button>
      </form>
    </div>
  );
}

export default App;
