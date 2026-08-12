import React from "react";
import { Link } from "react-router-dom";
import "./CategoryCard.css";

const CategoryCard = ({ title, subtitle, image, link = "/buyer-dashboard" }) => {
  return (
    <Link to={link} className="category-card">
      <div className="category-card-image-wrapper">
        <img
          src={image}
          alt={title}
          className="category-card-image"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/images/hero-pottery.png";
          }}
        />
        <div className="category-card-overlay"></div>
      </div>
      <div className="category-card-content">
        <h3 className="category-card-title">{title}</h3>
        <p className="category-card-subtitle">{subtitle}</p>
        <span className="category-card-arrow">
          Explore &rarr;
        </span>
      </div>
    </Link>
  );
};

export default CategoryCard;
