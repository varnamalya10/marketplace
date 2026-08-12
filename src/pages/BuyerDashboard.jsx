import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./BuyerDashboard.css";

const BuyerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const username = localStorage.getItem("username");

  useEffect(() => {
    // Load all products
    const allProducts = JSON.parse(localStorage.getItem("products") || "[]");
    setProducts(allProducts);

    // Load buyer's cart
    const allCarts = JSON.parse(localStorage.getItem("carts") || "{}");
    setCart(allCarts[username] || []);
  }, [username]);

  const addToCart = (product) => {
    const updatedCart = [...cart, product];
    setCart(updatedCart);

    const allCarts = JSON.parse(localStorage.getItem("carts") || "{}");
    allCarts[username] = updatedCart;
    localStorage.setItem("carts", JSON.stringify(allCarts));

    alert("Product added to cart!");
  };

  return (
    <div>
      <Navbar role="buyer" />
      <div className="buyer-dashboard">
        <h2>Available Products</h2>
        <div className="products-grid">
          {products.length === 0 ? (
            <p>No products available yet.</p>
          ) : (
            products.map((p) => (
              <div key={p.id} className="product-card">
                <img src={p.image} alt={p.title} />
                <h3>{p.title}</h3>
                <p>${p.price}</p>
                <p>{p.description}</p>
                <button onClick={() => addToCart(p)}>Add to Cart</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default BuyerDashboard;