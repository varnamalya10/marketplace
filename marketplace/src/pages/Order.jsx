import React, { useState, useEffect } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import EmptyState from "../components/EmptyState";
import OrderTracker from "../components/OrderTracker";
import "./Order.css";

const Order = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const checkoutProduct = location.state?.product;
  const cartItemsToCheckout = location.state?.cartItems;

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Checkout form states
  const [address, setAddress] = useState(currentUser?.address || "");
  const [quantity, setQuantity] = useState(checkoutProduct?.quantity || 1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrderResult, setPlacedOrderResult] = useState(null);

  const fetchUserOrders = async () => {
    if (!currentUser?.id) {
      setLoadingOrders(false);
      return;
    }
    try {
      const data = await apiFetch(`/api/orders/buyer/${currentUser.id}`);
      if (Array.isArray(data)) {
        setOrders(data);
      }
    } catch (err) {
      console.error("Failed to fetch user orders:", err);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchUserOrders();
  }, [currentUser?.id]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      navigate("/login");
      return;
    }

    if (!address.trim()) {
      alert("Please enter a valid shipping address.");
      return;
    }

    setIsSubmitting(true);

    try {
      let lastPlaced = null;

      if (cartItemsToCheckout && cartItemsToCheckout.length > 0) {
        for (const item of cartItemsToCheckout) {
          lastPlaced = await apiFetch("/api/orders/place", {
            method: "POST",
            body: JSON.stringify({
              buyerId: currentUser.id,
              productId: item.id,
              quantity: item.quantity || 1,
              address: address,
            }),
          });
        }
        await apiFetch(`/api/cart/clear/${currentUser.id}`, { method: "DELETE" }).catch(() => {});
        localStorage.setItem("cart", JSON.stringify([]));
        window.dispatchEvent(new Event("storage"));
      } else if (checkoutProduct) {
        lastPlaced = await apiFetch("/api/orders/place", {
          method: "POST",
          body: JSON.stringify({
            buyerId: currentUser.id,
            productId: checkoutProduct.id,
            quantity: quantity,
            address: address,
          }),
        });
      }

      setPlacedOrderResult(lastPlaced);
      fetchUserOrders();
    } catch (err) {
      console.error("Order placement error:", err);
      alert(err.message || "Failed to place order. Please check stock availability.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      await apiFetch(`/api/orders/cancel/${orderId}?userId=${currentUser.id}`, {
        method: "POST",
      });
      fetchUserOrders();
    } catch (err) {
      alert(err.message || "Failed to cancel order");
    }
  };

  const handleReorder = async (orderItem) => {
    if (!orderItem.product) return;
    try {
      await apiFetch("/api/cart/add", {
        method: "POST",
        body: JSON.stringify({
          userId: currentUser.id,
          productId: orderItem.product.id,
          quantity: orderItem.quantity || 1,
        }),
      });
      window.dispatchEvent(new Event("storage"));
      navigate("/cart");
    } catch (err) {
      alert(err.message || "Reorder item out of stock");
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === "ALL") return true;
    return o.status?.toUpperCase() === statusFilter;
  });

  const isCheckoutMode = (checkoutProduct || cartItemsToCheckout) && !placedOrderResult;

  return (
    <div className="order-page-wrapper">
      <Navbar role="BUYER" />

      <main className="order-main-container craftique-container">
        {/* If in Checkout Mode */}
        {isCheckoutMode ? (
          <>
            <div className="order-header">
              <span className="badge badge-olive">Secure Checkout</span>
              <h1>Checkout & Shipping Details</h1>
              <p>Direct transaction empowering local Indian craft communities.</p>
            </div>

            <div className="order-grid">
              {/* Product Summary */}
              <div className="order-product-card">
                <h3 className="form-card-title">Order Items Summary</h3>
                {cartItemsToCheckout ? (
                  cartItemsToCheckout.map((item) => (
                    <div key={item.id} className="checkout-item-preview">
                      <strong>{item.name}</strong>
                      <span>Qty: {item.quantity || 1} &times; ₹{Number(item.price).toLocaleString("en-IN")}</span>
                    </div>
                  ))
                ) : (
                  <div className="checkout-item-preview">
                    <strong>{checkoutProduct.name}</strong>
                    <span>Qty: {quantity} &times; ₹{Number(checkoutProduct.price).toLocaleString("en-IN")}</span>
                  </div>
                )}
              </div>

              {/* Delivery Form */}
              <div className="order-form-card">
                <h3 className="form-card-title">Delivery Address</h3>
                <form onSubmit={handlePlaceOrder} className="checkout-form">
                  {checkoutProduct && !cartItemsToCheckout && (
                    <div className="form-group">
                      <label>Quantity</label>
                      <input
                        type="number"
                        min="1"
                        max={checkoutProduct.stock || 99}
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        required
                      />
                    </div>
                  )}

                  <div className="form-group">
                    <label>Shipping Address *</label>
                    <textarea
                      rows="4"
                      placeholder="Enter street, city, state, pincode"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-primary btn-lg full-width place-order-btn"
                  >
                    {isSubmitting ? "Processing Order..." : "Confirm & Place Order →"}
                  </button>
                </form>
              </div>
            </div>
          </>
        ) : placedOrderResult ? (
          /* Order Placed Success Banner */
          <div className="order-success-card animate-fade-in margin-bottom-lg">
            <div className="success-icon">🎉</div>
            <h2>Order Placed Successfully!</h2>
            <p>
              Thank you for supporting local craftsmanship! Your order #{placedOrderResult.id} has been received by the artisan.
            </p>
            <div className="success-actions">
              <Link to={`/invoice/${placedOrderResult.id}`} className="btn btn-secondary btn-lg">
                🖨️ View & Print Invoice
              </Link>
              <button
                onClick={() => setPlacedOrderResult(null)}
                className="btn btn-primary btn-lg margin-left-sm"
              >
                View Order History
              </button>
            </div>
          </div>
        ) : null}

        {/* Order History Section */}
        <div className="order-history-section margin-top-lg">
          <div className="section-header flex-header">
            <div>
              <span className="section-tag">TRACK & MANAGE ORDERS</span>
              <h2 className="section-title">My Craft Orders ({orders.length})</h2>
            </div>

            {/* Status Filter */}
            <div className="status-filter-pills">
              {["ALL", "PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"].map(
                (st) => (
                  <button
                    key={st}
                    className={`filter-pill ${statusFilter === st ? "active" : ""}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st.replace(/_/g, " ")}
                  </button>
                )
              )}
            </div>
          </div>

          {loadingOrders ? (
            <div className="loading-spinner-container">
              <div className="spinner"></div>
              <p>Loading your orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <EmptyState
              title="No Orders Found"
              description="You haven't placed any orders matching this status yet."
              actionText="Explore Collection"
              actionLink="/buyer-dashboard"
            />
          ) : (
            <div className="orders-list">
              {filteredOrders.map((ord) => {
                const isCancellable = ["PLACED", "CONFIRMED"].includes(ord.status?.toUpperCase());

                return (
                  <div key={ord.id} className="order-card-row animate-fade-in">
                    <div className="order-row-header">
                      <div>
                        <strong>Order #{ord.id}</strong>
                        <span className="order-date-tag">
                          Placed on {ord.orderDate ? new Date(ord.orderDate).toLocaleDateString("en-IN") : "Today"}
                        </span>
                      </div>
                      <Link to={`/invoice/${ord.id}`} className="btn btn-outline btn-sm">
                        Invoice 🧾
                      </Link>
                    </div>

                    <div className="order-row-body">
                      <div className="order-product-info">
                        <h4>{ord.productName || ord.product?.name || "Handcrafted Craft"}</h4>
                        <p className="artisan-by">
                          Seller: {ord.seller?.username || ord.product?.seller?.username || "Craftique Artisan"}
                        </p>
                        <div className="order-price-qty">
                          <span>Qty: {ord.quantity || 1}</span>
                          <strong>Total: ₹{Number(ord.totalAmount || ord.price).toLocaleString("en-IN")}</strong>
                        </div>
                      </div>

                      <div className="order-tracker-col">
                        <OrderTracker status={ord.status} />
                      </div>
                    </div>

                    <div className="order-row-footer">
                      <span className="shipping-address-snippet">
                        📍 <strong>Deliver to:</strong> {ord.address || "Address provided at checkout"}
                      </span>

                      <div className="order-row-actions">
                        {isCancellable && (
                          <button
                            onClick={() => handleCancelOrder(ord.id)}
                            className="btn btn-danger btn-sm"
                          >
                            Cancel Order
                          </button>
                        )}
                        <button
                          onClick={() => handleReorder(ord)}
                          className="btn btn-secondary btn-sm"
                        >
                          Reorder Craft 🔄
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Order;