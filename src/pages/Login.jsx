import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Hardcoded admin
  const adminUser = { username: "admin", password: "admin123" };

  const handleLogin = (e) => {
    e.preventDefault();

    // Admin login
    if (username === adminUser.username && password === adminUser.password) {
      localStorage.setItem("role", "admin");
      localStorage.setItem("username", username);
      navigate("/admin");
      return;
    }

    // Other users
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const user = users.find((u) => u.username === username && u.password === password);

    if (user) {
      localStorage.setItem("role", user.role);
      localStorage.setItem("username", username);
      if (user.role === "buyer") navigate("/buyer");
      if (user.role === "seller") navigate("/seller");
    } else {
      setError("Invalid username or password. Please try again.");
    }
  };

  const role = localStorage.getItem("role") || null;

  return (
    <div className="login-container">
      <Navbar role={role} />
      <div className="login-box">
        <h2>Login</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleLogin}>
          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Login</button>
        </form>
        <p className="register-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;