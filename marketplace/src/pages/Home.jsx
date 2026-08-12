import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import CategoryCard from "../components/CategoryCard";
import ArtisanCard from "../components/ArtisanCard";
import { ProductGridSkeleton } from "../components/LoadingSkeleton";
import "./Home.css";

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch real products from Spring Boot backend API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await apiFetch("/api/products/all");
        setFeaturedProducts(data.slice(0, 4));
      } catch (err) {
        console.log("No backend running or API fetch failed, displaying showcase visual items");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Craft Categories
  const categoriesList = [
    {
      title: "Pottery & Clay",
      subtitle: "Terracotta Vases & Terracotta Decor",
      image: "/images/hero-pottery.png",
      link: "/buyer-dashboard?category=Pottery+%26+Clay",
    },
    {
      title: "Handloom Textiles",
      subtitle: "Woven Sarees, Rugs & Table Linens",
      image: "/images/handloom-textiles.jpg",
      link: "/buyer-dashboard?category=Handloom+Textiles",
    },
    {
      title: "Woodcraft",
      subtitle: "Sheesham Carvings & Wooden Sculptures",
      image: "/images/home-decor.jpg",
      link: "/buyer-dashboard?category=Woodcraft",
    },
    {
      title: "Artisanal Jewellery",
      subtitle: "Handcrafted Brass, Silver & Oxidised",
      image: "/images/hero-handloom.png",
      link: "/buyer-dashboard?category=Artisanal+Jewellery",
    },
    {
      title: "Home Decor",
      subtitle: "Brass Lamps, Diya Bowls & Wall Hanging Art",
      image: "/images/home-decor.jpg",
      link: "/buyer-dashboard?category=Home+Decor",
    },
    {
      title: "Traditional Paintings",
      subtitle: "Madhubani, Tanjore & Pattachitra Art",
      image: "/images/traditional-paintings.jpg",
      link: "/buyer-dashboard?category=Traditional+Paintings",
    },
  ];

  // Artisans List
  const artisansList = [
    {
      id: 1,
      name: "Rameshwar Prajapati",
      craft: "Terracotta & Blue Pottery",
      location: "Jaipur, Rajasthan",
      experience: "25+ Yrs Master Craftsman",
      rating: "4.9",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 2,
      name: "Meena Devi",
      craft: "Madhubani Folk Paintings",
      location: "Madhubani, Bihar",
      experience: "National Award Winner",
      rating: "5.0",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 3,
      name: "Gopal Krishna",
      craft: "Sheesham Woodcarving",
      location: "Saharanpur, UP",
      experience: "18 Yrs Family Tradition",
      rating: "4.8",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 4,
      name: "Saraswati Weaver",
      craft: "Handloom Kanjeevaram",
      location: "Kanchipuram, TN",
      experience: "Traditional Loom Master",
      rating: "4.9",
      image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
    },
  ];

  return (
    <div className="home-wrapper">
      <Navbar />

      {/* Hero Section - Balanced Two-Column Composition */}
      <section className="hero-section">
        <div className="craftique-container hero-grid">
          {/* Left Column Text Content */}
          <div className="hero-text-side animate-fade-in">
            <span className="hero-label-badge">
              HANDMADE • LOCAL • AUTHENTIC
            </span>
            <h1 className="hero-heading">
              Where Every Craft <br />
              <span className="heading-highlight">Tells a Story.</span>
            </h1>
            <p className="hero-subtitle">
              Discover thoughtfully handcrafted products made by talented local artisans across India. Authentic clay pottery, handwoven textiles, and carved woodcraft.
            </p>
            <div className="hero-button-group">
              <Link to="/buyer-dashboard" className="btn btn-primary btn-lg">
                Explore Collection &rarr;
              </Link>
              <a href="#artisans" className="btn btn-secondary btn-lg">
                Meet the Artisans
              </a>
            </div>
          </div>

          {/* Right Column Tasteful Image Composition */}
          <div className="hero-visual-side">
            <div className="hero-composition-frame">
              <img
                src="/images/hero-pottery.png"
                alt="Craftique Terracotta Pot"
                className="primary-hero-img"
              />
              <div className="overlapping-detail-card">
                <img
                  src="/images/hero-handloom.png"
                  alt="Handloom Detail"
                  className="secondary-thumb-img"
                />
                <div>
                  <strong>Artisan Handloom</strong>
                  <span>100% Organic Weaving</span>
                </div>
              </div>
              <div className="artisan-stamp-badge">
                <span>🪔 Craftique Certified</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Category Section - Explore by Craft */}
      <section id="categories" className="section-padding category-section">
        <div className="craftique-container">
          <div className="section-header">
            <span className="section-tag">CURATED SELECTIONS</span>
            <h2 className="section-title">Explore by Craft</h2>
            <p className="section-desc">Thoughtfully organized traditional techniques preserved by master makers</p>
          </div>

          <div className="category-grid">
            {categoriesList.map((cat, idx) => (
              <CategoryCard
                key={idx}
                title={cat.title}
                subtitle={cat.subtitle}
                image={cat.image}
                link={cat.link}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products - Made With Intention */}
      <section className="section-padding featured-section">
        <div className="craftique-container">
          <div className="section-header flex-header">
            <div>
              <span className="section-tag">FEATURED SELECTION</span>
              <h2 className="section-title">Made With Intention</h2>
              <p className="section-desc">Thoughtfully handcrafted pieces from independent makers.</p>
            </div>
            <Link to="/buyer-dashboard" className="btn btn-outline">
              Explore Collection &rarr;
            </Link>
          </div>

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : featuredProducts.length > 0 ? (
            <div className="product-grid-4">
              {featuredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="showcase-fallback-grid">
              <ProductCard
                product={{
                  id: 101,
                  name: "Handpainted Rajasthani Terracotta Pot",
                  price: 1250,
                  description: "Intricately handpainted clay pottery crafted by Jaipur artisans.",
                  imageUrl: "/images/hero-pottery.png"
                }}
              />
              <ProductCard
                product={{
                  id: 102,
                  name: "Sheesham Wood Handcarved Lamp",
                  price: 2400,
                  description: "Solid wooden bedside lamp with brass inlay design work.",
                  imageUrl: "/images/home-decor.jpg"
                }}
              />
              <ProductCard
                product={{
                  id: 103,
                  name: "Handloom Banarasi Silk Table Runner",
                  price: 1850,
                  description: "Pure woven zari border table textile crafted on traditional looms.",
                  imageUrl: "/images/handloom-textiles.jpg"
                }}
              />
              <ProductCard
                product={{
                  id: 104,
                  name: "Traditional Brass Diya Bowl",
                  price: 950,
                  description: "Heavy solid brass oil lamp with antique golden finish.",
                  imageUrl: "/images/traditional-paintings.jpg"
                }}
              />
            </div>
          )}
        </div>
      </section>

      {/* Artisan Spotlight - Meet the Makers */}
      <section id="artisans" className="section-padding artisan-section">
        <div className="craftique-container">
          <div className="section-header">
            <span className="section-tag">ARTISAN PROFILES</span>
            <h2 className="section-title">Meet the Makers</h2>
            <p className="section-desc">Behind every handmade piece is a person, a tradition and a story.</p>
          </div>

          <div className="artisan-grid-4">
            {artisansList.map((artisan) => (
              <ArtisanCard
                key={artisan.id}
                name={artisan.name}
                craft={artisan.craft}
                location={artisan.location}
                experience={artisan.experience}
                rating={artisan.rating}
                image={artisan.image}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Artisan Story Section - Editorial Brand Story */}
      <section id="story" className="section-padding story-section">
        <div className="craftique-container split-story">
          <div className="story-visual">
            <div className="visual-card-frame">
              <img
                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80"
                alt="Craftique Artisan at work"
                className="story-img"
              />
              <div className="visual-badge">
                <span>Direct Artisan Partnership</span>
              </div>
            </div>
          </div>

          <div className="story-content">
            <span className="section-tag">OUR PHILOSOPHY</span>
            <h2 className="section-title">Crafted by People, Not Machines.</h2>
            <p className="story-paragraph">
              Craftique connects customers directly with local independent artisans, celebrating centuries-old traditional techniques passed down through generations.
            </p>
            <p className="story-paragraph">
              Every purchase ensures fair living wages for rural creators while preserving India's rich artistic legacy. No factory assembly lines—just genuine human care.
            </p>
            <div className="story-action-group">
              <a href="#artisans" className="btn btn-primary">
                Discover Artisans &rarr;
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Local Craft Section - From Local Hands */}
      <section className="section-padding discovery-section">
        <div className="craftique-container">
          <div className="discovery-banner">
            <div className="discovery-text">
              <span className="section-tag-light">REGIONAL CRAFT</span>
              <h2>From Local Hands to Your Home</h2>
              <p>Experience the warmth of authentic craftsmanship sourced directly from regional artisan clusters.</p>
              
              <div className="discovery-stats-row">
                <div className="d-stat">
                  <strong>500+</strong>
                  <span>Local Artisans</span>
                </div>
                <div className="d-stat">
                  <strong>100%</strong>
                  <span>Genuine Handmade</span>
                </div>
                <div className="d-stat">
                  <strong>24+</strong>
                  <span>Craft Clusters</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why CRAFTIQUE - 4-Column Feature List */}
      <section className="section-padding why-section">
        <div className="craftique-container">
          <div className="section-header">
            <span className="section-tag">THE CRAFTIQUE PROMISE</span>
            <h2 className="section-title">Why Choose Craftique</h2>
          </div>

          <div className="why-grid-4">
            <div className="why-card">
              <div className="why-icon">✨</div>
              <h3>Authentic</h3>
              <p>Genuinely handcrafted products created with traditional tools.</p>
            </div>
            <div className="why-card">
              <div className="why-icon">🤝</div>
              <h3>Local</h3>
              <p>Supporting independent artisans and regional craft guilds.</p>
            </div>
            <div className="why-card">
              <div className="why-icon">🏺</div>
              <h3>Unique</h3>
              <p>No two handmade pieces are exactly alike—each carries character.</p>
            </div>
            <div className="why-card">
              <div className="why-icon">🌿</div>
              <h3>Meaningful</h3>
              <p>Every purchase directly sustains traditional craftsmanship.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial Section - Loved by Craft Lovers */}
      <section className="section-padding testimonials-section">
        <div className="craftique-container">
          <div className="section-header">
            <span className="section-tag">REVIEWS & FEEDBACK</span>
            <h2 className="section-title">Loved by Craft Lovers</h2>
          </div>

          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p className="testimonial-text">
                "The terracotta vase is even more stunning in person. The tactile feel of authentic hand-carved clay brings so much warmth to our home."
              </p>
              <div className="testimonial-author">
                <h4 className="author-name">Ananya Roy</h4>
                <span className="author-location">Bengaluru, KA</span>
              </div>
            </div>

            <div className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p className="testimonial-text">
                "Craftique gave my woodcarving workshop a national audience. Being able to sell directly without middleman cuts has empowered our family."
              </p>
              <div className="testimonial-author">
                <h4 className="author-name">Rajesh Sharma</h4>
                <span className="author-location">Saharanpur, UP (Artisan)</span>
              </div>
            </div>

            <div className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p className="testimonial-text">
                "Ordering pure Kanjeevaram textiles directly from master weavers was seamless. Authentic quality and transparent fair pricing."
              </p>
              <div className="testimonial-author">
                <h4 className="author-name">Priya Sundaram</h4>
                <span className="author-location">Chennai, TN</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="cta-banner-section">
        <div className="craftique-container">
          <div className="cta-box">
            <h2>Bring Something Handmade Home.</h2>
            <p>Discover pieces with character, craftsmanship and a story worth telling.</p>
            <Link to="/buyer-dashboard" className="btn btn-primary btn-lg cta-btn">
              Explore Craftique &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Home;