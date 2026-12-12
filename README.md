# Emin Jahangirli · Personal Website

My personal portfolio website for **SITE 1101: Principles of Information Systems** at ADA University (Project 4).

**Live site:** https://eminjahangirli.github.io

It is a static site written in plain HTML, CSS and JavaScript (no frameworks, no build step) and hosted on GitHub Pages.

## Pages

| Page | File | What's on it |
| --- | --- | --- |
| Home | `index.html` | Profile photo, a short intro, quick facts and links to my projects |
| About | `about.html` | Education, experience (internship, volunteering, MUN), skills and languages |
| Projects | `projects.html` | Project 1 (logic gates), Project 2 (Hour of Code), Project 3 (EV3 robot) and this website, with photos and videos |
| Test Drive | `drive.html` | Bonus gamified resume: drive a car down a village road and read my story from the roadside |

Every page shares the same navigation bar (styled like the macOS menu bar) and a simple glass footer with page links, and both include an icon linking to this repository.

## Folder structure

```
.
├── index.html            Home
├── about.html            About
├── projects.html         Projects
├── drive.html            Gamified resume (bonus)
├── css/
│   ├── base.css          Design tokens (colours, fonts), reset, background
│   ├── components.css    Menu bar, glass cards, buttons, footer, video viewer
│   ├── pages.css         Layouts for Home, About and Projects
│   └── drive.css         Layout and HUD for the driving game
├── js/
│   ├── main.js           Entry point for the normal pages
│   ├── modules/          One file per feature (menu bar, scroll reveal, ...)
│   └── drive/            The driving game, split into road, scenery, sprites, HUD and story
├── images/               Photos, favicon and the SVG icon set
├── audio/                Engine idle and rev loops for the driving game (cut from a real car recording)
└── jsconfig.json         Tells VS Code the JavaScript uses ES modules
```

## Design

- **Colours:** Midnight Navy `#102C40` as the main background, Cloud White `#F7FAFC` for text and surfaces, Electric Lime `#DBFF00` as the accent.
- **Liquid glass:** cards use `backdrop-filter` blur, a bright rim and a highlight that follows the mouse, over a slowly moving blurred background.
- **Apple-style system UI:** a menu bar with a clock, window frames with traffic-light buttons, and squircle app icons. The icons are my own SVGs drawn in the style of SF Symbols.
- **Scroll animation:** elements fade in as they appear, a paragraph lights up word by word, and the timeline fills as you scroll.
- Works on phones (the menu bar turns into a dropdown) and respects the "reduce motion" system setting.

## The driving game

`drive.html` draws a pseudo-3D road on a `<canvas>`, the same basic technique as old arcade racing games: the road is cut into short segments that are projected onto the screen, with curves and hills. All the scenery (houses, trees, the bus stop, the robot workshop, the police car) is drawn with code, so there are no image files from other games.

- **Controls:** arrow keys or WASD on a computer, on-screen buttons on a phone.
- Each roadside landmark shows one part of my resume.
- At the end a police car catches up, pulls you over, and the game ends on a "busted" screen with five wanted stars.

## Running it locally

Open the folder in VS Code and start **Live Server**, or run any static server, for example:

```bash
python -m http.server 8000
```

then open http://localhost:8000. (The JavaScript uses ES modules, so opening the HTML file directly with `file://` will not run the scripts.)

## How it was made

I built this site with the help of an AI agent (Claude). I gave it my CV, my project documents, photos and design directions, and it wrote the code while I reviewed it. The full AI chat is submitted with the project, as the assignment requires. My email and phone number are left out on purpose.
