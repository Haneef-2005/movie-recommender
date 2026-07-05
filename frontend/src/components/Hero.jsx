export default function Hero() {
  return (
    <header className="relative overflow-hidden border-b border-marquee-line">
      <div className="absolute inset-0 bg-bulbs opacity-60 pointer-events-none" />
      <div className="relative max-w-5xl mx-auto px-6 pt-16 pb-12 text-center">
        <p className="font-mono text-xs tracking-[0.3em] text-teal uppercase mb-4">
          Now Screening &middot; Recommendation Engine
        </p>
        <h1 className="font-display text-6xl sm:text-7xl md:text-8xl tracking-wide text-bulb leading-none">
          Pick a few.
          <br />
          We'll screen the rest.
        </h1>
        <p className="font-body text-cream/70 max-w-xl mx-auto mt-6 text-base sm:text-lg">
          Choose movies you already love. Our engine compares genre DNA across
          thousands of films and hands you a stack of tickets worth watching next.
        </p>
      </div>
      {/* marquee bulb strip */}
      <div className="relative flex justify-center gap-3 pb-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full bg-bulb shadow-[0_0_8px_2px_rgba(242,169,59,0.6)]"
            style={{ animationDelay: `${i * 120}ms` }}
          />
        ))}
      </div>
    </header>
  );
}
