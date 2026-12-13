export function PageHero({ kicker, title, lede }: { kicker: string; title: string; lede: string }) {
  return (
    <section className="mx-auto max-w-page px-5 pb-8 pt-12">
      <p className="text-xs tracking-[0.22em] text-gold">{kicker}</p>
      <h1 className="mt-3 max-w-3xl font-display text-4xl text-navy sm:text-6xl">{title}</h1>
      <p className="mt-5 max-w-2xl text-base leading-8 text-mute">{lede}</p>
    </section>
  );
}
