import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./AddProduct.css";

const AddProduct = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem("username"); // logged-in seller

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result); // store base64 image
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = (e) => {
    e.preventDefault();

    if (!title || !price || !description || !image) {
      alert("Please fill all fields and upload an image.");
      return;
    }

    const products = JSON.parse(localStorage.getItem("products") || "[]");
    const newProduct = {
      id: Date.now(), // unique id
      seller: username,
      title,
      price,
      description,
      image,
    };

    products.push(newProduct);
    localStorage.setItem("products", JSON.stringify(products));

    alert("Product added successfully!");
    navigate("/seller"); // go back to seller dashboard
  };

  return (
    <div>
      <Navbar role="seller" />
      <div className="add-product-container">
        <h2>Add New Product</h2>
        <form className="add-product-form" onSubmit={handleAddProduct}>
          <label>Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label>Price ($)</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />

          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <label>Image</label>
          <input type="file" accept="image/*" onChange={handleImageChange} required />

          <button type="submit">Add Product</button>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;