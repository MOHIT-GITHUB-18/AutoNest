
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
    if (!localStorage.getItem("token")) {
      alert("Please login first to book a test drive.");
      return;
    }
    e.preventDefault();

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
          </div>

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
