import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import EmptyState from "../components/EmptyState";
import defaultProductImage from "../assets/Hero.jpeg";
import { apiFetch } from "../services/api";
import "./Cart.css";

const CATEGORY_FALLBACKS = {
  "Pottery & Clay":        "/images/pottery-products.png",
  "Handloom Textiles":     "/images/handloom-products.png",
  "Woodcraft":             "/images/woodcraft-products.png",
  "Artisanal Jewellery":   "/images/jewellery-products.png",
  "Home Decor":            "/images/home-decor-products.png",
  "Traditional Paintings": "/images/paintings-products.png",
};

/** Returns a displayable image src from a product object, handling
 *  full URLs, data URIs, relative public paths, and base64 strings. */
const getCartItemImageSrc = (item) => {
  const src = item.imageUrl || item.image;
  if (!src) return null;
  if (src.startsWith("data:") || src.startsWith("http") || src.startsWith("/")) {
    return src;
  }
  return `data:image/png;base64,${src}`;
};

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const fetchCart = async () => {
    if (currentUser?.id) {
      try {
        const data = await apiFetch(`/api/cart/${currentUser.id}`);
        if (Array.isArray(data) && data.length > 0) {
          const items = data.map((ci) => ({
            ...ci.product,
            cartItemId: ci.id,
            quantity: ci.quantity,
          }));
          setCartItems(items);
          localStorage.setItem("cart", JSON.stringify(items));
          setLoading(false);
          return;
        }
      } catch (err) {
        console.error("DB cart fetch error:", err);
      }
    }
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCartItems(savedCart);
    setLoading(false);
  };

  useEffect(() => {
    fetchCart();
  }, [currentUser?.id]);

  const updateQuantity = async (item, qty) => {
    if (qty < 1) return;
    if (item.stock !== undefined && qty > item.stock) {
      alert(`Cannot exceed available stock of ${item.stock} items.`);
      return;
    }

    if (currentUser?.id && item.cartItemId) {
      try {
        await apiFetch(`/api/cart/${item.cartItemId}`, {
          method: "PUT",
          body: JSON.stringify({ quantity: qty }),
        });
      } catch (err) {
        console.error(err);
      }
    }

    const updatedCart = cartItems.map((i) =>
      i.id === item.id ? { ...i, quantity: qty } : i
    );
    setCartItems(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("storage"));
  };

  const removeItem = async (item) => {
    if (currentUser?.id && item.cartItemId) {
      try {
        await apiFetch(`/api/cart/${item.cartItemId}`, { method: "DELETE" });
      } catch (err) {
        console.error(err);
      }
    }
    const updatedCart = cartItems.filter((i) => i.id !== item.id);
    setCartItems(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("storage"));
  };

  const handleEmptyCart = async () => {
    if (currentUser?.id) {
      try {
        await apiFetch(`/api/cart/clear/${currentUser.id}`, { method: "DELETE" });
      } catch (err) {
        console.error(err);
      }
    }
    setCartItems([]);
    localStorage.setItem("cart", JSON.stringify([]));
    window.dispatchEvent(new Event("storage"));
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * (item.quantity || 1),
    0
  );
  const totalQuantity = cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0);
  const shipping = subtotal > 0 ? 0 : 0;
  const total = subtotal + shipping;

  const handleCheckoutAll = () => {
    if (cartItems.length === 0) return;
    const primaryItem = cartItems[0];
    navigate("/order", {
      state: {
        product: {
          ...primaryItem,
          name: cartItems.length > 1 ? `${primaryItem.name} + ${cartItems.length - 1} more items` : primaryItem.name,
          price: total,
          quantity: 1,
        },
        cartItems: cartItems,
      },
    });
  };

  return (
    <div className="cart-page-wrapper">
      <Navbar />

      <main className="cart-main-container">
        <div className="cart-header">
          <span className="badge badge-terracotta">Shopping Cart</span>
          <h1>Your Handcrafted Basket</h1>
          <p>Review items before placing your order directly with local artisans.</p>
        </div>

        {loading ? (
          <div className="loading-spinner-container">
            <div className="spinner"></div>
            <p>Loading cart items...</p>
          </div>
        ) : cartItems.length === 0 ? (
          <EmptyState
            icon={
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            }
            title="Your cart is waiting for something handmade."
            message="Support local independent craftsmen by adding unique handmade pottery, textiles, or decor to your cart."
            actionText="Explore Handicrafts"
            actionLink="/buyer-dashboard"
          />
        ) : (
          <div className="cart-grid-layout">
            {/* Left Items Column */}
            <div className="cart-items-column">
              <div className="cart-table-card">
                <div className="cart-table-header">
                  <span className="col-product">Product</span>
                  <span className="col-price">Price</span>
                  <span className="col-qty">Quantity</span>
                  <span className="col-subtotal">Subtotal</span>
                  <span className="col-action">Action</span>
                </div>

                <div className="cart-items-list">
                  {cartItems.map((item) => {
                    const imageSrc = getCartItemImageSrc(item);
                    const fallbackImage = CATEGORY_FALLBACKS[item.category] || defaultProductImage;

                    return (
                      <div key={item.id} className="cart-item-row">
                        {/* Product Info */}
                        <div className="col-product item-product-info">
                          <div className="item-thumb-box">
                            {imageSrc ? (
                              <img
                                src={imageSrc}
                                alt={item.name}
                                className="item-thumb"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = fallbackImage;
                                }}
                              />
                            ) : (
                              <img src={fallbackImage} alt={item.category || "Craftique Handmade"} className="item-thumb" />
                            )}
                          </div>
                          <div className="item-details">
                            <h4 className="item-name">{item.name}</h4>
                            <span className="item-badge">Authentic Handmade</span>
                            {item.stock !== undefined && (
                              <span className="item-stock-hint">
                                {item.stock <= 5 ? `⚠️ Only ${item.stock} left` : `In Stock: ${item.stock}`}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Price */}
                        <div className="col-price item-price">
                          ₹{Number(item.price).toLocaleString("en-IN")}
                        </div>

                        {/* Quantity Controls */}
                        <div className="col-qty item-qty-controls">
                          <button
                            className="qty-btn"
                            onClick={() => updateQuantity(item, (item.quantity || 1) - 1)}
                          >
                            -
                          </button>
                          <span className="qty-val">{item.quantity || 1}</span>
                          <button
                            className="qty-btn"
                            onClick={() => updateQuantity(item, (item.quantity || 1) + 1)}
                          >
                            +
                          </button>
                        </div>

                        {/* Subtotal */}
                        <div className="col-subtotal item-subtotal">
                          ₹{(Number(item.price) * (item.quantity || 1)).toLocaleString("en-IN")}
                        </div>

                        {/* Action */}
                        <div className="col-action">
                          <button
                            className="item-remove-btn"
                            onClick={() => removeItem(item)}
                            title="Remove from cart"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="cart-continue-bar">
                <Link to="/buyer-dashboard" className="btn btn-outline btn-sm">
                  &larr; Continue Shopping
                </Link>
                <button onClick={handleEmptyCart} className="btn btn-danger btn-sm">
                  Empty Cart
                </button>
              </div>
            </div>

            {/* Right Summary Sidebar */}
            <div className="cart-summary-column">
              <div className="summary-card">
                <h3 className="summary-title">Order Summary</h3>

                <div className="summary-row">
                  <span>Total Items</span>
                  <span className="val">{totalQuantity}</span>
                </div>

                <div className="summary-row">
                  <span>Subtotal</span>
                  <span className="val">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>

                <div className="summary-row">
                  <span>Artisanal Shipping</span>
                  <span className="val free-tag">FREE</span>
                </div>

                <div className="summary-divider"></div>

                <div className="summary-row total-row">
                  <span>Final Total</span>
                  <span className="total-val">₹{total.toLocaleString("en-IN")}</span>
                </div>

                <button
                  className="btn btn-primary btn-lg full-width checkout-btn"
                  onClick={handleCheckoutAll}
                >
                  Proceed to Checkout &rarr;
                </button>

                <div className="trust-checkout-notes">
                  <p>🔒 Direct Artisanal Marketplace Checkout</p>
                  <p>🌿 Inventory Reserved Upon Placing Order</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Cart;