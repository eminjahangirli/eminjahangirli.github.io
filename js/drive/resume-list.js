/**
 * resume-list.js — prints the same résumé stops as a plain list under the
 * game, for anyone who would rather read than drive (or uses a screen reader).
 */
export function renderResumeList(container, stops) {
  if (!container) return;
  container.innerHTML = stops
    .map(
      (s, i) => `
      <li class="resume-item glass">
        <span class="app-icon${i % 4 === 0 ? " app-icon--lime" : ""}"><svg aria-hidden="true"><use href="images/icons.svg#${s.icon}"></use></svg></span>
        <div>
          <span class="resume-item__kicker">${s.kicker}</span>
          <h3>${s.title}</h3>
          <p>${s.text}</p>
        </div>
      </li>`
    )
    .join("");
}
