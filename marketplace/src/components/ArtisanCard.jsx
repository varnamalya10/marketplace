import React from "react";
import { Link } from "react-router-dom";
import "./ArtisanCard.css";

const ArtisanCard = ({ name, craft, location, experience, image, rating = "4.9" }) => {
  return (
    <div className="artisan-card">
      <div className="artisan-avatar-wrapper">
        <img
          src={image}
          alt={name}
          className="artisan-avatar"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/images/hero-handloom.png";
          }}
        />
        <span className="artisan-badge">
          ★ {rating}
        </span>
      </div>
      <div className="artisan-info">
        <h4 className="artisan-name">{name}</h4>
        <p className="artisan-craft">{craft}</p>
        <div className="artisan-meta">
          <span className="artisan-location">📍 {location}</span>
          <span className="artisan-exp">{experience}</span>
        </div>
        <Link to="/buyer-dashboard" className="btn btn-outline btn-sm artisan-store-btn">
          View Collection
        </Link>
      </div>
    </div>
  );
};

export default ArtisanCard;
