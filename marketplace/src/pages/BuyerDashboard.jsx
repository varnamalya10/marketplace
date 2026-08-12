import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiFetch } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import "./BuyerDashboard.css";

const BuyerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [toastMessage, setToastMessage] = useState(null);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const fetchProductsAndCategories = async () => {
    setLoading(true);
    try {
      const prodData = await apiFetch("/api/products/all");
      if (Array.isArray(prodData)) setProducts(prodData);

      const catData = await apiFetch("/api/categories");
      if (Array.isArray(catData)) setCategories(catData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductsAndCategories();

    // Load recently viewed
    const savedRecent = JSON.parse(localStorage.getItem("recentlyViewed") || "[]");
    setRecentlyViewed(savedRecent);
  }, []);

  // Apply category filter from URL query param whenever it changes
  useEffect(() => {
    const urlCategory = searchParams.get("category");
    if (urlCategory) {
      setSelectedCategory(decodeURIComponent(urlCategory));
    } else {
      setSelectedCategory("All");
    }
  }, [searchParams]);

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("default");
  };

  // Filter & Sort Logic
  const getFilteredProducts = () => {
    let result = [...products];

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== "All") {
      result = result.filter(
        (p) =>
          p.category?.toLowerCase() === selectedCategory.toLowerCase() ||
          p.categoryEntity?.name?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (minPrice !== "" && !isNaN(minPrice)) {
      result = result.filter((p) => p.price >= Number(minPrice));
    }

    if (maxPrice !== "" && !isNaN(maxPrice)) {
      result = result.filter((p) => p.price <= Number(maxPrice));
    }

    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    return result;
  };

  const filteredProducts = getFilteredProducts();

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const handleAddToCart = (product) => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    // localStorage sync (DB call is done inside ProductCard itself)
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingProduct = cart.find((item) => item.id === product.id);
    if (existingProduct) {
      existingProduct.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    showToast(`"${product.name}" added to cart!`);
    window.dispatchEvent(new Event("storage"));
  };

  const handleBuy = (product) => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    navigate("/order", { state: { product } });
  };

  const categoryList = ["All", ...categories.map((c) => c.name)];

  return (
    <div className="buyer-dashboard-wrapper">
      <Navbar />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast-notification animate-fade-in">
          <span>🌿 {toastMessage}</span>
          <button onClick={() => navigate("/cart")} className="toast-link">
            View Cart &rarr;
          </button>
        </div>
      )}

      {/* Catalog Banner Header */}
      <section className="catalog-header-banner">
        <div className="craftique-container">
          <div className="catalog-title-group">
            <span className="badge badge-terracotta">
              {selectedCategory !== "All" ? selectedCategory : "Craftique Marketplace"}
            </span>
            <h1>
              {selectedCategory !== "All"
                ? `${selectedCategory} Collection`
                : "Explore Handcrafted Collections"}
            </h1>
            <p>
              {selectedCategory !== "All"
                ? `Authentic handmade ${selectedCategory.toLowerCase()} crafted by India's finest artisans.`
                : "Find authentic items made with care by India's local master artisans."}
            </p>
          </div>

          {/* Search Box */}
          <div className="catalog-search-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Search handcrafted pots, silk sarees, wooden lamps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="clear-search" onClick={() => setSearchQuery("")}>
                ✕
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Catalog Filter Controls */}
      <section className="catalog-controls-section">
        <div className="craftique-container controls-flex">
          {/* Category Chips */}
          <div className="category-chips">
            {categoryList.map((cat) => (
              <button
                key={cat}
                className={`chip ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Price Range & Sort Bar */}
          <div className="catalog-filter-bar">
            <div className="price-inputs">
              <input
                type="number"
                placeholder="Min ₹"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="filter-input"
              />
              <span>-</span>
              <input
                type="number"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="filter-input"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="default">Sort by: Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
            </select>

            <button onClick={handleClearFilters} className="btn btn-outline btn-sm">
              Clear Filters
            </button>
          </div>
        </div>
      </section>

      {/* Main Product Grid */}
      <main className="craftique-container catalog-content">
        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            title="No handcrafted pieces found."
            description={
              searchQuery || selectedCategory !== "All" || minPrice || maxPrice
                ? "No products matched your exact search/filter criteria."
                : "No products currently listed in the marketplace."
            }
            actionText="Clear All Filters"
            onAction={handleClearFilters}
          />
        ) : (
          <div className="catalog-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                onBuy={handleBuy}
              />
            ))}
          </div>
        )}

        {/* Phase 18: Recently Viewed Products */}
        {recentlyViewed.length > 0 && (
          <section className="recently-viewed-section margin-top-xl">
            <div className="section-header">
              <span className="section-tag">YOUR BROWSING HISTORY</span>
              <h2 className="section-title">Recently Viewed Crafts</h2>
            </div>
            <div className="catalog-grid">
              {recentlyViewed.slice(0, 4).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onBuy={handleBuy}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default BuyerDashboard;