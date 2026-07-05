import TicketCard from "./TicketCard";

export default function RecommendationGrid({ recommendations, loading, error, hasSearched, onRetry }) {
  if (!hasSearched && !loading) return null;

  return (
    <section className="max-w-5xl mx-auto px-6 pb-20">
      <h2 className="font-display text-3xl text-cream tracking-wide mb-1">
        Your tickets
      </h2>
      <p className="font-body text-cream/50 text-sm mb-6">
        Ranked by genre match to your picks. Teal tags show why each one made the cut.
      </p>

      {error && (
        <div className="flex items-center gap-3 flex-wrap">
          <p className="font-mono text-sm text-velvet">
            The projector jammed: {error}
          </p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="font-mono text-xs uppercase tracking-wide border border-velvet text-velvet px-3 py-1 rounded-md hover:bg-velvet/10"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {loading && (
        <p className="font-mono text-xs text-cream/40 tracking-wide">
          Developing the film&hellip;
        </p>
      )}

      {!loading && !error && recommendations.length === 0 && hasSearched && (
        <p className="font-body text-cream/40 text-sm">
          No recommendations came back. Try adding a few more movies to your watchlist.
        </p>
      )}

      {!loading && recommendations.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendations.map((movie, i) => (
            <TicketCard key={movie.movie_id} movie={movie} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
