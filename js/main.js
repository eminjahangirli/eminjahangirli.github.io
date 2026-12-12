/**
 * main.js — entry point for the regular pages (Home, About, Projects).
 * Each feature lives in its own module under js/modules/.
 */
import { initMenuBar } from "./modules/menubar.js";
import { initReveal } from "./modules/reveal.js";
import { initGlassLight } from "./modules/glass.js";
import { initScrollText } from "./modules/scroll-text.js";
import { initDock } from "./modules/dock.js";
import { initVideoViewer } from "./modules/video-viewer.js";
import { initParallax } from "./modules/parallax.js";
import { initStack } from "./modules/stack.js";
import { initTimeline } from "./modules/timeline.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

initMenuBar();
initReveal();
initGlassLight();
initScrollText();
initDock();
initVideoViewer();
initTimeline();
initStack();
if (!reduceMotion) initParallax();
