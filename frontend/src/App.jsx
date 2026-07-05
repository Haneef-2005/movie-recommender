import { useState } from "react";
import Hero from "./components/Hero";
import MovieSearch from "./components/MovieSearch";
import LikedStrip from "./components/LikedStrip";
import RecommendationGrid from "./components/RecommendationGrid";
import { getRecommendations } from "./lib/api";

const MAX_LIKES = 5;

export default function App() {
  const [liked, setLiked] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  function toggleLike(movie) {
    setLiked((prev) => {
      const exists = prev.some((m) => m.movie_id === movie.movie_id);
      if (exists) return prev.filter((m) => m.movie_id !== movie.movie_id);
      if (prev.length >= MAX_LIKES) return prev;
      return [...prev, movie];
    });
  }

  function removeLike(movieId) {
    setLiked((prev) => prev.filter((m) => m.movie_id !== movieId));
  }

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const ids = liked.map((m) => m.movie_id);
      const recs = await getRecommendations(ids, 9);
      setRecommendations(recs);
    } catch (e) {
      setError(e.message);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-marquee-bg">
      <Hero />
      <LikedStrip
        liked={liked}
        onRemove={removeLike}
        onSubmit={handleSubmit}
        loading={loading}
        maxLikes={MAX_LIKES}
      />
      <MovieSearch
        likedIds={liked.map((m) => m.movie_id)}
        onToggleLike={toggleLike}
        maxLikes={MAX_LIKES}
      />
      <RecommendationGrid
        recommendations={recommendations}
        loading={loading}
        error={error}
        hasSearched={hasSearched}
        onRetry={handleSubmit}
      />
      <footer className="text-center py-8 font-mono text-[11px] text-cream/20 border-t border-marquee-line">
        Built with a content-based recommender &middot; MovieLens dataset
      </footer>
    </div>
  );
}
