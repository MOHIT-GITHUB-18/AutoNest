import { useState, useEffect } from "react";
import "./Home.css";
import { Link } from "react-router-dom";

function Home() {
  const [loggedUser, setLoggedUser] = useState(
    JSON.parse(localStorage.getItem("user"))
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setLoggedUser(null);
  };

  const [cars, setCars] = useState([]);
  const [search, setSearch] = useState("");
  const [fuelFilter, setFuelFilter] = useState("");
  const [transmissionFilter, setTransmissionFilter] = useState("");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(2000000);
  useEffect(() => {
    const fetchCars = async () => {
      const response = await fetch("http://localhost:5000/api/cars");
      const data = await response.json();

      setCars(data.filter((car) => car.available));
    };

    fetchCars();
  }, []);

  // Add car to wishlist
  const handleWishlist = async (carId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first!");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/users/wishlist/${carId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();
      alert(data.message);

    } catch (error) {
      alert("Something went wrong");
    }
  };

  return (
    <div className="home">
      <nav className="navbar">
        <h2>AutoNest</h2>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="#cars">Explore Cars</a>
          <Link to="/wishlist">My Wishlist</Link>
          <Link to="/my-bookings">My Bookings</Link>
          <a href="/admin">Admin</a>
        </div>

        {loggedUser ? (
          <div>
            <span>Welcome, {loggedUser.name}</span>
            <Link to="/profile">My Profile</Link>
            <button onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <div>
            <a href="/login">Login</a>
            <a href="/signup">Signup</a>
          </div>
        )}
      </nav>

      <section className="hero">
        <h1>Find Your Perfect Car</h1>
        <p>Discover quality pre-owned cars at the right price.</p>

        <div className="search-box">
          <input
            placeholder="Search by brand or model..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button>Search</button>
        </div>
        <div className="filters">

          <select
            value={fuelFilter}
            onChange={(e) => setFuelFilter(e.target.value)}
          >
            <option value="">All Fuel Types</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
            <option value="CNG">CNG</option>
            <option value="Electric">Electric</option>
          </select>

          <select
            value={transmissionFilter}
            onChange={(e) => setTransmissionFilter(e.target.value)}
          >
            <option value="">All Transmissions</option>
            <option value="Manual">Manual</option>
            <option value="Automatic">Automatic</option>
          </select>

          <div className="price-filter">
            <p>Price Range</p>

            <div>
              ₹{(minPrice / 100000).toFixed(1)} Lakh -
              ₹{(maxPrice / 100000).toFixed(1)} Lakh
            </div>

            <input
              type="range"
              min="0"
              max="2000000"
              step="50000"
              value={minPrice}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (value <= maxPrice) setMinPrice(value);
              }}
            />

            <input
              type="range"
              min="0"
              max="2000000"
              step="50000"
              value={maxPrice}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (value >= minPrice) setMaxPrice(value);
              }}
            />
          </div>

        </div>
      </section>

      <section className="cars-section" id="cars">
        <h2>Explore Our Cars</h2>
        <p>Find the right car for your journey.</p>

        <div className="cars-grid">
          {cars
            .filter((car) => {
              const matchesSearch = `${car.brand} ${car.model}`
                .toLowerCase()
                .includes(search.toLowerCase());

              const matchesFuel = !fuelFilter || car.fuelType === fuelFilter;

              const matchesTransmission =
                !transmissionFilter || car.transmission === transmissionFilter;

              const matchesPrice =
                car.price >= minPrice && car.price <= maxPrice;

              return (
                matchesSearch &&
                matchesFuel &&
                matchesTransmission &&
                matchesPrice
              );
            })
            .map((car) => (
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

                  <button onClick={() => handleWishlist(car._id)}>
                    Add to Wishlist
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}

export default Home;