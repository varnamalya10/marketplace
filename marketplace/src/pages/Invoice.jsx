import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { apiFetch } from "../services/api";
import "./Invoice.css";

const Invoice = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (orderId) {
      apiFetch(`/api/orders/${orderId}`)
        .then((data) => setOrder(data))
        .catch((err) => setError(err.message || "Failed to load order invoice"))
        .finally(() => setLoading(false));
    }
  }, [orderId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="invoice-container flex-center">
        <p>Loading invoice data...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="invoice-container flex-center">
        <h2>{error || "Order not found"}</h2>
        <Link to="/order" className="btn btn-primary margin-top">
          Return to Orders
        </Link>
      </div>
    );
  }

  const productName = order.productName || order.product?.name || "Handcrafted Product";
  const unitPrice = order.price || order.product?.price || 0;
  const quantity = order.quantity || 1;
  const totalAmount = order.totalAmount || unitPrice * quantity;
  const invoiceNum = `INV-2026-${String(order.id).padStart(5, "0")}`;

  return (
    <div className="invoice-page-wrapper">
      {/* Top Action Bar (hidden during printing) */}
      <div className="invoice-action-bar no-print">
        <Link to="/order" className="btn btn-outline btn-sm">
          &larr; Back to Orders
        </Link>
        <button onClick={handlePrint} className="btn btn-primary btn-sm">
          🖨️ Print / Download Invoice PDF
        </button>
      </div>

      {/* Printable Invoice Sheet */}
      <div className="invoice-sheet" id="printable-invoice">
        {/* Header */}
        <div className="invoice-header">
          <div className="invoice-brand">
            <h2>🌿 CRAFTIQUE</h2>
            <p className="brand-tagline">Where Every Craft Tells a Story.</p>
          </div>
          <div className="invoice-meta">
            <h3 className="invoice-title">TAX INVOICE</h3>
            <p><strong>Invoice No:</strong> {invoiceNum}</p>
            <p><strong>Order ID:</strong> #{order.id}</p>
            <p><strong>Date:</strong> {order.orderDate ? new Date(order.orderDate).toLocaleDateString("en-IN") : "Today"}</p>
            <span className={`invoice-status-badge status-${order.status ? order.status.toLowerCase() : "placed"}`}>
              {order.status}
            </span>
          </div>
        </div>

        <hr className="divider" />

        {/* Addresses Grid */}
        <div className="invoice-address-grid">
          <div className="address-col">
            <h4>Billed & Shipped To:</h4>
            <p><strong>Customer:</strong> {order.buyer?.username || "Craft Lover"}</p>
            <p><strong>Email:</strong> {order.buyer?.email || "N/A"}</p>
            <p><strong>Shipping Address:</strong></p>
            <p className="address-text">{order.address || order.buyer?.address || "Delivery Address Provided at Checkout"}</p>
          </div>

          <div className="address-col text-right">
            <h4>Artisan Seller Studio:</h4>
            <p><strong>Craft Maker:</strong> {order.seller?.username || order.product?.seller?.username || "Craftique Master Maker"}</p>
            <p><strong>Platform:</strong> CRAFTIQUE Handicrafts Guild</p>
            <p><strong>Origin:</strong> Handcrafted in India</p>
          </div>
        </div>

        {/* Product Items Table */}
        <div className="invoice-table-wrapper">
          <table className="invoice-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Craft Description</th>
                <th className="text-right">Unit Price</th>
                <th className="text-center">Quantity</th>
                <th className="text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>
                  <strong>{productName}</strong>
                  <br />
                  <small style={{ color: "#777" }}>Authentic Handcrafted Piece</small>
                </td>
                <td className="text-right">₹{Number(unitPrice).toLocaleString("en-IN")}</td>
                <td className="text-center">{quantity}</td>
                <td className="text-right">₹{Number(totalAmount).toLocaleString("en-IN")}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Total Summary */}
        <div className="invoice-summary-box">
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>₹{Number(totalAmount).toLocaleString("en-IN")}</span>
          </div>
          <div className="summary-row">
            <span>Shipping & Handling:</span>
            <span style={{ color: "#27ae60", fontWeight: "700" }}>FREE</span>
          </div>
          <div className="summary-row">
            <span>Taxes & Fees:</span>
            <span>Included</span>
          </div>
          <hr />
          <div className="summary-row grand-total">
            <span>Grand Total:</span>
            <span>₹{Number(totalAmount).toLocaleString("en-IN")}</span>
          </div>
        </div>

        {/* Footer Note */}
        <div className="invoice-footer-note">
          <p>Thank you for supporting traditional Indian artisans and local handicraft heritage!</p>
          <small>This is a computer-generated invoice for CRAFTIQUE order #{order.id}.</small>
        </div>
      </div>
    </div>
  );
};

export default Invoice;
