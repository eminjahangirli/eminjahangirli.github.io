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
  let busyUntil = 0; // the smooth scroll to a card is still running
  let locked = false; // swallowing the rest of a gesture that already moved one card
  let lastWheel = 0;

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

  const go = (y) => {
    window.scrollTo({ top: y, behavior: reduced.matches ? "auto" : "smooth" });
    busyUntil = performance.now() + 750;
  };

  window.addEventListener(
    "wheel",
    (e) => {
      if (!desktop.matches || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = performance.now();
      const sameGesture = now - lastWheel < 180; // trackpad momentum or a fast wheel spin
      lastWheel = now;
      if (locked) {
        if (sameGesture || now < busyUntil) {
          e.preventDefault();
          return;
        }
        locked = false;
      }

      const points = snapPoints();
      const first = points[0];
      const last = points[points.length - 1];
      const y = window.scrollY;
      const down = e.deltaY > 0;
      const near = window.innerHeight;
      const inZone = down ? y > first - near && y < last - 2 : y < last + near && y > first + 2;
      if (!inZone) return;

      e.preventDefault();
      const target = down ? points.find((p) => p > y + 2) : [...points].reverse().find((p) => p < y - 2);
      if (target !== undefined) {
        go(target);
        locked = true;
      }
    },
    { passive: false }
  );
}
