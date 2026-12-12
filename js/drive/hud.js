/**
 * hud.js — everything drawn in HTML on top of the canvas: the info card for
 * each stop, the wanted stars, the progress dots and the "busted" screen.
 */
export class Hud {
  constructor(root, total) {
    this.root = root;
    this.card = root.querySelector("[data-card]");
    this.cardIcon = root.querySelector("[data-card-icon] use");
    this.cardKicker = root.querySelector("[data-card-kicker]");
    this.cardTitle = root.querySelector("[data-card-title]");
    this.cardText = root.querySelector("[data-card-text]");
    this.stars = [...root.querySelectorAll("[data-star]")];
    this.progress = root.querySelector("[data-progress]");
    this.busted = root.querySelector("[data-busted]");
    this.hint = root.querySelector("[data-hint]");
    this.current = null;

    this.progress.innerHTML = Array.from({ length: total }, () => "<i></i>").join("");
    this.dots = [...this.progress.children];
  }

  showCard(data, key) {
    if (this.current === key) return;
    this.current = key;
    this.card.classList.remove("is-in");
    // restart the slide-in animation with the new content
    window.setTimeout(() => {
      this.cardIcon.setAttribute("href", `images/icons.svg#${data.icon}`);
      this.cardKicker.textContent = data.kicker;
      this.cardTitle.textContent = data.title;
      this.cardText.textContent = data.text;
      this.card.classList.add("is-in");
      this.card.classList.toggle("is-alert", key === "chase");
    }, 180);
  }

  setProgress(seen) {
    this.dots.forEach((d, i) => d.classList.toggle("is-on", i < seen));
  }

  setStars(n) {
    this.stars.forEach((s, i) => s.classList.toggle("is-on", i < n));
    this.root.classList.toggle("is-wanted", n > 0);
  }

  hideHint() {
    if (this.hint) this.hint.classList.add("is-hidden");
  }

  showBusted(stats) {
    this.root.querySelector("[data-stat-stops]").textContent = `${stats.stops}/${stats.total}`;
    this.root.querySelector("[data-stat-top]").textContent = `${stats.top} km/h`;
    this.root.querySelector("[data-stat-time]").textContent = stats.time;
    this.card.classList.remove("is-in");
    this.busted.hidden = false;
    requestAnimationFrame(() => this.busted.classList.add("is-in"));
  }

  hideBusted() {
    this.busted.classList.remove("is-in");
    this.busted.hidden = true;
  }
}
