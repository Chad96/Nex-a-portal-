// NexaPortal.jsx
import React, { useEffect } from "react";
import "./NexaPortal.css";

const NexaPortal = () => {
  useEffect(() => {
    const navbar = document.getElementById("navbar");
    const handleScroll = () => {
      if (window.scrollY > 50) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div>
      {/* Navigation */}
      <nav className="navbar" id="navbar">
        <div className="nav-container">
          <a href="#" className="nav-logo">
            <div className="nav-logo-icon">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <span className="nav-logo-text">Nex-a Portal</span>
          </a>

          <ul className="nav-menu">
            <li className="nav-item">
              <a href="#home">Home</a>
            </li>
            <li className="nav-item">
              <a href="#features">Features</a>
            </li>
            <li className="nav-item">
              <a href="#about">About</a>
            </li>
            <li className="nav-item">
              <a href="#contact">Contact</a>
            </li>
          </ul>

          <div className="nav-auth">
            <a href="/login" className="btn btn-outline">
              <svg
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 
                    01-3 3H6a3 3 0 01-3-3V7a3 3 0 
                    013-3h7a3 3 0 013 3v1"
                />
              </svg>
              Login
            </a>
            <a href="/register" className="btn btn-primary">
              <svg
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 
                    11-8 0 4 4 0 018 0zM3 20a6 6 0 
                    0112 0v1H3v-1z"
                />
              </svg>
              Get Started
            </a>
          </div>

          <div className="mobile-menu-toggle">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="floating-shape floating-shape-1"></div>
        <div className="floating-shape floating-shape-2"></div>

        <div className="hero-content">
          <div className="hero-badge">
            New Platform Launch - Advanced Business Solutions
          </div>

          <h1 className="hero-title">
            Transform Your Business with Nex-a Portal
          </h1>

          <p className="hero-subtitle">
            Experience the future of business management with our cutting-edge
            platform. Streamline operations, boost productivity, and scale your
            success effortlessly.
          </p>

          <div className="hero-buttons">
            <a href="/register" className="hero-btn hero-btn-primary">
              <svg
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
              Start Free Trial
            </a>
            <a href="#features" className="hero-btn hero-btn-secondary">
              <svg
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M14.828 14.828a4 4 0 
                    01-5.656 0M9 10h1m4 0h1m-6 4h.01M19 
                    10a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Learn More
            </a>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat-number">10K+</span>
              <span className="hero-stat-label">Active Users</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-number">99.9%</span>
              <span className="hero-stat-label">Uptime</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-number">24/7</span>
              <span className="hero-stat-label">Support</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default NexaPortal;
