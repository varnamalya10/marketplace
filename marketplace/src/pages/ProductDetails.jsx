import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import defaultProductImage from "../assets/Hero.jpeg";
import "./ProductDetails.css";

const CATEGORY_FALLBACKS = {
  "Pottery & Clay":        "/images/pottery-products.png",
  "Handloom Textiles":     "/images/handloom-products.png",
  "Woodcraft":             "/images/woodcraft-products.png",
  "Artisanal Jewellery":   "/images/jewellery-products.png",
  "Home Decor":            "/images/home-decor-products.png",
  "Traditional Paintings": "/images/paintings-products.png",
};

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  // Reviews state
  const [reviewsData, setReviewsData] = useState({ totalReviews: 0, averageRating: 0, reviews: [] });
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [reviewMsg, setReviewMsg] = useState({ type: "", text: "" });

  const fetchReviews = async () => {
    try {
      const data = await apiFetch(`/api/reviews/product/${id}`);
      setReviewsData(data);
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
    }
  };

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch(`/api/products/${id}`);
        setProduct(data);

        // Store recently viewed product in localStorage
        const recent = JSON.parse(localStorage.getItem("recentlyViewed") || "[]");
        const filtered = recent.filter((p) => p.id !== data.id);
        filtered.unshift(data);
        localStorage.setItem("recentlyViewed", JSON.stringify(filtered.slice(0, 8)));

        // Check wishlist state
        if (currentUser?.id) {
          apiFetch(`/api/wishlist/check/${currentUser.id}/${data.id}`)
            .then((res) => setIsWishlisted(res.isWishlisted))
            .catch(() => {});
        }
      } catch (err) {
        console.error("Error fetching product details:", err);
        setError("We couldn't find the product you're looking for. It may have been removed.");
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
    fetchReviews();
  }, [id, currentUser?.id]);

  const getImageSrc = () => {
    if (!product) return null;
    const src = product.imageUrl || product.image;
    if (!src) return null;
    // Handle full URLs, data URIs, and relative public paths (e.g. /images/...)
    if (
      src.startsWith("data:") ||
      src.startsWith("http") ||
      src.startsWith("/")
    ) {
      return src;
    }
    return `data:image/png;base64,${src}`;
  };

  const imageSrc = getImageSrc();
  const fallbackImage = CATEGORY_FALLBACKS[product?.category] || defaultProductImage;

  const toggleWishlist = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    try {
      if (isWishlisted) {
        await apiFetch(`/api/wishlist/remove/${currentUser.id}/${product.id}`, { method: "DELETE" });
        setIsWishlisted(false);
      } else {
        await apiFetch("/api/wishlist/add", {
          method: "POST",
          body: JSON.stringify({ userId: currentUser.id, productId: product.id }),
        });
        setIsWishlisted(true);
      }
      window.dispatchEvent(new Event("storage"));
    } catch (err) {
      console.error("Wishlist toggle error:", err);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    if (product.stock !== undefined && product.stock <= 0) {
      alert("Sorry, this craft item is currently out of stock.");
      return;
    }

    if (currentUser) {
      try {
        await apiFetch("/api/cart/add", {
          method: "POST",
          body: JSON.stringify({ userId: currentUser.id, productId: product.id, quantity }),
        });
      } catch (err) {
        console.error(err);
      }
    }

    let cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ ...product, quantity });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("storage"));

    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  const handleBuyNow = () => {
    if (!product) return;
    navigate("/order", { state: { product: { ...product, quantity } } });
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      navigate("/login");
      return;
    }
    setReviewMsg({ type: "", text: "" });
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          buyerId: currentUser.id,
          productId: product.id,
          rating: ratingInput,
          comment: commentInput,
        }),
      });
      setReviewMsg({ type: "success", text: "Review submitted successfully!" });
      setCommentInput("");
      fetchReviews();
    } catch (err) {
      setReviewMsg({ type: "error", text: err.message || "Failed to submit review" });
    }
  };

  const isOutOfStock = product?.stock !== undefined && product.stock <= 0;
  const isLowStock = product?.stock !== undefined && product.stock > 0 && product.stock <= 5;
  const hasDiscount = product?.discountPercentage && product.discountPercentage > 0;

  return (
    <div className="product-details-wrapper">
      <Navbar />

      <main className="product-details-main craftique-container">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading handcrafted details...</p>
          </div>
        ) : error || !product ? (
          <div className="error-state">
            <h2>Oops! Product Unavailable</h2>
            <p>{error || "This handmade item is currently unavailable."}</p>
            <Link to="/" className="btn btn-primary">Return to Marketplace</Link>
          </div>
        ) : (
          <>
            <div className="product-details-grid">
              {/* Left Side: Image */}
              <div className="product-image-container">
                <div className="main-image-box">
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt={product.name}
                      className="main-image"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = fallbackImage;
                      }}
                    />
                  ) : (
                    <img src={fallbackImage} alt={product.category || "Authentic Handmade Piece"} className="main-image" />
                  )}
                  {hasDiscount && (
                    <span className="details-discount-badge">{product.discountPercentage}% OFF</span>
                  )}
                </div>
              </div>

              {/* Right Side: Info */}
              <div className="product-info-container">
                <span className="product-category">{product.category || "Handcrafted Goods"}</span>
                <h1 className="product-title">{product.name}</h1>

                <div className="product-artisan">
                  Crafted by{" "}
                  {product.seller?.id ? (
                    <Link to={`/seller-profile/${product.seller.id}`} className="seller-link">
                      <strong>{product.seller.username}</strong>
                    </Link>
                  ) : (
                    <strong>{product.seller?.username || "Local Artisan"}</strong>
                  )}
                </div>

                <div className="price-rating-row">
                  <div className="product-price">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                    {hasDiscount && product.originalPrice && (
                      <span className="details-original-price">
                        ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                  <div className="details-rating-badge">
                    ★ {reviewsData.averageRating || 4.8} ({reviewsData.totalReviews} reviews)
                  </div>
                </div>

                <div className="stock-indicator-box">
                  {isOutOfStock ? (
                    <span className="stock-tag out-of-stock">Out of Stock</span>
                  ) : isLowStock ? (
                    <span className="stock-tag low-stock">Only {product.stock} items left in stock!</span>
                  ) : (
                    <span className="stock-tag in-stock">✓ In Stock ({product.stock} available)</span>
                  )}
                </div>

                <div className="product-description-title">The Story & Details</div>
                <p className="product-description">
                  {product.description || "Handcrafted by local master artisans using natural materials. Each piece carries unique character and charm."}
                </p>

                <div className="product-controls">
                  <div className="control-group">
                    <label>Quantity:</label>
                    <div className="quantity-selector">
                      <button
                        className="qty-btn"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        className="qty-input"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        min="1"
                        max={product.stock || 99}
                      />
                      <button
                        className="qty-btn"
                        onClick={() => setQuantity(Math.min(product.stock || 99, quantity + 1))}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="product-actions">
                    <button
                      onClick={handleAddToCart}
                      className="add-to-cart-btn"
                      disabled={isOutOfStock}
                    >
                      {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                    </button>
                    <button
                      onClick={handleBuyNow}
                      className="buy-now-btn"
                      disabled={isOutOfStock}
                    >
                      Buy Now
                    </button>
                    <button
                      className={`wishlist-toggle ${isWishlisted ? "active" : ""}`}
                      onClick={toggleWishlist}
                      title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      {isWishlisted ? "♥" : "♡"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Phase 10: Reviews & Ratings Section */}
            <section className="reviews-section margin-top-lg">
              <div className="reviews-header">
                <h2>Customer Reviews & Ratings</h2>
                <div className="overall-rating-card">
                  <span className="rating-num">★ {reviewsData.averageRating || 4.8}</span>
                  <span className="rating-count">Based on {reviewsData.totalReviews} reviews</span>
                </div>
              </div>

              {/* Add Review Form */}
              {currentUser?.role === "BUYER" && (
                <div className="add-review-card">
                  <h3>Write a Review</h3>
                  <p className="review-sub">Note: You can review items that you have purchased and received.</p>
                  {reviewMsg.text && (
                    <div className={`alert-box ${reviewMsg.type === "success" ? "alert-success" : "alert-error"}`}>
                      {reviewMsg.text}
                    </div>
                  )}
                  <form onSubmit={handleAddReview} className="review-form">
                    <div className="rating-select-group">
                      <label>Rating (1 to 5 Stars):</label>
                      <select value={ratingInput} onChange={(e) => setRatingInput(Number(e.target.value))}>
                        <option value={5}>★★★★★ (5 - Excellent)</option>
                        <option value={4}>★★★★☆ (4 - Very Good)</option>
                        <option value={3}>★★★☆☆ (3 - Good)</option>
                        <option value={2}>★★☆☆☆ (2 - Fair)</option>
                        <option value={1}>★☆☆☆☆ (1 - Poor)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <textarea
                        rows="3"
                        placeholder="Write your honest feedback about this craft..."
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        required
                      />
                    </div>

                    <button type="submit" className="btn btn-primary btn-sm">
                      Submit Review
                    </button>
                  </form>
                </div>
              )}

              {/* Reviews List */}
              <div className="reviews-list">
                {reviewsData.reviews?.length === 0 ? (
                  <p className="no-reviews-msg">No customer reviews yet. Be the first verified buyer to leave a review!</p>
                ) : (
                  reviewsData.reviews?.map((r) => (
                    <div key={r.id} className="review-item">
                      <div className="review-meta">
                        <strong>{r.buyer?.username || "Craft Buyer"}</strong>
                        <span className="review-stars">{"★".repeat(r.rating)}</span>
                        <span className="review-date">
                          {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "Recently"}
                        </span>
                      </div>
                      <p className="review-comment">{r.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </main>

      {/* Cart Success Notification */}
      {showNotification && (
        <div className="notification-toast">
          <span>✓</span> Added to your handcraft basket!
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ProductDetails;
