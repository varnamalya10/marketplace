import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { apiFetch } from "../services/api";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(false);
  const [activeTab, setActiveTab] = useState("users"); // users, products, orders, categories, reports

  // Data states
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataErrors, setDataErrors] = useState({});

  // Filters
  const [userRoleFilter, setUserRoleFilter] = useState("ALL");
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");

  // Category Modal / Form
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [catMsg, setCatMsg] = useState("");

  // Reports
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reportData, setReportData] = useState(null);

  const fetchAdminData = async () => {
    setLoading(true);
    setStatsError(false);
    setDataErrors({});

    // Run all fetches in parallel — each fails independently
    const [statsRes, usersRes, prodRes, ordRes, catRes] = await Promise.allSettled([
      apiFetch("/api/admin/dashboard"),
      apiFetch("/api/admin/users"),
      apiFetch("/api/admin/products"),
      apiFetch("/api/orders/all"),
      apiFetch("/api/categories"),
    ]);

    const errors = {};

    if (statsRes.status === "fulfilled") {
      setStats(statsRes.value);
    } else {
      console.error("Admin stats fetch failed:", statsRes.reason);
      setStatsError(true);
    }

    if (usersRes.status === "fulfilled" && Array.isArray(usersRes.value)) {
      setUsers(usersRes.value);
    } else if (usersRes.status === "rejected") {
      console.error("Users fetch failed:", usersRes.reason);
      errors.users = true;
    }

    if (prodRes.status === "fulfilled" && Array.isArray(prodRes.value)) {
      setProducts(prodRes.value);
    } else if (prodRes.status === "rejected") {
      console.error("Products fetch failed:", prodRes.reason);
      errors.products = true;
    }

    if (ordRes.status === "fulfilled" && Array.isArray(ordRes.value)) {
      setOrders(ordRes.value);
    } else if (ordRes.status === "rejected") {
      console.error("Orders fetch failed:", ordRes.reason);
      errors.orders = true;
    }

    if (catRes.status === "fulfilled" && Array.isArray(catRes.value)) {
      setCategories(catRes.value);
    } else if (catRes.status === "rejected") {
      console.error("Categories fetch failed:", catRes.reason);
      errors.categories = true;
    }

    setDataErrors(errors);
    setLoading(false);
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // User Management Handlers
  const handleToggleUserActive = async (userId) => {
    try {
      await apiFetch(`/api/admin/users/${userId}/toggle-active`, { method: "PUT" });
      fetchAdminData();
    } catch (err) {
      alert(err.message || "Failed to toggle user status");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await apiFetch(`/api/admin/delete-user/${userId}`, { method: "DELETE" });
      fetchAdminData();
    } catch (err) {
      alert(err.message || "Failed to delete user");
    }
  };

  // Product Management Handlers
  const handleToggleProductStatus = async (productId) => {
    try {
      await apiFetch(`/api/admin/products/${productId}/status`, { method: "PUT" });
      fetchAdminData();
    } catch (err) {
      alert(err.message || "Failed to toggle product status");
    }
  };

  const handleToggleFeatured = async (productId) => {
    try {
      await apiFetch(`/api/admin/products/${productId}/featured`, { method: "PUT" });
      fetchAdminData();
    } catch (err) {
      alert(err.message || "Failed to toggle featured status");
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await apiFetch(`/api/admin/delete-product/${productId}`, { method: "DELETE" });
      fetchAdminData();
    } catch (err) {
      alert(err.message || "Failed to delete product");
    }
  };

  // Category Handlers
  const handleAddCategory = async (e) => {
    e.preventDefault();
    setCatMsg("");
    try {
      await apiFetch("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name: newCatName, description: newCatDesc }),
      });
      setNewCatName("");
      setNewCatDesc("");
      setCatMsg("Category added successfully!");
      fetchAdminData();
    } catch (err) {
      setCatMsg(err.message || "Failed to add category");
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    try {
      await apiFetch(`/api/categories/${catId}`, { method: "DELETE" });
      fetchAdminData();
    } catch (err) {
      alert(err.message || "Failed to delete category");
    }
  };

  // Order Cancel Handler
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Cancel this order?")) return;
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      fetchAdminData();
    } catch (err) {
      alert(err.message || "Failed to cancel order");
    }
  };

  // Sales Report Fetcher
  const handleFetchReport = async () => {
    try {
      const data = await apiFetch(`/api/reports/sales?fromDate=${fromDate}&toDate=${toDate}`);
      setReportData(data);
    } catch (err) {
      alert(err.message || "Failed to fetch report");
    }
  };

  // CSV Export Utility
  const handleExportCSV = () => {
    const listToExport = reportData?.orders || orders;
    if (listToExport.length === 0) {
      alert("No order data to export.");
      return;
    }

    const headers = ["Order ID", "Date", "Buyer", "Seller", "Product", "Quantity", "Total (INR)", "Status", "Address"];
    const rows = listToExport.map((o) => [
      o.id,
      o.orderDate ? new Date(o.orderDate).toLocaleDateString("en-IN") : "",
      o.buyer?.username || "",
      o.seller?.username || "",
      `"${o.productName || o.product?.name || ""}"`,
      o.quantity || 1,
      o.totalAmount || o.price || 0,
      o.status || "",
      `"${o.address || ""}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Craftique_Sales_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtering Logic
  const filteredUsers = users.filter((u) => {
    const matchesRole = userRoleFilter === "ALL" || u.role === userRoleFilter;
    const matchesQuery = userSearchQuery === "" ||
      u.username?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearchQuery.toLowerCase());
    return matchesRole && matchesQuery;
  });

  const filteredProducts = products.filter((p) =>
    p.name?.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
    p.category?.toLowerCase().includes(productSearchQuery.toLowerCase())
  );

  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter === "ALL") return true;
    return o.status?.toUpperCase() === orderStatusFilter;
  });

  return (
    <div className="admin-dashboard-wrapper">
      <Navbar role="ADMIN" />

      <main className="craftique-container section-padding">
        {/* Admin Header */}
        <div className="admin-header flex-header animate-fade-in">
          <div>
            <span className="badge badge-admin">Super Admin Panel</span>
            <h1>Craftique Platform Management</h1>
            <p>Monitor platform statistics, manage users, categories, products, orders and generate sales reports.</p>
          </div>
          <button onClick={fetchAdminData} className="btn btn-secondary btn-sm">↻ Refresh</button>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="admin-loading-state margin-top-lg">
            <div className="spinner"></div>
            <p>Loading dashboard data...</p>
          </div>
        ) : (
          <>
            {/* Fetch Error Banner */}
            {statsError && (
              <div className="fetch-error-banner margin-top-md">
                ⚠️ Could not load summary statistics. The data below may be from partial results.
              </div>
            )}

            {/* Admin Stat Cards */}
            <div className="stats-cards-grid margin-top-md">
              <div className="stat-card">
                <span className="stat-title">Total Users</span>
                <strong className="stat-value">
                  {stats != null ? stats.totalUsers : users.length}
                </strong>
                <span className="stat-subtitle">
                  {stats != null ? stats.totalBuyers : 0} Buyers &nbsp;|&nbsp;
                  {stats != null ? stats.totalSellers : 0} Sellers
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-title">Total Products</span>
                <strong className="stat-value">
                  {stats != null ? stats.totalProducts : products.length}
                </strong>
                <span className="stat-subtitle">Across {categories.length} Categories</span>
              </div>

              <div className="stat-card highlight">
                <span className="stat-title">Platform Revenue</span>
                <strong className="stat-value">
                  ₹{Number(stats?.totalRevenue ?? 0).toLocaleString("en-IN")}
                </strong>
                <span className="stat-subtitle">Total Marketplace Volume</span>
              </div>

              <div className="stat-card">
                <span className="stat-title">Total Orders</span>
                <strong className="stat-value">
                  {stats != null ? stats.totalOrders : orders.length}
                </strong>
                <span className="stat-subtitle">
                  {stats != null ? stats.deliveredOrders : 0} Delivered &nbsp;|&nbsp;
                  {stats != null ? stats.pendingOrders : 0} Pending
                </span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="studio-tabs-bar margin-top-lg">
              <button className={`tab-btn ${activeTab === "users" ? "active" : ""}`} onClick={() => setActiveTab("users")}>
                👥 User Management ({users.length})
              </button>
              <button className={`tab-btn ${activeTab === "products" ? "active" : ""}`} onClick={() => setActiveTab("products")}>
                🏺 Product Catalog ({products.length})
              </button>
              <button className={`tab-btn ${activeTab === "orders" ? "active" : ""}`} onClick={() => setActiveTab("orders")}>
                🚚 Orders Overview ({orders.length})
              </button>
              <button className={`tab-btn ${activeTab === "categories" ? "active" : ""}`} onClick={() => setActiveTab("categories")}>
                🏷️ Craft Categories ({categories.length})
              </button>
              <button className={`tab-btn ${activeTab === "reports" ? "active" : ""}`} onClick={() => setActiveTab("reports")}>
                📊 Sales Reports & Export
              </button>
            </div>

            {/* Tab 1: Users Management */}
            {activeTab === "users" && (
              <div className="tab-content-card margin-top-md">
                {dataErrors.users && (
                  <div className="fetch-error-banner" style={{margin: '16px 24px 0'}}>⚠️ Failed to load users. Check backend connectivity.</div>
                )}
                <div className="card-header-flex">
                  <input
                    type="text"
                    placeholder="Search users by name or email..."
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    className="table-search-input"
                  />

                  <div className="status-filter-pills">
                    {["ALL", "BUYER", "SELLER", "ADMIN"].map((r) => (
                      <button
                        key={r}
                        className={`filter-pill ${userRoleFilter === r ? "active" : ""}`}
                        onClick={() => setUserRoleFilter(r)}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="craftique-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Joined</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.length === 0 ? (
                        <tr className="empty-state-row">
                          <td colSpan="7">
                            {dataErrors.users ? "Unable to load users." : "No users found."}
                          </td>
                        </tr>
                      ) : filteredUsers.map((u) => (
                        <tr key={u.id}>
                          <td>#{u.id}</td>
                          <td><strong>{u.username}</strong></td>
                          <td>{u.email}</td>
                          <td>
                            <span className={`role-badge role-${u.role ? u.role.toLowerCase() : "buyer"}`}>
                              {u.role}
                            </span>
                          </td>
                          <td>
                            <span className={`status-pill ${u.active !== false ? "active" : "deactivated"}`}>
                              {u.active !== false ? "ACTIVE" : "DEACTIVATED"}
                            </span>
                          </td>
                          <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</td>
                          <td>
                            <div className="table-actions">
                              <button
                                onClick={() => handleToggleUserActive(u.id)}
                                className="btn btn-secondary btn-xs"
                              >
                                {u.active !== false ? "Deactivate" : "Activate"}
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="btn btn-danger btn-xs"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 2: Products Management */}
            {activeTab === "products" && (
              <div className="tab-content-card margin-top-md">
                {dataErrors.products && (
                  <div className="fetch-error-banner" style={{margin: '16px 24px 0'}}>⚠️ Failed to load products. Check backend connectivity.</div>
                )}
                <div className="card-header-flex">
                  <input
                    type="text"
                    placeholder="Search products by name or category..."
                    value={productSearchQuery}
                    onChange={(e) => setProductSearchQuery(e.target.value)}
                    className="table-search-input"
                  />
                </div>

                <div className="table-responsive">
                  <table className="craftique-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Seller</th>
                        <th>Featured</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.length === 0 ? (
                        <tr className="empty-state-row">
                          <td colSpan="9">
                            {dataErrors.products ? "Unable to load products." : "No products found."}
                          </td>
                        </tr>
                      ) : filteredProducts.map((p) => (
                        <tr key={p.id}>
                          <td>#{p.id}</td>
                          <td><strong>{p.name}</strong></td>
                          <td>{p.category || "Handicraft"}</td>
                          <td>₹{Number(p.price).toLocaleString("en-IN")}</td>
                          <td>{p.stock}</td>
                          <td>{p.seller?.username || "Artisan"}</td>
                          <td>
                            <button
                              onClick={() => handleToggleFeatured(p.id)}
                              className={`btn btn-xs ${p.featured ? "btn-primary" : "btn-outline"}`}
                            >
                              {p.featured ? "★ Featured" : "☆ Normal"}
                            </button>
                          </td>
                          <td>
                            <span className={`status-pill ${p.status ? p.status.toLowerCase() : "active"}`}>
                              {p.status}
                            </span>
                          </td>
                          <td>
                            <div className="table-actions">
                              <button
                                onClick={() => handleToggleProductStatus(p.id)}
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
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 3: Orders Overview */}
            {activeTab === "orders" && (
              <div className="tab-content-card margin-top-md">
                {dataErrors.orders && (
                  <div className="fetch-error-banner" style={{margin: '16px 24px 0'}}>⚠️ Failed to load orders. Check backend connectivity.</div>
                )}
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
                        <th>Date</th>
                        <th>Product</th>
                        <th>Buyer</th>
                        <th>Seller</th>
                        <th>Qty</th>
                        <th>Total Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.length === 0 ? (
                        <tr className="empty-state-row">
                          <td colSpan="9">
                            {dataErrors.orders ? "Unable to load orders." : "No orders found."}
                          </td>
                        </tr>
                      ) : filteredOrders.map((o) => (
                        <tr key={o.id}>
                          <td>#{o.id}</td>
                          <td>{o.orderDate ? new Date(o.orderDate).toLocaleDateString("en-IN") : "—"}</td>
                          <td>{o.productName || o.product?.name}</td>
                          <td>{o.buyer?.username || "Buyer"}</td>
                          <td>{o.seller?.username || "Seller"}</td>
                          <td>{o.quantity}</td>
                          <td>₹{Number(o.totalAmount || o.price).toLocaleString("en-IN")}</td>
                          <td>
                            <span className={`status-pill status-${o.status ? o.status.toLowerCase() : "placed"}`}>
                              {o.status}
                            </span>
                          </td>
                          <td>
                            {o.status !== "CANCELLED" && (
                              <button
                                onClick={() => handleCancelOrder(o.id)}
                                className="btn btn-danger btn-xs"
                              >
                                Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 4: Categories Management */}
            {activeTab === "categories" && (
              <div className="tab-content-card margin-top-md">
                {dataErrors.categories && (
                  <div className="fetch-error-banner" style={{margin: '16px 24px 0'}}>⚠️ Failed to load categories. Check backend connectivity.</div>
                )}
                <h3>Add New Craft Category</h3>
                {catMsg && <p className="alert-box alert-success">{catMsg}</p>}
                <form onSubmit={handleAddCategory} className="category-form margin-bottom-lg">
                  <div className="form-group-row">
                    <input
                      type="text"
                      placeholder="Category Name (e.g. Terracotta Pottery)"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Short Description"
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary">
                      + Add Category
                    </button>
                  </div>
                </form>

                <h3>Existing Categories</h3>
                <div className="table-responsive margin-top-sm">
                  <table className="craftique-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Category Name</th>
                        <th>Description</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.length === 0 ? (
                        <tr className="empty-state-row">
                          <td colSpan="4">
                            {dataErrors.categories ? "Unable to load categories." : "No categories found."}
                          </td>
                        </tr>
                      ) : categories.map((cat) => (
                        <tr key={cat.id}>
                          <td>#{cat.id}</td>
                          <td><strong>{cat.name}</strong></td>
                          <td>{cat.description || "Traditional Craft Category"}</td>
                          <td>
                            <button
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="btn btn-danger btn-xs"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 5: Sales Reports & CSV Export */}
            {activeTab === "reports" && (
              <div className="tab-content-card margin-top-md">
                <h3>Platform Sales &amp; Orders Report</h3>
                <div className="report-filter-bar margin-top-sm">
                  <div className="form-group">
                    <label>From Date:</label>
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>To Date:</label>
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                    />
                  </div>

                  <button onClick={handleFetchReport} className="btn btn-primary">
                    Generate Report
                  </button>

                  <button onClick={handleExportCSV} className="btn btn-secondary">
                    📥 Export to CSV
                  </button>
                </div>

                {/* Always show current platform summary */}
                <div className="report-summary-box">
                  <h4>Current Platform Summary</h4>
                  <div className="stats-cards-grid margin-top-xs">
                    <div className="stat-card">
                      <span className="stat-title">Total Orders</span>
                      <strong className="stat-value">{orders.length}</strong>
                    </div>
                    <div className="stat-card">
                      <span className="stat-title">Delivered</span>
                      <strong className="stat-value">{orders.filter(o => o.status === "DELIVERED").length}</strong>
                    </div>
                    <div className="stat-card">
                      <span className="stat-title">Pending</span>
                      <strong className="stat-value">{orders.filter(o => !["DELIVERED","CANCELLED"].includes(o.status)).length}</strong>
                    </div>
                    <div className="stat-card highlight">
                      <span className="stat-title">Total Revenue</span>
                      <strong className="stat-value">₹{orders.filter(o => o.status !== "CANCELLED").reduce((s,o) => s + (o.totalAmount || 0), 0).toLocaleString("en-IN")}</strong>
                    </div>
                  </div>
                </div>

                {reportData && (
                  <div className="report-summary-box">
                    <h4>Filtered Report Summary</h4>
                    <div className="stats-cards-grid margin-top-xs">
                      <div className="stat-card">
                        <span className="stat-title">Filtered Orders</span>
                        <strong className="stat-value">{reportData.totalOrders}</strong>
                      </div>
                      <div className="stat-card">
                        <span className="stat-title">Products Sold</span>
                        <strong className="stat-value">{reportData.totalProductsSold}</strong>
                      </div>
                      <div className="stat-card highlight">
                        <span className="stat-title">Sales Revenue</span>
                        <strong className="stat-value">₹{Number(reportData.totalSalesRevenue).toLocaleString("en-IN")}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default AdminDashboard;