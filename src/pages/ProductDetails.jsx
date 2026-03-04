import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./ProductDetails.css";

// Sample product data (replace with backend API later)
const sampleProducts = [
  {
    id: 1,
    name: "Handmade Clay Vase",
    price: 1200,
    image: "/src/assets/hero.jpg",
    description: "Beautiful handmade clay vase perfect for home decor.",
    reviews: [
      { user: "Alice", comment: "Amazing quality!" },
      { user: "Bob", comment: "Loved the craftsmanship." },
    ],
  },
  {
    id: 2,
    name: "Wooden Wall Art",
    price: 800,
    image: "/src/assets/hero.jpg",
    description: "Elegant wooden wall art handcrafted by local artisans.",
    reviews: [],
  },
];

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    const found = sampleProducts.find((p) => p.id === parseInt(id));
    setProduct(found);
  }, [id]);

  if (!product) return <p>Loading...</p>;

  const handleAddToCart = () => {
    alert(`${product.name} added to cart!`);
    // TODO: Connect with cart state/backend
  };

  return (
    <div className="product-details-container">
      <div className="product-details-card">
        <img src={product.image} alt={product.name} />
        <div className="product-info">
          <h1>{product.name}</h1>
          <p className="price">₹{product.price}</p>
          <p className="description">{product.description}</p>
          <button className="add-to-cart-btn" onClick={handleAddToCart}>
            Add to Cart
          </button>

          <div className="reviews">
            <h3>Customer Reviews</h3>
            {product.reviews.length > 0 ? (
              product.reviews.map((review, index) => (
                <p key={index}>
                  <strong>{review.user}:</strong> {review.comment}
                </p>
              ))
            ) : (
              <p>No reviews yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;