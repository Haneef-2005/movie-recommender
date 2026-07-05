"""
Basic test coverage for the Movie Recommender API.

Run with:  pytest -v   (from inside the api/ directory)
"""

import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["movies_loaded"] > 0


def test_genres_returns_list():
    res = client.get("/genres")
    assert res.status_code == 200
    genres = res.json()
    assert isinstance(genres, list)
    assert "Comedy" in genres


def test_search_by_title():
    res = client.get("/movies", params={"search": "Toy Story", "limit": 5})
    assert res.status_code == 200
    titles = [m["title"] for m in res.json()]
    assert any("Toy Story" in t for t in titles)


def test_search_is_case_insensitive():
    res = client.get("/movies", params={"search": "toy story"})
    assert res.status_code == 200
    assert len(res.json()) > 0


def test_filter_by_genre():
    res = client.get("/movies", params={"genre": "Horror", "limit": 10})
    assert res.status_code == 200
    for movie in res.json():
        assert "Horror" in movie["genres"]


def test_get_single_movie():
    res = client.get("/movies/1")
    assert res.status_code == 200
    assert res.json()["movie_id"] == 1


def test_get_movie_not_found():
    res = client.get("/movies/999999999")
    assert res.status_code == 404


def test_recommend_returns_results():
    res = client.post("/recommend", json={"liked_movie_ids": [1, 2], "top_n": 5})
    assert res.status_code == 200
    recs = res.json()
    assert len(recs) == 5
    # The liked movies themselves should never come back as recommendations
    rec_ids = {m["movie_id"] for m in recs}
    assert 1 not in rec_ids
    assert 2 not in rec_ids


def test_recommend_includes_shared_genres():
    res = client.post("/recommend", json={"liked_movie_ids": [1], "top_n": 3})
    assert res.status_code == 200
    for movie in res.json():
        assert "shared_genres" in movie
        assert isinstance(movie["shared_genres"], list)


def test_recommend_with_unknown_id_only():
    res = client.post("/recommend", json={"liked_movie_ids": [999999999]})
    assert res.status_code == 404


def test_recommend_requires_at_least_one_id():
    res = client.post("/recommend", json={"liked_movie_ids": []})
    assert res.status_code == 422  # pydantic min_length validation


def test_recommend_respects_top_n():
    res = client.post("/recommend", json={"liked_movie_ids": [1], "top_n": 3})
    assert res.status_code == 200
    assert len(res.json()) == 3


def test_recommend_respects_min_ratings_filter():
    res = client.post(
        "/recommend",
        json={"liked_movie_ids": [1], "top_n": 20, "min_ratings": 1000},
    )
    assert res.status_code == 200
    for movie in res.json():
        assert movie["num_ratings"] >= 1000
