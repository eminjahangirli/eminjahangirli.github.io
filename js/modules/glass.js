/**
 * glass.js — moves the specular highlight of every .glass surface so it
 * follows the pointer, which makes the cards feel like curved glass.
 */
export function initGlassLight() {
  if (window.matchMedia("(hover: none)").matches) return;

  let frame = 0;
  let lastEvent = null;

  const update = () => {
    frame = 0;
    const { clientX: x, clientY: y } = lastEvent;
    document.querySelectorAll(".glass").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      el.style.setProperty("--mx", `${x - r.left}px`);
      el.style.setProperty("--my", `${y - r.top}px`);
    });
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      lastEvent = e;
      if (!frame) frame = requestAnimationFrame(update);
    },
    { passive: true }
  );
}
