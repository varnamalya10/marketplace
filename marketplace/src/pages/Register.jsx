import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Register.css";

const Register = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("BUYER");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // PRESERVES EXACT REGISTER LOGIC
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);

    const userData = {
      username,
      password,
      email,
      role,
    };

    try {
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(userData),
      });

      alert("Registered Successfully! Please log in.");
      navigate("/login");
    } catch (err) {
      console.error(err);
      setError("Error registering user. Username or email may already be taken.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <Navbar />

      <main className="auth-split-layout">
        {/* Left Visual Banner */}
        <div className="auth-visual-side register-bg">
          <div className="visual-backdrop-overlay"></div>
          <div className="visual-content">
            <span className="visual-tag">🤝 JOIN OUR COMMUNITY</span>
            <h2>Support Local Artisans & Artisanal Crafts</h2>
            <p>
              Whether you are a lover of fine Indian crafts or an artisan looking to sell directly to patrons across the country, HandCraftHub is your home.
            </p>

            <div className="artisan-role-perks">
              <div className="perk-item">
                <span className="perk-icon">🎨</span>
                <div>
                  <strong>For Buyers</strong>
                  <p>Discover 100% authentic handmade pottery, textiles & decor.</p>
                </div>
              </div>
              <div className="perk-item">
                <span className="perk-icon">🏺</span>
                <div>
                  <strong>For Sellers & Artisans</strong>
                  <p>Zero middleman fees, direct earnings & custom studio tools.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Register Form */}
        <div className="auth-form-side">
          <div className="auth-card register-card animate-fade-in">
            <div className="auth-card-header">
              <span className="brand-badge">✨ Join HandCraftHub</span>
              <h2>Create Account</h2>
              <p>Sign up to start buying or selling handcrafted treasures.</p>
            </div>

            {error && (
              <div className="auth-error-banner">
                <span>⚠️ {error}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="auth-form">
              <div className="form-field">
                <label>Username *</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a unique username"
                  required
                />
              </div>

              <div className="form-field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label>Password *</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Confirm Password *</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Account Role *</label>
                <div className="role-selector-grid">
                  <label className={`role-radio-card ${role === "BUYER" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="role"
                      value="BUYER"
                      checked={role === "BUYER"}
                      onChange={(e) => setRole(e.target.value)}
                    />
                    <div className="role-card-text">
                      <strong>🛍️ Buyer</strong>
                      <span>Browse & buy handicrafts</span>
                    </div>
                  </label>

                  <label className={`role-radio-card ${role === "SELLER" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="role"
                      value="SELLER"
                      checked={role === "SELLER"}
                      onChange={(e) => setRole(e.target.value)}
                    />
                    <div className="role-card-text">
                      <strong>🏺 Artisan / Seller</strong>
                      <span>Upload & sell my crafts</span>
                    </div>
                  </label>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary btn-lg full-width">
                {loading ? "Creating Account..." : "Complete Registration →"}
              </button>
            </form>

            <div className="auth-card-footer">
              <p>
                Already have an account?{" "}
                <Link to="/login" className="auth-switch-link">
                  Log in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Register;