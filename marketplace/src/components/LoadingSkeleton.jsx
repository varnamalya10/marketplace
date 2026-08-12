import React from "react";
import "./LoadingSkeleton.css";

export const ProductSkeleton = () => {
  return (
    <div className="skeleton-card">
      <div className="skeleton-image skeleton"></div>
      <div className="skeleton-content">
        <div className="skeleton-line skeleton short"></div>
        <div className="skeleton-line skeleton title"></div>
        <div className="skeleton-line skeleton medium"></div>
        <div className="skeleton-line skeleton price"></div>
        <div className="skeleton-button skeleton"></div>
      </div>
    </div>
  );
};

export const ProductGridSkeleton = ({ count = 6 }) => {
  return (
    <div className="skeleton-grid">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
};

export default ProductSkeleton;
