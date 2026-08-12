import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="main-footer">
      <div className="footer-top">
        <div className="craftique-container footer-container">
          {/* CRAFTIQUE Brand Column */}
          <div className="footer-brand-col">
            <Link to="/" className="footer-logo">
              <span className="logo-icon">🌿</span> CRAFTIQUE
            </Link>
            <p className="footer-brand-tagline">
              Where Every Craft Tells a Story. Discover thoughtfully handcrafted products made by talented local artisans.
            </p>
            <div className="footer-craft-badge">
              <span>🪔 100% Authentic Indian Craftsmanship</span>
            </div>
          </div>

          {/* Explore Links */}
          <div className="footer-col">
            <h4 className="footer-title">Explore</h4>
            <ul className="footer-links">
              <li><Link to="/buyer-dashboard">All Products</Link></li>
              <li><a href="/#categories">Craft Categories</a></li>
              <li><a href="/#artisans">Meet Our Artisans</a></li>
              <li><a href="/#story">The Craftique Story</a></li>
            </ul>
          </div>

          {/* Customer Portal */}
          <div className="footer-col">
            <h4 className="footer-title">Customer</h4>
            <ul className="footer-links">
              <li><Link to="/buyer-dashboard">My Account</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/register">Artisan Registration</Link></li>
            </ul>
          </div>

          {/* Help & Support */}
          <div className="footer-col">
            <h4 className="footer-title">Help & Trust</h4>
            <ul className="footer-links">
              <li><a href="#contact">Contact Support</a></li>
              <li><a href="#faq">FAQ & Shipping</a></li>
              <li><a href="#returns">Returns Policy</a></li>
              <li><a href="#guarantee">Fair Trade Guarantee</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <div className="craftique-container bottom-flex">
          <p>&copy; {new Date().getFullYear()} CRAFTIQUE. Where Every Craft Tells a Story.</p>
          <div className="footer-bottom-links">
            <a href="#privacy">Privacy Policy</a>
            <span className="dot">•</span>
            <a href="#terms">Terms of Service</a>
            <span className="dot">•</span>
            <a href="#authenticity">Authenticity Mark</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
