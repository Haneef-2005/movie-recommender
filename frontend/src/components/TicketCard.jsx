export default function TicketCard({ movie, index }) {
  const ticketNo = String(Math.round(movie.score * 100)).padStart(3, "0");

  return (
    <article className="bg-marquee-panel border border-marquee-line rounded-md overflow-hidden flex flex-col">
      {/* Top half: main info */}
      <div className="p-4 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-body font-semibold text-cream text-base leading-tight">
            {movie.title}
          </h3>
          <span className="font-mono text-xs text-cream/40 shrink-0">
            {movie.year ?? "—"}
          </span>
        </div>

        <div className="flex flex-wrap gap-1 mt-2">
          {movie.genres.map((g) => {
            const isShared = movie.shared_genres.includes(g);
            return (
              <span
                key={g}
                className={`font-mono text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full border ${
                  isShared
                    ? "bg-teal/20 border-teal text-teal"
                    : "border-marquee-line text-cream/40"
                }`}
              >
                {g}
              </span>
            );
          })}
        </div>

        <p className="font-mono text-xs text-bulb mt-3">
          ★ {movie.avg_rating.toFixed(2)}{" "}
          <span className="text-cream/30">({movie.num_ratings.toLocaleString()} ratings)</span>
        </p>
      </div>

      {/* Perforated tear line */}
      <div className="tear-line mx-4" />

      {/* Bottom stub: match score, printed like a ticket */}
      <div className="px-4 py-3 flex items-center justify-between">
        <span className="font-mono text-[11px] text-cream/40 tracking-widest">
          ADMIT ONE &middot; PICK {String(index + 1).padStart(2, "0")}
        </span>
        <span className="font-mono text-sm text-bulb tracking-widest">
          MATCH No.{ticketNo}
        </span>
      </div>
    </article>
  );
}
