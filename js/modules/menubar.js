/**
 * menubar.js — macOS-style menu bar: live clock, scroll progress line
 * and the dropdown menu used on small screens.
 */
export function initMenuBar() {
  const bar = document.querySelector(".menubar");
  if (!bar) return;

  // Clock in the top-right corner, formatted like the macOS menu bar ("Sat 12 Dec 14:05")
  const clock = bar.querySelector("[data-clock]");
  if (clock) {
    const tick = () => {
      const now = new Date();
      const day = now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
      const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      clock.textContent = `${day.replace(",", "")}  ${time}`;
    };
    tick();
    setInterval(tick, 15000);
  }

  // Lime progress line that grows as the page is scrolled
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.setProperty("--progress", p.toFixed(4));
  };
  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  // Dropdown for phones
  const toggle = bar.querySelector(".menubar__toggle");
  const menu = document.getElementById("mobile-menu");
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector("use").setAttribute("href", `images/icons.svg#${open ? "i-close" : "i-menu"}`);
  };
  toggle.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(!menu.classList.contains("is-open"));
  });
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}
