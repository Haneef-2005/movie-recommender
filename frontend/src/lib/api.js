const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options) {
  const res = await fetch(`${API_URL}${path}`, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

export function searchMovies({ search = "", genre = "", limit = 12 } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (genre) params.set("genre", genre);
  params.set("limit", limit);
  return request(`/movies?${params.toString()}`);
}

export function getGenres() {
  return request("/genres");
}

export function getRecommendations(likedMovieIds, topN = 9) {
  return request("/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ liked_movie_ids: likedMovieIds, top_n: topN }),
  });
}
