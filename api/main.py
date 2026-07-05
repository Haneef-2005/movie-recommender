"""
Day 3-4: Backend API
FastAPI service that serves the precomputed content-based recommender.

Endpoints:
  GET  /health                          -> quick check that the model loaded
  GET  /movies?search=&genre=&limit=    -> browse / search movies
  GET  /movies/{movie_id}               -> single movie detail
  GET  /genres                          -> list of all genres (for filter UI)
  POST /recommend                       -> {liked_movie_ids: [...]} -> recommendations

Run locally:
  uvicorn main:app --reload --port 8000
"""

import os
from pathlib import Path
from typing import Optional

import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

# ---------------------------------------------------------------------------
# Load precomputed model artifacts once, at startup (not per-request).
# ---------------------------------------------------------------------------
MODEL_DIR = Path(__file__).parent.parent / "model"

movies: pd.DataFrame = pd.read_pickle(MODEL_DIR / "movies.pkl")
similarity: np.ndarray = np.load(MODEL_DIR / "similarity.npy")

# movie_id -> row index in `movies` / `similarity`, for O(1) lookups
ID_TO_IDX = {int(mid): idx for idx, mid in enumerate(movies["movie_id"])}

ALL_GENRES = sorted({g for genre_list in movies["genre_list"] for g in genre_list})

app = FastAPI(title="Movie Recommender API", version="1.0.0")

# In production, set ALLOWED_ORIGINS to your deployed frontend URL(s), comma-separated,
# e.g. ALLOWED_ORIGINS=https://cinematch.vercel.app
# Defaults to "*" for local development.
_origins_env = os.getenv("ALLOWED_ORIGINS", "*")
ALLOWED_ORIGINS = ["*"] if _origins_env == "*" else [o.strip() for o in _origins_env.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    # Catch-all so a bad request never returns a raw stack trace to the client.
    # HTTPException (404s, validation errors) are handled by FastAPI before this runs.
    return JSONResponse(
        status_code=500,
        content={"detail": "Something went wrong on our end. Please try again."},
    )



# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------
class MovieOut(BaseModel):
    movie_id: int
    title: str
    year: Optional[int]
    genres: list[str]
    avg_rating: float
    num_ratings: int


class RecommendRequest(BaseModel):
    liked_movie_ids: list[int] = Field(..., min_length=1, description="Movie IDs the user likes")
    top_n: int = Field(10, ge=1, le=50)
    min_ratings: int = Field(20, ge=0, description="Filter out movies with fewer ratings than this")


class RecommendationOut(MovieOut):
    score: float
    shared_genres: list[str]  # powers the "why recommended" tag


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def row_to_movie_out(row: pd.Series) -> MovieOut:
    return MovieOut(
        movie_id=int(row["movie_id"]),
        title=row["clean_title"],
        year=int(row["year"]) if pd.notna(row["year"]) else None,
        genres=row["genre_list"],
        avg_rating=float(row["avg_rating"]),
        num_ratings=int(row["num_ratings"]),
    )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.get("/health")
def health():
    return {"status": "ok", "movies_loaded": len(movies)}


@app.get("/genres", response_model=list[str])
def get_genres():
    return ALL_GENRES


@app.get("/movies", response_model=list[MovieOut])
def list_movies(
    search: Optional[str] = Query(None, description="Case-insensitive title substring search"),
    genre: Optional[str] = Query(None, description="Exact genre filter, e.g. 'Comedy'"),
    limit: int = Query(20, ge=1, le=100),
):
    result = movies

    if search:
        result = result[result["clean_title"].str.contains(search, case=False, na=False)]

    if genre:
        result = result[result["genre_list"].apply(lambda gl: genre in gl)]

    # Surface well-known movies first so search results feel relevant, not random.
    result = result.sort_values("num_ratings", ascending=False).head(limit)

    return [row_to_movie_out(row) for _, row in result.iterrows()]


@app.get("/movies/{movie_id}", response_model=MovieOut)
def get_movie(movie_id: int):
    idx = ID_TO_IDX.get(movie_id)
    if idx is None:
        raise HTTPException(status_code=404, detail="Movie not found")
    return row_to_movie_out(movies.iloc[idx])


@app.post("/recommend", response_model=list[RecommendationOut])
def recommend(req: RecommendRequest):
    liked_idx = [ID_TO_IDX[mid] for mid in req.liked_movie_ids if mid in ID_TO_IDX]

    if not liked_idx:
        raise HTTPException(status_code=404, detail="None of the provided movie_ids were found")

    # Average similarity of every movie to the set of liked movies.
    scores = similarity[liked_idx].mean(axis=0)

    liked_genre_sets = [set(movies.iloc[i]["genre_list"]) for i in liked_idx]

    result = movies.copy()
    result["score"] = scores
    result = result[~result.index.isin(liked_idx)]
    result = result[result["num_ratings"] >= req.min_ratings]
    result = result.sort_values(["score", "avg_rating"], ascending=False).head(req.top_n)

    out = []
    for _, row in result.iterrows():
        movie_genres = set(row["genre_list"])
        # Union of overlap with any liked movie -> used for the "why recommended" tag
        shared = sorted(set.union(*[movie_genres & lg for lg in liked_genre_sets]))
        out.append(
            RecommendationOut(
                **row_to_movie_out(row).model_dump(),
                score=round(float(row["score"]), 4),
                shared_genres=shared,
            )
        )
    return out
