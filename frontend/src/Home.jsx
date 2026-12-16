
import { useState, useEffect } from "react";
import "./Home.css";
import { Link } from "react-router-dom";

function Home() {

  const [cars, setCars] = useState([]);

  useEffect(() => {
    const fetchCars = async () => {
      const response = await fetch("http://localhost:5000/api/cars");
      const data = await response.json();

      setCars(data.filter((car) => car.available));
    };

    fetchCars();
  }, []);
  return (
    <div className="home">
      <nav className="navbar">
        <h2>AutoNest</h2>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="#cars">Explore Cars</a>
          <a href="/admin">Admin</a>
        </div>

        <button>Login</button>
      </nav>

      <section className="hero">
        <h1>Find Your Perfect Car</h1>
        <p>Discover quality pre-owned cars at the right price.</p>

        <div className="search-box">
          <input placeholder="Search by brand or model..." />
          <button>Search</button>
        </div>
      </section>
      <section className="cars-section" id="cars">
        <h2>Explore Our Cars</h2>
        <p>Find the right car for your journey.</p>

        <div className="cars-grid">
          {cars.map((car) => (
            <div className="car-card" key={car._id}>
              <img src={car.image} alt={car.brand} />

              <div className="car-info">
                <h3>{car.brand} {car.model}</h3>
                <h2>₹{car.price.toLocaleString("en-IN")}</h2>

                <p>{car.year} | {car.kilometers} km</p>
                <p>{car.fuelType} | {car.transmission}</p>

                <Link to={`/car/${car._id}`}>
                  <button>View Details</button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
