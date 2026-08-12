import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import EmptyState from "../components/EmptyState";
import { apiFetch } from "../services/api";
import "./Wishlist.css";

const Wishlist = () => {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    if (!currentUser?.id) {
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch(`/api/wishlist/${currentUser.id}`);
      if (Array.isArray(data)) {
        setWishlistItems(data);
      }
    } catch (err) {
      console.error("Failed to fetch wishlist:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [currentUser?.id]);

  const handleRemove = async (productId) => {
    if (!currentUser?.id) return;
    try {
      await apiFetch(`/api/wishlist/remove/${currentUser.id}/${productId}`, {
        method: "DELETE",
      });
      setWishlistItems((prev) => prev.filter((item) => item.product?.id !== productId));
      window.dispatchEvent(new Event("storage"));
    } catch (err) {
      console.error("Failed to remove item:", err);
    }
  };

  const handleMoveToCart = async (product) => {
    if (!currentUser?.id) return;
    try {
      await apiFetch("/api/cart/add", {
        method: "POST",
        body: JSON.stringify({ userId: currentUser.id, productId: product.id, quantity: 1 }),
      });
      await handleRemove(product.id);
      window.dispatchEvent(new Event("storage"));
      navigate("/cart");
    } catch (err) {
      alert(err.message || "Failed to move item to cart");
    }
  };

  if (!currentUser) {
    return (
      <div className="wishlist-wrapper">
        <Navbar />
        <main className="craftique-container section-padding">
          <div className="wishlist-login-prompt">
            <h2>Your Wishlist</h2>
            <p>Please log in to view and save your favorite handcrafted items.</p>
            <Link to="/login" className="btn btn-primary margin-top">
              Log In
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="wishlist-wrapper">
      <Navbar />

      <main className="craftique-container section-padding">
        <div className="wishlist-header">
          <div>
            <span className="section-tag">SAVED HANDICRAFTS</span>
            <h1 className="section-title">My Wishlist ({wishlistItems.length})</h1>
          </div>
          <Link to="/buyer-dashboard" className="btn btn-outline">
            &larr; Explore More Crafts
          </Link>
        </div>

        {loading ? (
          <div className="loading-spinner-container">
            <div className="spinner"></div>
            <p>Loading your saved wishlist...</p>
          </div>
        ) : wishlistItems.length === 0 ? (
          <EmptyState
            icon="♥"
            title="Your Wishlist is Empty"
            description="Save items you love by clicking the heart icon on any craft card."
            actionText="Browse Handcrafted Collection"
            actionLink="/buyer-dashboard"
          />
        ) : (
          <div className="wishlist-grid">
            {wishlistItems.map((item) => {
              const p = item.product;
              if (!p) return null;
              return (
                <div key={item.id} className="wishlist-card-wrapper">
                  <ProductCard
                    product={p}
                    initialWishlisted={true}
                    onWishlistToggle={() => handleRemove(p.id)}
                  />
                  <div className="wishlist-card-actions">
                    <button
                      onClick={() => handleMoveToCart(p)}
                      className="btn btn-primary btn-sm full-width"
                      disabled={p.stock <= 0}
                    >
                      {p.stock <= 0 ? "Out of Stock" : "Move to Cart →"}
                    </button>
                    <button
                      onClick={() => handleRemove(p.id)}
                      className="btn btn-outline btn-sm full-width margin-top-xs"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Wishlist;
