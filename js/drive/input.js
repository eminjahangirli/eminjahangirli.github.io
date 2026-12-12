/**
 * input.js — keyboard (arrows / WASD) and on-screen touch buttons.
 * Exposes a simple { left, right, up, down } state object.
 */
export function createInput(stage) {
  const keys = { left: false, right: false, up: false, down: false };
  const map = {
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right",
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    Space: "down",
  };

  let enabled = false;
  const set = (code, value, e) => {
    const k = map[code];
    if (!k || !enabled) return;
    keys[k] = value;
    e.preventDefault(); // stop the arrows from scrolling the page while driving
  };
  window.addEventListener("keydown", (e) => set(e.code, true, e));
  window.addEventListener("keyup", (e) => set(e.code, false, e));
  window.addEventListener("blur", () => Object.keys(keys).forEach((k) => (keys[k] = false)));

  // touch / mouse buttons: <button data-control="left"> etc.
  stage.querySelectorAll("[data-control]").forEach((btn) => {
    const k = btn.dataset.control;
    const on = (e) => {
      e.preventDefault();
      keys[k] = true;
      btn.classList.add("is-pressed");
    };
    const off = () => {
      keys[k] = false;
      btn.classList.remove("is-pressed");
    };
    btn.addEventListener("pointerdown", on);
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointerleave", off);
    btn.addEventListener("pointercancel", off);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
  });

  return {
    keys,
    enable(v) {
      enabled = v;
      if (!v) Object.keys(keys).forEach((k) => (keys[k] = false));
    },
  };
}
