import React, { useState, useEffect } from "react";
import "./App.css"; // your CSS file

import { Search, MapPin, DollarSign, Star, Sparkles, TrendingUp, UtensilsCrossed } from "lucide-react";

export default function SmartDine() {
  const [query, setQuery] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [surpriseMode, setSurpriseMode] = useState(false);
  const [userLocation, setUserLocation] = useState(null);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      });
    }
  }, []);

  // Search API call
  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setSurpriseMode(false);

    const response = await fetch("http://localhost:8000/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: query,
        user_lat: userLocation?.lat || null,
        user_lon: userLocation?.lon || null,
        max_price: null,
        max_distance_km: null,
      }),
    });

    const data = await response.json();
    setRecommendations(data);
    setLoading(false);
  };

  // Surprise Me
  const handleSurpriseMe = async () => {
    setLoading(true);
    setSurpriseMode(true);

    const response = await fetch("http://localhost:8000/restaurants");
    const all = await response.json();

    const random = all[Math.floor(Math.random() * all.length)];

    setRecommendations([
      {
        restaurant: random,
        match_score: 1.0,
        reasons: [
          "A fun surprise pick just for you!",
          "Loved by many foodies in Coimbatore",
        ],
        distance_km: null,
      },
    ]);

    setLoading(false);
  };

  // Directions using address
  const handleDirections = (restaurant) => {
    if (!restaurant.address) {
      alert("Address not available");
      return;
    }

    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      restaurant.address
    )}`;

    window.open(mapUrl, "_blank");
  };

  const quickSearches = [
    "spicy biryani",
    "sweet snacks",
    "comfort food",
    "cheap under 200",
    "street food near me",
  ];

  return (
    <div className="page-container">
      {/* HEADER */}
      <div className="header">
        <UtensilsCrossed className="header-icon" />
        <h1 className="title">SmartDine</h1>
        <p className="subtitle">Your AI food discovery assistant</p>
      </div>

      {/* SEARCH BOX */}
      <div className="search-box">
        <div className="search-row">
          <div style={{ position: "relative", width: "100%" }}>
            <Search
              style={{
                position: "absolute",
                left: 12,
                top: 14,
                width: 18,
                height: 18,
                color: "#aaa",
              }}
            />
            <input
              style={{ paddingLeft: "40px" }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Tell me what you're craving..."
            />
          </div>

          <button onClick={handleSearch} disabled={loading || !query.trim()}>
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {/* QUICK SEARCH */}
        <div className="quick-row">
          <span>Quick searches:</span>
          {quickSearches.map((text, index) => (
            <button
              key={index}
              className="quick-btn"
              onClick={() => setQuery(text)}
            >
              {text}
            </button>
          ))}
        </div>

        {/* Surprise Button */}
        <button className="surprise-btn" onClick={handleSurpriseMe}>
          <Sparkles /> Surprise Me 🎲
        </button>
      </div>

      {/* LOADING */}
      {loading && (
        <div className="loading-box">
          <div className="loader"></div>
          <p>Finding perfect matches...</p>
        </div>
      )}

      {/* RESULTS */}
      <div className="results-box">
        {surpriseMode && recommendations.length > 0 && (
          <div className="surprise-banner">
            <Sparkles className="surprise-icon" />
            <p>Here's your surprise recommendation!</p>
          </div>
        )}

        {recommendations.map((rec, index) => (
          <div className="result-card" key={index}>
            <div className="result-header">
              <h2>{rec.restaurant.name}</h2>
              <span className="price-tag">{rec.restaurant.price_band}</span>
            </div>

            {/* INFO ROW */}
            <div className="result-info">
              <span>
                <Star /> {rec.restaurant.avg_rating}
              </span>
              <span>
                <MapPin /> {rec.restaurant.address}
              </span>
              <span>
                <DollarSign /> ₹{rec.restaurant.avg_price_per_person}/person
              </span>
            </div>

            {/* CUISINE TAGS */}
            <div className="cuisine-row">
              {rec.restaurant.cuisine.map((c, i) => (
                <span className="cuisine-pill" key={i}>
                  {c}
                </span>
              ))}
            </div>

            {/* WHY BOX */}
            <div className="why-box">
              <h3>
                <TrendingUp /> Why this fits:
              </h3>
              <ul>
                {rec.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            <button
              className="directions-btn"
              onClick={() => handleDirections(rec.restaurant)}
            >
              Get Directions
            </button>
          </div>
        ))}

        {!loading && recommendations.length === 0 && (
          <div className="empty-box">
            <UtensilsCrossed className="empty-icon" />
            <p>Start by searching or click Surprise Me!</p>
          </div>
        )}
      </div>
    </div>
  );
}
