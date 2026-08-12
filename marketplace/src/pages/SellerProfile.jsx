import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import { apiFetch } from "../services/api";
import "./SellerProfile.css";

const SellerProfile = () => {
  const { sellerId } = useParams();

  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSellerData = async () => {
      try {
        const userRes = await apiFetch(`/api/users/${sellerId}`);
        setSeller(userRes);

        const prodRes = await apiFetch(`/api/products/seller/${sellerId}`);
        if (Array.isArray(prodRes)) {
          setProducts(prodRes.filter((p) => p.status === "ACTIVE"));
        }
      } catch (err) {
        console.error("Failed to load seller profile:", err);
      } finally {
        setLoading(false);
      }
    };

    if (sellerId) fetchSellerData();
  }, [sellerId]);

  if (loading) {
    return (
      <div className="seller-profile-wrapper">
        <Navbar />
        <main className="craftique-container section-padding text-center">
          <p>Loading artisan profile...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="seller-profile-wrapper">
        <Navbar />
        <main className="craftique-container section-padding text-center">
          <h2>Artisan Profile Not Found</h2>
          <Link to="/buyer-dashboard" className="btn btn-primary margin-top">
            Return to Marketplace
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="seller-profile-wrapper">
      <Navbar />

      <main className="craftique-container section-padding">
        {/* Seller Banner Header */}
        <div className="seller-banner-card animate-fade-in">
          <div className="seller-avatar-large">
            <span>{seller.username ? seller.username.charAt(0).toUpperCase() : "A"}</span>
          </div>

          <div className="seller-info-content">
            <span className="artisan-badge">🪔 Verified Craftique Maker</span>
            <h1>{seller.username}</h1>
            <p className="seller-bio">
              {seller.bio || "Master craftsman preserving centuries-old traditional handicraft techniques."}
            </p>
            {seller.address && <p className="seller-location">📍 {seller.address}</p>}
          </div>

          <div className="seller-stats-box">
            <div className="stat-pill">
              <strong>{products.length}</strong>
              <span>Active Crafts</span>
            </div>
            <div className="stat-pill">
              <strong>★ 4.9</strong>
              <span>Artisan Rating</span>
            </div>
          </div>
        </div>

        {/* Seller Products Collection */}
        <div className="seller-crafts-section">
          <div className="section-header">
            <span className="section-tag">ARTISAN COLLECTION</span>
            <h2 className="section-title">Crafted by {seller.username}</h2>
          </div>

          {products.length === 0 ? (
            <p className="no-crafts-msg">This artisan currently has no active products listed.</p>
          ) : (
            <div className="product-grid-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SellerProfile;
