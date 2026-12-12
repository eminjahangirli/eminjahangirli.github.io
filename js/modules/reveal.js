/**
 * reveal.js — fades and lifts elements marked [data-reveal] into view as
 * they enter the viewport. Children of [data-stagger] get increasing delays.
 */
export function initReveal() {
  document.querySelectorAll("[data-stagger]").forEach((group) => {
    [...group.querySelectorAll("[data-reveal]")].forEach((el, i) => el.style.setProperty("--i", i));
  });

  const items = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
  );
  items.forEach((el) => io.observe(el));
}
