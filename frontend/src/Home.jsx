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
          <a href="/admin">Admin</a>
        </div>

        {loggedUser ? (
          <div>
            <span>Welcome, {loggedUser.name}</span>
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
      </section>

      <section className="cars-section" id="cars">
        <h2>Explore Our Cars</h2>
        <p>Find the right car for your journey.</p>

        <div className="cars-grid">
          {cars
            .filter((car) =>
              `${car.brand} ${car.model}`
                .toLowerCase()
                .includes(search.toLowerCase())
            )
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