import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import NotificationBell from "./NotificationBell";
import "./Navbar.css";

const Navbar = ({ role: propsRole }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  // Read logged-in user from localStorage
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const activeRole = propsRole
    ? propsRole.toUpperCase()
    : storedUser?.role
    ? storedUser.role.toUpperCase()
    : null;

  // Calculate cart and wishlist count dynamically
  useEffect(() => {
    const updateCounts = () => {
      const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const count = savedCart.reduce((acc, item) => acc + (item.quantity || 1), 0);
      setCartCount(count);

      if (storedUser?.id) {
        fetch(`http://localhost:8080/api/wishlist/${storedUser.id}`)
          .then((res) => res.json())
          .then((data) => {
            if (Array.isArray(data)) setWishlistCount(data.length);
          })
          .catch(() => {});
      }
    };

    updateCounts();
    window.addEventListener("storage", updateCounts);
    return () => window.removeEventListener("storage", updateCounts);
  }, [location.pathname, storedUser?.id]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar-header sticky">
      <div className="craftique-container navbar-container">
        {/* CRAFTIQUE Brand Logo Wordmark */}
        <Link to="/" className="navbar-brand">
          <span className="brand-symbol">🌿</span>
          <div className="brand-wordmark">
            <span className="brand-name">CRAFTIQUE</span>
            <span className="brand-motto">Where Every Craft Tells a Story.</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav">
          <Link to="/" className={`nav-link ${isActive("/") ? "active" : ""}`}>
            Home
          </Link>
          <Link to="/buyer-dashboard" className={`nav-link ${isActive("/buyer-dashboard") ? "active" : ""}`}>
            Explore
          </Link>
          <a href="/#categories" className="nav-link">
            Categories
          </a>
          <a href="/#artisans" className="nav-link">
            Artisans
          </a>
          <a href="/#story" className="nav-link">
            About
          </a>
        </nav>

        {/* Right Utility Actions */}
        <div className="navbar-utilities">
          {/* Wishlist Link for BUYER */}
          {storedUser && (
            <Link to="/wishlist" className="cart-btn-link" title="View Wishlist">
              <div className="cart-icon-wrapper">
                <span style={{ fontSize: "1.2rem" }}>♥</span>
                {wishlistCount > 0 && <span className="cart-badge-count">{wishlistCount}</span>}
              </div>
            </Link>
          )}

          {/* Cart Icon for all logged-in users */}
          {(storedUser || !activeRole) && (
            <Link to="/cart" className="cart-btn-link" title="View Cart">
              <div className="cart-icon-wrapper">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-2z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                {cartCount > 0 && <span className="cart-badge-count">{cartCount}</span>}
              </div>
            </Link>
          )}

          {/* In-App Notifications Bell */}
          {storedUser && <NotificationBell userId={storedUser.id} />}

          {/* User Auth Controls / Profile Pills */}
          {!activeRole ? (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Join Marketplace
              </Link>
            </div>
          ) : (
            <div className="user-profile-menu">
              <Link to="/profile" className="btn btn-outline btn-sm" title="My Profile">
                👤 {storedUser.username}
              </Link>

              {activeRole === "BUYER" && (
                <Link to="/buyer-dashboard" className="btn btn-secondary btn-sm">
                  Dashboard
                </Link>
              )}

              {activeRole === "SELLER" && (
                <>
                  <Link to="/seller" className="btn btn-secondary btn-sm">
                    Studio
                  </Link>
                  <Link to="/add-product" className="btn btn-primary btn-sm">
                    + Add Craft
                  </Link>
                </>
              )}

              {activeRole === "ADMIN" && (
                <Link to="/admin" className="btn btn-secondary btn-sm">
                  Admin
                </Link>
              )}

              <button onClick={handleLogout} className="btn-logout" title="Logout">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
              </button>
            </div>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            className="hamburger-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className={`hamburger-bar ${mobileMenuOpen ? "open" : ""}`}></span>
            <span className={`hamburger-bar ${mobileMenuOpen ? "open" : ""}`}></span>
            <span className={`hamburger-bar ${mobileMenuOpen ? "open" : ""}`}></span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer animate-fade-in">
          <nav className="mobile-nav-links">
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
            <Link to="/buyer-dashboard" onClick={() => setMobileMenuOpen(false)}>Explore Handcrafted</Link>
            <a href="/#categories" onClick={() => setMobileMenuOpen(false)}>Categories</a>
            <a href="/#artisans" onClick={() => setMobileMenuOpen(false)}>Meet Artisans</a>
            <a href="/#story" onClick={() => setMobileMenuOpen(false)}>About Us</a>

            {storedUser && (
              <>
                <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>My Profile ({storedUser.username})</Link>
                <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)}>Wishlist ({wishlistCount})</Link>
              </>
            )}

            {activeRole === "BUYER" && (
              <>
                <Link to="/buyer-dashboard" onClick={() => setMobileMenuOpen(false)}>Dashboard</Link>
                <Link to="/cart" onClick={() => setMobileMenuOpen(false)}>Cart ({cartCount})</Link>
              </>
            )}

            {activeRole === "SELLER" && (
              <>
                <Link to="/seller" onClick={() => setMobileMenuOpen(false)}>Seller Studio</Link>
                <Link to="/add-product" onClick={() => setMobileMenuOpen(false)}>+ Add Product</Link>
              </>
            )}

            {activeRole === "ADMIN" && (
              <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>Admin Panel</Link>
            )}

            {!activeRole ? (
              <div className="mobile-auth-btns">
                <Link to="/login" className="btn btn-outline" onClick={() => setMobileMenuOpen(false)}>Login</Link>
                <Link to="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>Register</Link>
              </div>
            ) : (
              <button
                onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                className="btn btn-danger btn-sm full-width margin-top"
              >
                Logout
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;