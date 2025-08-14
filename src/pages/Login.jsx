import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "@/api/client";
import "./Login.css";
import companyLogo from "@/assets/logo.png";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (!formData.email.trim()) return "Email is required";
    if (!formData.password) return "Password is required";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      setLoading(false);
      return;
    }

    try {
      await auth.login(formData);
      setSuccess("Login successful! Redirecting...");
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      setError(err.detail || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-wrapper">
        {/* Big Company Logo - Left Side */}
        <div className="big-company-logo">
          <div className="big-logo-icon">
            <img src={companyLogo} alt="Nex-a Portal Logo" className="company-logo-img" />
          </div>
          {/* <h1 className="big-logo-title">Nex-a Portal</h1> */}
          {/* <p className="big-logo-subtitle">Business Portal</p> */}
        </div>

        {/* Form Card - Right Side */}
        <div className="register-card">
          <div className="form-container">
            {/* Header */}
            <div className="register-header">
              <h2 className="register-title">Sign In</h2>
              <p className="register-subtitle">Sign in to access your dashboard</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="error-message">
                <svg className="error-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="success-message">
                <svg className="error-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="register-form">
              {/* Email */}
              <div className="form-group full-width">
                <label className="form-label" htmlFor="email">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Enter your email address"
                  required
                />
              </div>

              {/* Password */}
              <div className="form-group full-width">
                <label className="form-label" htmlFor="password">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  id="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Enter your password"
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="submit-button"
              >
                {loading && <div className="loading-spinner"></div>}
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
            {/* Register Link */}
            <div className="login-link">
              Don't have an account?
              <a href="/register">Create one here</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}