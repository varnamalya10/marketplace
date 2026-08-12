import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    // Load all users
    const allUsers = JSON.parse(localStorage.getItem("users") || "[]");
    setUsers(allUsers);

    // Load all products
    const allProducts = JSON.parse(localStorage.getItem("products") || "[]");
    setProducts(allProducts);
  }, []);

  // Delete a user by username
  const deleteUser = (username) => {
    if (window.confirm(`Are you sure you want to delete ${username}?`)) {
      const updatedUsers = users.filter((u) => u.username !== username);
      setUsers(updatedUsers);
      localStorage.setItem("users", JSON.stringify(updatedUsers));
      alert("User deleted successfully!");
    }
  };

  // Delete a product by id
  const deleteProduct = (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      const updatedProducts = products.filter((p) => p.id !== id);
      setProducts(updatedProducts);
      localStorage.setItem("products", JSON.stringify(updatedProducts));
      alert("Product deleted successfully!");
    }
  };

  return (
    <div>
      <Navbar role="admin" />

      <div className="admin-dashboard">
        <h2>All Users</h2>
        <table className="users-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Role</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.username}>
                <td>{user.username}</td>
                <td>{user.role}</td>
                <td>
                  <button onClick={() => deleteUser(user.username)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2>All Products</h2>
        <div className="products-grid">
          {products.length === 0 ? (
            <p>No products available.</p>
          ) : (
            products.map((p) => (
              <div key={p.id} className="product-card">
                <img src={p.image} alt={p.title} />
                <h3>{p.title}</h3>
                <p>Price: ${p.price}</p>
                <p>Seller: {p.seller}</p>
                <p>{p.description}</p>
                <button onClick={() => deleteProduct(p.id)}>Delete</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;