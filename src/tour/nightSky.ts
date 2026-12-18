import * as THREE from "three";
import type { Ctx } from "./context";
import { F2 } from "./core";
import { TAU, canvasTexture, makeRng } from "./lib";

/**
 * Night sky: a moon and planets placed from approximate Keplerian ephemerides for
 * the current date (slowly drifting as the scene runs), layered aurora ribbons,
 * shooting stars, satellites and fireflies. Everything shows only at night.
 */
const SKY_R = 292;
const DEG = Math.PI / 180;
const OBS_LAT = 21.1458 * DEG;
const OBS_LON = 73.8567 * DEG;
const BASE_JD = Date.now() / 86400000 + 2440587.5;
const ORBITAL_DAYS_PER_SECOND = 0.003;

const mod360 = (n: number) => ((n % 360) + 360) % 360;
const sinDeg = (d: number) => Math.sin(d * DEG);
const cosDeg = (d: number) => Math.cos(d * DEG);

function gmstDeg(jd: number) {
  return mod360(280.46061837 + 360.98564736629 * (jd - 2451545));
}

/** JPL approximate Keplerian elements (a, e, I, L, longitude of perihelion, node) + rates/century. */
type PlanetKind = "mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune";
const ELEMENTS: Record<PlanetKind | "earth", [number, number][]> = {
  mercury: [[0.38709927, 0.00000037], [0.20563593, 0.00001906], [7.00497902, -0.00594749], [252.2503235, 149472.67411175], [77.45779628, 0.16047689], [48.33076593, -0.12534081]],
  venus: [[0.72333566, 0.0000039], [0.00677672, -0.00004107], [3.39467605, -0.0007889], [181.9790995, 58517.81538729], [131.60246718, 0.00268329], [76.67984255, -0.27769418]],
  earth: [[1.00000261, 0.00000562], [0.01671123, -0.00004392], [-0.00001531, -0.01294668], [100.46457166, 35999.37244981], [102.93768193, 0.32327364], [0, 0]],
  mars: [[1.52371034, 0.00001847], [0.0933941, 0.00007882], [1.84969142, -0.00813131], [-4.55343205, 19140.30268499], [-23.94362959, 0.44441088], [49.55953891, -0.29257343]],
  jupiter: [[5.202887, -0.00011607], [0.04838624, -0.00013253], [1.30439695, -0.00183714], [34.39644051, 3034.74612775], [14.72847983, 0.21252668], [100.47390909, 0.20469106]],
  saturn: [[9.53667594, -0.0012506], [0.05386179, -0.00050991], [2.48599187, 0.00193609], [49.95424423, 1222.49362201], [92.59887831, -0.41897216], [113.66242448, -0.28867794]],
  uranus: [[19.18916464, -0.00196176], [0.04725744, -0.00004397], [0.77263783, -0.00242939], [313.23810451, 428.48202785], [170.9542763, 0.40805281], [74.01692503, 0.04240589]],
  neptune: [[30.06992276, 0.00026291], [0.00859048, 0.00005105], [1.77004347, 0.00035372], [304.88068504, 218.8984036], [44.96476227, -0.32241464], [131.78422574, -0.00508664]],
};

function orbitalPosition(kind: PlanetKind | "earth", jd: number) {
  const T = (jd - 2451545) / 36525;
  const [a, e, inc, meanLong, periLong, node] = ELEMENTS[kind].map(([v, rate]) => v + rate * T);
  const incR = inc * DEG;
  const nodeR = node * DEG;
  const argPeri = (periLong - node) * DEG;
  const M = (mod360(meanLong - periLong) * DEG + Math.PI * 3) % TAU - Math.PI;
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e);
  const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cO = Math.cos(nodeR), sO = Math.sin(nodeR);
  const cw = Math.cos(argPeri), sw = Math.sin(argPeri);
  const cI = Math.cos(incR), sI = Math.sin(incR);
  return new THREE.Vector3(
    (cO * cw - sO * sw * cI) * xp + (-cO * sw - sO * cw * cI) * yp,
    (sO * cw + cO * sw * cI) * xp + (-sO * sw + cO * cw * cI) * yp,
    (sw * sI) * xp + (cw * sI) * yp,
  );
}

function eclipticToHorizon(ecliptic: THREE.Vector3, observerJD: number) {
  const eps = 23.43928 * DEG;
  const eq = new THREE.Vector3(
    ecliptic.x,
    ecliptic.y * Math.cos(eps) - ecliptic.z * Math.sin(eps),
    ecliptic.y * Math.sin(eps) + ecliptic.z * Math.cos(eps),
  ).normalize();
  const ra = Math.atan2(eq.y, eq.x);
  const dec = Math.asin(THREE.MathUtils.clamp(eq.z, -1, 1));
  const lst = (gmstDeg(observerJD) + OBS_LON / DEG) * DEG;
  const H = lst - ra;
  const east = -Math.cos(dec) * Math.sin(H);
  const north = Math.sin(dec) * Math.cos(OBS_LAT) - Math.cos(dec) * Math.sin(OBS_LAT) * Math.cos(H);
  const up = Math.sin(dec) * Math.sin(OBS_LAT) + Math.cos(dec) * Math.cos(OBS_LAT) * Math.cos(H);
  return new THREE.Vector3(east, up, -north).normalize();
}

function planetDirection(kind: PlanetKind, observerJD: number, orbitalJD: number) {
  const geo = orbitalPosition(kind, orbitalJD).sub(orbitalPosition("earth", orbitalJD));
  return eclipticToHorizon(geo, observerJD);
}

function moonDirection(observerJD: number, orbitalJD: number) {
  const T = (orbitalJD - 2451545) / 36525;
  const Lp = mod360(218.3164477 + 481267.88123421 * T);
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35900.0502943 * T;
  const Mp = 134.96341136 + 477198.8675055 * T;
  const F = 93.27209548 + 483202.0175233 * T;
  const lon = Lp + 6.289 * sinDeg(Mp) + 1.274 * sinDeg(2 * D - Mp) + 0.658 * sinDeg(2 * D) + 0.214 * sinDeg(2 * Mp) - 0.186 * sinDeg(M) - 0.114 * sinDeg(2 * F);
  const lat = 5.128 * sinDeg(F) + 0.281 * sinDeg(Mp + F) + 0.278 * sinDeg(Mp - F) + 0.173 * sinDeg(2 * D - F);
  const ecliptic = new THREE.Vector3(cosDeg(lat) * cosDeg(lon), cosDeg(lat) * sinDeg(lon), sinDeg(lat));
  return eclipticToHorizon(ecliptic, observerJD);
}

function skyPoint(azDeg: number, elDeg: number, radius: number) {
  const az = azDeg * DEG;
  const el = elDeg * DEG;
  return new THREE.Vector3(Math.sin(az) * Math.cos(el) * radius, Math.sin(el) * radius, -Math.cos(az) * Math.cos(el) * radius);
}

function radialTex(size: number, stops: [number, string][]) {
  return canvasTexture(size, size, (g, w) => {
    const r = w / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
    g.fillStyle = grad;
    g.fillRect(0, 0, w, w);
  });
}

function streakTex() {
  return canvasTexture(256, 32, (g, w, h) => {
    const length = g.createLinearGradient(0, 0, w, 0);
    length.addColorStop(0, "rgba(220,234,255,0)");
    length.addColorStop(0.72, "rgba(220,234,255,0.5)");
    length.addColorStop(0.98, "white");
    length.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = length;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "destination-in";
    const width = g.createLinearGradient(0, 0, 0, h);
    width.addColorStop(0, "transparent");
    width.addColorStop(0.5, "white");
    width.addColorStop(1, "transparent");
    g.fillStyle = width;
    g.fillRect(0, 0, w, h);
  });
}

function moonTex() {
  return canvasTexture(512, 512, (g, w) => {
    const base = g.createRadialGradient(w * 0.42, w * 0.4, w * 0.05, w / 2, w / 2, w / 2);
    base.addColorStop(0, "#f7f4ee");
    base.addColorStop(0.6, "#d6d0c6");
    base.addColorStop(1, "#a9a398");
    g.fillStyle = base;
    g.fillRect(0, 0, w, w);
    const rnd = makeRng(77);
    for (let i = 0; i < 9; i++) {
      const x = w * (0.2 + rnd() * 0.6), y = w * (0.2 + rnd() * 0.6);
      const r = w * (0.06 + rnd() * 0.1);
      const mg = g.createRadialGradient(x, y, 2, x, y, r);
      mg.addColorStop(0, "rgba(96,92,88,0.38)");
      mg.addColorStop(1, "rgba(96,92,88,0)");
      g.fillStyle = mg;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 70; i++) {
      const x = rnd() * w, y = rnd() * w, r = 2 + rnd() * 9;
      g.strokeStyle = "rgba(90,86,80,0.35)";
      g.lineWidth = 1.2;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
      g.fillStyle = "rgba(255,255,250,0.25)";
      g.beginPath(); g.arc(x + r * 0.25, y + r * 0.25, r * 0.6, 0, TAU); g.fill();
    }
  });
}

function planetTexture(kind: PlanetKind) {
  return canvasTexture(512, 256, (g, w, h) => {
    const rnd = makeRng(kind.length * 131 + kind.charCodeAt(0) * 17);
    const palettes: Record<PlanetKind, string[]> = {
      mercury: ["#8a7f72", "#a79a8a", "#776c60", "#b3a794", "#8d8172"],
      venus: ["#e8d7ae", "#ddc492", "#f0e2bd", "#d9bd8a", "#ead9b0"],
      mars: ["#b5532d", "#c96a3d", "#9e4a2b", "#cf7a45", "#a34b2c", "#bd6236"],
      jupiter: ["#c8a586", "#e8d3ae", "#a97a58", "#ecd9b8", "#b98a63", "#d9c29a", "#8f6b4e", "#e2cda7"],
      saturn: ["#d8c49a", "#e9dcbc", "#c9b183", "#efe4c8", "#bfa87f", "#e3d3ac"],
      uranus: ["#9fd3d6", "#b7e2e2", "#8ec9cf", "#c4e8e6"],
      neptune: ["#4169c9", "#5b83dd", "#3459b8", "#6f9be8", "#3d63c4"],
    };
    const bands = palettes[kind];
    bands.forEach((color, i) => {
      g.fillStyle = color;
      g.fillRect(0, (i * h) / bands.length, w, h / bands.length + 1);
    });
    for (let i = 0; i < 260; i++) {
      const y = rnd() * h;
      const x = rnd() * w;
      const len = 24 + rnd() * 120;
      g.strokeStyle = `rgba(255,255,255,${0.025 + rnd() * 0.07})`;
      g.lineWidth = 1 + rnd() * 4;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + len * 0.35, y + (rnd() - 0.5) * 10, x + len * 0.7, y + (rnd() - 0.5) * 10, x + len, y);
      g.stroke();
    }
    if (kind === "jupiter") {
      g.fillStyle = "#c2543a";
      g.beginPath(); g.ellipse(w * 0.66, h * 0.61, 58, 23, 0, 0, TAU); g.fill();
      g.fillStyle = "rgba(232,150,110,0.55)";
      g.beginPath(); g.ellipse(w * 0.66, h * 0.61, 34, 13, 0, 0, TAU); g.fill();
    }
    if (kind === "mars") {
      for (let i = 0; i < 34; i++) {
        g.fillStyle = `rgba(74,36,24,${0.12 + rnd() * 0.2})`;
        g.beginPath(); g.ellipse(rnd() * w, h * (0.25 + rnd() * 0.55), 18 + rnd() * 70, 8 + rnd() * 24, rnd() * 0.5, 0, TAU); g.fill();
      }
      const cap = g.createLinearGradient(0, 0, 0, 22);
      cap.addColorStop(0, "rgba(255,255,255,0.95)"); cap.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = cap; g.fillRect(0, 0, w, 22);
      const cap2 = g.createLinearGradient(0, h, 0, h - 18);
      cap2.addColorStop(0, "rgba(255,255,255,0.85)"); cap2.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = cap2; g.fillRect(0, h - 18, w, 18);
    }
    if (kind === "venus") {
      for (let i = 0; i < 18; i++) {
        g.strokeStyle = `rgba(255,248,220,${0.05 + rnd() * 0.08})`;
        g.lineWidth = 4 + rnd() * 10;
        g.beginPath();
        const y = rnd() * h;
        g.moveTo(-20, y);
        g.bezierCurveTo(w * 0.35, y - 28 + rnd() * 56, w * 0.7, y + 28 - rnd() * 56, w + 20, y);
        g.stroke();
      }
    }
    if (kind === "neptune") {
      g.fillStyle = "rgba(18,32,84,0.42)";
      g.beginPath(); g.ellipse(w * 0.58, h * 0.42, 42, 17, 0, 0, TAU); g.fill();
      g.fillStyle = "rgba(255,255,255,0.5)";
      for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 18 + rnd() * 34, 3 + rnd() * 5, 0, 0, TAU); g.fill(); }
    }
    if (kind === "mercury") {
      for (let i = 0; i < 90; i++) {
        g.fillStyle = `rgba(52,46,40,${0.1 + rnd() * 0.18})`;
        g.beginPath(); g.arc(rnd() * w, rnd() * h, 2 + rnd() * 10, 0, TAU); g.fill();
      }
    }
  });
}

function fireflyTex() {
  return canvasTexture(64, 64, (g) => {
    const grad = g.createRadialGradient(32, 32, 0.5, 32, 32, 30);
    grad.addColorStop(0, "rgba(255,255,235,1)");
    grad.addColorStop(0.18, "rgba(235,255,170,0.9)");
    grad.addColorStop(0.48, "rgba(170,255,110,0.28)");
    grad.addColorStop(1, "rgba(140,255,90,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    g.globalCompositeOperation = "lighter";
    const spike = g.createLinearGradient(4, 0, 60, 0);
    spike.addColorStop(0, "rgba(255,255,210,0)");
    spike.addColorStop(0.5, "rgba(255,255,210,0.5)");
    spike.addColorStop(1, "rgba(255,255,210,0)");
    g.fillStyle = spike;
    g.fillRect(4, 30.6, 56, 2.8);
    const spikeV = g.createLinearGradient(0, 4, 0, 60);
    spikeV.addColorStop(0, "rgba(255,255,210,0)");
    spikeV.addColorStop(0.5, "rgba(255,255,210,0.35)");
    spikeV.addColorStop(1, "rgba(255,255,210,0)");
    g.fillStyle = spikeV;
    g.fillRect(30.6, 4, 2.8, 56);
  });
}

export function buildNightSky(ctx: Ctx, moonDir: THREE.Vector3) {
  const root = new THREE.Group();
  root.name = "night sky";
  root.visible = false;
  ctx.root.add(root);
  const rnd = makeRng(909);
  void moonDir;
  const glow = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false };

  // Moon: deliberately large, with one faint halo only (no hard round patch).
  const moon = new THREE.Mesh(new THREE.SphereGeometry(17, 48, 32), new THREE.MeshBasicMaterial({ map: moonTex(), toneMapped: false, fog: false }));
  moon.name = "moon";
  root.add(moon);
  const haloTex = radialTex(128, [[0, "rgba(232,238,255,0.55)"], [0.3, "rgba(200,216,255,0.16)"], [1, "rgba(200,216,255,0)"]]);
  const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({ ...glow, map: haloTex, opacity: 0.32 }));
  moonHalo.scale.set(105, 105, 1);
  root.add(moonHalo);

  const ringTex = canvasTexture(256, 256, (g) => {
    const c = 128;
    for (let r = 120; r > 60; r -= 4) {
      g.strokeStyle = `rgba(216,196,158,${0.12 + ((r * 7) % 10) / 18})`;
      g.lineWidth = 4;
      g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke();
    }
  });
  const planets: { kind: PlanetKind; group: THREE.Group; mesh: THREE.Mesh; radius: number; dist: number; speed: number }[] = [];
  const planetDefs: { kind: PlanetKind; radius: number; dist: number; ring?: boolean; speed: number }[] = [
    { kind: "mercury", radius: 6, dist: 290, speed: 0.01 },
    { kind: "venus", radius: 10, dist: 291, speed: -0.003 },
    { kind: "mars", radius: 8, dist: 289, speed: 0.01 },
    { kind: "jupiter", radius: 18, dist: 292, speed: 0.006 },
    { kind: "saturn", radius: 12, dist: 293, ring: true, speed: 0.004 },
    { kind: "uranus", radius: 9, dist: 296, speed: 0.004 },
    { kind: "neptune", radius: 9, dist: 297, speed: 0.005 },
  ];
  for (const def of planetDefs) {
    const group = new THREE.Group();
    group.name = `planet-${def.kind}`;
    group.lookAt(0, 0, 0);
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(def.radius, 48, 32),
      new THREE.MeshBasicMaterial({ map: planetTexture(def.kind), toneMapped: false, fog: false }),
    );
    group.add(mesh);
    if (def.ring) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(def.radius * 1.35, def.radius * 2.3, 96),
        new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, fog: false }),
      );
      ring.rotation.x = -Math.PI / 2 + 0.42;
      group.add(ring);
    }
    root.add(group);
    planets.push({ kind: def.kind, group, mesh, radius: def.radius, dist: def.dist, speed: def.speed });
  }
  const placeCelestial = (clock: number) => {
    const observerJD = BASE_JD + clock / 86400;
    const orbitalJD = BASE_JD + clock * ORBITAL_DAYS_PER_SECOND;
    moon.position.copy(moonDirection(observerJD, orbitalJD)).multiplyScalar(SKY_R - 4);
    moonHalo.position.copy(moon.position).multiplyScalar(0.99);
    for (const p of planets) {
      p.group.position.copy(planetDirection(p.kind, observerJD, orbitalJD)).multiplyScalar(p.dist);
    }
  };
  placeCelestial(0);

  // Tangled aurora ribbons: each sheet follows a wavy azimuth/elevation/radius path,
  // so the six curtains cross and weave instead of reading as flat round patches.
  const aurora = new THREE.Group();
  aurora.name = "moving aurora";
  const curtains: THREE.ShaderMaterial[] = [];
  const auroraLayers = [
    { center: -18, span: 165, baseEl: 20, amp1: 7, freq1: 5.2, amp2: 3.4, freq2: 11.0, width: 8.5, radius: SKY_R - 12, tint: 0x49efba, strength: 0.34, speed: 0.34, phase: 0 },
    { center: 16, span: 135, baseEl: 29, amp1: 6, freq1: 6.4, amp2: 2.8, freq2: 13.0, width: 6.5, radius: SKY_R - 8, tint: 0x65b8ff, strength: 0.26, speed: 0.47, phase: 2.2 },
    { center: -32, span: 115, baseEl: 37, amp1: 8, freq1: 4.6, amp2: 3.8, freq2: 9.5, width: 5.5, radius: SKY_R - 5, tint: 0x9a7bff, strength: 0.22, speed: 0.28, phase: 4.1 },
    { center: 34, span: 105, baseEl: 43, amp1: 5, freq1: 7.1, amp2: 2.4, freq2: 15.0, width: 4.5, radius: SKY_R - 2, tint: 0xff8ac2, strength: 0.17, speed: 0.55, phase: 1.3 },
    { center: 1, span: 190, baseEl: 15, amp1: 9, freq1: 3.8, amp2: 4.5, freq2: 8.2, width: 10.5, radius: SKY_R - 16, tint: 0x2fe6c8, strength: 0.19, speed: 0.22, phase: 5.2 },
    { center: -3, span: 150, baseEl: 52, amp1: 4.5, freq1: 8.0, amp2: 2.0, freq2: 17.0, width: 4.0, radius: SKY_R + 1, tint: 0x8a6cff, strength: 0.15, speed: 0.62, phase: 3.3 },
  ];
  for (let layer = 0; layer < auroraLayers.length; layer++) {
    const config = auroraLayers[layer];
    const columns = 128;
    const rows = 12;
    const positions = new Float32Array((columns + 1) * (rows + 1) * 3);
    const uv = new Float32Array((columns + 1) * (rows + 1) * 2);
    const indices: number[] = [];
    for (let col = 0; col <= columns; col++) {
      const u = col / columns;
      const az = config.center + (u - 0.5) * config.span + Math.sin(u * 9 + config.phase) * 2.2;
      const elCenter =
        config.baseEl +
        Math.sin(u * config.freq1 + config.phase) * config.amp1 +
        Math.sin(u * config.freq2 + config.phase * 1.7) * config.amp2;
      const radius = config.radius + Math.sin(u * 5.5 + config.phase * 1.3) * 13;
      const halfWidth = config.width * (0.74 + 0.26 * Math.sin(u * 7 + config.phase));
      for (let row = 0; row <= rows; row++) {
        const v = (row / rows) * 2 - 1;
        const p = skyPoint(az, elCenter + v * halfWidth, radius);
        const i = col * (rows + 1) + row;
        positions.set([p.x, p.y, p.z], i * 3);
        uv.set([u, (v + 1) / 2], i * 2);
        if (col < columns && row < rows) {
          const a = i;
          const b = a + rows + 1;
          indices.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { time: { value: 0 }, speed: { value: config.speed }, phase: { value: config.phase }, strength: { value: config.strength }, tint: { value: new THREE.Color(config.tint) } },
      vertexShader: `varying vec2 vUv; uniform float time; uniform float speed; uniform float phase;
        void main() { vUv = uv; vec3 p = position; float at = time * speed + phase;
          vec3 radial = normalize(p);
          p += radial * sin(uv.x * 23.0 + at * 0.31 + uv.y * 4.0) * 1.8;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `varying vec2 vUv; uniform float time; uniform float speed; uniform float phase; uniform float strength; uniform vec3 tint;
        void main() { float at = time * speed + phase;
          float folds = sin(vUv.x * 89.0 + sin(vUv.x * 19.0 + at * 0.27) * 4.0 + at * 0.43);
          folds = pow(0.5 + 0.5 * folds, 3.0);
          float strands = sin(vUv.x * 142.0 + at * 0.16) * 0.5 + 0.5;
          float rays = sin(vUv.x * 210.0 + sin(vUv.x * 31.0 - at * 0.21) * 3.0) * 0.5 + 0.5;
          float across = sin(vUv.y * 3.14159);
          float along = smoothstep(0.0, 0.1, vUv.x) * (1.0 - smoothstep(0.9, 1.0, vUv.x));
          float shimmer = 0.72 + 0.28 * sin(at * 0.38 + vUv.x * 21.0);
          float alpha = (0.12 + folds * 0.5 + strands * 0.1 + rays * 0.07) * across * along * shimmer * strength;
          gl_FragColor = vec4(tint * (0.72 + vUv.y * 0.5), alpha);
        }`,
    });
    curtains.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = "aurora ribbon";
    aurora.add(mesh);
  }
  root.add(aurora);

  const dot = radialTex(64, [[0, "white"], [0.3, "rgba(230,240,255,0.6)"], [1, "rgba(230,240,255,0)"]]);
  const field = makeRng(288);
  for (const [count, size] of [[4600, 1.05], [950, 1.65], [170, 2.5], [28, 3.6]]) {
    const xyz = new Float32Array(count * 3), rgb = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const az = field() * TAU, altitude = 0.035 + 0.965 * field();
      const horizontal = Math.sqrt(1 - altitude * altitude);
      xyz.set([Math.cos(az) * horizontal * 300, altitude * 300, Math.sin(az) * horizontal * 300], i * 3);
      const v = (0.42 + field() * 0.58) * Math.min(1, altitude * 4);
      const warm = field() > 0.76;
      rgb.set([v * (warm ? 1 : 0.88), v * 0.93, v * (warm ? 0.79 : 1)], i * 3);
    }
    const geo = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(xyz, 3)).setAttribute("color", new THREE.BufferAttribute(rgb, 3));
    const stars = new THREE.Points(geo, new THREE.PointsMaterial({ ...glow, map: dot, size, sizeAttenuation: false, vertexColors: true }));
    stars.name = "star field";
    root.add(stars);
  }

  const satellites = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ ...glow, map: dot }));
    sprite.name = "satellite";
    sprite.scale.set(2.2, 2.2, 1);
    const az = (i / 7) * TAU + 0.6, el = 0.65 + (i % 4) * 0.28;
    const start = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
    const tangent = new THREE.Vector3().crossVectors(start, new THREE.Vector3(0.3, 0.9, -0.2)).normalize();
    root.add(sprite);
    return { sprite, start, tangent, phase: i * 2.1, speed: 0.011 + i * 0.003 };
  });

  const streak = streakTex();
  const meteorGeo = new THREE.PlaneGeometry(54, 0.55);
  const meteors = Array.from({ length: 16 }, () => {
    const mesh = new THREE.Mesh(meteorGeo, new THREE.MeshBasicMaterial({ ...glow, map: streak, opacity: 0 }));
    mesh.visible = false;
    mesh.name = "shooting star";
    root.add(mesh);
    return { mesh, start: new THREE.Vector3(), tangent: new THREE.Vector3(), age: 0, life: 1, speed: 0.5 };
  });
  const pos = new THREE.Vector3(), travel = new THREE.Vector3();
  const inv = new THREE.Quaternion();
  const launch = () => {
    const m = meteors.find(({ mesh }) => !mesh.visible);
    if (!m) return;
    const az = rnd() * TAU, el = 0.4 + rnd() * 0.85;
    m.start.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
    m.tangent.crossVectors(m.start, travel.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5)).normalize();
    m.age = 0; m.life = 1.1 + rnd() * 1.1; m.speed = 0.55 + rnd() * 0.45;
    m.mesh.scale.set(0.75 + rnd() * 0.75, 1, 1);
    m.mesh.visible = true;
  };

  const count = 260;
  const bases: [number, number, number][] = [];
  const fireflyZones = [
    { n: 150, x: [-8.4, 2.2], y: [0.45, 2.5], z: [2.2, 12.8] },
    { n: 65, x: [-5.8, 5.8], y: [F2 + 0.45, F2 + 2.4], z: [-4.2, 0.8] },
    { n: 45, x: [-11, 10], y: [0.5, 2.4], z: [17, 31] },
  ];
  for (const zone of fireflyZones) {
    for (let i = 0; i < zone.n; i++) {
      bases.push([
        zone.x[0] + rnd() * (zone.x[1] - zone.x[0]),
        zone.y[0] + rnd() * (zone.y[1] - zone.y[0]),
        zone.z[0] + rnd() * (zone.z[1] - zone.z[0]),
      ]);
    }
  }
  const coords = new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const colors = new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const fireflyGeo = new THREE.BufferGeometry().setAttribute("position", coords).setAttribute("color", colors);
  const flies = new THREE.Points(fireflyGeo, new THREE.PointsMaterial({ ...glow, map: fireflyTex(), vertexColors: true, size: 0.11, opacity: 0.92 }));
  flies.name = "garden fireflies";
  flies.frustumCulled = false;
  root.add(flies);

  let nextMeteor = 1.2, clock = 0;
  ctx.anim.push({
    update(t, dt) {
      root.visible = ctx.isNight?.() ?? false;
      if (!root.visible) return;
      clock += dt;
      placeCelestial(clock);
      curtains.forEach((mat, i) => { mat.uniforms.time.value = clock + i * 3.4; });
      planets.forEach((p, i) => { p.mesh.rotation.y += dt * p.speed * (1 + i * 0.13); });
      nextMeteor -= dt;
      if (nextMeteor <= 0) {
        const shower = rnd() < 0.28 ? 3 : rnd() < 0.68 ? 2 : 1;
        for (let i = 0; i < shower; i++) launch();
        nextMeteor = 1.4 + rnd() * 3.8;
      }
      for (const m of meteors) {
        if (!m.mesh.visible) continue;
        m.age += dt;
        if (m.age >= m.life) { m.mesh.visible = false; continue; }
        const a = m.age * m.speed;
        pos.copy(m.start).multiplyScalar(Math.cos(a)).addScaledVector(m.tangent, Math.sin(a));
        travel.copy(m.start).multiplyScalar(-Math.sin(a)).addScaledVector(m.tangent, Math.cos(a));
        m.mesh.position.copy(pos).multiplyScalar(SKY_R);
        m.mesh.lookAt(0, 0, 0);
        travel.applyQuaternion(inv.copy(m.mesh.quaternion).invert());
        m.mesh.rotateZ(Math.atan2(travel.y, travel.x));
        m.mesh.material.opacity = 0.95 * Math.sin(Math.PI * m.age / m.life);
      }
      for (const s of satellites) {
        const a = s.speed * clock + s.phase;
        s.sprite.position.copy(s.start).multiplyScalar(Math.cos(a)).addScaledVector(s.tangent, Math.sin(a)).multiplyScalar(SKY_R * 0.98);
        s.sprite.visible = s.sprite.position.y > 5;
        s.sprite.material.opacity = Math.max(0.15, 0.55 + 0.45 * Math.sin(t * 2.4 + s.phase * 3));
      }
      bases.forEach(([x, y, z], i) => {
        coords.setXYZ(
          i,
          x + Math.sin(t * 0.43 + i * 1.71) * 0.85 + Math.sin(t * 0.17 + i) * 0.25,
          y + Math.sin(t * 1.27 + i * 2.3) * 0.28,
          z + Math.cos(t * 0.39 + i * 2.13) * 0.8 + Math.cos(t * 0.19 + i * 0.7) * 0.22,
        );
        const blink = Math.max(0, Math.sin(t * (1.1 + (i % 7) * 0.13) + i * 2.39)) ** 6;
        const pulse = 0.05 + 0.95 * blink;
        if (i % 5 === 0) colors.setXYZ(i, pulse, pulse * 0.78, pulse * 0.35);
        else colors.setXYZ(i, pulse * 0.82, pulse * 0.98, pulse * 0.45);
      });
      coords.needsUpdate = colors.needsUpdate = true;
    },
  });
}
