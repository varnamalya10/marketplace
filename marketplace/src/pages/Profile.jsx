import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { apiFetch } from "../services/api";
import "./Profile.css";

const Profile = () => {
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const [user, setUser] = useState(currentUser);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [bio, setBio] = useState(user?.bio || "");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (currentUser?.id) {
      apiFetch(`/api/users/${currentUser.id}`)
        .then((data) => {
          setUser(data);
          setEmail(data.email || "");
          setPhone(data.phone || "");
          setAddress(data.address || "");
          setBio(data.bio || "");
        })
        .catch((err) => console.error(err));
    }
  }, [currentUser?.id]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: "", text: "" });
    try {
      const updated = await apiFetch(`/api/users/profile/${user.id}`, {
        method: "PUT",
        body: JSON.stringify({ email, phone, address, bio }),
      });
      setUser(updated);
      localStorage.setItem("user", JSON.stringify(updated));
      setMsg({ type: "success", text: "Profile updated successfully!" });
    } catch (err) {
      setMsg({ type: "error", text: err.message || "Failed to update profile" });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMsg({ type: "error", text: "New passwords do not match" });
      return;
    }
    setLoading(true);
    setMsg({ type: "", text: "" });
    try {
      await apiFetch(`/api/users/change-password/${user.id}`, {
        method: "PUT",
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      setMsg({ type: "success", text: "Password changed successfully!" });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setMsg({ type: "error", text: err.message || "Failed to change password" });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="profile-wrapper">
        <Navbar />
        <div className="craftique-container section-padding">
          <h2>Please log in to view your profile.</h2>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="profile-wrapper">
      <Navbar />

      <main className="craftique-container section-padding">
        <div className="profile-header-card animate-fade-in">
          <div className="profile-avatar">
            <span>{user.username ? user.username.charAt(0).toUpperCase() : "U"}</span>
          </div>
          <div className="profile-header-info">
            <h2>{user.username}</h2>
            <span className={`role-badge role-${user.role ? user.role.toLowerCase() : "buyer"}`}>
              {user.role}
            </span>
            <p className="profile-joined">Member since {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "2026"}</p>
          </div>
        </div>

        {msg.text && (
          <div className={`alert-box ${msg.type === "success" ? "alert-success" : "alert-error"}`}>
            {msg.text}
          </div>
        )}

        <div className="profile-grid">
          {/* Edit Profile Form */}
          <div className="profile-card">
            <h3>Personal Information</h3>
            <form onSubmit={handleUpdateProfile} className="profile-form">
              <div className="form-group">
                <label>Username (Cannot be changed)</label>
                <input type="text" value={user.username} disabled className="input-disabled" />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  placeholder="e.g. +91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Shipping / Craft Studio Address</label>
                <textarea
                  rows="3"
                  placeholder="Street, City, State, Pincode"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              {user.role === "SELLER" && (
                <div className="form-group">
                  <label>Artisan Bio / Studio Story</label>
                  <textarea
                    rows="3"
                    placeholder="Tell buyers about your craft heritage..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  />
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>

          {/* Change Password Form */}
          <div className="profile-card">
            <h3>Security & Password</h3>
            <form onSubmit={handleChangePassword} className="profile-form">
              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>New Password (Min 6 chars)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              <button type="submit" className="btn btn-secondary" disabled={loading}>
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
