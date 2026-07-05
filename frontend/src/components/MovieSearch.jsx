import { useEffect, useState } from "react";
import { searchMovies, getGenres } from "../lib/api";

export default function MovieSearch({ likedIds, onToggleLike, maxLikes }) {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const [genres, setGenres] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    getGenres().then(setGenres).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const handle = setTimeout(() => {
      searchMovies({ search: query, genre, limit: 12 })
        .then(setResults)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250); // debounce so we don't hammer the API on every keystroke

    return () => clearTimeout(handle);
  }, [query, genre]);

  const atLimit = likedIds.length >= maxLikes;

  return (
    <section className="max-w-5xl mx-auto px-6 py-10">
      <h2 className="font-display text-3xl text-cream tracking-wide mb-1">
        Build your watchlist
      </h2>
      <p className="font-body text-cream/50 text-sm mb-6">
        Pick up to {maxLikes} movies you like &mdash; the more you add, the sharper the match.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a title, e.g. 'Matrix'"
          aria-label="Search movies by title"
          className="flex-1 bg-marquee-panel border border-marquee-line rounded-md px-4 py-3 font-body text-cream placeholder:text-cream/30 focus:outline-none focus:ring-2 focus:ring-bulb"
        />
        <select
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          aria-label="Filter by genre"
          className="bg-marquee-panel border border-marquee-line rounded-md px-4 py-3 font-body text-cream focus:outline-none focus:ring-2 focus:ring-bulb"
        >
          <option value="">All genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="font-mono text-sm text-velvet mb-4">
          Couldn't reach the projector room: {error}
        </p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 min-h-[120px]">
        {loading && (
          <p className="col-span-full font-mono text-xs text-cream/40 tracking-wide">
            Rewinding the film reel&hellip;
          </p>
        )}

        {!loading && results.length === 0 && (
          <p className="col-span-full font-body text-cream/40 text-sm">
            No titles found. Try a different search or genre.
          </p>
        )}

        {!loading &&
          results.map((movie) => {
            const liked = likedIds.includes(movie.movie_id);
            const disabled = !liked && atLimit;
            return (
              <button
                key={movie.movie_id}
                onClick={() => onToggleLike(movie)}
                disabled={disabled}
                className={`text-left rounded-md border px-4 py-3 transition-colors ${
                  liked
                    ? "bg-bulb/10 border-bulb"
                    : disabled
                    ? "bg-marquee-panel/50 border-marquee-line opacity-40 cursor-not-allowed"
                    : "bg-marquee-panel border-marquee-line hover:border-bulb/60"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-body font-semibold text-cream text-sm leading-tight">
                    {movie.title}
                  </span>
                  <span className="font-mono text-xs text-cream/40 shrink-0">
                    {movie.year ?? "—"}
                  </span>
                </div>
                <p className="font-mono text-xs text-teal mt-1 truncate">
                  {movie.genres.join(" / ")}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-mono text-xs text-bulb">
                    ★ {movie.avg_rating.toFixed(2)}
                  </span>
                  <span className="font-mono text-[11px] text-cream/30">
                    {liked ? "Added" : disabled ? "List full" : "Tap to add"}
                  </span>
                </div>
              </button>
            );
          })}
      </div>
    </section>
  );
}
