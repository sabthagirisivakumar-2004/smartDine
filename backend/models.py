# models.py - Data structures for SmartDine

from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class Restaurant(BaseModel):
    """Core restaurant data model"""
    id: str
    name: str
    cuisine: List[str]  # e.g., ["North Indian", "Street Food"]
    price_band: str  # "₹", "₹₹", "₹₹₹"
    avg_price_per_person: int  # in rupees
    latitude: float
    longitude: float
    address: str
    menu_highlights: List[str]  # signature dishes
    raw_reviews: List[str]
    review_summary: str  # AI-generated sentiment summary
    avg_rating: float  # 0-5
    open_hours: str  # e.g., "10 AM - 11 PM"
    delivery_available: bool
    phone: Optional[str] = None
    
class UserQuery(BaseModel):
    """User search query"""
    query: str
    user_lat: Optional[float] = None
    user_lon: Optional[float] = None
    max_distance_km: Optional[float] = 5.0
    max_price: Optional[int] = None
    
class RecommendationResponse(BaseModel):
    """Response structure for recommendations"""
    restaurant: Restaurant
    match_score: float
    reasons: List[str]  # Why this matches
    distance_km: Optional[float] = None
    estimated_cost: str

class SurpriseMeRequest(BaseModel):
    """Request for surprise recommendation"""
    user_lat: Optional[float] = None
    user_lon: Optional[float] = None
    exclude_recent: List[str] = Field(default_factory=list)  # restaurant IDs
    mood: Optional[str] = None  # "adventurous", "comfort", "healthy"