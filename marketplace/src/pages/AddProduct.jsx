import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./AddProduct.css";

const AddProduct = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Image preview handler
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // PRESERVES EXACT BACKEND API CONTRACT
  const handleAddProduct = async (e) => {
    e.preventDefault();

    if (!name || !price || !description || !imageFile) {
      alert("Please fill all fields and select an image.");
      return;
    }

    setSubmitting(true);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("price", price);
    formData.append("sellerId", user.id);
    formData.append("image", imageFile);

    try {
      await apiFetch("/api/products/add", {
        method: "POST",
        body: formData,
      });

      alert("Product added successfully!");
      navigate("/seller");
    } catch (err) {
      console.error(err);
      alert("Error adding product. Please check connection.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="add-product-wrapper">
      <Navbar role={user?.role} />

      <main className="add-product-main">
        <div className="add-product-card animate-fade-in">
          <div className="form-header">
            <span className="badge badge-terracotta">Artisan Studio</span>
            <h2>List New Handmade Craft</h2>
            <p>Publish your creation directly to the HandCraftHub marketplace catalog.</p>
          </div>

          <form className="add-product-form-layout" onSubmit={handleAddProduct}>
            <div className="form-field">
              <label>Product Name *</label>
              <input
                type="text"
                placeholder="e.g. Handcarved Sheesham Wood Lamp"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>Price (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 1850"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>Description *</label>
              <textarea
                placeholder="Provide details about craft technique, materials used, dimensions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
                required
              />
            </div>

            <div className="form-field">
              <label>Product Image *</label>
              <div className="image-dropzone">
                {imagePreview ? (
                  <div className="image-preview-box">
                    <img src={imagePreview} alt="Craft Preview" className="preview-img" />
                    <button
                      type="button"
                      onClick={() => { setImageFile(null); setImagePreview(null); }}
                      className="btn-change-img"
                    >
                      Change Image
                    </button>
                  </div>
                ) : (
                  <label className="dropzone-label">
                    <span className="dropzone-icon">📷</span>
                    <strong>Click to upload craft image</strong>
                    <span>Supports JPG, PNG, WEBP</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      required
                      className="hidden-file-input"
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="form-actions-flex">
              <button
                type="button"
                onClick={() => navigate("/seller")}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary btn-lg"
              >
                {submitting ? "Publishing Craft..." : "Publish Product →"}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AddProduct;