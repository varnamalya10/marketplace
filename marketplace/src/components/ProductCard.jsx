import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../services/api";
import defaultProductImage from "../assets/Hero.jpeg";
import "./ProductCard.css";

// Category-specific fallback images — so a failed pottery image never
// falls back to the same Hero.jpeg as a jewellery or painting product.
const CATEGORY_FALLBACKS = {
  "Pottery & Clay":        "/images/pottery-products.png",
  "Handloom Textiles":     "/images/handloom-products.png",
  "Woodcraft":             "/images/woodcraft-products.png",
  "Artisanal Jewellery":   "/images/jewellery-products.png",
  "Home Decor":            "/images/home-decor-products.png",
  "Traditional Paintings": "/images/paintings-products.png",
};

const ProductCard = ({ product, onAddToCart, onBuy, isSellerView = false, initialWishlisted = false, onWishlistToggle }) => {
  const navigate = useNavigate();
  const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  // Check wishlist state from DB if user is logged in
  useEffect(() => {
    if (currentUser?.id && product?.id && !isSellerView) {
      apiFetch(`/api/wishlist/check/${currentUser.id}/${product.id}`)
        .then((res) => setIsWishlisted(res.isWishlisted))
        .catch(() => {});
    }
  }, [currentUser?.id, product?.id, isSellerView]);

  if (!product) return null;

  const getImageSrc = () => {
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
    // Assume base64 encoded image stored in DB
    return `data:image/png;base64,${src}`;
  };

  const imageSrc = getImageSrc();
  const fallbackImage = CATEGORY_FALLBACKS[product.category] || defaultProductImage;

  const toggleWishlist = async (e) => {
    e.stopPropagation();
    if (!currentUser) {
      navigate("/login");
      return;
    }
    if (loadingWishlist) return;

    setLoadingWishlist(true);
    try {
      if (isWishlisted) {
        await apiFetch(`/api/wishlist/remove/${currentUser.id}/${product.id}`, {
          method: "DELETE",
        });
        setIsWishlisted(false);
        if (onWishlistToggle) onWishlistToggle(product.id, false);
      } else {
        await apiFetch("/api/wishlist/add", {
          method: "POST",
          body: JSON.stringify({ userId: currentUser.id, productId: product.id }),
        });
        setIsWishlisted(true);
        if (onWishlistToggle) onWishlistToggle(product.id, true);
      }
    } catch (err) {
      console.error("Wishlist error:", err);
    } finally {
      setLoadingWishlist(false);
    }
  };

  const handleAddToCart = async (e) => {
    if (e) e.stopPropagation();
    if (product.stock !== undefined && product.stock <= 0) {
      alert("Sorry, this item is out of stock.");
      return;
    }

    if (currentUser) {
      try {
        await apiFetch("/api/cart/add", {
          method: "POST",
          body: JSON.stringify({
            userId: currentUser.id,
            productId: product.id,
            quantity: 1,
          }),
        });
      } catch (err) {
        console.error("Cart error:", err.message);
      }
    }

    // Also sync localStorage for seamless UI update
    let cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("storage"));

    if (onAddToCart) {
      onAddToCart(product);
    } else {
      navigate("/cart");
    }
  };

  const isOutOfStock = product.stock !== undefined && product.stock <= 0;
  const isLowStock = product.stock !== undefined && product.stock > 0 && product.stock <= 5;
  const hasDiscount = product.discountPercentage && product.discountPercentage > 0;

  return (
    <div className={`product-card ${isOutOfStock ? "out-of-stock-card" : ""}`}>
      {/* Image & Wishlist Container */}
      <div className="product-card-image-box">
        <Link to={`/products/${product.id}`} className="product-image-link">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={product.name}
              className="product-card-img"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = fallbackImage;
              }}
            />
          ) : (
            <img src={fallbackImage} alt={product.category || "Craftique Handmade"} className="product-card-img" />
          )}
        </Link>

        {/* Badges */}
        <div className="product-badge-group">
          {hasDiscount && (
            <span className="product-card-badge discount-badge">
              {product.discountPercentage}% OFF
            </span>
          )}
          {product.category && (
            <span className="product-card-badge category-tag">{product.category}</span>
          )}
          {isOutOfStock && (
            <span className="product-card-badge oos-badge">Out of Stock</span>
          )}
          {isLowStock && (
            <span className="product-card-badge low-stock-badge">
              Only {product.stock} Left!
            </span>
          )}
        </div>

        {/* Circular Wishlist Button */}
        {!isSellerView && (
          <button
            className={`wishlist-btn ${isWishlisted ? "active" : ""}`}
            onClick={toggleWishlist}
            disabled={loadingWishlist}
            title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-label="Wishlist"
          >
            {isWishlisted ? "♥" : "♡"}
          </button>
        )}
      </div>

      {/* Product Content Details */}
      <div className="product-card-content">
        <div className="product-card-meta">
          <span className="artisan-by-line">
            by {product.seller?.username ? product.seller.username : "Craftique Artisan"}
          </span>
          <div className="product-card-rating">
            <span className="star">★</span> {product.averageRating ? product.averageRating : "4.8"}
          </div>
        </div>

        <Link to={`/products/${product.id}`} className="product-title-link">
          <h3 className="product-card-title" title={product.name}>
            {product.name}
          </h3>
        </Link>

        <div className="product-card-footer">
          <div className="product-card-price-box">
            <span className="price-value">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </span>
            {hasDiscount && product.originalPrice && (
              <span className="original-price-strike">
                ₹{Number(product.originalPrice).toLocaleString("en-IN")}
              </span>
            )}
          </div>

          {!isSellerView && (
            <div className="product-card-actions">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`btn btn-primary btn-sm card-cart-btn ${isOutOfStock ? "disabled" : ""}`}
              >
                {isOutOfStock ? "Out of Stock" : "Add to Cart"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;