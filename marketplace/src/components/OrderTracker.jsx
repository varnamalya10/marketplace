import React from "react";
import "./OrderTracker.css";

const OrderTracker = ({ status }) => {
  const steps = [
    { key: "PLACED", label: "Order Placed" },
    { key: "CONFIRMED", label: "Order Confirmed" },
    { key: "PROCESSING", label: "Processing" },
    { key: "SHIPPED", label: "Shipped" },
    { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
    { key: "DELIVERED", label: "Delivered" },
  ];

  const currentStatus = status ? status.toUpperCase() : "PLACED";

  if (currentStatus === "CANCELLED") {
    return (
      <div className="order-tracker-cancelled">
        <span className="cancelled-badge">❌ Order Cancelled</span>
      </div>
    );
  }

  const getStepIndex = (key) => {
    return steps.findIndex((s) => s.key === key);
  };

  const currentIndex = getStepIndex(currentStatus);

  return (
    <div className="order-tracker-wrapper">
      <div className="tracker-steps">
        {steps.map((step, idx) => {
          const isCompleted = idx <= currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div
              key={step.key}
              className={`tracker-step ${isCompleted ? "completed" : ""} ${
                isCurrent ? "active" : ""
              }`}
            >
              <div className="step-node">
                {isCompleted ? (
                  <span className="check-mark">✓</span>
                ) : (
                  <span className="step-num">{idx + 1}</span>
                )}
              </div>
              <span className="step-label">{step.label}</span>
              {idx < steps.length - 1 && (
                <div
                  className={`step-connector ${
                    idx < currentIndex ? "filled" : ""
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTracker;
