// The picture and words beside the Brand sign-in. Presentation only: the form itself is DemoLogin's.
export function Atelier() {
  return (
    <aside className="atelier">
      <div className="atelier__pic"><img src="/home/stitching.webp" alt="Hands stitching pale cotton cloth at a worktable" decoding="async" fetchPriority="high" /></div>
      <div className="atelier__copy">
        <p className="atelier__label">For fashion brands</p>
        <h2>Where your next collection begins.</h2>
        <p className="atelier__text">Discover makers, manage sourcing and bring your ideas to life with greater transparency.</p>
      </div>
    </aside>
  );
}
