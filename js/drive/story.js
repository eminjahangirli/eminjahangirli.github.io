/**
 * story.js: the resume, split into roadside stops.
 * Each stop names the landmark sprite drawn next to the road (see sprites.js),
 * which side of the road it stands on, and the text shown on the info card.
 */
export const STOPS = [
  {
    landmark: "welcome",
    side: -1,
    icon: "i-person",
    kicker: "Village entrance",
    title: "Welcome. I'm Emin.",
    text: "First-year Electrical and Electronics Engineering student at ADA University, from Baku. The rest of my story is further down the road.",
  },
  {
    landmark: "school",
    side: 1,
    icon: "i-cap",
    kicker: "School Lyceum No. 6 · 2018 to 2026",
    title: "IB Diploma",
    text: "Eight years at Lyceum No. 6. Higher level: Math AA, Physics and English B. Standard level: Computer Science, Geography and Russian A.",
  },
  {
    landmark: "university",
    side: -1,
    icon: "i-chip",
    kicker: "ADA University · since Sep 2026",
    title: "Electrical and Electronics Engineering",
    text: "Year one: maths, physics, programming, and SITE 1101, the course this website was made for.",
  },
  {
    landmark: "substation",
    side: 1,
    icon: "i-bolt",
    kicker: "Project 1 · Team 44",
    title: "Logic gates on a breadboard",
    text: "We built AND, OR, NOT and XOR from real parts. I led the team, built the XOR gate and made the video.",
  },
  {
    landmark: "busstop",
    side: -1,
    icon: "i-people",
    kicker: "Project 2 · Celayir bus stop",
    title: "Hour of Code in Agsu",
    text: "A coding lesson with Bug Arena for 11 children from Celayir village. I printed the certificates, bought the gifts, taught and edited the video.",
  },
  {
    landmark: "robot",
    side: 1,
    icon: "i-robot",
    kicker: "Project 3 · Team 44",
    title: "EV3 line-following robot",
    text: "A LEGO Mindstorms EV3 that follows black tape with a colour sensor. I coordinated the project, simulated the robot with AI and edited the video.",
  },
  {
    landmark: "rig",
    side: -1,
    icon: "i-drop",
    kicker: "SOCAR-Dalgidj LLC · Jul to Aug 2025",
    title: "Engineering internship",
    text: "Helped prepare ROVs (remotely operated vehicles) that are lowered into the sea: maintenance, lifting, and watching repairs up close.",
  },
  {
    landmark: "grandstand",
    side: 1,
    icon: "i-flag",
    kicker: "Baku City Circuit · Sep 2025",
    title: "F1 Azerbaijan Grand Prix volunteer",
    text: "Events Team in the official Fan Zone. I kept activities on schedule and helped visitors in English, in very big crowds.",
  },
  {
    landmark: "townhall",
    side: -1,
    icon: "i-mic",
    kicker: "Lyceum No. 6 MUN · Feb 2025",
    title: "Deputy Secretary-General",
    text: "I helped run our school's Model United Nations: committees, chairs and up to 100 delegates over two days.",
  },
  {
    landmark: "court",
    side: 1,
    icon: "i-ball",
    kicker: "Sports",
    title: "ADA University volleyball team",
    text: "I play for the university volleyball team, plus football and basketball whenever there's a free court.",
  },
  {
    landmark: "billboard",
    side: -1,
    icon: "i-globe",
    kicker: "Skills",
    title: "Languages and tools",
    text: "Azerbaijani (native), English C1, Russian C1. Front-end web design, video editing, robotics, PowerPoint and Word.",
  },
  {
    landmark: "exit",
    side: 1,
    icon: "i-sparkles",
    kicker: "Leaving the village",
    title: "That's my whole resume",
    text: "Thanks for the drive. Hmm... is that a siren behind you?",
  },
];

/** Card shown when the police start the chase. */
export const CHASE_CARD = {
  icon: "i-wheel",
  kicker: "Wanted level rising",
  title: "Pull over!",
  text: "Reading a whole resume at this speed is apparently illegal around here.",
};
