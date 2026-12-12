/**
 * scroll-text.js — splits [data-scroll-text] paragraphs into words and lights
 * them up one after another as the paragraph scrolls through the screen.
 * Words wrapped in <em> in the HTML get the lime accent colour.
 */
export function initScrollText() {
  const blocks = document.querySelectorAll("[data-scroll-text]");
  if (!blocks.length) return;

  const prepared = [...blocks].map((block) => {
    const words = [];
    const walk = (node, accent) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.append(part);
            } else {
              const span = document.createElement("span");
              span.className = accent ? "word accent" : "word";
              span.textContent = part;
              words.push(span);
              frag.append(span);
            }
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child, accent || child.tagName === "EM");
        }
      });
    };
    walk(block, false);
    block.classList.add("scroll-text");
    return { block, words };
  });

  const update = () => {
    const vh = window.innerHeight;
    prepared.forEach(({ block, words }) => {
      const r = block.getBoundingClientRect();
      // 0 when the block's top reaches 85% of the screen, 1 when its bottom reaches 45%
      const start = vh * 0.85;
      const end = vh * 0.45;
      const progress = (start - r.top) / (start - end + r.height);
      const lit = Math.round(Math.max(0, Math.min(1, progress)) * words.length);
      words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
    });
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}
