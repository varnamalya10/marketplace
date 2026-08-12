import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";  // Import your existing Navbar
import "./Home.css";
import heroImage from "../assets/Hero.jpeg";

const Home = () => {
  return (
    <div className="home-container">
      <Navbar /> {/* Add navbar here */}

      <section className="hero">
        <div className="hero-image">
          <img src={heroImage} alt="Handicrafts" />
        </div>
        <div className="hero-text">
          <h1>Made with Love</h1>
          <p>Discover unique local handicrafts created by talented artisans.</p>
          <Link to="/register">
            <button className="hero-btn">Get Started</button>
          </Link>
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <h3>Buy Unique Products</h3>
          <p>Explore handmade items crafted with care by local artisans.</p>
        </div>
        <div className="feature-card">
          <h3>Sell Your Creations</h3>
          <p>Reach customers directly and grow your small business.</p>
        </div>
        <div className="feature-card">
          <h3>Support Local Talent</h3>
          <p>Every purchase empowers local communities and artisans.</p>
        </div>
      </section>
    </div>
  );
};

export default Home;