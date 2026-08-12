import React, { useState, useEffect, useRef } from "react";
import { apiFetch } from "../services/api";
import "./NotificationBell.css";

const NotificationBell = ({ userId }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifications = async () => {
    if (!userId) return;
    try {
      const data = await apiFetch(`/api/notifications/${userId}`);
      if (Array.isArray(data)) {
        setNotifications(data);
        setUnreadCount(data.filter((n) => !n.isRead).length);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [userId]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await apiFetch(`/api/notifications/read/${id}`, { method: "PUT" });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await apiFetch(`/api/notifications/read-all/${userId}`, { method: "PUT" });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await apiFetch(`/api/notifications/${id}`, { method: "DELETE" });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="notification-bell-container" ref={dropdownRef}>
      <button
        className="bell-icon-btn"
        onClick={() => setOpen(!open)}
        title="Notifications"
        aria-label="Notifications"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>

          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        {unreadCount > 0 && <span className="bell-badge">{unreadCount}</span>}
      </button>

      {open && (
        <div className="notification-dropdown animate-fade-in">
          <div className="notif-header">
            <h4>In-App Notifications</h4>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllAsRead} className="btn-text-sm">
                Mark all read
              </button>
            )}
          </div>

          <div className="notif-list">
            {notifications.length === 0 ? (
              <div className="notif-empty">No notifications yet</div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`notif-item ${n.isRead ? "read" : "unread"}`}
                  onClick={() => !n.isRead && handleMarkAsRead(n.id)}
                >
                  <div className="notif-content">
                    <p className="notif-message">{n.message}</p>
                    <span className="notif-time">
                      {n.createdAt ? new Date(n.createdAt).toLocaleString() : "Just now"}
                    </span>
                  </div>
                  <button
                    className="notif-delete-btn"
                    onClick={(e) => handleDelete(n.id, e)}
                    title="Delete notification"
                  >
                    &times;
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
