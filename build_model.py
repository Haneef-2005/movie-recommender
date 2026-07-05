"""
Day 1-2: Data + Model
Content-based movie recommender using TF-IDF on genres + cosine similarity,
enriched with rating stats (avg rating, popularity) from the ratings data.

Output artifacts saved to ./model/ for the FastAPI backend to load at startup:
  - movies.pkl        -> cleaned movie metadata + rating stats
  - similarity.npy     -> precomputed cosine similarity matrix (movie x movie)
  - genre_matrix.pkl   -> TF-IDF vectorizer (kept for potential future use)
"""

import re
import pickle
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

DATA_DIR = "data"
MODEL_DIR = "model"

import os
os.makedirs(MODEL_DIR, exist_ok=True)


def load_data():
    movies = pd.read_csv(f"{DATA_DIR}/movies.csv", sep="\t", index_col=0, encoding="latin-1")
    ratings = pd.read_csv(f"{DATA_DIR}/ratings.csv", sep="\t", index_col=0, encoding="latin-1")
    return movies, ratings


def extract_year(title):
    match = re.search(r"\((\d{4})\)\s*$", title)
    return int(match.group(1)) if match else None


def clean_title(title):
    return re.sub(r"\s*\(\d{4}\)\s*$", "", title).strip()


def build_rating_stats(ratings):
    stats = ratings.groupby("movie_id")["rating"].agg(avg_rating="mean", num_ratings="count")
    stats["avg_rating"] = stats["avg_rating"].round(2)
    return stats


def build_similarity_matrix(movies):
    # Turn "Animation|Children's|Comedy" into "Animation Children's Comedy" so
    # TF-IDF treats each genre as its own token instead of splitting on spaces.
    genre_text = movies["genres"].str.replace("|", " ", regex=False)

    vectorizer = TfidfVectorizer(token_pattern=r"[^\s]+")
    genre_matrix = vectorizer.fit_transform(genre_text)

    similarity = cosine_similarity(genre_matrix)
    return similarity, vectorizer


def main():
    movies, ratings = load_data()

    movies["year"] = movies["title"].apply(extract_year)
    movies["clean_title"] = movies["title"].apply(clean_title)
    movies["genre_list"] = movies["genres"].str.split("|")

    stats = build_rating_stats(ratings)
    movies = movies.join(stats, on="movie_id")
    movies["avg_rating"] = movies["avg_rating"].fillna(0)
    movies["num_ratings"] = movies["num_ratings"].fillna(0).astype(int)

    # Reset index so row position == matrix position, and keep a lookup
    movies = movies.reset_index(drop=True)

    similarity, vectorizer = build_similarity_matrix(movies)

    movies.to_pickle(f"{MODEL_DIR}/movies.pkl")
    np.save(f"{MODEL_DIR}/similarity.npy", similarity)
    with open(f"{MODEL_DIR}/vectorizer.pkl", "wb") as f:
        pickle.dump(vectorizer, f)

    print(f"Saved {len(movies)} movies and a {similarity.shape} similarity matrix to ./{MODEL_DIR}/")
    return movies, similarity


def recommend(movies, similarity, liked_titles, top_n=10, min_ratings=20):
    """Quick sanity-check recommender (mirrors the logic the API will use)."""
    liked_idx = movies[movies["clean_title"].isin(liked_titles)].index.tolist()
    if not liked_idx:
        print("No matching titles found for:", liked_titles)
        return None

    # Average similarity to all liked movies
    scores = similarity[liked_idx].mean(axis=0)

    result = movies.copy()
    result["score"] = scores
    result = result[~result.index.isin(liked_idx)]              # exclude liked ones
    result = result[result["num_ratings"] >= min_ratings]        # filter obscure/noisy movies
    result = result.sort_values("score", ascending=False).head(top_n)

    return result[["clean_title", "year", "genres", "avg_rating", "num_ratings", "score"]]


if __name__ == "__main__":
    movies, similarity = main()

    print("\n--- Test recommendation ---")
    print("Liked: Toy Story, Jumanji")
    recs = recommend(movies, similarity, ["Toy Story", "Jumanji"])
    print(recs.to_string(index=False))

    print("\n--- Test recommendation ---")
    print("Liked: The Matrix")
    recs2 = recommend(movies, similarity, ["Matrix, The"])
    print(recs2.to_string(index=False))
