export function PageHero({
  kicker,
  title,
  lede,
  compact = false,
}: {
  kicker?: string;
  title: string;
  lede?: string;
  compact?: boolean;
}) {
  return (
    <section className={`mx-auto max-w-page px-5 pt-12 ${compact ? "pb-2" : "pb-8"}`}>
      {kicker ? <p className="text-xs tracking-[0.22em] text-gold-ink">{kicker}</p> : null}
      <h1 className={`max-w-3xl font-display text-4xl text-navy ${kicker ? "mt-3" : ""}`}>{title}</h1>
      {lede ? <p className="mt-5 max-w-2xl text-base leading-8 text-mute">{lede}</p> : null}
    </section>
  );
}
