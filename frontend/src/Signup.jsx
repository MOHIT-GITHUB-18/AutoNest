
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Signup.css";

function Signup() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:5000/api/users/signup", {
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

      alert("Account created successfully!");
      navigate("/login");

    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="signup-page">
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
              required
            />
          </div>

          <button type="submit" className="signup-submit-button">
            Create Account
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
