
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./CarDetails.css";

function CarDetails() {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [booking, setBooking] = useState({
    customerName: "",
    phone: "",
    date: ""
  });

  useEffect(() => {
    const fetchCar = async () => {
      const response = await fetch(`http://localhost:5000/api/cars/${id}`);
      const data = await response.json();
      setCar(data);
    };

    fetchCar();
  }, [id]);

  if (!car) {
    return <h2>Loading car details...</h2>;
  }

  const handleBooking = async (e) => {
    e.preventDefault();

    if (!localStorage.getItem("token")) {
      alert("Please login first to book a test drive.");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/cars/${id}/book`,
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

      alert("Test drive booked successfully!");

      setBooking({
        customerName: "",
        phone: "",
        date: ""
      });

    } catch (error) {
      alert(error.message);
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

  return (
    <div className="details-page">
      <div className="details-container">
        <img
          className="details-image"
          src={car.image}
          alt={car.model}
        />

        <div className="details-info">
          <h1>{car.brand} {car.model}</h1>

          <h2 className="details-price">
            ₹{car.price.toLocaleString("en-IN")}
          </h2>

          <div className="details-specs">
            <p>Year: {car.year}</p>
            <p>Kilometers: {car.kilometers} km</p>
            <p>Fuel: {car.fuelType}</p>
            <p>Transmission: {car.transmission}</p>
            <p>Body Type: {car.bodyType || "Not specified"}</p>
            <p>Ownership: {car.owner || "Not specified"}</p>

            <div className="car-color-details">
              <strong>Color:</strong>
              {car.color ? (
                <span className="car-color-item">
                  <span
                    className="car-color-circle"
                    style={{
                      backgroundColor: getColorCode(car.color),
                      border: "1px solid #6d6d6d"
                    }}
                  />
                  
                </span>
              ) : (
                " Not specified"
              )}
            </div>
          </div>

          <h3>Safety</h3>
          {car.safety?.length > 0 ? (
            <ul className="car-feature-list">
              {car.safety.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : (
            <p>Not specified</p>
          )}

          <h3>Features</h3>
          {car.features?.length > 0 ? (
            <ul className="car-feature-list">
              {car.features.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : (
            <p>Not specified</p>
          )}

          <h3>Description</h3>
          <p className="details-description">{car.description}</p>

          <h3>Book a Test Drive</h3>

          <form onSubmit={handleBooking} className="booking-form">
            <input
              type="text"
              placeholder="Your Name"
              value={booking.customerName}
              onChange={(e) =>
                setBooking({ ...booking, customerName: e.target.value })
              }
              required
            />

            <input
              type="tel"
              placeholder="Phone Number"
              value={booking.phone}
              onChange={(e) =>
                setBooking({ ...booking, phone: e.target.value })
              }
              required
            />

            <input
              type="date"
              value={booking.date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) =>
                setBooking({ ...booking, date: e.target.value })
              }
              required
            />

            <button type="submit">Book Test Drive</button>
          </form>

        </div>
      </div>
    </div>
  );
}

export default CarDetails;
