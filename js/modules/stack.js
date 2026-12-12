/**
 * stack.js — on the Projects page the cards are sticky and pile on top of
 * each other. A card that is being covered shrinks and dims slightly.
 */
export function initStack() {
  const cards = [...document.querySelectorAll(".project")];
  if (cards.length < 2) return;
  const desktop = window.matchMedia("(min-width: 901px) and (min-height: 561px)");

  const update = () => {
    if (!desktop.matches) return;
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const r = card.getBoundingClientRect();
      const n = next.getBoundingClientRect();
      // how far the next card has travelled over this one (0 → 1)
      const t = Math.max(0, Math.min(1, (r.bottom - n.top) / r.height));
      card.style.setProperty("--shrink", (1 - t * 0.06).toFixed(4));
      card.style.setProperty("--dim", (1 - t * 0.45).toFixed(4));
    });
  };

  update();
  window.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  window.addEventListener("resize", update);
}
