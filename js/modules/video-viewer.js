/**
 * video-viewer.js — opens project videos in a macOS-style window.
 * The YouTube player is only inserted when the viewer opens, so the page
 * stays light and nothing from YouTube loads until a video is requested.
 */
export function initVideoViewer() {
  const triggers = document.querySelectorAll("[data-video]");
  if (!triggers.length) return;

  const viewer = document.createElement("div");
  viewer.className = "viewer";
  viewer.setAttribute("role", "dialog");
  viewer.setAttribute("aria-modal", "true");
  viewer.setAttribute("aria-label", "Project video");
  viewer.innerHTML = `
    <div class="viewer__window glass window">
      <div class="window__bar">
        <div class="window__lights">
          <button class="viewer__close" type="button" aria-label="Close video"></button><span></span><span></span>
        </div>
        <div class="window__title" data-viewer-title>Video</div>
      </div>
      <div class="viewer__frame" data-viewer-frame></div>
    </div>`;
  document.body.append(viewer);

  const frame = viewer.querySelector("[data-viewer-frame]");
  const title = viewer.querySelector("[data-viewer-title]");
  const closeBtn = viewer.querySelector(".viewer__close");
  let lastFocus = null;

  const close = () => {
    viewer.classList.remove("is-open");
    frame.innerHTML = "";
    if (lastFocus) lastFocus.focus();
  };

  triggers.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      lastFocus = btn;
      const id = btn.dataset.video;
      title.textContent = btn.dataset.videoTitle || "Project video";
      frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0"
        title="${title.textContent}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      viewer.classList.add("is-open");
      closeBtn.focus();
    });
  });

  closeBtn.addEventListener("click", close);
  viewer.addEventListener("click", (e) => {
    if (e.target === viewer) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && viewer.classList.contains("is-open")) close();
  });
}
