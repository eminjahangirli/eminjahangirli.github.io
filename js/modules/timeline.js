/**
 * timeline.js — fills the lime line of the About-page timeline in step
 * with how far the reader has scrolled through it.
 */
export function initTimeline() {
  const timeline = document.querySelector(".timeline");
  if (!timeline) return;

  const update = () => {
    const r = timeline.getBoundingClientRect();
    const mid = window.innerHeight * 0.6;
    const fill = Math.max(0, Math.min(1, (mid - r.top) / r.height));
    timeline.style.setProperty("--fill", fill.toFixed(4));
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}
