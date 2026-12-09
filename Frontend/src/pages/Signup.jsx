
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../styles/Auth.css";

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullname: "",
    username: "",
    email: "",
    phoneNumber: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/users/register", formData);

      setSuccess(
        response.data.message || "Account created successfully!"
      );

      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Signup failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
        <video className="auth-bg-video" autoPlay muted loop playsInline>
            <source src="/videos/gym1.mp4" type="video/mp4" />
        </video>

<div className="auth-bg-overlay"></div>
      <Link to="/" className="auth-brand">
        BALAJI<span>.</span>
      </Link>

      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="auth-label">START YOUR JOURNEY</p>
        <h1>Create Account</h1>
        <p className="auth-description">
          Join BALAJI and start building a stronger you.
        </p>

        {error && <p className="auth-error">{error}</p>}
        {success && (
          <p style={{ color: "#c6ff00", marginBottom: "15px" }}>
            {success}
          </p>
        )}

        <label htmlFor="fullname">Full Name</label>
        <input
          id="fullname"
          name="fullname"
          type="text"
          placeholder="Enter your full name"
          value={formData.fullname}
          onChange={handleChange}
          required
        />

        <label htmlFor="username">Username</label>
        <input
          id="username"
          name="username"
          type="text"
          placeholder="Choose a username"
          value={formData.username}
          onChange={handleChange}
          required
        />

        <label htmlFor="signup-email">Email</label>
        <input
          id="signup-email"
          name="email"
          type="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <label htmlFor="phoneNumber">Phone Number</label>
        <input
          id="phoneNumber"
          name="phoneNumber"
          type="tel"
          placeholder="Enter your phone number"
          value={formData.phoneNumber}
          onChange={handleChange}
          required
        />

       <label htmlFor="signup-password">Password</label>

      <div className="password-wrapper">
        <input
          id="signup-password"
          name="password"
          type={showPassword ? "text" : "password"}
          placeholder="Create a password"
          value={formData.password}
          onChange={handleChange}
          minLength={8}
          required
        />

        <button
          type="button"
          className="password-toggle"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? "🙈" : "👁"}
        </button>
      </div>

        <button type="submit" disabled={loading}>
          {loading ? "Creating Account..." : "Create Account →"}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </main>
  );
}

export default Signup;
