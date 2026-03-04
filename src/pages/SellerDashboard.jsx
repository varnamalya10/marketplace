import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import "./SellerDashboard.css";

const SellerDashboard = () => {
  const [products, setProducts] = useState([]);
  const username = localStorage.getItem("username");

  useEffect(() => {
    // Load all products from localStorage for this seller
    const allProducts = JSON.parse(localStorage.getItem("products") || "[]");
    const myProducts = allProducts.filter(p => p.seller === username);
    setProducts(myProducts);
  }, []);

  const deleteProduct = (id) => {
    const allProducts = JSON.parse(localStorage.getItem("products") || "[]");
    const updatedProducts = allProducts.filter(p => p.id !== id);
    localStorage.setItem("products", JSON.stringify(updatedProducts));
    setProducts(updatedProducts.filter(p => p.seller === username));
  };

  return (
    <div>
      <Navbar role="seller" />

      <div className="seller-dashboard">
        <h2>Seller Dashboard</h2>
        <Link to="/add-product">
          <button className="add-btn">Add New Product</button>
        </Link>

        <h3>My Products</h3>
        {products.length === 0 ? (
          <p>No products added yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img src={p.image} alt={p.title} className="product-img" />
                  </td>
                  <td>{p.title}</td>
                  <td>${p.price}</td>
                  <td>
                    <button onClick={() => deleteProduct(p.id)}>Delete</button>
                    {/* Edit can redirect to AddProduct with product id */}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default SellerDashboard;