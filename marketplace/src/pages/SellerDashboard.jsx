import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { apiFetch } from "../services/api";
import "./SellerDashboard.css";

const SellerDashboard = () => {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("products"); // products, orders, stock

  const [editingStockId, setEditingStockId] = useState(null);
  const [stockInput, setStockInput] = useState("");

  const [searchProductQuery, setSearchProductQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");

  const fetchDashboardData = async () => {
    if (!currentUser?.id) {
      setLoading(false);
      return;
    }
    try {
      const statsRes = await apiFetch(`/api/seller/dashboard/${currentUser.id}`);
      setStats(statsRes);
      if (statsRes.products) setProducts(statsRes.products);

      const ordersRes = await apiFetch(`/api/orders/seller/${currentUser.id}`);
      if (Array.isArray(ordersRes)) setOrders(ordersRes);
    } catch (err) {
      console.error("Failed to load seller dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [currentUser?.id]);

  const handleUpdateStock = async (productId) => {
    if (stockInput === "" || isNaN(stockInput) || Number(stockInput) < 0) {
      alert("Please enter a valid stock number.");
      return;
    }
    try {
      await apiFetch(`/api/products/${productId}/stock`, {
        method: "PUT",
        body: JSON.stringify({ stock: Number(stockInput) }),
      });
      setEditingStockId(null);
      fetchDashboardData();
    } catch (err) {
      alert(err.message || "Failed to update stock");
    }
  };

  const handleToggleStatus = async (productId) => {
    try {
      await apiFetch(`/api/products/${productId}/status`, { method: "PUT" });
      fetchDashboardData();
    } catch (err) {
      alert(err.message || "Failed to toggle status");
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this craft product?")) return;
    try {
      await apiFetch(`/api/products/${productId}`, { method: "DELETE" });
      fetchDashboardData();
    } catch (err) {
      alert(err.message || "Failed to delete product");
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      fetchDashboardData();
    } catch (err) {
      alert(err.message || "Failed to update order status");
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name?.toLowerCase().includes(searchProductQuery.toLowerCase())
  );

  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter === "ALL") return true;
    return o.status?.toUpperCase() === orderStatusFilter;
  });

  return (
    <div className="seller-dashboard-wrapper">
      <Navbar role="SELLER" />

      <main className="craftique-container section-padding">
        {/* Studio Header */}
        <div className="seller-studio-header flex-header animate-fade-in">
          <div>
            <span className="badge badge-terracotta">Artisan Studio</span>
            <h1>Welcome, {currentUser?.username || "Maker"}</h1>
            <p>Manage your handcrafted inventory, track incoming orders, and monitor sales.</p>
          </div>
          <Link to="/add-product" className="btn btn-primary btn-lg">
            + List New Craft
          </Link>
        </div>

        {/* Dashboard Stat Cards */}
        <div className="stats-cards-grid margin-top-md">
          <div className="stat-card">
            <span className="stat-title">Total Products</span>
            <strong className="stat-value">{stats?.totalProducts || products.length}</strong>
            <span className="stat-subtitle">Active & Hidden Items</span>
          </div>

          <div className="stat-card">
            <span className="stat-title">Total Orders</span>
            <strong className="stat-value">{stats?.totalOrders || orders.length}</strong>
            <span className="stat-subtitle">Lifetime Craft Sales</span>
          </div>

          <div className="stat-card highlight">
            <span className="stat-title">Total Revenue</span>
            <strong className="stat-value">₹{Number(stats?.totalSales || 0).toLocaleString("en-IN")}</strong>
            <span className="stat-subtitle">Artisanal Earnings</span>
          </div>

          <div className="stat-card warning">
            <span className="stat-title">Pending Orders</span>
            <strong className="stat-value">{stats?.pendingOrders || 0}</strong>
            <span className="stat-subtitle">Awaiting Delivery</span>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="studio-tabs-bar margin-top-lg">
          <button
            className={`tab-btn ${activeTab === "products" ? "active" : ""}`}
            onClick={() => setActiveTab("products")}
          >
            📦 My Crafts ({products.length})
          </button>
          <button
            className={`tab-btn ${activeTab === "orders" ? "active" : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            🚚 Orders Management ({orders.length})
          </button>
          <button
            className={`tab-btn ${activeTab === "stock" ? "active" : ""}`}
            onClick={() => setActiveTab("stock")}
          >
            ⚠️ Low Stock Alert ({stats?.lowStockProducts?.length || 0})
          </button>
        </div>

        {/* Tab 1: Products Management */}
        {activeTab === "products" && (
          <div className="tab-content-card margin-top-md">
            <div className="card-header-flex">
              <input
                type="text"
                placeholder="Search my products..."
                value={searchProductQuery}
                onChange={(e) => setSearchProductQuery(e.target.value)}
                className="table-search-input"
              />
            </div>

            <div className="table-responsive">
              <table className="craftique-table">
                <thead>
                  <tr>
                    <th>Craft</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Discount</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center">No products found.</td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.name}</strong>
                        </td>
                        <td>{p.category || "Handicraft"}</td>
                        <td>₹{Number(p.price).toLocaleString("en-IN")}</td>
                        <td>{p.discountPercentage ? `${p.discountPercentage}% OFF` : "-"}</td>
                        <td>
                          {editingStockId === p.id ? (
                            <div className="inline-edit">
                              <input
                                type="number"
                                value={stockInput}
                                onChange={(e) => setStockInput(e.target.value)}
                                style={{ width: "60px" }}
                              />
                              <button onClick={() => handleUpdateStock(p.id)} className="btn btn-primary btn-xs">✓</button>
                              <button onClick={() => setEditingStockId(null)} className="btn btn-outline btn-xs">✕</button>
                            </div>
                          ) : (
                            <span onClick={() => { setEditingStockId(p.id); setStockInput(p.stock); }} className="clickable-stock" title="Click to edit stock">
                              {p.stock} ✏️
                            </span>
                          )}
                        </td>
                        <td>
                          <span className={`status-pill ${p.status ? p.status.toLowerCase() : "active"}`}>
                            {p.status}
                          </span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              onClick={() => handleToggleStatus(p.id)}
                              className="btn btn-secondary btn-xs"
                            >
                              {p.status === "ACTIVE" ? "Hide" : "Unhide"}
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="btn btn-danger btn-xs"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Orders Management */}
        {activeTab === "orders" && (
          <div className="tab-content-card margin-top-md">
            <div className="card-header-flex">
              <div className="status-filter-pills">
                {["ALL", "PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"].map((st) => (
                  <button
                    key={st}
                    className={`filter-pill ${orderStatusFilter === st ? "active" : ""}`}
                    onClick={() => setOrderStatusFilter(st)}
                  >
                    {st.replace(/_/g, " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="table-responsive">
              <table className="craftique-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Craft Item</th>
                    <th>Buyer</th>
                    <th>Qty</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center">No incoming orders match this filter.</td>
                    </tr>
                  ) : (
                    filteredOrders.map((ord) => (
                      <tr key={ord.id}>
                        <td>#{ord.id}</td>
                        <td>{ord.productName || ord.product?.name}</td>
                        <td>{ord.buyer?.username || "Buyer"}</td>
                        <td>{ord.quantity}</td>
                        <td>₹{Number(ord.totalAmount || ord.price).toLocaleString("en-IN")}</td>
                        <td>
                          <span className={`status-pill status-${ord.status ? ord.status.toLowerCase() : "placed"}`}>
                            {ord.status}
                          </span>
                        </td>
                        <td>
                          <select
                            value={ord.status}
                            onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                            className="status-select-sm"
                          >
                            <option value="PLACED">PLACED</option>
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="PROCESSING">PROCESSING</option>
                            <option value="SHIPPED">SHIPPED</option>
                            <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                            <option value="DELIVERED">DELIVERED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Low Stock Warning */}
        {activeTab === "stock" && (
          <div className="tab-content-card margin-top-md">
            <h3>Low Stock Inventory Warning (Stock &le; 5)</h3>
            <div className="table-responsive margin-top-sm">
              <table className="craftique-table">
                <thead>
                  <tr>
                    <th>Craft Name</th>
                    <th>Category</th>
                    <th>Current Stock</th>
                    <th>Price</th>
                    <th>Quick Restock</th>
                  </tr>
                </thead>
                <tbody>
                  {(!stats?.lowStockProducts || stats.lowStockProducts.length === 0) ? (
                    <tr>
                      <td colSpan="5" className="text-center">Great! All your listed products have sufficient stock.</td>
                    </tr>
                  ) : (
                    stats.lowStockProducts.map((p) => (
                      <tr key={p.id}>
                        <td><strong>{p.name}</strong></td>
                        <td>{p.category}</td>
                        <td>
                          <span className="badge badge-warning">{p.stock} items</span>
                        </td>
                        <td>₹{p.price}</td>
                        <td>
                          <button
                            onClick={() => {
                              const newQty = prompt(`Enter new stock count for ${p.name}:`, p.stock + 10);
                              if (newQty !== null) {
                                setStockInput(newQty);
                                handleUpdateStock(p.id);
                              }
                            }}
                            className="btn btn-primary btn-xs"
                          >
                            Restock +10
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default SellerDashboard;