/**
 * sprites.js — every roadside object is drawn here with canvas code
 * (no image files). Each sprite is rendered once into an offscreen canvas;
 * `worldW` is its width in road units so the renderer can scale it.
 */

const C = {
  navy: "#102C40",
  navyDark: "#0b2131",
  white: "#F7FAFC",
  lime: "#DBFF00",
  wall: "#f1e4c8",
  wallShade: "#ddcca8",
  roof: "#b5523b",
  roofDark: "#8f3e2c",
  wood: "#7a5534",
  woodDark: "#5b3d24",
  glass: "#3c6a8a",
  glassLight: "#7fb3d3",
  leaf: "#4f8a2f",
  leafDark: "#3b6d22",
  leafLight: "#77ad45",
  steel: "#9aa6b0",
  steelDark: "#66737e",
};

function make(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  draw(ctx, w, h);
  return c;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** soft ground shadow under an object */
function shadow(ctx, cx, y, rx, ry = rx * 0.12) {
  ctx.fillStyle = "rgba(20, 40, 10, 0.28)";
  ctx.beginPath();
  ctx.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** navy sign with lime border and text, the site's colours out on the road */
function sign(ctx, x, y, w, h, lines, opts = {}) {
  const { bg = C.navy, fg = C.white, accent = C.lime, posts = true, postH = 0 } = opts;
  if (posts && postH) {
    ctx.fillStyle = C.steelDark;
    ctx.fillRect(x + w * 0.18 - 5, y + h, 10, postH);
    ctx.fillRect(x + w * 0.82 - 5, y + h, 10, postH);
  }
  rr(ctx, x, y, w, h, Math.min(18, h * 0.18));
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = Math.max(4, h * 0.05);
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const n = lines.length;
  lines.forEach((line, i) => {
    const size = line.size || h / (n + 0.9);
    ctx.font = `${line.weight || 800} ${size}px Inter, "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = line.color || (i === 0 ? accent : fg);
    ctx.fillText(line.text, x + w / 2, y + (h * (i + 0.5 + (n > 1 ? 0.05 : 0))) / n + (n > 1 ? (i - (n - 1) / 2) * 2 : 0));
  });
}

function windowGrid(ctx, x, y, cols, rows, ww, wh, gx, gy, color = C.glass) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + c * (ww + gx);
      const wy = y + r * (wh + gy);
      ctx.fillStyle = C.white;
      ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
      ctx.fillStyle = color;
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.moveTo(wx, wy + wh);
      ctx.lineTo(wx + ww * 0.55, wy);
      ctx.lineTo(wx + ww * 0.8, wy);
      ctx.lineTo(wx + ww * 0.25, wy + wh);
      ctx.fill();
    }
  }
}

/* ======================================================================
   Scenery
   ====================================================================== */

function tree(variant = 0) {
  return make(300, 380, (ctx, w, h) => {
    shadow(ctx, w / 2, h - 8, 110);
    ctx.fillStyle = C.woodDark;
    ctx.fillRect(w / 2 - 14, h - 150, 28, 145);
    const blobs = [
      [150, 140, 105],
      [90, 185, 75],
      [210, 185, 78],
      [150, 210, 90],
      [110, 110, 62],
      [195, 115, 60],
    ];
    const tint = variant ? ["#5c9634", "#477c27", "#86bb52"] : [C.leaf, C.leafDark, C.leafLight];
    blobs.forEach(([x, y, r]) => {
      ctx.fillStyle = tint[1];
      ctx.beginPath();
      ctx.arc(x, y + 8, r, 0, Math.PI * 2);
      ctx.fill();
    });
    blobs.forEach(([x, y, r]) => {
      ctx.fillStyle = tint[0];
      ctx.beginPath();
      ctx.arc(x, y, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = tint[2];
    [[120, 95, 34], [175, 100, 26], [80, 160, 24]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

function poplar() {
  return make(140, 460, (ctx, w, h) => {
    shadow(ctx, w / 2, h - 6, 50);
    ctx.fillStyle = C.woodDark;
    ctx.fillRect(w / 2 - 8, h - 70, 16, 66);
    ctx.fillStyle = C.leafDark;
    ctx.beginPath();
    ctx.ellipse(w / 2, h - 230, 58, 210, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.leaf;
    ctx.beginPath();
    ctx.ellipse(w / 2 - 8, h - 240, 44, 196, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.leafLight;
    ctx.beginPath();
    ctx.ellipse(w / 2 - 18, h - 290, 14, 110, 0, 0, Math.PI * 2);
    ctx.fill();
  });
}

function bush() {
  return make(220, 120, (ctx, w, h) => {
    shadow(ctx, w / 2, h - 6, 100);
    [[60, 80, 50], [120, 65, 60], [170, 85, 44]].forEach(([x, y, r]) => {
      ctx.fillStyle = C.leafDark;
      ctx.beginPath();
      ctx.arc(x, y + 6, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.leaf;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.9, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

function house(variant = 0) {
  const wall = variant ? "#e9d7b9" : C.wall;
  const roof = variant ? "#8a5a44" : C.roof;
  return make(520, 400, (ctx, w, h) => {
    shadow(ctx, w / 2, h - 8, 240);
    // walls
    ctx.fillStyle = wall;
    ctx.fillRect(40, 170, 440, 222);
    ctx.fillStyle = C.wallShade;
    ctx.fillRect(40, 370, 440, 22);
    // roof
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(10, 180);
    ctx.lineTo(260, 40);
    ctx.lineTo(510, 180);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 3;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(10 + i * 42, 180 - i * 23.5 + 0);
      ctx.lineTo(510 - i * 42, 180 - i * 23.5);
      ctx.stroke();
    }
    // chimney
    ctx.fillStyle = "#a08a74";
    ctx.fillRect(360, 70, 34, 70);
    // windows + door
    windowGrid(ctx, 80, 220, 2, 1, 70, 80, 220, 0, variant ? "#4b7a99" : C.glass);
    ctx.fillStyle = C.wood;
    rr(ctx, 225, 250, 70, 142, [30, 30, 0, 0]);
    ctx.fill();
    ctx.fillStyle = C.lime;
    ctx.beginPath();
    ctx.arc(282, 325, 5, 0, Math.PI * 2);
    ctx.fill();
    // grape vine on the wall, common in village yards
    ctx.fillStyle = C.leaf;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(60 + i * 12, 185 + Math.sin(i) * 6, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function haystack() {
  return make(220, 170, (ctx, w, h) => {
    shadow(ctx, w / 2, h - 6, 100);
    ctx.fillStyle = "#d9b35a";
    ctx.beginPath();
    ctx.moveTo(10, h - 8);
    ctx.quadraticCurveTo(20, 20, w / 2, 14);
    ctx.quadraticCurveTo(w - 20, 20, w - 10, h - 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#b8913c";
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(30 + i * 14, h - 12);
      ctx.lineTo(60 + i * 8, 40 + (i % 3) * 10);
      ctx.stroke();
    }
  });
}

function fence() {
  return make(400, 110, (ctx, w, h) => {
    ctx.fillStyle = C.wood;
    ctx.fillRect(0, 34, w, 12);
    ctx.fillRect(0, 70, w, 12);
    for (let x = 6; x < w; x += 66) {
      ctx.fillStyle = C.woodDark;
      ctx.fillRect(x, 14, 16, h - 14);
      ctx.fillStyle = C.wood;
      ctx.fillRect(x + 2, 14, 10, h - 14);
    }
  });
}

function pole() {
  return make(160, 560, (ctx, w, h) => {
    ctx.fillStyle = C.woodDark;
    ctx.fillRect(w / 2 - 9, 30, 18, h - 30);
    ctx.fillRect(16, 60, w - 32, 12);
    ctx.fillStyle = C.white;
    [26, w / 2 - 5, w - 36].forEach((x) => {
      ctx.fillRect(x, 44, 10, 18);
    });
  });
}

function sheep() {
  return make(160, 110, (ctx, w, h) => {
    shadow(ctx, w / 2, h - 6, 60);
    ctx.fillStyle = "#2b2b2b";
    ctx.fillRect(40, 70, 10, 32);
    ctx.fillRect(100, 70, 10, 32);
    ctx.fillStyle = "#f4f1ea";
    [[60, 55, 30], [90, 50, 32], [110, 62, 24], [50, 68, 22]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#2b2b2b";
    ctx.beginPath();
    ctx.ellipse(132, 46, 16, 12, 0.3, 0, Math.PI * 2);
    ctx.fill();
  });
}

/* ======================================================================
   Landmarks (one per resume stop)
   ====================================================================== */

const landmarks = {
  welcome: () =>
    make(720, 520, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 320);
      ctx.fillStyle = C.wood;
      ctx.fillRect(70, 120, 32, h - 130);
      ctx.fillRect(w - 102, 120, 32, h - 130);
      sign(ctx, 30, 70, w - 60, 230, [
        { text: "WELCOME", size: 74 },
        { text: "to Emin's resume", size: 44, weight: 600 },
        { text: "drive slowly · read the signs", size: 30, weight: 500, color: "rgba(247,250,252,0.7)" },
      ]);
      // flower beds
      ["#ff6b8b", "#ffd166", C.white, "#ff6b8b", "#ffd166"].forEach((col, i) => {
        ctx.fillStyle = C.leaf;
        ctx.beginPath();
        ctx.arc(150 + i * 105, h - 30, 34, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = col;
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.arc(130 + i * 105 + k * 14, h - 50 - (k % 2) * 10, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }),

  school: () =>
    make(900, 620, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 420);
      ctx.fillStyle = "#e7dcc6";
      ctx.fillRect(60, 200, 780, 410);
      ctx.fillStyle = "#c9b99a";
      ctx.fillRect(60, 200, 780, 26);
      ctx.fillStyle = C.roofDark;
      ctx.fillRect(40, 176, 820, 30);
      windowGrid(ctx, 100, 260, 7, 2, 70, 90, 34, 60);
      // entrance
      ctx.fillStyle = "#cdbd9e";
      ctx.fillRect(370, 420, 160, 190);
      ctx.fillStyle = C.wood;
      ctx.fillRect(395, 450, 110, 160);
      ctx.fillStyle = C.glassLight;
      ctx.fillRect(405, 462, 40, 70);
      ctx.fillRect(455, 462, 40, 70);
      // clock
      ctx.fillStyle = C.white;
      ctx.beginPath();
      ctx.arc(450, 140, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = C.navy;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(450, 140);
      ctx.lineTo(450, 116);
      ctx.moveTo(450, 140);
      ctx.lineTo(468, 148);
      ctx.stroke();
      // flagpole with a tricolour
      ctx.fillStyle = C.steel;
      ctx.fillRect(812, 20, 8, 190);
      [["#3f9fd8", 0], ["#e03a3e", 1], ["#3aa655", 2]].forEach(([col, i]) => {
        ctx.fillStyle = col;
        ctx.fillRect(820, 24 + i * 24, 70, 24);
      });
      sign(ctx, 210, 30, 400, 96, [{ text: "LYCEUM No. 6", size: 52 }]);
    }),

  university: () =>
    make(900, 700, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 430);
      // glass tower
      ctx.fillStyle = C.navyDark;
      ctx.fillRect(80, 150, 740, 540);
      for (let y = 180; y < 660; y += 60) {
        for (let x = 110; x < 800; x += 70) {
          const g = ctx.createLinearGradient(x, y, x + 60, y + 50);
          g.addColorStop(0, "#5f9cc4");
          g.addColorStop(1, "#24506f");
          ctx.fillStyle = g;
          ctx.fillRect(x, y, 58, 48);
        }
      }
      // lime accent stripe and entrance
      ctx.fillStyle = C.lime;
      ctx.fillRect(80, 150, 740, 14);
      ctx.fillStyle = C.navy;
      ctx.fillRect(360, 560, 180, 130);
      ctx.fillStyle = "#8fc3e3";
      ctx.fillRect(375, 575, 70, 115);
      ctx.fillRect(455, 575, 70, 115);
      // name on the roof
      ctx.font = `800 92px Inter, "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = C.white;
      ctx.fillText("ADA", w / 2, 120);
      ctx.font = `600 34px Inter, "Segoe UI", sans-serif`;
      ctx.fillStyle = C.lime;
      ctx.fillText("UNIVERSITY", w / 2, 150 - 2 - 0);
    }),

  substation: () =>
    make(860, 600, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 400);
      // transformer boxes
      [[120, 300], [470, 330]].forEach(([x, y]) => {
        ctx.fillStyle = "#8b98a3";
        ctx.fillRect(x, y, 250, h - y - 10);
        ctx.fillStyle = "#6e7b86";
        for (let i = 0; i < 6; i++) ctx.fillRect(x + 20 + i * 38, y + 30, 18, h - y - 70);
        ctx.fillStyle = C.white;
        [x + 40, x + 125, x + 210].forEach((ix) => {
          ctx.fillRect(ix - 6, y - 60, 12, 60);
          ctx.fillStyle = "#c4573f";
          ctx.fillRect(ix - 12, y - 64, 24, 10);
          ctx.fillStyle = C.white;
        });
      });
      // logic gate symbols on a board: AND, OR, NOT, XOR
      rr(ctx, 120, 40, 620, 210, 18);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = C.lime;
      ctx.stroke();
      ctx.strokeStyle = C.white;
      ctx.lineWidth = 6;
      const gx = [190, 340, 490, 640];
      // AND
      ctx.beginPath();
      ctx.moveTo(gx[0] - 40, 90);
      ctx.lineTo(gx[0], 90);
      ctx.arc(gx[0], 130, 40, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(gx[0] - 40, 170);
      ctx.closePath();
      ctx.stroke();
      // OR
      ctx.beginPath();
      ctx.moveTo(gx[1] - 45, 90);
      ctx.quadraticCurveTo(gx[1] + 20, 90, gx[1] + 45, 130);
      ctx.quadraticCurveTo(gx[1] + 20, 170, gx[1] - 45, 170);
      ctx.quadraticCurveTo(gx[1] - 20, 130, gx[1] - 45, 90);
      ctx.stroke();
      // NOT
      ctx.beginPath();
      ctx.moveTo(gx[2] - 35, 92);
      ctx.lineTo(gx[2] + 30, 130);
      ctx.lineTo(gx[2] - 35, 168);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(gx[2] + 40, 130, 9, 0, Math.PI * 2);
      ctx.stroke();
      // XOR (in lime: the one Emin built)
      ctx.strokeStyle = C.lime;
      ctx.beginPath();
      ctx.moveTo(gx[3] - 35, 90);
      ctx.quadraticCurveTo(gx[3] + 25, 90, gx[3] + 50, 130);
      ctx.quadraticCurveTo(gx[3] + 25, 170, gx[3] - 35, 170);
      ctx.quadraticCurveTo(gx[3] - 10, 130, gx[3] - 35, 90);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(gx[3] - 52, 90);
      ctx.quadraticCurveTo(gx[3] - 27, 130, gx[3] - 52, 170);
      ctx.stroke();
      ctx.font = `700 24px Inter, "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ["AND", "OR", "NOT", "XOR"].forEach((t, i) => {
        ctx.fillStyle = i === 3 ? C.lime : C.white;
        ctx.fillText(t, gx[i], 222);
      });
      // fence
      ctx.strokeStyle = "rgba(200,210,220,0.8)";
      ctx.lineWidth = 3;
      for (let x = 20; x < w; x += 26) {
        ctx.beginPath();
        ctx.moveTo(x, h - 130);
        ctx.lineTo(x + 26, h - 10);
        ctx.moveTo(x + 26, h - 130);
        ctx.lineTo(x, h - 10);
        ctx.stroke();
      }
      ctx.fillStyle = C.steelDark;
      for (let x = 20; x < w; x += 156) ctx.fillRect(x - 4, h - 140, 8, 130);
    }),

  busstop: () =>
    make(820, 520, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 380);
      // shelter
      ctx.fillStyle = C.steelDark;
      ctx.fillRect(110, 150, 14, h - 160);
      ctx.fillRect(560, 150, 14, h - 160);
      ctx.fillStyle = "rgba(170, 215, 240, 0.45)";
      ctx.fillRect(124, 170, 436, 230);
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = 4;
      ctx.strokeRect(124, 170, 436, 230);
      ctx.fillStyle = C.navy;
      rr(ctx, 80, 120, 530, 46, 12);
      ctx.fill();
      ctx.fillStyle = C.lime;
      ctx.fillRect(80, 156, 530, 10);
      // bench
      ctx.fillStyle = C.wood;
      ctx.fillRect(170, 400, 340, 22);
      ctx.fillStyle = C.woodDark;
      ctx.fillRect(190, 422, 14, 80);
      ctx.fillRect(476, 422, 14, 80);
      // a laptop left on the bench (Hour of Code)
      ctx.fillStyle = "#cfd6dc";
      ctx.fillRect(300, 386, 90, 14);
      ctx.fillStyle = "#2a3d4c";
      ctx.beginPath();
      ctx.moveTo(305, 386);
      ctx.lineTo(318, 330);
      ctx.lineTo(392, 330);
      ctx.lineTo(385, 386);
      ctx.fill();
      ctx.fillStyle = C.lime;
      ctx.font = `700 22px ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.fillText("</>", 352, 366);
      // stop sign on a pole
      ctx.fillStyle = C.steel;
      ctx.fillRect(700, 120, 12, h - 130);
      ctx.fillStyle = C.lime;
      ctx.beginPath();
      ctx.arc(706, 110, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.navy;
      rr(ctx, 676, 84, 60, 40, 8);
      ctx.fill();
      ctx.fillStyle = C.lime;
      ctx.fillRect(684, 92, 18, 14);
      ctx.fillRect(710, 92, 18, 14);
      ctx.fillStyle = C.navy;
      ctx.beginPath();
      ctx.arc(690, 130, 7, 0, Math.PI * 2);
      ctx.arc(722, 130, 7, 0, Math.PI * 2);
      ctx.fill();
      sign(ctx, 150, 20, 400, 90, [
        { text: "CELAYIR", size: 46 },
        { text: "Hour of Code stop", size: 24, weight: 600 },
      ]);
    }),

  robot: () =>
    make(760, 820, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 340);
      const body = "#e6ebef";
      const dark = "#58656f";
      // legs / wheels
      ctx.fillStyle = dark;
      rr(ctx, 170, 690, 150, 120, 30);
      ctx.fill();
      rr(ctx, 440, 690, 150, 120, 30);
      ctx.fill();
      // body block
      ctx.fillStyle = body;
      rr(ctx, 150, 400, 460, 310, 30);
      ctx.fill();
      ctx.fillStyle = "#c8d1d8";
      ctx.fillRect(150, 660, 460, 50);
      // door
      ctx.fillStyle = C.navy;
      rr(ctx, 330, 560, 100, 150, [40, 40, 0, 0]);
      ctx.fill();
      // control panel (EV3 brick style buttons)
      ctx.fillStyle = dark;
      rr(ctx, 210, 440, 340, 100, 16);
      ctx.fill();
      ctx.fillStyle = C.lime;
      rr(ctx, 230, 458, 150, 64, 8);
      ctx.fill();
      ctx.fillStyle = C.navy;
      ctx.font = `700 26px ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("EV3", 305, 491);
      ctx.fillStyle = "#c7d0d6";
      ctx.beginPath();
      ctx.arc(470, 490, 30, 0, Math.PI * 2);
      ctx.fill();
      // arms
      ctx.fillStyle = dark;
      rr(ctx, 70, 430, 70, 220, 30);
      ctx.fill();
      rr(ctx, 620, 430, 70, 220, 30);
      ctx.fill();
      // head
      ctx.fillStyle = body;
      rr(ctx, 210, 130, 340, 250, 40);
      ctx.fill();
      ctx.fillStyle = "#c8d1d8";
      ctx.fillRect(330, 380, 100, 24);
      // eyes = round windows glowing lime
      [300, 460].forEach((x) => {
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.arc(x, 240, 58, 0, Math.PI * 2);
        ctx.fill();
        const g = ctx.createRadialGradient(x - 12, 228, 4, x, 240, 46);
        g.addColorStop(0, "#f6ffb3");
        g.addColorStop(1, C.lime);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, 240, 44, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = dark;
      rr(ctx, 320, 320, 120, 18, 9);
      ctx.fill();
      // antenna with the colour sensor light
      ctx.fillStyle = dark;
      ctx.fillRect(374, 40, 12, 92);
      ctx.fillStyle = "#ff4d4d";
      ctx.beginPath();
      ctx.arc(380, 36, 20, 0, Math.PI * 2);
      ctx.fill();
      // the black line it follows
      ctx.fillStyle = "#111";
      ctx.fillRect(0, h - 26, w, 14);
      sign(ctx, 520, 40, 230, 80, [{ text: "EV3 LAB", size: 40 }], { posts: false });
    }),

  rig: () =>
    make(900, 720, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 420);
      // crane tower
      ctx.strokeStyle = "#e0a400";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(140, h - 10);
      ctx.lineTo(180, 80);
      ctx.lineTo(220, h - 10);
      ctx.stroke();
      ctx.lineWidth = 6;
      for (let y = 140; y < h - 20; y += 70) {
        ctx.beginPath();
        ctx.moveTo(160 + (h - y) * 0.0, y);
        ctx.lineTo(205, y + 60);
        ctx.moveTo(205, y);
        ctx.lineTo(160, y + 60);
        ctx.stroke();
      }
      // jib
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(180, 80);
      ctx.lineTo(720, 120);
      ctx.stroke();
      // cable + ROV
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#333";
      ctx.beginPath();
      ctx.moveTo(640, 116);
      ctx.lineTo(640, 360);
      ctx.stroke();
      ctx.fillStyle = "#f2c200";
      rr(ctx, 560, 360, 160, 110, 14);
      ctx.fill();
      ctx.fillStyle = C.navy;
      ctx.beginPath();
      ctx.arc(600, 410, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.lime;
      ctx.beginPath();
      ctx.arc(600, 410, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#555";
      ctx.fillRect(545, 440, 20, 40);
      ctx.fillRect(715, 440, 20, 40);
      ctx.font = `800 26px Inter, sans-serif`;
      ctx.fillStyle = C.navy;
      ctx.textAlign = "center";
      ctx.fillText("ROV", 670, 420);
      // water tank (dive training)
      ctx.fillStyle = "#3d7fae";
      rr(ctx, 380, 520, 480, 190, 16);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(440 + i * 90, 560, 30, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // container
      ctx.fillStyle = "#c4573f";
      ctx.fillRect(250, 560, 120, 150);
      ctx.strokeStyle = "rgba(0,0,0,0.2)";
      ctx.lineWidth = 3;
      for (let x = 262; x < 370; x += 18) {
        ctx.beginPath();
        ctx.moveTo(x, 568);
        ctx.lineTo(x, 702);
        ctx.stroke();
      }
      sign(ctx, 380, 180, 440, 110, [
        { text: "INTERNSHIP", size: 50 },
        { text: "underwater ROV operations", size: 26, weight: 600 },
      ]);
    }),

  grandstand: () =>
    make(960, 600, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 460);
      // stand
      ctx.fillStyle = "#5c6b78";
      ctx.beginPath();
      ctx.moveTo(40, h - 80);
      ctx.lineTo(120, 160);
      ctx.lineTo(840, 160);
      ctx.lineTo(920, h - 80);
      ctx.closePath();
      ctx.fill();
      // crowd rows
      const cols = ["#ffd166", "#ef476f", C.white, "#06d6a0", C.lime, "#118ab2"];
      for (let r = 0; r < 7; r++) {
        const y = 190 + r * 46;
        const inset = 120 - r * 11;
        for (let x = inset + 10; x < w - inset - 10; x += 22) {
          ctx.fillStyle = cols[(x * 7 + r * 13) % cols.length];
          ctx.beginPath();
          ctx.arc(x, y, 9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // roof
      ctx.fillStyle = C.navy;
      ctx.fillRect(90, 110, 780, 50);
      ctx.fillStyle = C.lime;
      ctx.fillRect(90, 150, 780, 10);
      // kerb
      for (let x = 0; x < w; x += 60) {
        ctx.fillStyle = (x / 60) % 2 ? C.white : "#d62828";
        ctx.fillRect(x, h - 80, 60, 70);
      }
      // chequered flags
      [[60, 30], [880, 30]].forEach(([fx, fy]) => {
        ctx.fillStyle = C.steelDark;
        ctx.fillRect(fx - 4, fy, 8, 180);
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 3; j++) {
            ctx.fillStyle = (i + j) % 2 ? "#111" : C.white;
            ctx.fillRect(fx + 4 + i * 18 * (fx > w / 2 ? -1 : 1) - (fx > w / 2 ? 18 : 0), fy + j * 18, 18, 18);
          }
      });
      sign(ctx, 300, 20, 360, 80, [{ text: "FAN ZONE", size: 44 }], { posts: false });
    }),

  townhall: () =>
    make(900, 640, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 420);
      // steps
      ctx.fillStyle = "#d8d2c4";
      ctx.fillRect(110, h - 60, 680, 50);
      ctx.fillStyle = "#e9e3d6";
      ctx.fillRect(140, h - 90, 620, 32);
      // pediment
      ctx.fillStyle = "#f1ece0";
      ctx.beginPath();
      ctx.moveTo(110, 230);
      ctx.lineTo(450, 110);
      ctx.lineTo(790, 230);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(130, 230, 640, 34);
      // columns
      for (let i = 0; i < 6; i++) {
        const x = 165 + i * 112;
        ctx.fillStyle = "#f6f2e8";
        ctx.fillRect(x, 264, 48, h - 354);
        ctx.fillStyle = "rgba(0,0,0,0.08)";
        ctx.fillRect(x + 32, 264, 16, h - 354);
      }
      ctx.fillStyle = "rgba(20,40,60,0.55)";
      ctx.fillRect(140, 264, 620, 10);
      // row of flags (generic colours)
      const flags = [["#3f9fd8", "#e03a3e", "#3aa655"], ["#ffffff", "#d62828", "#ffffff"], ["#1d4e89", "#ffffff", "#d62828"], ["#ffd166", "#06d6a0", "#118ab2"]];
      flags.forEach((cols, i) => {
        const fx = i < 2 ? 20 + i * 50 : w - 120 + (i - 2) * 50;
        ctx.fillStyle = C.steel;
        ctx.fillRect(fx, 120, 6, h - 130);
        cols.forEach((c, k) => {
          ctx.fillStyle = c;
          ctx.fillRect(fx + 6, 124 + k * 14, 40, 14);
        });
      });
      sign(ctx, 300, 140, 300, 70, [{ text: "MODEL UN", size: 38 }], { posts: false });
    }),

  court: () =>
    make(900, 520, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 420, 30);
      // court surface (seen from the road, slightly from above)
      ctx.fillStyle = "#e8c07a";
      ctx.beginPath();
      ctx.moveTo(60, h - 20);
      ctx.lineTo(180, 300);
      ctx.lineTo(720, 300);
      ctx.lineTo(840, h - 20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = C.white;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(450, 300);
      ctx.lineTo(450, h - 20);
      ctx.stroke();
      // net
      ctx.fillStyle = C.steelDark;
      ctx.fillRect(140, 170, 12, 250);
      ctx.fillRect(748, 170, 12, 250);
      ctx.strokeStyle = "rgba(20,20,20,0.7)";
      ctx.lineWidth = 2;
      for (let x = 152; x < 748; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, 190);
        ctx.lineTo(x, 270);
        ctx.stroke();
      }
      for (let y = 190; y <= 270; y += 16) {
        ctx.beginPath();
        ctx.moveTo(152, y);
        ctx.lineTo(748, y);
        ctx.stroke();
      }
      ctx.fillStyle = C.white;
      ctx.fillRect(152, 184, 596, 10);
      // ball in the air
      ctx.fillStyle = C.lime;
      ctx.beginPath();
      ctx.arc(560, 90, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = C.navy;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(560, 90, 36, 0, Math.PI * 2);
      ctx.moveTo(530, 70);
      ctx.quadraticCurveTo(565, 90, 548, 125);
      ctx.moveTo(560, 54);
      ctx.quadraticCurveTo(580, 95, 594, 100);
      ctx.stroke();
      sign(ctx, 180, 30, 300, 110, [
        { text: "ADA", size: 46 },
        { text: "volleyball", size: 30, weight: 600 },
      ], { posts: false });
    }),

  billboard: () =>
    make(960, 640, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 360);
      ctx.fillStyle = C.steelDark;
      ctx.fillRect(250, 330, 22, h - 340);
      ctx.fillRect(688, 330, 22, h - 340);
      ctx.fillRect(250, 450, 460, 14);
      rr(ctx, 40, 30, 880, 320, 20);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = C.lime;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `800 64px Inter, "Segoe UI", sans-serif`;
      ctx.fillStyle = C.white;
      ctx.fillText("AZ · EN · RU", w / 2, 110);
      ctx.font = `800 50px Inter, "Segoe UI", sans-serif`;
      ctx.fillStyle = C.lime;
      ctx.fillText("WEB · VIDEO · ROBOTICS", w / 2, 200);
      ctx.font = `600 30px Inter, "Segoe UI", sans-serif`;
      ctx.fillStyle = "rgba(247,250,252,0.75)";
      ctx.fillText("languages and skills", w / 2, 280);
    }),

  exit: () =>
    make(520, 560, (ctx, w, h) => {
      shadow(ctx, w / 2, h - 10, 160);
      ctx.fillStyle = C.steel;
      ctx.fillRect(w / 2 - 9, 230, 18, h - 240);
      rr(ctx, 30, 40, w - 60, 200, 14);
      ctx.fillStyle = C.white;
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#222";
      ctx.stroke();
      ctx.font = `800 70px Inter, "Segoe UI", sans-serif`;
      ctx.fillStyle = "#222";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("RESUME", w / 2, 128);
      ctx.font = `600 26px Inter, "Segoe UI", sans-serif`;
      ctx.fillText("end of village", w / 2, 192);
      ctx.strokeStyle = "#d62828";
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(60, 220);
      ctx.lineTo(w - 60, 60);
      ctx.stroke();
    }),
};

/** world width (road units) of each landmark */
const LANDMARK_W = {
  welcome: 3500,
  school: 5600,
  university: 5600,
  substation: 5100,
  busstop: 4500,
  robot: 4500,
  rig: 5600,
  grandstand: 6400,
  townhall: 5600,
  court: 5600,
  billboard: 5600,
  exit: 2400,
};

/** Builds every sprite once. Returns { name: { img, worldW } }. */
export function buildSprites() {
  const s = {
    tree: { img: tree(0), worldW: 1500 },
    tree2: { img: tree(1), worldW: 1700 },
    poplar: { img: poplar(), worldW: 700 },
    bush: { img: bush(), worldW: 900 },
    house: { img: house(0), worldW: 3000 },
    house2: { img: house(1), worldW: 3000 },
    haystack: { img: haystack(), worldW: 1100 },
    fence: { img: fence(), worldW: 1900 },
    pole: { img: pole(), worldW: 520 },
    sheep: { img: sheep(), worldW: 520 },
  };
  Object.keys(landmarks).forEach((name) => {
    s[name] = { img: landmarks[name](), worldW: LANDMARK_W[name] };
  });
  return s;
}
