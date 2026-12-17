
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import { API_URL } from "./config";

function Home() {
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

  // Mobile filter screen
  const [activeFilter, setActiveFilter] = useState("");
  const [draftFilters, setDraftFilters] = useState({});

  // Notifications and wishlist loading
  const [notification, setNotification] = useState(null);
  const [savingCar, setSavingCar] = useState(null);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
  };

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  const safetyOptions = ["Airbags", "Fog Lamp", "Hill Hold Control"];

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
    teal: "#154F74",
    green: "#16a34a",
    lemon: "#bedd0e",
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

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const response = await fetch(`${API_URL}/api/cars`);
        const data = await response.json();
        setCars(data.filter((car) => car.available));
      } catch (error) {
        console.error("Failed to fetch cars:", error);
      }
    };

    fetchCars();
  }, []);

  const handleWishlist = async (carId) => {
    if (savingCar) return;

    const token = localStorage.getItem("token");

    if (!token) {
      showNotification("Please login first!", "error");
      return;
    }

    setSavingCar(carId);
    setNotification(null);

    try {
      const response = await fetch(
        `${API_URL}/api/users/wishlist/${carId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      showNotification(data.message || "Car added to wishlist!");
    } catch (error) {
      showNotification(
        error.message || "Something went wrong",
        "error"
      );
    } finally {
      setSavingCar(null);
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
    setDraftFilters({});
    setActiveFilter("");
  };

  // Open a mobile filter screen with current selections
  const openFilter = (filterName) => {
    setDraftFilters({
      fuelFilter,
      transmissionFilter,
      bodyTypeFilter,
      ownerFilter,
      colorFilter,
      safetyFilter: [...safetyFilter],
      featuresFilter: [...featuresFilter],
      minPriceInput,
      maxPriceInput
    });

    setActiveFilter(filterName);
  };

  const updateDraft = (key, value) => {
    setDraftFilters((previous) => ({
      ...previous,
      [key]: value
    }));
  };

  const toggleDraftArray = (key, value) => {
    setDraftFilters((previous) => ({
      ...previous,
      [key]: previous[key].includes(value)
        ? previous[key].filter((item) => item !== value)
        : [...previous[key], value]
    }));
  };

  // Apply selections only when the user presses Apply
  const applyMobileFilters = () => {
    let min = Number(draftFilters.minPriceInput);
    let max = Number(draftFilters.maxPriceInput);

    if (draftFilters.minPriceInput === "" || !Number.isFinite(min)) {
      min = 0;
    }

    if (draftFilters.maxPriceInput === "" || !Number.isFinite(max)) {
      max = 2000000;
    }

    min = Math.max(0, Math.min(min, 2000000));
    max = Math.max(0, Math.min(max, 2000000));

    if (min > max) {
      showNotification(
        "Minimum price cannot be greater than maximum price.",
        "error"
      );
      return;
    }

    setFuelFilter(draftFilters.fuelFilter);
    setTransmissionFilter(draftFilters.transmissionFilter);
    setBodyTypeFilter(draftFilters.bodyTypeFilter);
    setOwnerFilter(draftFilters.ownerFilter);
    setColorFilter(draftFilters.colorFilter);
    setSafetyFilter(draftFilters.safetyFilter);
    setFeaturesFilter(draftFilters.featuresFilter);

    setMinPrice(min);
    setMaxPrice(max);
    setMinPriceInput(String(min));
    setMaxPriceInput(String(max));

    setActiveFilter("");
  };

  const filterTitles = {
    price: "Price Range",
    color: "Choose Color",
    fuel: "Fuel Type",
    transmission: "Transmission",
    category: "Car Category",
    more: "More Filters"
  };

  // Separate mobile filter screen
  if (activeFilter) {
    return (
      <div className="mobile-filter-page">

        {notification && (
          <div className={`home-notification ${notification.type}`}>
            <span className="notification-icon">
              {notification.type === "success" ? "✓" : "!"}
            </span>
            <p>{notification.message}</p>
            <button
              type="button"
              onClick={() => setNotification(null)}
            >
              ×
            </button>
          </div>
        )}

        <div className="mobile-filter-header">
          <button onClick={() => setActiveFilter("")}>←</button>
          <h2>{filterTitles[activeFilter]}</h2>
          <button onClick={() => setActiveFilter("")}>✕</button>
        </div>

        <div className="mobile-filter-content">

          {activeFilter === "price" && (
            <div className="mobile-filter-section">
              <h3>Set Your Budget</h3>
              <p>Choose the price range for your car.</p>

              <div className="mobile-price-inputs">
                <div>
                  <label>Minimum Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={draftFilters.minPriceInput}
                    onChange={(e) =>
                      updateDraft("minPriceInput", e.target.value)
                    }
                    placeholder="Minimum price"
                  />
                </div>

                <div>
                  <label>Maximum Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    max="2000000"
                    value={draftFilters.maxPriceInput}
                    onChange={(e) =>
                      updateDraft("maxPriceInput", e.target.value)
                    }
                    placeholder="Maximum price"
                  />
                </div>
              </div>
            </div>
          )}

          {activeFilter === "color" && (
            <div className="mobile-filter-section">
              <h3>Select Color</h3>
              <div className="mobile-color-options">
                {availableColors.map((color) => (
                  <button
                    key={color}
                    className={
                      draftFilters.colorFilter === color ? "selected" : ""
                    }
                    onClick={() =>
                      updateDraft(
                        "colorFilter",
                        draftFilters.colorFilter === color ? "" : color
                      )
                    }
                  >
                    <span style={{ backgroundColor: getColorCode(color) }} />
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeFilter === "fuel" && (
            <div className="mobile-filter-section">
              <h3>Select Fuel Type</h3>
              {["Petrol", "Diesel", "CNG", "Electric"].map((item) => (
                <label className="mobile-filter-option" key={item}>
                  <span>{item}</span>
                  <input
                    type="radio"
                    name="mobile-fuel"
                    checked={draftFilters.fuelFilter === item}
                    onChange={() => updateDraft("fuelFilter", item)}
                  />
                </label>
              ))}
            </div>
          )}

          {activeFilter === "transmission" && (
            <div className="mobile-filter-section">
              <h3>Select Transmission</h3>
              {["Automatic", "Manual"].map((item) => (
                <label className="mobile-filter-option" key={item}>
                  <span>{item}</span>
                  <input
                    type="radio"
                    name="mobile-transmission"
                    checked={draftFilters.transmissionFilter === item}
                    onChange={() =>
                      updateDraft("transmissionFilter", item)
                    }
                  />
                </label>
              ))}
            </div>
          )}

          {activeFilter === "category" && (
            <div className="mobile-filter-section">
              <h3>Select Car Category</h3>
              {[
                "Hatchback",
                "Sedan",
                "SUV",
                "MUV",
                "Coupe",
                "Convertible",
                "Pickup Truck"
              ].map((item) => (
                <label className="mobile-filter-option" key={item}>
                  <span>{item}</span>
                  <input
                    type="radio"
                    name="mobile-category"
                    checked={draftFilters.bodyTypeFilter === item}
                    onChange={() =>
                      updateDraft("bodyTypeFilter", item)
                    }
                  />
                </label>
              ))}
            </div>
          )}

          {activeFilter === "more" && (
            <div className="mobile-filter-section">
              <h3>Number of Owners</h3>
              {["1st Owner", "2nd Owner", "3rd Owner"].map((item) => (
                <label className="mobile-filter-option" key={item}>
                  <span>{item}</span>
                  <input
                    type="radio"
                    name="mobile-owner"
                    checked={draftFilters.ownerFilter === item}
                    onChange={() => updateDraft("ownerFilter", item)}
                  />
                </label>
              ))}

              <div className="mobile-filter-divider" />

              <h3>Safety</h3>
              {safetyOptions.map((item) => (
                <label className="mobile-filter-option" key={item}>
                  <span>{item}</span>
                  <input
                    type="checkbox"
                    checked={draftFilters.safetyFilter.includes(item)}
                    onChange={() =>
                      toggleDraftArray("safetyFilter", item)
                    }
                  />
                </label>
              ))}

              <div className="mobile-filter-divider" />

              <h3>Features</h3>
              {featureOptions.map((item) => (
                <label className="mobile-filter-option" key={item}>
                  <span>{item}</span>
                  <input
                    type="checkbox"
                    checked={draftFilters.featuresFilter.includes(item)}
                    onChange={() =>
                      toggleDraftArray("featuresFilter", item)
                    }
                  />
                </label>
              ))}
            </div>
          )}

        </div>

        <div className="mobile-filter-footer">
          <button
            className="mobile-filter-clear"
            onClick={() => {
              setDraftFilters({
                ...draftFilters,
                fuelFilter: "",
                transmissionFilter: "",
                bodyTypeFilter: "",
                ownerFilter: "",
                colorFilter: "",
                safetyFilter: [],
                featuresFilter: [],
                minPriceInput: "0",
                maxPriceInput: "2000000"
              });
            }}
          >
            Clear
          </button>

          <button
            className="mobile-filter-apply"
            onClick={applyMobileFilters}
          >
            Apply Filters
          </button>
        </div>

      </div>
    );
  }

  return (
    <div className="marketplace-page">

      {notification && (
        <div className={`home-notification ${notification.type}`}>
          <span className="notification-icon">
            {notification.type === "success" ? "✓" : "!"}
          </span>
          <p>{notification.message}</p>
          <button
            type="button"
            onClick={() => setNotification(null)}
          >
            ×
          </button>
        </div>
      )}

      <div className="marketplace-layout">

        {/* Desktop Filter Sidebar */}
        <aside className="filter-sidebar">

          <div className="filter-heading">
            <h2>Filters</h2>
            <button onClick={clearFilters}>Clear All</button>
          </div>

          <div className="filter-group price-input-group">
            <h3>Price Range</h3>
            <div className="price-inputs">
              <div>
                <label>Minimum Price</label>
                <input
                  type="number"
                  min="0"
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

          <div className="filter-group">
            <h3>Color</h3>
            <div className="sidebar-colors">
              {availableColors.map((color) => (
                <button
                  key={color}
                  title={color}
                  aria-label={`Filter by ${color}`}
                  className={colorFilter === color ? "active" : ""}
                  style={{ backgroundColor: getColorCode(color) }}
                  onClick={() =>
                    setColorFilter(colorFilter === color ? "" : color)
                  }
                />
              ))}
            </div>
            <p className="selected-color">{colorFilter || "All Colors"}</p>
          </div>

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

          <div className="filter-group">
            <h3>Safety & Features</h3>
            {safetyOptions.map((item) => (
              <label key={item}>
                <input
                  type="checkbox"
                  checked={safetyFilter.includes(item)}
                  onChange={() => toggleFilter(item, setSafetyFilter)}
                />
                {item}
              </label>
            ))}

            <div className="filter-divider" />

            {featureOptions.map((item) => (
              <label key={item}>
                <input
                  type="checkbox"
                  checked={featuresFilter.includes(item)}
                  onChange={() => toggleFilter(item, setFeaturesFilter)}
                />
                {item}
              </label>
            ))}
          </div>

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

        {/* Cars Section */}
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

          {/* Mobile Filter Buttons */}
          <div className="mobile-filter-buttons">
            <button onClick={() => openFilter("more")}>☷ Filter</button>
            <button onClick={() => openFilter("price")}>Price Range</button>
            <button onClick={() => openFilter("fuel")}>Fuel Type</button>
            <button onClick={() => openFilter("transmission")}>Transmission</button>
            <button onClick={() => openFilter("category")}>Car Type</button>
            <button onClick={() => openFilter("color")}>Color</button>
          </div>

          <div className="cars-results-heading">
            <h2>{filteredCars.length} Used Cars</h2>
            <span>Find the right car for your journey.</span>
          </div>

          <div className="marketplace-cars-grid">
            {filteredCars.map((car) => (
              <div className="marketplace-car-card" key={car._id}>
                <div className="marketplace-car-image">
                  <img
                    src={car.image}
                    alt={`${car.brand} ${car.model}`}
                  />
                  <button
                    className="save-car-button"
                    onClick={() => handleWishlist(car._id)}
                    disabled={savingCar !== null}
                  >
                    {savingCar === car._id ? "Saving..." : "Save"}
                  </button>
                </div>

                <div className="marketplace-car-info">
                  <div className="car-title-price">
                    <h3>{car.year} {car.brand} {car.model}</h3>
                    <h3>₹{car.price.toLocaleString("en-IN")}</h3>
                  </div>

                  <p>{car.fuelType} | {car.transmission}</p>

                  <div className="car-meta">
                    <span>{car.kilometers.toLocaleString("en-IN")} km</span>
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
              <button onClick={clearFilters}>Clear Filters</button>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default Home;
