
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  const [loggedUser, setLoggedUser] = useState(
    JSON.parse(localStorage.getItem("user"))
  );

  const [cars, setCars] = useState([]);
  const [search, setSearch] = useState("");

  const [fuelFilter, setFuelFilter] = useState("");
  const [transmissionFilter, setTransmissionFilter] = useState("");
  const [bodyTypeFilter, setBodyTypeFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");

  const [safetyFilter, setSafetyFilter] = useState([]);
  const [featuresFilter, setFeaturesFilter] = useState([]);

  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(2000000);
  const [minPriceInput, setMinPriceInput] = useState("0");
  const [maxPriceInput, setMaxPriceInput] = useState("2000000");

  const safetyOptions = [
    "Airbags",
    "Fog Lamp",
    "Hill Hold Control"
  ];

  const featureOptions = [
    "Sunroof",
    "Wireless Phone Charging",
    "Air Quality Filter",
    "Touchscreen Infotainment",
    "Parking Sensors",
    "Rear Camera"
  ];

  const colorCodes = {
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

  const getColorCode = (color) =>
    colorCodes[color?.toLowerCase()] || "#cccccc";

  const toggleFilter = (value, setFilter) => {
    setFilter((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setLoggedUser(null);
  };

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/cars");
        const data = await response.json();
        setCars(data.filter((car) => car.available));
      } catch (error) {
        console.error("Failed to fetch cars:", error);
      }
    };

    fetchCars();
  }, []);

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

  const availableColors = [
    ...new Set(cars.map((car) => car.color).filter(Boolean))
  ];

  const filteredCars = cars.filter((car) => {
    const matchesSearch = `${car.brand} ${car.model}`
      .toLowerCase()
      .includes(search.toLowerCase());

    return (
      matchesSearch &&
      (!fuelFilter || car.fuelType === fuelFilter) &&
      (!transmissionFilter || car.transmission === transmissionFilter) &&
      (!bodyTypeFilter || car.bodyType === bodyTypeFilter) &&
      (!ownerFilter || car.owner === ownerFilter) &&
      (!colorFilter || car.color === colorFilter) &&
      safetyFilter.every((item) => car.safety?.includes(item)) &&
      featuresFilter.every((item) => car.features?.includes(item)) &&
      car.price >= minPrice &&
      car.price <= maxPrice
    );
  });

  const clearFilters = () => {
    setFuelFilter("");
    setTransmissionFilter("");
    setBodyTypeFilter("");
    setOwnerFilter("");
    setColorFilter("");
    setSafetyFilter([]);
    setFeaturesFilter([]);
    setMinPrice(0);
    setMaxPrice(2000000);
    setSearch("");
    setMinPriceInput("0");
    setMaxPriceInput("2000000");
  };

  return (
    <div className="marketplace-page">

      {/* Navbar */}
      <nav className="marketplace-navbar">
        <Link to="/" className="marketplace-logo">
          AutoNest
        </Link>

        <div className="marketplace-nav-links">
          <Link to="/">Home</Link>
          <a href="#cars">Explore Cars</a>
          <Link to="/wishlist">My Wishlist</Link>
          <Link to="/my-bookings">My Bookings</Link>
          <Link to="/admin">Admin</Link>
        </div>

        <div className="marketplace-account">
          {loggedUser ? (
            <>
              <span>Welcome, {loggedUser.name}</span>
              <Link to="/profile">My Profile</Link>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Signup</Link>
            </>
          )}
        </div>
      </nav>

      {/* Main Layout */}
      <div className="marketplace-layout">

        {/* Left Sidebar */}
        <aside className="filter-sidebar">

          <div className="filter-heading">
            <h2>Filters</h2>
            <button onClick={clearFilters}>Clear All</button>
          </div>

          {/* Price Range - At the Top */}
          <div className="filter-group price-input-group">
            <h3>Price Range</h3>


            <div className="price-inputs">
              <div>
                <label>Minimum Price</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Min price"
                  value={minPriceInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    setMinPriceInput(value);

                    if (value !== "" && Number(value) <= maxPrice) {
                      setMinPrice(Number(value));
                    }
                  }}
                  onBlur={() => {
                    if (minPriceInput === "") {
                      setMinPriceInput("0");
                      setMinPrice(0);
                    }
                  }}
                />
              </div>

              <div>
                <label>Maximum Price</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Max price"
                  value={maxPriceInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    setMaxPriceInput(value);

                    if (
                      value !== "" &&
                      Number(value) >= minPrice &&
                      Number(value) <= 2000000
                    ) {
                      setMaxPrice(Number(value));
                    }
                  }}
                  onBlur={() => {
                    if (maxPriceInput === "") {
                      setMaxPriceInput("2000000");
                      setMaxPrice(2000000);
                    }
                  }}
                />
              </div>
            </div>

          </div>

          {/* Fuel Type */}
          <div className="filter-group">
            <h3>Fuel Type</h3>

            {["Petrol", "Diesel", "CNG", "Electric"].map((item) => (
              <label key={item}>
                <input
                  type="radio"
                  name="fuel"
                  checked={fuelFilter === item}
                  onChange={() => setFuelFilter(item)}
                />
                {item}
              </label>
            ))}
          </div>

          {/* Transmission */}
          <div className="filter-group">
            <h3>Transmission</h3>

            {["Automatic", "Manual"].map((item) => (
              <label key={item}>
                <input
                  type="radio"
                  name="transmission"
                  checked={transmissionFilter === item}
                  onChange={() => setTransmissionFilter(item)}
                />
                {item}
              </label>
            ))}
          </div>

          {/* Car Category */}
          <div className="filter-group">
            <h3>Car Category</h3>

            {[
              "Hatchback",
              "Sedan",
              "SUV",
              "MUV",
              "Coupe",
              "Convertible",
              "Pickup Truck"
            ].map((item) => (
              <label key={item}>
                <input
                  type="radio"
                  name="bodyType"
                  checked={bodyTypeFilter === item}
                  onChange={() => setBodyTypeFilter(item)}
                />
                {item}
              </label>
            ))}
          </div>

          {/* Color */}
          <div className="filter-group">
            <h3>Color</h3>

            <div className="sidebar-colors">
              {availableColors.map((color) => (
                <button
                  key={color}
                  title={color}
                  aria-label={`Filter by ${color}`}
                  className={colorFilter === color ? "active" : ""}
                  style={{
                    backgroundColor: getColorCode(color)
                  }}
                  onClick={() =>
                    setColorFilter(
                      colorFilter === color ? "" : color
                    )
                  }
                />
              ))}
            </div>

            <p className="selected-color">
              {colorFilter || "All Colors"}
            </p>
          </div>

          {/* Safety and Features */}
          <div className="filter-group">
            <h3>Safety & Features</h3>

            {safetyOptions.map((item) => (
              <label key={item}>
                <input
                  type="checkbox"
                  checked={safetyFilter.includes(item)}
                  onChange={() =>
                    toggleFilter(item, setSafetyFilter)
                  }
                />
                {item}
              </label>
            ))}

            <div className="filter-divider"></div>

            {featureOptions.map((item) => (
              <label key={item}>
                <input
                  type="checkbox"
                  checked={featuresFilter.includes(item)}
                  onChange={() =>
                    toggleFilter(item, setFeaturesFilter)
                  }
                />
                {item}
              </label>
            ))}
          </div>

          {/* Owner */}
          <div className="filter-group">
            <h3>Owner</h3>

            {["1st Owner", "2nd Owner", "3rd Owner"].map((item) => (
              <label key={item}>
                <input
                  type="radio"
                  name="owner"
                  checked={ownerFilter === item}
                  onChange={() => setOwnerFilter(item)}
                />
                {item}
              </label>
            ))}
          </div>

        </aside>

        {/* Right Cars Section */}
        <main className="marketplace-content" id="cars">

          <div className="marketplace-search">
            <input
              type="text"
              placeholder="Search by brand or model..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button>Search</button>
          </div>

          <div className="cars-results-heading">
            <h2>{filteredCars.length} Used Cars</h2>
            <span>Find the right car for your journey.</span>
          </div>

          <div className="marketplace-cars-grid">
            {filteredCars.map((car) => (
              <div
                className="marketplace-car-card"
                key={car._id}
              >
                <div className="marketplace-car-image">
                  <img
                    src={car.image}
                    alt={`${car.brand} ${car.model}`}
                  />

                  <button
                    className="save-car-button"
                    onClick={() => handleWishlist(car._id)}
                  >
                    Save
                  </button>
                </div>

                <div className="marketplace-car-info">

                  <div className="car-title-price">
                    <h3>{car.year} {car.brand} {car.model}</h3>

                    <h3>
                      ₹{car.price.toLocaleString("en-IN")}
                    </h3>
                  </div>

                  <p>
                    {car.fuelType} | {car.transmission}
                  </p>

                  <div className="car-meta">
                    <span>
                      {car.kilometers.toLocaleString("en-IN")} km
                    </span>
                    <span>{car.bodyType || "Car"}</span>
                    <span>{car.owner || "Owner N/A"}</span>
                  </div>

                  <Link
                    to={`/car/${car._id}`}
                    className="marketplace-details-button"
                  >
                    View Details
                  </Link>

                </div>
              </div>
            ))}
          </div>

          {filteredCars.length === 0 && (
            <div className="marketplace-empty">
              <h3>No cars found</h3>
              <p>Try changing or clearing your filters.</p>
              <button onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default Home;
