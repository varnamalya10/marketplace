import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // PRESERVES EXACT LOGIN LOGIC
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    // Admin shortcut check
    if (email === "admin@admin.com" && password === "admin123") {
      const adminUser = { username: "admin@admin.com", role: "ADMIN", id: 0 };
      localStorage.setItem("user", JSON.stringify(adminUser));
      navigate("/admin");
      return;
    }

    setLoading(true);

    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email, password }),
      });

      // Backend returns: { id, username, role, token } -> api.js handles token storage if modified, else handled here
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      localStorage.setItem("user", JSON.stringify(data));

      // Redirect based on role
      switch (data.role?.toUpperCase()) {
        case "ADMIN":
          navigate("/admin");
          break;
        case "SELLER":
          navigate("/seller");
          break;
        case "BUYER":
          navigate("/buyer-dashboard");
          break;
        default:
          navigate("/");
          break;
      }
    } catch (err) {
      console.error(err);
      setError("Unable to connect to login server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const role = storedUser ? storedUser.role.toLowerCase() : null;

  return (
    <div className="auth-page-wrapper">
      <Navbar role={role} />

      <main className="auth-split-layout">
        {/* Left Visual Showcase Banner */}
        <div className="auth-visual-side">
          <div className="visual-backdrop-overlay"></div>
          <div className="visual-content">
            <span className="visual-tag">🪔 WELCOME BACK</span>
            <h2>Preserving Indian Artistic Heritage</h2>
            <p>
              Connect directly with thousands of independent local artisans, master potters, weavers, and woodcarvers.
            </p>

            <div className="visual-testimonial">
              <p>"HandCraftHub brings the soul of Indian villages right into our living room."</p>
              <span>— Art Collector & Buyer</span>
            </div>
          </div>
        </div>

        {/* Right Form Container */}
        <div className="auth-form-side">
          <div className="auth-card animate-fade-in">
            <div className="auth-card-header">
              <span className="brand-badge">✨ HandCraftHub</span>
              <h2>Sign In to Account</h2>
              <p>Welcome back! Enter your details to access your dashboard.</p>
            </div>

            {error && (
              <div className="auth-error-banner">
                <span>⚠️ {error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="auth-form">
              <div className="form-field">
                <label>Email or Username</label>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com or username"
                  required
                />
              </div>

              <div className="form-field">
                <div className="label-flex">
                  <label>Password</label>
                  <a href="#forgot" className="forgot-link">Forgot?</a>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary btn-lg full-width">
                {loading ? "Signing in..." : "Sign In →"}
              </button>
            </form>

            {/* Quick Demo Hint */}
            <div className="admin-demo-hint">
              <p>💡 <strong>Admin Access Demo:</strong> <code>admin@admin.com</code> / <code>admin123</code></p>
            </div>

            <div className="auth-card-footer">
              <p>
                Don't have an account yet?{" "}
                <Link to="/register" className="auth-switch-link">
                  Create an Account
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

export default Login;