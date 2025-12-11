from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any, Optional
from contextlib import asynccontextmanager

import numpy as np
import math
import random

from models import Restaurant, UserQuery, RecommendationResponse
from restaurant_data import RESTAURANTS


# ============================================================
# OFFLINE EMBEDDING MODEL (NO HUGGINGFACE NEEDED)
# ============================================================
def offline_embed(text: str) -> np.ndarray:
    """Generate offline pseudo embeddings (stable 384-dim)."""
    np.random.seed(abs(hash(text)) % (2**32))
    return np.random.rand(384)


# Globals
restaurants_db: List[Restaurant] = []
restaurant_embeddings: Dict[str, np.ndarray] = {}


# ============================================================
# LIFESPAN HANDLER (Startup + Shutdown)
# ============================================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    global restaurants_db, restaurant_embeddings

    print("Loading restaurant dataset…")
    restaurants_db = [Restaurant(**r) for r in RESTAURANTS]

    print("Generating OFFLINE embeddings…")
    for rest in restaurants_db:
        text = create_searchable_text(rest)
        restaurant_embeddings[rest.id] = offline_embed(text)

    print("Ready ✔")
    yield
    print("Shutting down SmartDine…")


app = FastAPI(title="SmartDine API", lifespan=lifespan)


# ============================================================
# CORS (Allow frontend)
# ============================================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# Embedding Text Builder
# ============================================================
def create_searchable_text(rest: Restaurant) -> str:
    return f"""
    {rest.name}.
    Cuisine: {', '.join(rest.cuisine)}.
    Price: ₹{rest.avg_price_per_person}.
    Menu: {', '.join(rest.menu_highlights)}.
    Reviews: {rest.review_summary}.
    """.strip()


# ============================================================
# Keyword Intent Scoring
# ============================================================
KEYWORD_MAP = {
    "spicy": ["spicy", "pepper", "schezwan", "masala"],
    "sweet": ["sweet", "jalebi", "halwa", "laddu", "dessert", "cake", "pastry"],
    "cheese": ["cheese", "cheesy", "paneer"],
    "biryani": ["biryani", "dum"],
    "comfort": ["idli", "dosa", "parotta", "meals"],
    "fried": ["fried", "65", "cutlet"],
    "italian": ["pizza", "pasta"],
    "street": ["street", "thattu", "chaat"],
}


def keyword_match_score(query: str, rest: Restaurant) -> float:
    query = query.lower()
    menu = " ".join(rest.menu_highlights).lower()
    cuisine = " ".join(rest.cuisine).lower()
    review = rest.review_summary.lower()

    score = 0.0

    for key, words in KEYWORD_MAP.items():
        if key in query or any(w in query for w in words):
            if any(w in menu for w in words):
                score += 0.30
            if any(w in cuisine for w in words):
                score += 0.20
            if any(w in review for w in words):
                score += 0.10

    return min(score, 0.50)


# ============================================================
# Distance Function
# ============================================================
def haversine(lat1, lon1, lat2, lon2):
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2)**2 +
        math.cos(math.radians(lat1)) *
        math.cos(math.radians(lat2)) *
        math.sin(dlon / 2)**2
    )
    return 2 * R * math.atan2(math.sqrt(a), math.sqrt(1 - a))


# ============================================================
# Scoring Engine
# ============================================================
def compute_match_score(
    rest: Restaurant,
    query_embedding: np.ndarray,
    query: str,
    user_lat: Optional[float],
    user_lon: Optional[float],
    max_price: Optional[int],
):

    rest_emb = restaurant_embeddings[rest.id]

    semantic = np.dot(query_embedding, rest_emb) / (
        np.linalg.norm(query_embedding) * np.linalg.norm(rest_emb)
    )
    semantic = (semantic + 1) / 2

    keyword = keyword_match_score(query, rest)
    rating_score = rest.avg_rating / 5
    price_score = 1.0 if (not max_price or rest.avg_price_per_person <= max_price) else 0.3

    distance_km = None
    distance_penalty = 0

    if user_lat is not None and user_lon is not None:
        distance_km = haversine(user_lat, user_lon, rest.latitude, rest.longitude)
        distance_penalty = min(distance_km / 20, 0.15)

    final_score = (
        0.50 * semantic +
        0.30 * keyword +
        0.10 * rating_score +
        0.10 * price_score -
        distance_penalty
    )

    return {"score": final_score, "distance_km": distance_km}


# ============================================================
# SEARCH ENDPOINT
# ============================================================
@app.post("/search", response_model=List[RecommendationResponse])
async def search_restaurants(query: UserQuery):

    query_emb = offline_embed(query.query)
    results = []

    for rest in restaurants_db:
        score_data = compute_match_score(
            rest,
            query_emb,
            query.query,
            query.user_lat,
            query.user_lon,
            query.max_price,
        )
        results.append({**score_data, "restaurant": rest})

    results.sort(key=lambda x: x["score"], reverse=True)
    top = results[:3]

    final = []
    for item in top:
        r = item["restaurant"]
        final.append(
            RecommendationResponse(
                restaurant=r,
                match_score=round(item["score"], 3),
                reasons=[
                    f"Matches your craving: {query.query}",
                    f"Rated {r.avg_rating}⭐",
                    f"Known for {r.menu_highlights[0]}",
                ],
                distance_km=item["distance_km"],
                estimated_cost=f"₹{r.avg_price_per_person} per person",
            )
        )

    return final


# ============================================================
# SURPRISE ME ENDPOINT
# ============================================================
@app.post("/surprise-me", response_model=RecommendationResponse)
async def surprise_me(user_lat: Optional[float] = None, user_lon: Optional[float] = None):

    # Prefer high-rated restaurants
    top_rated = [r for r in restaurants_db if r.avg_rating >= 4.0]
    pool = top_rated if top_rated else restaurants_db

    selected = random.choice(pool)

    distance_km = None
    if user_lat is not None and user_lon is not None:
        distance_km = haversine(user_lat, user_lon, selected.latitude, selected.longitude)

    reasons = [
        f"Highly rated pick ({selected.avg_rating}⭐)",
        f"Popular for {selected.menu_highlights[0]}",
        "A perfect spontaneous choice!"
    ]

    return RecommendationResponse(
        restaurant=selected,
        match_score=1.0,
        reasons=reasons,
        distance_km=distance_km,
        estimated_cost=f"₹{selected.avg_price_per_person} per person"
    )


# ============================================================
# EXTRA ENDPOINTS
# ============================================================
@app.get("/restaurants")
async def list_restaurants():
    return restaurants_db


@app.get("/health")
async def health():
    return {"status": "ok", "count": len(restaurants_db)}
