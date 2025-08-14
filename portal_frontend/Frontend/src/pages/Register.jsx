import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "@/api/client"; // your existing client.js auth object
import "./Register.css"; // Import the CSS file
import companyLogo from "@/assets/logo.png"; // Import your PNG logo

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    role: "",
    phone: "",
    specialization: "",
    hourly_rate: "",
    personal_message: "",
    username: "",
    password: "",
    password_confirm: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return Math.min(strength, 4);
  };

  const getStrengthText = (strength) => {
    const levels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
    return levels[strength] || "Very Weak";
  };

  const getStrengthClass = (strength) => {
    const classes = ["", "weak", "fair", "good", "strong"];
    return classes[strength] || "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (name === "password") {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  const validateForm = () => {
    if (!formData.email.trim()) return "Email is required";
    if (!formData.password) return "Password is required";
    if (!formData.password_confirm) return "Please confirm your password";
    if (formData.password.length < 8) return "Password must be at least 8 characters";
    if (formData.password !== formData.password_confirm) return "Passwords do not match";
    if (!agreeToTerms) return "You must agree to the terms and conditions";
    // Username is now optional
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
      // Only send fields that are not empty
      const payload = Object.fromEntries(
        Object.entries(formData).filter(([_, v]) => v !== "")
      );
      // Log payload for debugging
      console.log("Registration payload:", payload);
      await auth.register(payload);
      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      // Log error for debugging
      console.error("Registration error:", err);
      setError(err.detail || (typeof err === 'string' ? err : "Registration failed. Please try again."));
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
              <h2 className="register-title">Create Account</h2>
              <p className="register-subtitle">Join us to start managing your business</p>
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
              {/* Only required fields */}
              <div className="form-row grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label" htmlFor="full_name">Full Name</label>
                  <input
                    id="full_name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="john@company.com"
                    required
                  />
                </div>
              </div>
              <div className="form-row grid grid-cols-1 gap-4">
                <div className="form-group">
                  <label className="form-label" htmlFor="username">Username (optional)</label>
                  <input
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Choose a username (optional)"
                  />
                </div>
              </div>

              <div className="form-row grid grid-cols-1 gap-4">
                <div className="form-group">
                  <label className="form-label" htmlFor="role">Role</label>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="form-input"
                    required
                  >
                    <option value="">Select role</option>
                    <option value="admin">Admin</option>
                    <option value="staff">Staff</option>
                  </select>
                </div>
              </div>

              {/* ...existing code for password, confirm, terms, and submit... */}
              <div className="form-group full-width">
                <label className="form-label" htmlFor="password">Password</label>
                <input
                  type="password"
                  name="password"
                  id="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Create a strong password"
                  required
                />
                {formData.password && (
                  <div className="password-strength">
                    {[...Array(4)].map((_, index) => (
                      <div
                        key={index}
                        className={`strength-bar ${
                          index < passwordStrength ? getStrengthClass(passwordStrength) : ""
                        }`}
                      />
                    ))}
                  </div>
                )}
                {formData.password && (
                  <div className={`strength-text ${getStrengthClass(passwordStrength)}`}>
                    Password strength: {getStrengthText(passwordStrength)}
                  </div>
                )}
              </div>

              <div className="form-group full-width">
                <label className="form-label" htmlFor="password_confirm">Confirm Password</label>
                <input
                  type="password"
                  name="password_confirm"
                  id="password_confirm"
                  value={formData.password_confirm}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Re-enter your password"
                  required
                />
              </div>

              <div className="terms-checkbox">
                <input
                  type="checkbox"
                  id="agreeToTerms"
                  checked={agreeToTerms}
                  onChange={(e) => setAgreeToTerms(e.target.checked)}
                  required
                />
                <div className="terms-text">
                  I agree to the{" "}
                  <a href="/terms" className="terms-link" target="_blank" rel="noopener noreferrer">
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a href="/privacy" className="terms-link" target="_blank" rel="noopener noreferrer">
                    Privacy Policy
                  </a>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="submit-button"
              >
                {loading && <div className="loading-spinner"></div>}
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>
            {/* Login Link */}
            <div className="login-link">
              Already have an account?
              <a href="/login">Sign in here</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
