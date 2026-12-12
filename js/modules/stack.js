/**
 * stack.js: on the Projects page the cards are sticky and pile on top of
 * each other. A card that is being covered shrinks and dims slightly.
 * On desktop, one mouse-wheel or trackpad gesture moves exactly one card,
 * so a hard scroll can't skip past all the projects.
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

  initSnap(cards, desktop);
}

function initSnap(cards, desktop) {
  const stack = cards[0].parentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const DURATION = 380; // ms for the glide to the next card
  let anim = null; // { to, dir, end }
  let lastWheel = 0;
  let lastAbs = 0;

  // scroll position at which each card is pinned and fully in view
  const snapPoints = () => {
    const gap = parseFloat(getComputedStyle(stack).rowGap) || 0;
    let y = stack.getBoundingClientRect().top + window.scrollY;
    return cards.map((card) => {
      const point = y - parseFloat(getComputedStyle(card).top);
      y += card.offsetHeight + gap;
      return Math.round(point);
    });
  };

  // quick ease-out glide (the browser's own smooth scroll is too slow over this distance)
  const go = (to, dir) => {
    const from = window.scrollY;
    const start = performance.now();
    const duration = reduced.matches ? 0 : DURATION;
    anim = { to, dir, end: start + duration };
    const step = (now) => {
      if (!anim || anim.to !== to) return;
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = 1 - Math.pow(1 - t, 3);
      window.scrollTo({ top: from + (to - from) * eased, behavior: "instant" }); // "instant" overrides the CSS smooth scrolling
      if (t < 1) requestAnimationFrame(step);
      else anim = null;
    };
    requestAnimationFrame(step);
  };

  window.addEventListener(
    "wheel",
    (e) => {
      if (!desktop.matches || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = performance.now();
      const abs = Math.abs(e.deltaY);
      const dir = Math.sign(e.deltaY);
      // a trackpad's coasting sends smaller and smaller deltas: treat that as the same gesture
      const coasting = now - lastWheel < 120 && (abs < lastAbs || abs < 20);
      lastWheel = now;
      lastAbs = abs;

      const points = snapPoints();
      const first = points[0];
      const last = points[points.length - 1];
      // while gliding, judge from where the glide is heading
      const y = anim ? anim.to : window.scrollY;
      const down = dir > 0;
      const near = window.innerHeight;
      const inZone = down ? y > first - near && y < last - 2 : y < last + near && y > first + 2;

      if (anim && dir === anim.dir) {
        e.preventDefault(); // one card per gesture: ignore the rest while gliding
        return;
      }
      if (!inZone) return;
      e.preventDefault();
      if (coasting) return;
      const target = down ? points.find((p) => p > y + 2) : [...points].reverse().find((p) => p < y - 2);
      if (target !== undefined) go(target, dir);
    },
    { passive: false }
  );
}
