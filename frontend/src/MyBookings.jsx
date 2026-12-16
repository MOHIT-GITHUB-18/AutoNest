
import { useState, useEffect } from "react";

function MyBookings() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/cars/my-bookings",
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
  }, []);

  return (
    <div>
      <h1>My Bookings</h1>

      {bookings.length === 0 ? (
        <p>You haven't booked any test drives yet.</p>
      ) : (
        bookings.map((booking, index) => (
          <div key={index}>
            <h2>{booking.carName}</h2>
            <p>Date: {new Date(booking.date).toLocaleDateString()}</p>
            <p>Status: {booking.status}</p>
          </div>
        ))
      )}
    </div>
  );
}

export default MyBookings;
