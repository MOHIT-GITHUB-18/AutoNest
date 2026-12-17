
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Signup.css";
import { API_URL } from "./config";

function Signup() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setNotification(null);

    try {
      const response = await fetch(`${API_URL}/api/users/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(user)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setNotification({
        message: "Account created successfully!",
        type: "success"
      });

      setTimeout(() => {
        navigate("/login");
      }, 900);

    } catch (error) {
      setNotification({
        message: error.message || "Something went wrong. Please try again.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">

      {notification && (
        <div className={`signup-notification ${notification.type}`}>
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

      <div className="signup-card">

        <Link to="/" className="signup-logo">
          AutoNest<span>.</span>
        </Link>

        <div className="signup-heading">
          <h1>Create Account</h1>
          <p>Join AutoNest and find your next car.</p>
        </div>

        <form onSubmit={handleSignup} className="signup-form">

          <div className="signup-input-group">
            <label>Full Name</label>
            <input
              name="name"
              type="text"
              placeholder="Enter your name"
              value={user.name}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="signup-input-group">
            <label>Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={user.email}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="signup-input-group">
            <label>Password</label>
            <input
              name="password"
              type="password"
              placeholder="Create a password"
              value={user.password}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            className="signup-submit-button"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <div className="signup-footer">
          <p>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>

      </div>
    </div>
  );
}

export default Signup;
