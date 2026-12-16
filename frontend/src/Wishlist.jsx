import { useState, useEffect } from "react";

function Wishlist() {
  const [cars, setCars] = useState([]);

  useEffect(() => {
    const fetchWishlist = async () => {
      const response = await fetch(
        "http://localhost:5000/api/users/wishlist",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      const data = await response.json();
      setCars(data);
    };

    fetchWishlist();
  }, []);

  return (
    <div>
      <h1>My Wishlist</h1>

      {cars.map((car) => (
        <div key={car._id}>
          <h2>{car.brand} {car.model}</h2>
          <p>₹{car.price.toLocaleString("en-IN")}</p>
          <img src={car.image} alt={car.brand} width="200" />
          <button
            onClick={async () => {
              const response = await fetch(
                `http://localhost:5000/api/users/wishlist/${car._id}`,
                {
                  method: "DELETE",
                  headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                  }
                }
              );

              const data = await response.json();
              alert(data.message);

              setCars(cars.filter((item) => item._id !== car._id));
            }}
          >
            Remove from Wishlist
          </button>
        </div>
      ))}
    </div>
  );
}

export default Wishlist;