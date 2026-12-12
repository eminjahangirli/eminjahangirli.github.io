/**
 * dock.js — macOS Dock magnification: icons near the pointer grow,
 * with the effect falling off smoothly for their neighbours.
 */
export function initDock() {
  const dock = document.querySelector(".dock");
  if (!dock || window.matchMedia("(hover: none)").matches) return;

  const items = [...dock.querySelectorAll(".dock__item")];
  const MAX = 1.45; // scale of the icon right under the pointer
  const RANGE = 120; // px: how far the magnification reaches

  dock.addEventListener("pointermove", (e) => {
    items.forEach((item) => {
      const r = item.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      const t = Math.max(0, 1 - d / RANGE);
      item.style.setProperty("--scale", (1 + (MAX - 1) * Math.sin((t * Math.PI) / 2)).toFixed(3));
    });
  });
  dock.addEventListener("pointerleave", () => items.forEach((item) => item.style.setProperty("--scale", 1)));
}
