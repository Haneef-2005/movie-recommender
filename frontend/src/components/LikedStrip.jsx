export default function LikedStrip({ liked, onRemove, onSubmit, loading, maxLikes }) {
  return (
    <section className="sticky top-0 z-10 bg-marquee-bg/95 backdrop-blur border-b border-marquee-line">
      <div className="max-w-5xl mx-auto px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1 flex items-center gap-2 overflow-x-auto pb-1">
          {liked.length === 0 && (
            <span className="font-mono text-xs text-cream/30">
              Your watchlist is empty &mdash; add movies below
            </span>
          )}
          {liked.map((movie) => (
            <span
              key={movie.movie_id}
              className="shrink-0 flex items-center gap-2 bg-marquee-panel border border-bulb/40 rounded-full pl-3 pr-1 py-1"
            >
              <span className="font-body text-xs text-cream whitespace-nowrap">
                {movie.title}
              </span>
              <button
                onClick={() => onRemove(movie.movie_id)}
                aria-label={`Remove ${movie.title} from watchlist`}
                className="w-5 h-5 rounded-full bg-velvet/80 hover:bg-velvet text-cream text-xs leading-none flex items-center justify-center"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <button
          onClick={onSubmit}
          disabled={liked.length === 0 || loading}
          className="shrink-0 font-display tracking-wide text-lg px-6 py-2 rounded-md bg-bulb text-marquee-bg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-bulb/90 transition-colors"
        >
          {loading ? "Screening…" : `Get recommendations (${liked.length}/${maxLikes})`}
        </button>
      </div>
    </section>
  );
}
