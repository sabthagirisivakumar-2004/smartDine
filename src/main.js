import React, { useState, useEffect } from 'react';
import { Search, MapPin, DollarSign, Star, Sparkles, UtensilsCrossed, TrendingUp } from 'lucide-react';

export default function SmartDine() {
  const [query, setQuery] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [surpriseMode, setSurpriseMode] = useState(false);

  // Get user location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          });
        },
        (error) => console.log('Location access denied')
      );
    }
  }, []);

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setSurpriseMode(false);
    
    // Simulated API call - replace with actual backend
    setTimeout(() => {
      // Mock recommendations
      const mockResults = [
        {
          restaurant: {
            name: "Annapoorna Restaurant",
            cuisine: ["South Indian", "Vegetarian"],
            price_band: "₹",
            avg_price_per_person: 150,
            address: "RS Puram",
            avg_rating: 4.4,
            menu_highlights: ["Ghee Roast", "Filter Coffee"]
          },
          reasons: [
            "Perfect match for comfort food cravings",
            "Budget-friendly at ₹150/person",
            "Try their famous Ghee Roast"
          ],
          distance_km: 2.3,
          match_score: 0.89
        },
        {
          restaurant: {
            name: "That's Y Food",
            cuisine: ["Continental", "Italian"],
            price_band: "₹₹₹",
            avg_price_per_person: 500,
            address: "DB Road",
            avg_rating: 4.6,
            menu_highlights: ["Wood Fired Pizza", "Tiramisu"]
          },
          reasons: [
            "Trendy spot with amazing ambiance",
            "Highly rated (4.6⭐) for special occasions",
            "Try their famous Wood Fired Pizza"
          ],
          distance_km: 3.1,
          match_score: 0.82
        }
      ];
      
      setRecommendations(mockResults);
      setLoading(false);
    }, 1000);
  };

  const handleSurpriseMe = async () => {
    setLoading(true);
    setSurpriseMode(true);
    
    // Simulated surprise recommendation
    setTimeout(() => {
      const surprise = {
        restaurant: {
          name: "Peelamedu Thattu Idli Shop",
          cuisine: ["South Indian", "Street Food"],
          price_band: "₹",
          avg_price_per_person: 80,
          address: "Peelamedu",
          avg_rating: 4.6,
          menu_highlights: ["Thattu Idli", "Sambar"]
        },
        reasons: [
          "Legendary street food experience",
          "Rock-bottom prices, soul-satisfying taste",
          "Don't miss the Thattu Idli"
        ],
        distance_km: 4.5,
        match_score: 1.0
      };
      
      setRecommendations([surprise]);
      setLoading(false);
    }, 800);
  };

  const quickSearches = [
    "something cheesy but not too expensive",
    "comfort food after a rough day",
    "spicy non-veg under 300",
    "date night spot with good ambiance",
    "quick bite near me"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-orange-100">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <UtensilsCrossed className="w-8 h-8 text-orange-500" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">SmartDine</h1>
              <p className="text-sm text-gray-600">Your AI food discovery assistant</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex gap-3 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Tell me what you're craving... (e.g., 'comfort food' or 'spicy under 200')"
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:outline-none text-gray-900"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading || !query.trim()}
              className="px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm text-gray-600">Quick searches:</span>
            <div className="flex flex-wrap gap-2">
              {quickSearches.slice(0, 3).map((qs, i) => (
                <button
                  key={i}
                  onClick={() => { setQuery(qs); }}
                  className="px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-xs hover:bg-orange-100 transition-colors"
                >
                  {qs}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleSurpriseMe}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all font-medium flex items-center justify-center gap-2 shadow-md"
          >
            <Sparkles className="w-5 h-5" />
            Surprise Me! 🎲
          </button>
        </div>

        {/* Results */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            <p className="mt-4 text-gray-600">Finding perfect matches...</p>
          </div>
        )}

        {!loading && recommendations.length > 0 && (
          <div className="space-y-6">
            {surpriseMode && (
              <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl p-4 text-center">
                <Sparkles className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                <p className="text-purple-900 font-medium">Here's your surprise recommendation!</p>
              </div>
            )}

            {recommendations.map((rec, idx) => (
              <div key={idx} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-2xl font-bold text-gray-900">{rec.restaurant.name}</h2>
                        <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                          {rec.restaurant.price_band}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          {rec.restaurant.avg_rating}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {rec.distance_km ? `${rec.distance_km}km away` : rec.restaurant.address}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          ₹{rec.restaurant.avg_price_per_person}/person
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-orange-500">
                        {Math.round(rec.match_score * 100)}%
                      </div>
                      <div className="text-xs text-gray-500">match</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {rec.restaurant.cuisine.map((c, i) => (
                      <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                        {c}
                      </span>
                    ))}
                  </div>

                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-orange-500" />
                      Why this fits:
                    </h3>
                    <ul className="space-y-1">
                      {rec.reasons.map((reason, i) => (
                        <li key={i} className="text-gray-700 text-sm flex items-start gap-2">
                          <span className="text-orange-500 mt-1">•</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium">
                      Get Directions
                    </button>
                    <button className="px-4 py-2 border-2 border-orange-500 text-orange-500 rounded-lg hover:bg-orange-50 transition-colors font-medium">
                      Save
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && recommendations.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl">
            <UtensilsCrossed className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">Start by typing what you're craving or hit "Surprise Me"!</p>
          </div>
        )}
      </div>
    </div>
  );
}