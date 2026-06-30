import { useEffect, useRef } from "react";

// ── CAT ASSETS ────────────────────────────────────────────────────────────
import catBody      from "../assets/cat/cat_body.png";
import catHeadClose from "../assets/cat/cat_head_close.png";
import catEyes      from "../assets/cat/cat_eyes.png";
import catPupils    from "../assets/cat/cat_pupils.png";
import catEarLeft   from "../assets/cat/cat_ear_left.png";
import catEarRight  from "../assets/cat/cat_ear_right.png";
import catTail      from "../assets/cat/tailbis.png";
import catRock      from "../assets/cat/cat_rock.png";
import catFronce    from "../assets/cat/cat_froncé.png";

// ── SPIRIT ASSETS ─────────────────────────────────────────────────────────
import spiritBodyBack         from "../assets/spirit/spirit_body_back.png";
import spiritBodyMiddle       from "../assets/spirit/spirit_body_middle.png";
import spiritCenterOverMiddle from "../assets/spirit/spirit_center_over_middle.png";
import spiritBodyFront        from "../assets/spirit/spirit_body_front.png";
import spiritEyes             from "../assets/spirit/spirit_eyes.png";

// ── OWL ASSETS ────────────────────────────────────────────────────────────
import owlBody        from "../assets/owl/hibou_body.png";
import owlHead        from "../assets/owl/hibou_eyes.png";
import owlHeadClose   from "../assets/owl/hibou_head_close.png";
import owlPupils      from "../assets/owl/hibou_pupilles.png";
import owlFronce      from "../assets/owl/hibou_sourcils.png";
import owlWingsClosed from "../assets/owl/wings_close.png";
import owlWingsOpen   from "../assets/owl/wings_open.png";

const CAT_ASSETS = {
  body:       catBody,
  head_close: catHeadClose,
  eyes:       catEyes,
  pupils:     catPupils,
  ear_left:   catEarLeft,
  ear_right:  catEarRight,
  tail:       catTail,
  rock:       catRock,
  fronce:     catFronce,
};

const OWL_ASSETS = {
  body:         owlBody,
  head:         owlHead,
  head_close:   owlHeadClose,
  pupils:       owlPupils,
  fronce:       owlFronce,
  wings_closed: owlWingsClosed,
  wings_open:   owlWingsOpen,
};

// ── DRAGON ASSETS ─────────────────────────────────────────────────────────
import dragonBody       from "../assets/dragon/dragon_body.png";
import dragonEyes       from "../assets/dragon/dragon_eyes.png";
import dragonLeftWing   from "../assets/dragon/dragon_left_wing.png";
import dragonRightWing  from "../assets/dragon/dragon_right_wing.png";
import dragonSmoke      from "../assets/dragon/dragon_smoke.png";

const SPIRIT_ASSETS = {
  body_back:          spiritBodyBack,
  body_middle:        spiritBodyMiddle,
  center_over_middle: spiritCenterOverMiddle,
  body_front:         spiritBodyFront,
  eyes:               spiritEyes,
};

const DRAGON_ASSETS = {
  body:        dragonBody,
  eyes:        dragonEyes,
  left_wing:   dragonLeftWing,
  right_wing:  dragonRightWing,
  smoke:       dragonSmoke,
};

// ── SHARED CONSTANTS ──────────────────────────────────────────────────────
const SRC_W = 1152;
const DST_W = 320, DST_H = 256;
const SC    = DST_W / SRC_W;
const lerp  = (a, b, t) => a + (b - a) * t;

// ── SHARED DRAW HELPERS ───────────────────────────────────────────────────
function makeDrawLayer(ctx) {
  return function drawLayer(img, alpha, { dx = 0, dy = 0, rotation = 0, pivX = 0.5, pivY = 0.5 } = {}) {
    if (!img || !img.complete || alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = Math.min(alpha, 1);
    ctx.translate(dx, dy);
    if (rotation !== 0) {
      const px = pivX * DST_W;
      const py = pivY * DST_H;
      ctx.translate(px, py);
      ctx.rotate(rotation);
      ctx.drawImage(img, -px, -py, DST_W, DST_H);
    } else {
      ctx.drawImage(img, 0, 0, DST_W, DST_H);
    }
    ctx.restore();
  };
}

function makeDrawInvokeCircle(ctx, color1, color2, strokeColor) {
  return function drawInvokeCircle(progress, t) {
    const cx = DST_W * 0.5, cy = DST_H * 0.92;
    const maxR = 48;
    const r = maxR * Math.min(progress * 3, 1);
    const alpha = Math.max(0, (1 - progress * 1.5) * 0.8);
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0,   color1);
    g.addColorStop(0.4, color2);
    g.addColorStop(1,   'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 0.8;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 1.5);
    ctx.scale(1, 0.28);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6);
      ctx.lineTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  };
}

// ── SHARED ORB ────────────────────────────────────────────────────────────
function drawOrb(ctx, cx, cy, radius, intensity, r, g, b) {
  if (intensity <= 0.005 || radius <= 0.5) return;
  ctx.save();
  // Halo externe large
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 3.2);
  halo.addColorStop(0,   `rgba(${r},${g},${b},${0.22 * intensity})`);
  halo.addColorStop(0.5, `rgba(${r},${g},${b},${0.09 * intensity})`);
  halo.addColorStop(1,   `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(cx, cy, radius * 3.2, 0, Math.PI * 2); ctx.fill();
  // Glow intermédiaire
  const mid = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.6);
  mid.addColorStop(0,   `rgba(${r},${g},${b},${0.6 * intensity})`);
  mid.addColorStop(0.6, `rgba(${r},${g},${b},${0.28 * intensity})`);
  mid.addColorStop(1,   `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = mid;
  ctx.beginPath(); ctx.arc(cx, cy, radius * 1.6, 0, Math.PI * 2); ctx.fill();
  // Cœur brillant
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  core.addColorStop(0,   `rgba(255,255,255,${0.95 * intensity})`);
  core.addColorStop(0.25,`rgba(${r},${g},${b},${0.88 * intensity})`);
  core.addColorStop(0.7, `rgba(${r},${g},${b},${0.5 * intensity})`);
  core.addColorStop(1,   `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ── CAT ENGINE ────────────────────────────────────────────────────────────
function createCatEngine(canvas) {
  const ctx = canvas.getContext("2d");
  const drawLayer = makeDrawLayer(ctx);

  const GEM_X = 611 * SC, GEM_Y = 405 * SC;
  // Orb color: vert émeraude (couleur gemme chat)
  const ORB_R = 100, ORB_G = 230, ORB_B = 130;
  const ORB_CX = DST_W * 0.5, ORB_CY = DST_H * 0.48;

  const STATES = {
    idle:       { breath: 1.6, breathSpeed: 0.65, tailAmp: 10, tailSpeed: 0.55, earAmp: 3.5, blink: 0.015, fronce: 0,   gemGlow: 0, pupilX: 0,  pupilY: 0   },
    pensif:     { breath: 1.3, breathSpeed: 0.5,  tailAmp: 5,  tailSpeed: 0.38, earAmp: 2.5, blink: 0.018, fronce: 0.4, gemGlow: 0, pupilX: -2, pupilY: 2   },
    challenger: { breath: 2.2, breathSpeed: 0.85, tailAmp: 16, tailSpeed: 0.85, earAmp: 5.0, blink: 0.008, fronce: 1.0, gemGlow: 0, pupilX: 0,  pupilY: -2  },
    revelation: { breath: 0.5, breathSpeed: 0.35, tailAmp: 3,  tailSpeed: 0.28, earAmp: 1.6, blink: 0,     fronce: 0,   gemGlow: 1, pupilX: 0,  pupilY: -3  },
    silence:    { breath: 0.4, breathSpeed: 0.3,  tailAmp: 2,  tailSpeed: 0.22, earAmp: 1.2, blink: 0.008, fronce: 0.2, gemGlow: 0, pupilX: 0,  pupilY: 2.5 },
  };

  const IMGS = {};
  let loaded = 0, started = false;
  const total = Object.keys(CAT_ASSETS).length;

  let stateName = "idle", target = { ...STATES.idle }, lv = { ...STATES.idle };
  let breathT = 0, tailT = 0, earT = 0;
  let blinkA = 0, blinking = false;
  let pupilX = 0, pupilY = 0;
  let driftPhX = Math.random() * Math.PI * 2;
  let driftPhY = Math.random() * Math.PI * 2;
  let dismissEyeClose = 0;
  // phase machine: hidden | orb_in | orb_burst | invoking | active | dismissing | orb_reform | orb_out
  let phase = "hidden", phaseT = 0;
  let orbRadius = 0, orbIntensity = 0, orbScale = 1;
  let frameId = null;

  const drawInvokeCircle = makeDrawInvokeCircle(ctx,
    'rgba(80,220,120,0.55)', 'rgba(50,180,80,0.25)', 'rgba(120,240,150,0.6)'
  );

  function drawGem(gx, gy, intensity, t) {
    if (intensity < 0.01) return;
    ctx.save();
    // Pulse lent et profond — deux fréquences superposées pour un effet organique
    const pulse = 0.55 + 0.3 * Math.sin(t * 1.8) + 0.15 * Math.sin(t * 3.7);
    const glowR = 28 * intensity * pulse;  // rayon suffisamment grand pour être visible
    // Halo externe large et doux
    const halo = ctx.createRadialGradient(gx, gy, 0, gx, gy, glowR * 2.5);
    halo.addColorStop(0,   `rgba(120,255,150,${0.30 * intensity * pulse})`);
    halo.addColorStop(0.5, `rgba(80,210,110,${0.14 * intensity * pulse})`);
    halo.addColorStop(1,   "rgba(60,180,80,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(gx, gy, glowR * 2.5, 0, Math.PI * 2); ctx.fill();
    // Cœur brillant
    const core = ctx.createRadialGradient(gx, gy, 0, gx, gy, glowR);
    core.addColorStop(0,   `rgba(220,255,220,${0.95 * intensity})`);
    core.addColorStop(0.3, `rgba(100,240,130,${0.85 * intensity * pulse})`);
    core.addColorStop(0.8, `rgba(60,180,80,${0.45 * intensity * pulse})`);
    core.addColorStop(1,   "rgba(40,150,60,0)");
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(gx, gy, glowR, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  let dismissCallback = null;

  function invoke() {
    if (["invoking","active","orb_in","orb_burst"].includes(phase)) return;
    phase = "orb_in"; phaseT = 0; setState("idle");
  }
  function dismiss(onComplete) {
    if (["hidden","dismissing","orb_reform","orb_out"].includes(phase)) return;
    dismissCallback = onComplete || null;
    phase = "dismissing"; phaseT = 0;
  }
  function setState(name) {
    if (!STATES[name]) return;
    stateName = name; target = STATES[name];
  }

  function loop(ts) {
    const dt = Math.min((ts - (loop._last || ts)) / 1000, 0.05);
    loop._last = ts;
    const t = ts / 1000;

    const lk = 1 - Math.pow(0.008, dt * 2);
    for (const k of Object.keys(lv)) lv[k] = lerp(lv[k], target[k], lk);

    breathT += dt * lv.breathSpeed;
    const breathY = Math.sin(breathT) * lv.breath;
    tailT += dt * lv.tailSpeed;
    const tailRot = Math.sin(tailT) * (lv.tailAmp * 0.012);
    earT += dt * (lv.tailSpeed * 1.4);
    const earRotL =  Math.sin(earT * 1.1) * (lv.earAmp * 0.012);
    const earRotR = -Math.sin(earT * 0.9 + 0.4) * (lv.earAmp * 0.012);

    driftPhX += dt * 0.38; driftPhY += dt * 0.29;
    const organic = stateName === "idle" ? 1 : 0.3;
    const tPX = lv.pupilX + Math.sin(driftPhX) * 1.4 * organic;
    const tPY = lv.pupilY + Math.sin(driftPhY) * 0.9 * organic;
    const pk = 1 - Math.pow(0.05, dt * 2);
    pupilX = lerp(pupilX, tPX, pk);
    pupilY = lerp(pupilY, tPY, pk);

    if (!blinking && lv.blink > 0 && Math.random() < lv.blink * dt) { blinking = true; blinkA = 0; }
    if (blinking) { blinkA += dt * 2.8; if (blinkA >= 2.4) { blinking = false; blinkA = 0; } }
    let blinkShape = 0;
    if (blinkA < 0.6) blinkShape = blinkA / 0.6;
    else if (blinkA < 1.4) blinkShape = 1.0;
    else blinkShape = 1 - (blinkA - 1.4) / 1.0;
    const eyeClose = Math.max(blinking ? blinkShape : 0, dismissEyeClose);

    let masterAlpha = 1, catOffsetY = 0, gemFlashAlpha = 0;
    dismissEyeClose = 0;

    // ── ORB + PHASE MACHINE ──
    orbRadius = 0; orbIntensity = 0; orbScale = 1;

    if (phase === "orb_in") {
      // Orbe apparaît en 0.8s, pulse, grossit
      phaseT = Math.min(phaseT + dt * 1.25, 1);
      const ease = 1 - Math.pow(1 - phaseT, 3);
      orbRadius = 28 * ease;
      orbIntensity = ease * (0.75 + 0.25 * Math.sin(t * 6));
      masterAlpha = 0;
      if (phaseT >= 1) { phase = "orb_burst"; phaseT = 0; }

    } else if (phase === "orb_burst") {
      // Éclatement rapide 0.3s : orbe explose vers l'extérieur
      phaseT = Math.min(phaseT + dt * 3.3, 1);
      orbRadius = 28 + phaseT * 110;
      orbIntensity = Math.max(0, 1 - phaseT * 1.4);
      orbScale = 1 + phaseT * 0.6;
      masterAlpha = 0;
      if (phaseT >= 1) { phase = "invoking"; phaseT = 0; }

    } else if (phase === "invoking") {
      // Familier émerge de l'orbe : scale 0→1 depuis le centre, pas de déplacement vertical
      phaseT = Math.min(phaseT + dt * 0.55, 1);
      const ease = 1 - Math.pow(1 - phaseT, 3);
      masterAlpha = ease;
      catOffsetY = 0; // pas de déplacement vertical
      orbRadius = 28 * (1 - ease); // orbe se résorbe au fur et à mesure
      orbIntensity = (1 - ease) * 0.6;
      gemFlashAlpha = phaseT < 0.6 ? 0 : phaseT < 0.85 ? (phaseT - 0.6) / 0.25 : 1.0;
      if (phaseT >= 1) phase = "active";

    } else if (phase === "active") {
      masterAlpha = 1;

    } else if (phase === "dismissing") {
      // Orbe se reforme PENDANT que le familier se contracte — simultané
      phaseT = Math.min(phaseT + dt * 1.1, 1);
      const ease = 1 - Math.pow(1 - phaseT, 3);
      const easeOut = phaseT * phaseT;
      // Familier : fade + légère contraction vers le centre (pas de descente)
      masterAlpha = 1 - easeOut;
      catOffsetY = 0;
      dismissEyeClose = Math.min(phaseT * 2.5, 1);
      // Orbe : réapparaît depuis l'extérieur et converge vers le centre
      orbRadius = 90 * (1 - ease) + 28 * ease;
      orbIntensity = ease * 0.85;
      if (phaseT >= 1) { phase = "orb_out"; phaseT = 0; }

    } else if (phase === "orb_reform") {
      // Phase de transition conservée mais vide (ne devrait plus être atteinte)
      phase = "orb_out"; phaseT = 0;

    } else if (phase === "orb_out") {
      // Orbe s'éteint doucement 0.7s
      phaseT = Math.min(phaseT + dt * 1.4, 1);
      const ease = phaseT * phaseT;
      orbRadius = 28 * (1 - ease * 0.7);
      orbIntensity = Math.max(0, 1 - ease) * (0.7 + 0.3 * Math.sin(t * 4));
      masterAlpha = 0;
      if (phaseT >= 1) { phase = "hidden"; phaseT = 0; if (dismissCallback) { dismissCallback(); dismissCallback = null; } }

    } else if (phase === "hidden") {
      masterAlpha = 0;
    }

    ctx.clearRect(0, 0, DST_W, DST_H);

    // Dessine l'orbe (phases orb_* + début invoking + fin dismissing)
    if (orbIntensity > 0.005) {
      drawOrb(ctx, ORB_CX, ORB_CY, orbRadius, orbIntensity, ORB_R, ORB_G, ORB_B);
    }

    if (masterAlpha <= 0.005) { frameId = requestAnimationFrame(loop); return; }

    const oy = breathY, hoy = breathY * 1.12, ioy = catOffsetY;

    // Scale centré sur l'orbe pendant invoking (émerge) et dismissing (absorbé)
    const familiarScale = (phase === "invoking")
      ? 0.3 + masterAlpha * 0.7
      : (phase === "dismissing")
        ? 0.3 + masterAlpha * 0.7
        : 1;

    if (phase === "invoking") drawInvokeCircle(phaseT, t);

    ctx.save();
    ctx.globalAlpha = masterAlpha;

    // Applique le scale depuis le centre de l'orbe
    if (familiarScale < 0.99) {
      ctx.translate(ORB_CX, ORB_CY);
      ctx.scale(familiarScale, familiarScale);
      ctx.translate(-ORB_CX, -ORB_CY);
    }

    drawLayer(IMGS.tail,       1,               { dy: oy * 0.5 + ioy, rotation: tailRot, pivX: 0.3281, pivY: 0.6659 });
    drawLayer(IMGS.body,       1,               { dy: oy + ioy });
    drawLayer(IMGS.ear_left,   1,               { dy: hoy - 2 + ioy,  rotation: earRotL, pivX: 0.395,  pivY: 0.09   });
    drawLayer(IMGS.ear_right,  1,               { dy: hoy - 2 + ioy,  rotation: earRotR, pivX: 0.605,  pivY: 0.09   });
    drawLayer(IMGS.head_close, 1,               { dy: hoy + ioy });
    drawLayer(IMGS.eyes,       1 - eyeClose,    { dy: hoy + ioy });
    drawLayer(IMGS.pupils,     1 - eyeClose * 0.95, { dx: pupilX * SC, dy: hoy + pupilY * SC + ioy });
    drawLayer(IMGS.fronce,     lv.fronce,       { dy: hoy + ioy });
    drawGem(GEM_X, GEM_Y + oy + ioy, lv.gemGlow, t);

    if (gemFlashAlpha > 0) {
      const gx = GEM_X, gy = GEM_Y + oy + ioy;
      ctx.save();
      ctx.globalAlpha *= gemFlashAlpha;
      drawGem(gx, gy, gemFlashAlpha, t);
      const bloom = ctx.createRadialGradient(gx, gy, 0, gx, gy, 18 * gemFlashAlpha);
      bloom.addColorStop(0, `rgba(180,255,180,${0.7 * gemFlashAlpha})`);
      bloom.addColorStop(1, "rgba(60,200,80,0)");
      ctx.fillStyle = bloom;
      ctx.beginPath(); ctx.arc(gx, gy, 18 * gemFlashAlpha, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      const eyeLx = 151.4, eyeLy = 61.4 + hoy + ioy;
      const eyeRx = 182.2, eyeRy = 60.6 + hoy + ioy;
      ctx.save();
      ctx.globalAlpha *= gemFlashAlpha * 0.9;
      for (const [ex, ey] of [[eyeLx, eyeLy], [eyeRx, eyeRy]]) {
        const eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 12 * gemFlashAlpha);
        eg.addColorStop(0, `rgba(140,255,160,${0.95 * gemFlashAlpha})`);
        eg.addColorStop(1, "rgba(60,200,80,0)");
        ctx.fillStyle = eg;
        ctx.beginPath(); ctx.arc(ex, ey, 12 * gemFlashAlpha, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
    frameId = requestAnimationFrame(loop);
  }

  for (const [key, src] of Object.entries(CAT_ASSETS)) {
    const img = new Image();
    img.onload  = () => { IMGS[key] = img; loaded++; if (loaded === total && !started) { started = true; invoke(); frameId = requestAnimationFrame(loop); } };
    img.onerror = () => { loaded++; console.warn("Failed:", key); if (loaded === total && !started) { started = true; invoke(); frameId = requestAnimationFrame(loop); } };
    img.src = src;
  }

  return {
    invoke, dismiss,
    toggleFamiliar: () => { if (phase === "hidden" || phase === "dismissing") invoke(); else dismiss(); },
    setState,
    destroy: () => { if (frameId) cancelAnimationFrame(frameId); },
  };
}

// ── OWL ENGINE ────────────────────────────────────────────────────────────
function createOwlEngine(canvas) {
  const ctx = canvas.getContext("2d");
  const drawLayer = makeDrawLayer(ctx);

  const EYE_L_X = 183.15, EYE_L_Y = 65.68;
  const EYE_R_X = 145.88, EYE_R_Y = 65.19;
  const WING_PIVX = 0.5,  WING_PIVY = 0.466;
  // Orb color: ambre/doré (couleur yeux hibou)
  const ORB_R = 240, ORB_G = 170, ORB_B = 40;
  const ORB_CX = DST_W * 0.5, ORB_CY = DST_H * 0.48;

  const STATES = {
    idle:       { breath: 1.2, breathSpeed: 0.5,  wingAmp: 1.5, wingSpeed: 0.4, wingsOpen: 0,   blink: 0.012, fronce: 0,    eyeGlow: 0.25, pupilX: 0,  pupilY: 0,   headDipY: 0  },
    pensif:     { breath: 1.0, breathSpeed: 0.4,  wingAmp: 1.0, wingSpeed: 0.3, wingsOpen: 0,   blink: 0.015, fronce: 0.35, eyeGlow: 0.18, pupilX: -2, pupilY: 2,   headDipY: 9  },
    challenger: { breath: 1.8, breathSpeed: 0.75, wingAmp: 3.0, wingSpeed: 0.7, wingsOpen: 0,   blink: 0.006, fronce: 1.0,  eyeGlow: 0.55, pupilX: 0,  pupilY: -2,  headDipY: 0  },
    revelation: { breath: 0.4, breathSpeed: 0.3,  wingAmp: 0.5, wingSpeed: 0.2, wingsOpen: 0,   blink: 0,     fronce: 0,    eyeGlow: 1, pupilX: 0,  pupilY: -3,  headDipY: 3  },
    silence:    { breath: 0.3, breathSpeed: 0.25, wingAmp: 0.5, wingSpeed: 0.2, wingsOpen: 0,   blink: 0.006, fronce: 0.2,  eyeGlow: 0.12, pupilX: 0,  pupilY: 2.5, headDipY: 12 },
  };

  const IMGS = {};
  let loaded = 0, started = false;
  const total = Object.keys(OWL_ASSETS).length;

  let stateName = "idle", target = { ...STATES.idle }, lv = { ...STATES.idle };
  let breathT = 0, wingT = 0;
  let blinkA = 0, blinking = false;
  let pupilX = 0, pupilY = 0;
  let driftPhX = Math.random() * Math.PI * 2;
  let driftPhY = Math.random() * Math.PI * 2;
  let dismissEyeClose = 0;
  let revelationWingT = -1; // -1 = inactif; >= 0 = secondes écoulées depuis entrée revelation
  // phase machine: hidden | orb_in | orb_burst | invoking | active | dismissing | orb_reform | orb_out
  let phase = "hidden", phaseT = 0;
  let orbRadius = 0, orbIntensity = 0;
  let frameId = null;

  const drawInvokeCircle = makeDrawInvokeCircle(ctx,
    'rgba(220,160,50,0.55)', 'rgba(180,120,30,0.25)', 'rgba(240,180,60,0.6)'
  );

  function drawEyeGlow(intensity, hoy, ioy) {
    if (intensity < 0.01) return;
    const t = performance.now() / 1000;
    const pulse = 0.78 + 0.22 * Math.sin(t * 2.8);
    ctx.save();
    for (const [ex, ey_base] of [[EYE_L_X, EYE_L_Y], [EYE_R_X, EYE_R_Y]]) {
      const ey = ey_base + hoy + ioy;
      const rAmbient = 38 * intensity * pulse;
      const gAmbient = ctx.createRadialGradient(ex, ey, 0, ex, ey, rAmbient);
      gAmbient.addColorStop(0,   `rgba(255,180,20,${0.18 * intensity * pulse})`);
      gAmbient.addColorStop(0.5, `rgba(220,130,0,${0.08 * intensity})`);
      gAmbient.addColorStop(1,   'rgba(180,90,0,0)');
      ctx.fillStyle = gAmbient;
      ctx.beginPath(); ctx.arc(ex, ey, rAmbient, 0, Math.PI * 2); ctx.fill();
      const r = 22 * intensity * pulse;
      const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, r);
      g.addColorStop(0,   `rgba(255,210,60,${1.0 * intensity})`);
      g.addColorStop(0.3, `rgba(255,180,20,${0.75 * intensity * pulse})`);
      g.addColorStop(0.7, `rgba(220,120,0,${0.35 * intensity})`);
      g.addColorStop(1,   'rgba(180,80,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.fill();
      const rCore = 7 * intensity * pulse;
      const g2 = ctx.createRadialGradient(ex, ey, 0, ex, ey, rCore);
      g2.addColorStop(0,   `rgba(255,252,220,${intensity})`);
      g2.addColorStop(0.4, `rgba(255,230,100,${0.9 * intensity})`);
      g2.addColorStop(1,   'rgba(255,180,20,0)');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(ex, ey, rCore, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  let dismissCallback = null;

  function invoke() {
    if (["invoking","active","orb_in","orb_burst"].includes(phase)) return;
    phase = "orb_in"; phaseT = 0; setState("idle");
  }
  function dismiss(onComplete) {
    if (["hidden","dismissing","orb_reform","orb_out"].includes(phase)) return;
    dismissCallback = onComplete || null;
    phase = "dismissing"; phaseT = 0;
  }
  function setState(name) {
    if (!STATES[name]) return;
    const prev = stateName;
    stateName = name; target = STATES[name];
    if (name === "revelation" && prev !== "revelation") revelationWingT = 0;
    if (name !== "revelation" && prev === "revelation") revelationWingT = -1;
  }

  function loop(ts) {
    const dt = Math.min((ts - (loop._last || ts)) / 1000, 0.05);
    loop._last = ts;
    const t = ts / 1000;

    const lk = 1 - Math.pow(0.008, dt * 2);
    for (const k of Object.keys(lv)) {
      if (k === "wingsOpen" && revelationWingT >= 0) continue;
      lv[k] = lerp(lv[k], target[k], lk);
    }

    breathT += dt * lv.breathSpeed;
    const breathY = Math.sin(breathT) * lv.breath;
    wingT += dt * lv.wingSpeed;
    const wingRot = Math.sin(wingT) * (lv.wingAmp * 0.012);

    // Séquence ailes revelation : fermé → ouvert (0.6s) → ouvert 2s → fermé (0.6s)
    if (revelationWingT >= 0) {
      revelationWingT += dt;
      const openDur = 0.6, holdDur = 2.0, closeDur = 0.6;
      if (revelationWingT < openDur) {
        lv.wingsOpen = revelationWingT / openDur;
      } else if (revelationWingT < openDur + holdDur) {
        lv.wingsOpen = 1.0;
      } else if (revelationWingT < openDur + holdDur + closeDur) {
        lv.wingsOpen = 1.0 - (revelationWingT - openDur - holdDur) / closeDur;
      } else {
        lv.wingsOpen = 0;
        revelationWingT = -1; // séquence terminée
      }
    }

    driftPhX += dt * 0.32; driftPhY += dt * 0.25;
    const organic = stateName === "idle" ? 1 : 0.3;
    const tPX = lv.pupilX + Math.sin(driftPhX) * 1.2 * organic;
    const tPY = lv.pupilY + Math.sin(driftPhY) * 0.8 * organic;
    const pk = 1 - Math.pow(0.05, dt * 2);
    pupilX = lerp(pupilX, tPX, pk);
    pupilY = lerp(pupilY, tPY, pk);

    if (!blinking && lv.blink > 0 && Math.random() < lv.blink * dt) { blinking = true; blinkA = 0; }
    if (blinking) { blinkA += dt * 2.8; if (blinkA >= 2.4) { blinking = false; blinkA = 0; } }
    let blinkShape = 0;
    if (blinkA < 0.6) blinkShape = blinkA / 0.6;
    else if (blinkA < 1.4) blinkShape = 1.0;
    else blinkShape = 1 - (blinkA - 1.4) / 1.0;
    const eyeClose = Math.max(blinking ? blinkShape : 0, dismissEyeClose);

    let masterAlpha = 1, catOffsetY = 0, invokeFlashA = 0;
    dismissEyeClose = 0;

    // ── ORB + PHASE MACHINE ──
    orbRadius = 0; orbIntensity = 0;

    if (phase === "orb_in") {
      phaseT = Math.min(phaseT + dt * 1.25, 1);
      const ease = 1 - Math.pow(1 - phaseT, 3);
      orbRadius = 28 * ease;
      orbIntensity = ease * (0.75 + 0.25 * Math.sin(t * 6));
      masterAlpha = 0;
      if (phaseT >= 1) { phase = "orb_burst"; phaseT = 0; }

    } else if (phase === "orb_burst") {
      phaseT = Math.min(phaseT + dt * 3.3, 1);
      orbRadius = 28 + phaseT * 110;
      orbIntensity = Math.max(0, 1 - phaseT * 1.4);
      masterAlpha = 0;
      if (phaseT >= 1) { phase = "invoking"; phaseT = 0; }

    } else if (phase === "invoking") {
      // Familier émerge de l'orbe : fade-in depuis le centre, orbe se résorbe
      phaseT = Math.min(phaseT + dt * 0.55, 1);
      const ease = 1 - Math.pow(1 - phaseT, 3);
      masterAlpha = ease;
      catOffsetY = 0;
      orbRadius = 28 * (1 - ease);
      orbIntensity = (1 - ease) * 0.6;
      invokeFlashA = phaseT < 0.6 ? 0 : phaseT < 0.85 ? (phaseT - 0.6) / 0.25 : 1.0;
      if (phaseT >= 1) phase = "active";

    } else if (phase === "active") {
      masterAlpha = 1;

    } else if (phase === "dismissing") {
      // Orbe se reforme PENDANT que le familier se contracte — simultané
      phaseT = Math.min(phaseT + dt * 1.1, 1);
      const ease = 1 - Math.pow(1 - phaseT, 3);
      const easeOut = phaseT * phaseT;
      masterAlpha = 1 - easeOut;
      catOffsetY = 0;
      dismissEyeClose = Math.min(phaseT * 2.5, 1);
      orbRadius = 90 * (1 - ease) + 28 * ease;
      orbIntensity = ease * 0.85;
      if (phaseT >= 1) { phase = "orb_out"; phaseT = 0; }

    } else if (phase === "orb_reform") {
      // Phase de transition conservée mais vide
      phase = "orb_out"; phaseT = 0;

    } else if (phase === "orb_out") {
      phaseT = Math.min(phaseT + dt * 1.4, 1);
      const ease = phaseT * phaseT;
      orbRadius = 28 * (1 - ease * 0.7);
      orbIntensity = Math.max(0, 1 - ease) * (0.7 + 0.3 * Math.sin(t * 4));
      masterAlpha = 0;
      if (phaseT >= 1) { phase = "hidden"; phaseT = 0; if (dismissCallback) { dismissCallback(); dismissCallback = null; } }

    } else if (phase === "hidden") {
      masterAlpha = 0;
    }

    ctx.clearRect(0, 0, DST_W, DST_H);

    if (orbIntensity > 0.005) {
      drawOrb(ctx, ORB_CX, ORB_CY, orbRadius, orbIntensity, ORB_R, ORB_G, ORB_B);
    }

    if (masterAlpha <= 0.005) { frameId = requestAnimationFrame(loop); return; }

    const oy = breathY;
    const hoy = breathY * 1.1 + lv.headDipY;
    const ioy = catOffsetY;

    // Scale centré sur l'orbe pendant invoking (émerge) et dismissing (absorbé)
    const familiarScale = (phase === "invoking" || phase === "dismissing")
      ? 0.3 + masterAlpha * 0.7
      : 1;

    if (phase === "invoking") drawInvokeCircle(phaseT, t);

    ctx.save();
    ctx.globalAlpha = masterAlpha;

    if (familiarScale < 0.99) {
      ctx.translate(ORB_CX, ORB_CY);
      ctx.scale(familiarScale, familiarScale);
      ctx.translate(-ORB_CX, -ORB_CY);
    }

    if (lv.wingsOpen > 0.01) {
      drawLayer(IMGS.wings_open, lv.wingsOpen, {
        dy: oy * 0.7 + ioy,
        rotation: Math.sin(wingT * 0.7) * 0.015,
        pivX: WING_PIVX, pivY: WING_PIVY,
      });
    }
    drawLayer(IMGS.wings_closed, 1 - lv.wingsOpen, {
      dy: oy * 0.7 + ioy,
      rotation: wingRot,
      pivX: WING_PIVX, pivY: WING_PIVY,
    });

    drawLayer(IMGS.body,       1,                   { dy: oy + ioy });
    drawLayer(IMGS.head_close, 1,                   { dy: hoy + ioy });
    drawLayer(IMGS.head,       1 - eyeClose,        { dy: hoy + ioy });
    drawLayer(IMGS.pupils,     1 - eyeClose * 0.95, { dx: pupilX * SC, dy: hoy + pupilY * SC + ioy });
    drawLayer(IMGS.fronce,     lv.fronce,           { dy: hoy + ioy });

    const glowIntensity = Math.max(lv.eyeGlow, invokeFlashA * 0.8);
    if (glowIntensity > 0.01) drawEyeGlow(glowIntensity, hoy, ioy);

    ctx.restore();
    frameId = requestAnimationFrame(loop);
  }

  for (const [key, src] of Object.entries(OWL_ASSETS)) {
    const img = new Image();
    img.onload  = () => { IMGS[key] = img; loaded++; if (loaded === total && !started) { started = true; invoke(); frameId = requestAnimationFrame(loop); } };
    img.onerror = () => { loaded++; console.warn("Failed:", key); if (loaded === total && !started) { started = true; invoke(); frameId = requestAnimationFrame(loop); } };
    img.src = src;
  }

  return {
    invoke, dismiss,
    toggleFamiliar: () => { if (phase === "hidden" || phase === "dismissing") invoke(); else dismiss(); },
    setState,
    destroy: () => { if (frameId) cancelAnimationFrame(frameId); },
  };
}

// ── SPIRIT ENGINE ─────────────────────────────────────────────────────────
function createSpiritEngine(canvas) {
  const ctx = canvas.getContext("2d");

  // PNG Spirit source : 1149×1368 — ratio ≈ 0.840 (portrait)
  // On le dessine en respectant ce ratio dans le canvas 320×256 :
  //   hauteur = 256px  →  largeur = 256 * (1149/1368) = 215px
  //   centré en X : SP_OX = (320 - 215) / 2 = 52.5px
  // Même SC pour X et Y (SC = 256/1368 = 0.1871) — le sprite est isotrope
  const SP_W  = Math.round(DST_H * 1149 / 1368);  // 215
  const SP_H  = DST_H;                              // 256
  const SP_OX = (DST_W - SP_W) / 2;                // 52.5
  const SP_OY = 0;
  const SC_SP = SP_H / 1368;                        // 0.1871 — même ratio X et Y

  // drawLayer Esprit — pattern identique au fichier de référence :
  // ctx.translate(SP_OX + dx, SP_OY + dy), puis pivot relatif à SP_W×SP_H
  function drawSpiritLayer(img, alpha, { dx = 0, dy = 0, rotation = 0, pivX = 0.5, pivY = 0.5 } = {}) {
    if (!img || !img.complete || alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = Math.min(alpha, 1);
    ctx.translate(SP_OX + dx, SP_OY + dy);
    if (rotation !== 0) {
      const px = pivX * SP_W;
      const py = pivY * SP_H;
      ctx.translate(px, py);
      ctx.rotate(rotation);
      ctx.drawImage(img, -px, -py, SP_W, SP_H);
    } else {
      ctx.drawImage(img, 0, 0, SP_W, SP_H);
    }
    ctx.restore();
  }

  // Orb color: violet Esprit
  const ORB_R = 140, ORB_G = 80, ORB_B = 220;
  const ORB_CX = DST_W * 0.5, ORB_CY = DST_H * 0.48;

  // Pivot du tourbillon (center_over_middle) — relatif à SP_W×SP_H
  // Source Photopea (571, 827) sur 1149×1368
  const SPIRAL_PIVX = 571 / 1149;   // 0.4970
  const SPIRAL_PIVY = 827 / 1368;   // 0.6045

  // Coords yeux en canvas — Photopea (496,419) et (637,416) sur 1149×1368
  // x_canvas = SP_OX + x_src * SC_SP,  y_canvas = y_src * SC_SP
  const EYE_L_CX = SP_OX + 496 * SC_SP;   // ≈ 145
  const EYE_L_CY = 419 * SC_SP;            // ≈ 78
  const EYE_R_CX = SP_OX + 637 * SC_SP;   // ≈ 172
  const EYE_R_CY = 416 * SC_SP;            // ≈ 78

  // Centre du tourbillon en canvas (pour le bloom) — SP_OX + pivot*SP_W
  const SPIRAL_CX = SP_OX + SPIRAL_PIVX * SP_W;   // ≈ 159
  const SPIRAL_CY = SP_OY + SPIRAL_PIVY * SP_H;   // ≈ 155

  // ── États visuels ──
  // breath/breathSpeed : oscillation verticale corps principal (body_front)
  // sway/swaySpeed     : balancement latéral corps principal
  // backAlpha          : opacité du fond nuageux (body_back)
  // spiralSpin         : vitesse rotation anti-horaire center_over_middle (rad/s)
  // spiralGlow         : intensité bloom violet au centre du tourbillon
  // eyeGlow            : intensité halo des yeux
  // eyeDY              : décalage vertical yeux en px canvas
  // blink              : probabilité clignotement par seconde
  const STATES = {
    idle:       { breath: 1.4, breathSpeed: 0.55, sway: 2.5, swaySpeed: 0.40, backAlpha: 0.80, spiralSpin: 0.55, spiralGlow: 0.20, eyeGlow: 0.30, eyeDY: 0,    blink: 0.012 },
    pensif:     { breath: 0.9, breathSpeed: 0.38, sway: 1.2, swaySpeed: 0.25, backAlpha: 0.55, spiralSpin: 0.28, spiralGlow: 0.10, eyeGlow: 0.12, eyeDY: 2.5,  blink: 0.018 },
    challenger: { breath: 2.0, breathSpeed: 0.82, sway: 4.0, swaySpeed: 0.72, backAlpha: 1.0,  spiralSpin: 1.80, spiralGlow: 0.75, eyeGlow: 0.85, eyeDY: -2.0, blink: 0.006 },
    revelation: { breath: 0.3, breathSpeed: 0.28, sway: 0.6, swaySpeed: 0.18, backAlpha: 1.0,  spiralSpin: 2.50, spiralGlow: 1.0,  eyeGlow: 1.0,  eyeDY: -3.0, blink: 0     },
    silence:    { breath: 0.4, breathSpeed: 0.28, sway: 0.8, swaySpeed: 0.20, backAlpha: 0.35, spiralSpin: 0.15, spiralGlow: 0.05, eyeGlow: 0.06, eyeDY: 2.5,  blink: 0.008 },
  };

  const IMGS = {};
  let loaded = 0, started = false;
  const total = Object.keys(SPIRIT_ASSETS).length;

  let stateName = "idle", target = { ...STATES.idle }, lv = { ...STATES.idle };
  let breathT = 0, swayT = 0, spiralRot = 0;
  let blinkA = 0, blinking = false;
  let dismissFade = 0;
  // Séquence révélation : spirale s'embrase puis redescend
  let revelationSpiralT = -1;
  // Phase machine identique aux autres engines
  let phase = "hidden", phaseT = 0;
  let orbRadius = 0, orbIntensity = 0;
  let frameId = null;
  let dismissCallback = null;

  const drawInvokeCircle = makeDrawInvokeCircle(ctx,
    'rgba(120,60,210,0.55)', 'rgba(90,30,170,0.25)', 'rgba(160,100,240,0.6)'
  );

  // ── Halo des yeux violet ──
  function drawEyeGlow(intensity, bodyDX, bodyDY) {
    if (intensity < 0.01) return;
    const t = performance.now() / 1000;
    const pulse = 0.72 + 0.28 * Math.sin(t * 3.1);
    ctx.save();
    for (const [ex, ey] of [
      [EYE_L_CX + bodyDX, EYE_L_CY + bodyDY],
      [EYE_R_CX + bodyDX, EYE_R_CY + bodyDY],
    ]) {
      const r = 10 * intensity * pulse;
      const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, r);
      g.addColorStop(0,    `rgba(220,180,255,${0.95 * intensity})`);
      g.addColorStop(0.35, `rgba(160,80,240,${0.65 * intensity * pulse})`);
      g.addColorStop(1,    'rgba(100,40,180,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.fill();
      const g2 = ctx.createRadialGradient(ex, ey, 0, ex, ey, 3 * intensity);
      g2.addColorStop(0, `rgba(255,240,255,${intensity})`);
      g2.addColorStop(1, 'rgba(180,100,255,0)');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(ex, ey, 3 * intensity, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ── Bloom du tourbillon ──
  function drawSpiralGlow(intensity, t) {
    if (intensity < 0.01) return;
    const pulse = 0.6 + 0.25 * Math.sin(t * 2.2) + 0.15 * Math.sin(t * 5.1);
    const r = 16 * intensity * pulse;
    ctx.save();
    const halo = ctx.createRadialGradient(SPIRAL_CX, SPIRAL_CY, 0, SPIRAL_CX, SPIRAL_CY, r * 2.8);
    halo.addColorStop(0,   `rgba(180,100,255,${0.28 * intensity * pulse})`);
    halo.addColorStop(0.5, `rgba(140,60,220,${0.13 * intensity * pulse})`);
    halo.addColorStop(1,   'rgba(100,30,180,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(SPIRAL_CX, SPIRAL_CY, r * 2.8, 0, Math.PI * 2); ctx.fill();
    const core = ctx.createRadialGradient(SPIRAL_CX, SPIRAL_CY, 0, SPIRAL_CX, SPIRAL_CY, r);
    core.addColorStop(0,   `rgba(240,210,255,${0.92 * intensity})`);
    core.addColorStop(0.3, `rgba(180,100,255,${0.80 * intensity * pulse})`);
    core.addColorStop(0.8, `rgba(120,50,200,${0.40 * intensity * pulse})`);
    core.addColorStop(1,   'rgba(80,20,160,0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(SPIRAL_CX, SPIRAL_CY, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function invoke() {
    if (["invoking","active","orb_in","orb_burst"].includes(phase)) return;
    phase = "orb_in"; phaseT = 0; setState("idle");
  }
  function dismiss(onComplete) {
    if (["hidden","dismissing","orb_reform","orb_out"].includes(phase)) return;
    dismissCallback = onComplete || null;
    phase = "dismissing"; phaseT = 0;
  }
  function setState(name) {
    if (!STATES[name]) return;
    const prev = stateName;
    stateName = name; target = STATES[name];
    if (name === "revelation" && prev !== "revelation") revelationSpiralT = 0;
    if (name !== "revelation" && prev === "revelation") revelationSpiralT = -1;
  }

  function loop(ts) {
    const dt = Math.min((ts - (loop._last || ts)) / 1000, 0.05);
    loop._last = ts;
    const t = ts / 1000;

    // Lerp — spiralGlow géré séparément pendant revelation
    const lk = 1 - Math.pow(0.008, dt * 2);
    for (const k of Object.keys(lv)) {
      if (k === "spiralGlow" && revelationSpiralT >= 0) continue;
      lv[k] = lerp(lv[k], target[k], lk);
    }

    // ── Séquence spirale révélation : embrasement (0.5s) → pic (1.5s) → extinction (0.8s) ──
    if (revelationSpiralT >= 0) {
      revelationSpiralT += dt;
      const riseD = 0.5, holdD = 1.5, fallD = 0.8;
      if (revelationSpiralT < riseD) {
        lv.spiralGlow = revelationSpiralT / riseD;
      } else if (revelationSpiralT < riseD + holdD) {
        lv.spiralGlow = 1.0;
      } else if (revelationSpiralT < riseD + holdD + fallD) {
        lv.spiralGlow = 1.0 - (revelationSpiralT - riseD - holdD) / fallD;
      } else {
        lv.spiralGlow = STATES.revelation.spiralGlow;
        revelationSpiralT = -1;
      }
    }

    breathT   += dt * lv.breathSpeed;
    swayT     += dt * lv.swaySpeed;
    spiralRot -= dt * lv.spiralSpin;   // rotation anti-horaire continue

    const breathY = Math.sin(breathT) * lv.breath;
    const swayX   = Math.sin(swayT)   * lv.sway;
    const sway2X  = Math.sin(swayT * 1.37 + 1.1) * lv.sway * 0.35;

    // Clignotement
    if (!blinking && lv.blink > 0 && Math.random() < lv.blink * dt) { blinking = true; blinkA = 0; }
    if (blinking) { blinkA += dt * 3.0; if (blinkA >= 2.4) { blinking = false; blinkA = 0; } }
    let blinkShape = 0;
    if (blinkA < 0.5)      blinkShape = blinkA / 0.5;
    else if (blinkA < 1.5) blinkShape = 1.0;
    else                   blinkShape = 1 - (blinkA - 1.5) / 0.9;
    const eyeClose = Math.max(blinking ? blinkShape : 0, dismissFade);
    dismissFade = 0;

    // ── Phase machine ──
    let masterAlpha = 1, spiritOffsetY = 0, invokeFlashA = 0;
    orbRadius = 0; orbIntensity = 0;

    if (phase === "orb_in") {
      phaseT = Math.min(phaseT + dt * 1.25, 1);
      const ease = 1 - Math.pow(1 - phaseT, 3);
      orbRadius    = 28 * ease;
      orbIntensity = ease * (0.75 + 0.25 * Math.sin(t * 6));
      masterAlpha  = 0;
      if (phaseT >= 1) { phase = "orb_burst"; phaseT = 0; }

    } else if (phase === "orb_burst") {
      phaseT       = Math.min(phaseT + dt * 3.3, 1);
      orbRadius    = 28 + phaseT * 110;
      orbIntensity = Math.max(0, 1 - phaseT * 1.4);
      masterAlpha  = 0;
      if (phaseT >= 1) { phase = "invoking"; phaseT = 0; }

    } else if (phase === "invoking") {
      phaseT = Math.min(phaseT + dt * 0.55, 1);
      const ease   = 1 - Math.pow(1 - phaseT, 3);
      masterAlpha  = ease;
      orbRadius    = 28 * (1 - ease);
      orbIntensity = (1 - ease) * 0.6;
      invokeFlashA = phaseT < 0.6 ? 0 : phaseT < 0.85 ? (phaseT - 0.6) / 0.25 : 1.0;
      if (phaseT >= 1) phase = "active";

    } else if (phase === "active") {
      masterAlpha = 1;

    } else if (phase === "dismissing") {
      phaseT = Math.min(phaseT + dt * 1.1, 1);
      const ease    = 1 - Math.pow(1 - phaseT, 3);
      const easeOut = phaseT * phaseT;
      masterAlpha  = 1 - easeOut;
      dismissFade  = Math.min(phaseT * 2.5, 1);
      orbRadius    = 90 * (1 - ease) + 28 * ease;
      orbIntensity = ease * 0.85;
      if (phaseT >= 1) { phase = "orb_out"; phaseT = 0; }

    } else if (phase === "orb_reform") {
      phase = "orb_out"; phaseT = 0;

    } else if (phase === "orb_out") {
      phaseT       = Math.min(phaseT + dt * 1.4, 1);
      const ease   = phaseT * phaseT;
      orbRadius    = 28 * (1 - ease * 0.7);
      orbIntensity = Math.max(0, 1 - ease) * (0.7 + 0.3 * Math.sin(t * 4));
      masterAlpha  = 0;
      if (phaseT >= 1) { phase = "hidden"; phaseT = 0; if (dismissCallback) { dismissCallback(); dismissCallback = null; } }

    } else if (phase === "hidden") {
      masterAlpha = 0;
    }

    ctx.clearRect(0, 0, DST_W, DST_H);

    if (orbIntensity > 0.005) {
      drawOrb(ctx, ORB_CX, ORB_CY, orbRadius, orbIntensity, ORB_R, ORB_G, ORB_B);
    }

    if (masterAlpha <= 0.005) { frameId = requestAnimationFrame(loop); return; }

    const familiarScale = (phase === "invoking" || phase === "dismissing")
      ? 0.3 + masterAlpha * 0.7
      : 1;

    if (phase === "invoking") drawInvokeCircle(phaseT, t);

    ctx.save();
    ctx.globalAlpha = masterAlpha;

    if (familiarScale < 0.99) {
      ctx.translate(ORB_CX, ORB_CY);
      ctx.scale(familiarScale, familiarScale);
      ctx.translate(-ORB_CX, -ORB_CY);
    }

    // ── body_front : corps principal — porte le sway + breath complet ──
    const bodyDX = swayX + sway2X;
    const bodyDY = breathY + spiritOffsetY;

    // ── body_back : fond nuageux — léger retard pour la profondeur ──
    const backDX = Math.sin(swayT * 0.75 + 0.4) * lv.sway * 0.45;
    const backDY = Math.sin(breathT * 0.85 + 0.2) * lv.breath * 0.55 + spiritOffsetY;

    // ── Yeux — suivent le corps avec légère inertie + décalage état ──
    const eyeDY = bodyDY + lv.eyeDY;

    // ── Ordre : back → middle (fixe) → tourbillon (rotation pure) → front (corps) → eyes ──

    // body_back : fond éthéré, se déplace légèrement
    drawSpiritLayer(IMGS.body_back, lv.backAlpha, { dx: backDX, dy: backDY });

    // body_middle : FIXE — ancrage du tourbillon, dx=0 dy=0
    drawSpiritLayer(IMGS.body_middle, 1, {});

    // center_over_middle : rotation pure sur son pivot fixe, AUCUNE translation
    drawSpiritLayer(IMGS.center_over_middle, 0.90, {
      dx: 0, dy: 0,
      rotation: spiralRot,
      pivX: SPIRAL_PIVX,
      pivY: SPIRAL_PIVY,
    });

    // body_front : corps principal opaque, porte toute l'animation
    drawSpiritLayer(IMGS.body_front, 1.0, {
      dx: bodyDX,
      dy: bodyDY,
      rotation: Math.sin(swayT * 0.5) * 0.018,
      pivX: 0.5, pivY: 0.5,
    });

    // eyes : suivent le corps, s'atténuent au clignotement
    drawSpiritLayer(IMGS.eyes, 1 - eyeClose * 0.85, { dx: bodyDX * 0.85, dy: eyeDY });

    // ── Halos ──
    const eyeIntensity    = Math.max(lv.eyeGlow, invokeFlashA * 0.9);
    const spiralIntensity = Math.max(lv.spiralGlow, invokeFlashA * 0.75);
    if (eyeIntensity    > 0.01) drawEyeGlow(eyeIntensity, bodyDX * 0.85, eyeDY);
    if (spiralIntensity > 0.01) drawSpiralGlow(spiralIntensity, t);

    ctx.restore();
    frameId = requestAnimationFrame(loop);
  }

  for (const [key, src] of Object.entries(SPIRIT_ASSETS)) {
    const img = new Image();
    img.onload  = () => { IMGS[key] = img; loaded++; if (loaded === total && !started) { started = true; invoke(); frameId = requestAnimationFrame(loop); } };
    img.onerror = () => { loaded++; console.warn("Failed:", key); if (loaded === total && !started) { started = true; invoke(); frameId = requestAnimationFrame(loop); } };
    img.src = src;
  }

  return {
    invoke, dismiss,
    toggleFamiliar: () => { if (phase === "hidden" || phase === "dismissing") invoke(); else dismiss(); },
    setState,
    destroy: () => { if (frameId) cancelAnimationFrame(frameId); },
  };
}

// ── DRAGON ENGINE ─────────────────────────────────────────────────────────
function createDragonEngine(canvas) {
  const ctx = canvas.getContext("2d");


  // PNG Dragon source : 1152×1152 carré
  // Dessiné en 256×256 (carré, ratio respecté), centré : SP_OX=32, SC=0.2222
  const SP_SIZE = 256;
  const SP_OX   = (DST_W - SP_SIZE) / 2;   // 32
  const SP_OY   = 0;
  const SC      = SP_SIZE / 1152;           // 0.2222 uniforme X et Y

  function drawDragonLayer(img, alpha, { dx = 0, dy = 0, rotation = 0, scale = 1, pivX = 0.5, pivY = 0.5 } = {}) {
    if (!img || !img.complete || alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = Math.min(alpha, 1);
    ctx.translate(SP_OX + dx, SP_OY + dy);
    if (rotation !== 0 || scale !== 1) {
      const px = pivX * SP_SIZE;
      const py = pivY * SP_SIZE;
      ctx.translate(px, py);
      ctx.rotate(rotation);
      if (scale !== 1) ctx.scale(scale, scale);
      ctx.drawImage(img, -px, -py, SP_SIZE, SP_SIZE);
    } else {
      ctx.drawImage(img, 0, 0, SP_SIZE, SP_SIZE);
    }
    ctx.restore();
  }

  // Orb color: or/ambre (Dragon)
  const ORB_R = 230, ORB_G = 150, ORB_B = 40;
  const ORB_CX = DST_W * 0.5, ORB_CY = DST_H * 0.48;

  // Pivot ailes — new_wings_pivot X:578, Y:506 sur 1152×1152
  const WING_PIVX = 578 / 1152;   // 0.5017
  const WING_PIVY = 506 / 1152;   // 0.4392

  // Centre halo torse — dragon_center_energy X:566, Y:695 sur 1152×1152
  // full_energy supprimé — halo dessiné par code uniquement
  const ENERGY_CX = SP_OX + 566 * SC;   // 157.8
  const ENERGY_CY =         695 * SC;   // 154.4

  // Yeux — dragon_left_eye X:501.76,Y:323.15 / dragon_right_eye X:636.69,Y:324.04
  const EYE_L_CX = SP_OX + 501.76 * SC;   // 143.5
  const EYE_L_CY =          323.15 * SC;   // 71.8
  const EYE_R_CX = SP_OX + 636.69 * SC;   // 173.5
  const EYE_R_CY =          324.04 * SC;   // 72.0

  // Pivot fumée narines
  const SMOKE_PIVX = 0.50;
  const SMOKE_PIVY = 410 / 1152;   // 0.3559


  // ── États visuels ──
  const STATES = {
    idle:       { wingAmp: 0.030, wingSpeed: 0.32, energyAlpha: 0.30, smokeMinT: 4,  smokeMaxT: 7,  smokeIntensity: 0.35, smokeSpeed: 1.0, eyeOpen: 1,    blink: 0.012, bodyScale: 1.00 },
    pensif:     { wingAmp: 0.012, wingSpeed: 0.18, energyAlpha: 0.15, smokeMinT: 12, smokeMaxT: 18, smokeIntensity: 0.18, smokeSpeed: 0.7, eyeOpen: 0.5,  blink: 0.022, bodyScale: 1.00 },
    challenger: { wingAmp: 0.065, wingSpeed: 0.60, energyAlpha: 0.65, smokeMinT: 2,  smokeMaxT: 3,  smokeIntensity: 0.70, smokeSpeed: 1.4, eyeOpen: 1,    blink: 0.004, bodyScale: 1.02 },
    revelation: { wingAmp: 0.090, wingSpeed: 0.45, energyAlpha: 1.0,  smokeMinT: 99, smokeMaxT: 99, smokeIntensity: 1.0,  smokeSpeed: 1.2, eyeOpen: 1,    blink: 0,     bodyScale: 1.04 },
    silence:    { wingAmp: 0.008, wingSpeed: 0.15, energyAlpha: 0.08, smokeMinT: 99, smokeMaxT: 99, smokeIntensity: 0,    smokeSpeed: 0.6, eyeOpen: 0.15, blink: 0.010, bodyScale: 0.99 },
  };

  const IMGS = {};
  let loaded = 0, started = false;
  const total = Object.keys(DRAGON_ASSETS).length;

  let stateName = "idle", target = { ...STATES.idle }, lv = { ...STATES.idle };
  let wingT = 0, breathT = 0;
  let blinkA = 0, blinking = false;
  let dismissEyeClose = 0;
  let smokePhase = "idle";
  let smokeP = 0;
  let nextSmokeT = 3 + Math.random() * 3;
  let smokeAlpha = 0, smokeDY = 0, smokeScale = 1;
  let revelationEnergyT = -1;
  let phase = "hidden", phaseT = 0;
  let orbRadius = 0, orbIntensity = 0;
  let frameId = null;
  let dismissCallback = null;

  const drawInvokeCircle = makeDrawInvokeCircle(ctx,
    'rgba(230,150,40,0.55)', 'rgba(180,100,20,0.25)', 'rgba(255,200,90,0.6)'
  );

  // ── Halo du torse ──
  function drawEnergyGlow(intensity, t, bodyDY) {
    if (intensity < 0.01) return;
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.4);
    const r = 14 * intensity * pulse;
    const cy = ENERGY_CY + bodyDY;
    ctx.save();
    const halo = ctx.createRadialGradient(ENERGY_CX, cy, 0, ENERGY_CX, cy, r * 3);
    halo.addColorStop(0,   `rgba(255,210,120,${0.30 * intensity * pulse})`);
    halo.addColorStop(0.5, `rgba(230,150,40,${0.15 * intensity * pulse})`);
    halo.addColorStop(1,   'rgba(180,90,10,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(ENERGY_CX, cy, r * 3, 0, Math.PI * 2); ctx.fill();
    const core = ctx.createRadialGradient(ENERGY_CX, cy, 0, ENERGY_CX, cy, r);
    core.addColorStop(0,    `rgba(255,245,210,${0.95 * intensity})`);
    core.addColorStop(0.35, `rgba(255,190,80,${0.80 * intensity * pulse})`);
    core.addColorStop(0.8,  `rgba(220,120,20,${0.35 * intensity * pulse})`);
    core.addColorStop(1,    'rgba(160,70,10,0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(ENERGY_CX, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function invoke() {
    if (["invoking","active","orb_in","orb_burst"].includes(phase)) return;
    phase = "orb_in"; phaseT = 0; setState("idle");
  }
  function dismiss(onComplete) {
    if (["hidden","dismissing","orb_reform","orb_out"].includes(phase)) return;
    dismissCallback = onComplete || null;
    phase = "dismissing"; phaseT = 0;
  }
  function setState(name) {
    if (!STATES[name]) return;
    const prev = stateName;
    stateName = name; target = STATES[name];
    if (name === "revelation" && prev !== "revelation") {
      revelationEnergyT = 0;
      smokePhase = "fadeIn"; smokeP = 0;
    }
    if (name !== "revelation" && prev === "revelation") revelationEnergyT = -1;
  }

  function loop(ts) {
    const dt = Math.min((ts - (loop._last || ts)) / 1000, 0.05);
    loop._last = ts;
    const t = ts / 1000;

    const lk = 1 - Math.pow(0.008, dt * 2);
    for (const k of Object.keys(lv)) {
      if (k === "energyAlpha" && revelationEnergyT >= 0) continue;
      lv[k] = lerp(lv[k], target[k], lk);
    }

    // ── Séquence halo révélation ──
    if (revelationEnergyT >= 0) {
      revelationEnergyT += dt;
      const riseD = 0.4, holdD = 1.6, fallD = 0.9;
      if (revelationEnergyT < riseD) {
        lv.energyAlpha = revelationEnergyT / riseD;
      } else if (revelationEnergyT < riseD + holdD) {
        lv.energyAlpha = 1.0;
      } else if (revelationEnergyT < riseD + holdD + fallD) {
        lv.energyAlpha = 1.0 - (revelationEnergyT - riseD - holdD) / fallD;
      } else {
        lv.energyAlpha = STATES.revelation.energyAlpha;
        revelationEnergyT = -1;
      }
    }

    wingT   += dt * lv.wingSpeed;
    breathT += dt * 0.42;

    // Ailes — lift vers le haut/extérieur depuis position repos, jamais en dessous
    // Math.abs(sin) : part de 0, monte à 1, redescend à 0, repart — jamais négatif
    const wingLiftR = Math.abs(Math.sin(wingT))         * lv.wingAmp;
    const wingLiftL = Math.abs(Math.sin(wingT * 0.91 + 1.2)) * lv.wingAmp;
    const bodyDY = Math.sin(breathT) * 0.9;

    // ── Clignement ──
    if (!blinking && lv.blink > 0 && Math.random() < lv.blink * dt) { blinking = true; blinkA = 0; }
    if (blinking) { blinkA += dt * 3.2; if (blinkA >= 2.2) { blinking = false; blinkA = 0; } }
    let blinkShape = 0;
    if (blinkA < 0.45)      blinkShape = blinkA / 0.45;
    else if (blinkA < 1.3)  blinkShape = 1.0;
    else                    blinkShape = 1 - (blinkA - 1.3) / 0.9;
    const eyeClose = Math.max(blinking ? blinkShape : 0, dismissEyeClose);
    dismissEyeClose = 0;
    const eyesAlpha = lv.eyeOpen * (1 - eyeClose);

    // ── Machine à bouffées de fumée ──
    if (smokePhase === "idle") {
      nextSmokeT -= dt;
      if (nextSmokeT <= 0 && lv.smokeIntensity > 0.01) { smokePhase = "fadeIn"; smokeP = 0; }
      smokeAlpha = 0;
    } else if (smokePhase === "fadeIn") {
      smokeP += dt * 1.4 * lv.smokeSpeed;
      smokeAlpha = Math.min(smokeP, 1) * lv.smokeIntensity;
      smokeDY = -smokeP * 4; smokeScale = 1 + smokeP * 0.12;
      if (smokeP >= 1) { smokePhase = "hold"; smokeP = 0; }
    } else if (smokePhase === "hold") {
      smokeP += dt * 0.7 * lv.smokeSpeed;
      smokeAlpha = lv.smokeIntensity;
      smokeDY = -4 - smokeP * 3; smokeScale = 1.12 + smokeP * 0.10;
      if (smokeP >= 1) { smokePhase = "fadeOut"; smokeP = 0; }
    } else if (smokePhase === "fadeOut") {
      smokeP += dt * 0.55 * lv.smokeSpeed;
      smokeAlpha = Math.max(0, 1 - smokeP) * lv.smokeIntensity;
      smokeDY = -7 - smokeP * 6; smokeScale = 1.22 + smokeP * 0.20;
      if (smokeP >= 1) {
        smokePhase = "idle"; smokeP = 0;
        nextSmokeT = lv.smokeMinT + Math.random() * Math.max(0.01, lv.smokeMaxT - lv.smokeMinT);
      }
    }

    // ── Phase machine (identique aux autres engines) ──
    let masterAlpha = 1, invokeFlashA = 0;
    orbRadius = 0; orbIntensity = 0;

    if (phase === "orb_in") {
      phaseT = Math.min(phaseT + dt * 1.25, 1);
      const ease = 1 - Math.pow(1 - phaseT, 3);
      orbRadius    = 28 * ease;
      orbIntensity = ease * (0.75 + 0.25 * Math.sin(t * 6));
      masterAlpha  = 0;
      if (phaseT >= 1) { phase = "orb_burst"; phaseT = 0; }
    } else if (phase === "orb_burst") {
      phaseT       = Math.min(phaseT + dt * 3.3, 1);
      orbRadius    = 28 + phaseT * 110;
      orbIntensity = Math.max(0, 1 - phaseT * 1.4);
      masterAlpha  = 0;
      if (phaseT >= 1) { phase = "invoking"; phaseT = 0; }
    } else if (phase === "invoking") {
      phaseT = Math.min(phaseT + dt * 0.55, 1);
      const ease   = 1 - Math.pow(1 - phaseT, 3);
      masterAlpha  = ease;
      orbRadius    = 28 * (1 - ease);
      orbIntensity = (1 - ease) * 0.6;
      invokeFlashA = phaseT < 0.6 ? 0 : phaseT < 0.85 ? (phaseT - 0.6) / 0.25 : 1.0;
      if (phaseT >= 1) phase = "active";
    } else if (phase === "active") {
      masterAlpha = 1;
    } else if (phase === "dismissing") {
      phaseT = Math.min(phaseT + dt * 1.1, 1);
      const ease    = 1 - Math.pow(1 - phaseT, 3);
      const easeOut = phaseT * phaseT;
      masterAlpha     = 1 - easeOut;
      dismissEyeClose = Math.min(phaseT * 2.5, 1);
      orbRadius       = 90 * (1 - ease) + 28 * ease;
      orbIntensity    = ease * 0.85;
      if (phaseT >= 1) { phase = "orb_out"; phaseT = 0; }
    } else if (phase === "orb_reform") {
      phase = "orb_out"; phaseT = 0;
    } else if (phase === "orb_out") {
      phaseT       = Math.min(phaseT + dt * 1.4, 1);
      const ease   = phaseT * phaseT;
      orbRadius    = 28 * (1 - ease * 0.7);
      orbIntensity = Math.max(0, 1 - ease) * (0.7 + 0.3 * Math.sin(t * 4));
      masterAlpha  = 0;
      if (phaseT >= 1) { phase = "hidden"; phaseT = 0; if (dismissCallback) { dismissCallback(); dismissCallback = null; } }
    } else if (phase === "hidden") {
      masterAlpha = 0;
    }

    ctx.clearRect(0, 0, DST_W, DST_H);

    if (orbIntensity > 0.005) {
      drawOrb(ctx, ORB_CX, ORB_CY, orbRadius, orbIntensity, ORB_R, ORB_G, ORB_B);
    }
    if (masterAlpha <= 0.005) { frameId = requestAnimationFrame(loop); return; }

    const familiarScale = (phase === "invoking" || phase === "dismissing")
      ? 0.3 + masterAlpha * 0.7 : 1;
    if (phase === "invoking") drawInvokeCircle(phaseT, t);

    ctx.save();
    ctx.globalAlpha = masterAlpha;
    if (familiarScale < 0.99) {
      ctx.translate(ORB_CX, ORB_CY);
      ctx.scale(familiarScale, familiarScale);
      ctx.translate(-ORB_CX, -ORB_CY);
    }

    // ── Ordre de rendu : ailes (derrière) → corps → yeux → énergie → fumée ──

    // Ailes EN PREMIER — derrière le corps, pivot identique gauche/droite
    // rotation négative = lift vers le haut (les ailes se soulèvent)
    drawDragonLayer(IMGS.right_wing, 1, {
      dy: bodyDY, rotation: -wingLiftR,
      pivX: WING_PIVX, pivY: WING_PIVY,
    });
    drawDragonLayer(IMGS.left_wing, 1, {
      dy: bodyDY, rotation: wingLiftL,
      pivX: WING_PIVX, pivY: WING_PIVY,
    });

    // Corps
    drawDragonLayer(IMGS.body, 1, {
      dy: bodyDY, scale: lv.bodyScale,
      pivX: 0.5, pivY: 0.55,
    });

    // Yeux ouverts en overlay (body a les yeux fermés)
    if (eyesAlpha > 0.01) {
      drawDragonLayer(IMGS.eyes, eyesAlpha, { dy: bodyDY });
    }

    // Halo torse — effet lumineux pur par code, pas de calque PNG
    const energyIntensity = Math.max(lv.energyAlpha, invokeFlashA * 0.8);
    if (energyIntensity > 0.01) {
      drawEnergyGlow(energyIntensity, t, bodyDY);
    }

    // Fumée — bouffées intermittentes, devant tout
    if (smokeAlpha > 0.01) {
      drawDragonLayer(IMGS.smoke, smokeAlpha, {
        dy: bodyDY + smokeDY,
        scale: smokeScale,
        pivX: SMOKE_PIVX, pivY: SMOKE_PIVY,
      });
    }

    ctx.restore();
    frameId = requestAnimationFrame(loop);
  }

  for (const [key, src] of Object.entries(DRAGON_ASSETS)) {
    const img = new Image();
    img.onload  = () => { IMGS[key] = img; loaded++; if (loaded === total && !started) { started = true; invoke(); frameId = requestAnimationFrame(loop); } };
    img.onerror = () => { loaded++; console.warn("Failed:", key); if (loaded === total && !started) { started = true; invoke(); frameId = requestAnimationFrame(loop); } };
    img.src = src;
  }

  return {
    invoke, dismiss,
    toggleFamiliar: () => { if (phase === "hidden" || phase === "dismissing") invoke(); else dismiss(); },
    setState,
    destroy: () => { if (frameId) cancelAnimationFrame(frameId); },
  };
}

// ── COMPONENT ─────────────────────────────────────────────────────────────
export default function FamiliarCanvas({ familiar = "chat", onReady }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = familiar === "hibou"
      ? createOwlEngine(canvas)
      : familiar === "esprit"
        ? createSpiritEngine(canvas)
        : familiar === "dragon"
          ? createDragonEngine(canvas)
          : createCatEngine(canvas);

    engineRef.current = engine;

    window.familiarInvoke   = engine.invoke;
    window.familiarDismiss  = engine.dismiss;
    window.familiarToggle   = engine.toggleFamiliar;
    window.familiarSetState = engine.setState;
    window.familiarDismissAndHide = () => {
      engine.dismiss(async () => {
        const { invoke } = await import("@tauri-apps/api/core");
        await invoke("hide_window");
        if (window.familiarResetState) window.familiarResetState();
      });
    };

    onReady?.();

    return () => {
      engine.destroy();
      delete window.familiarInvoke;
      delete window.familiarDismiss;
      delete window.familiarToggle;
      delete window.familiarSetState;
      delete window.familiarDismissAndHide;
    };
  }, [familiar]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={256}
      style={{ display: "block" }}
    />
  );
}
