
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import { API_URL } from "./config";


function Login() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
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

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setNotification(null);

    try {
      const response = await fetch(`${API_URL}/api/users/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(user)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed. Please try again.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setNotification({
        message: "Login successful! Welcome back.",
        type: "success"
      });

      setTimeout(() => {
        navigate("/");
      }, 900);

    } catch (error) {
      setNotification({
        message: error.message || "Something went wrong.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {notification && (
        <div className={`login-notification ${notification.type}`}>
          <span className="login-notification-icon">
            {notification.type === "success" ? "✓" : "!"}
          </span>

          <span>{notification.message}</span>

          <button
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}

      <div className="login-card">

        <Link to="/" className="login-logo">
          AutoNest<span>.</span>
        </Link>

        <div className="login-heading">
          <h1>Welcome Back!</h1>
          <p>Login to continue exploring your next car.</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">

          <div className="login-input-group">
            <label>Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={user.email}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="login-input-group">
            <label>Password</label>
            <input
              name="password"
              type="password"
              placeholder="Enter your password"
              value={user.password}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="login-submit-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login to Account"}
          </button>

        </form>

        <div className="login-footer">
          <p>
            Don't have an account? <Link to="/signup">Create Account</Link>
          </p>
        </div>

      </div>
    </div>
  );
}

export default Login;
