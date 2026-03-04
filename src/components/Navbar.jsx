import React from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = ({ role }) => {
  return (
    <nav className="navbar">
      <div className="logo">
        <Link to="/">Made with Love</Link>
      </div>
      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>
        {!role && (
          <>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Register</Link></li>
          </>
        )}
        {role === "buyer" && (
          <>
            <li><Link to="/buyer">Dashboard</Link></li>
            <li><Link to="/cart">Cart</Link></li>
          </>
        )}
        {role === "seller" && (
          <>
            <li><Link to="/seller">Dashboard</Link></li>
          </>
        )}
        {role === "admin" && (
          <>
            <li><Link to="/admin">Dashboard</Link></li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;