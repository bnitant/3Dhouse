import * as THREE from "three";
import type { Ctx } from "./context";
import { F2, WALL_H, hx, hz } from "./core";
import { TAU, canvasTexture, makeRng } from "./lib";

const mod = (n: number, m: number) => ((n % m) + m) % m;

function snowflakeTex() {
  return canvasTexture(64, 64, (g) => {
    const glow = g.createRadialGradient(32, 32, 1, 32, 32, 29);
    glow.addColorStop(0, "rgba(255,255,255,0.95)");
    glow.addColorStop(0.35, "rgba(240,248,255,0.55)");
    glow.addColorStop(1, "rgba(240,248,255,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, 64, 64);
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      g.beginPath();
      g.moveTo(32 + Math.cos(a) * 4, 32 + Math.sin(a) * 4);
      g.lineTo(32 + Math.cos(a) * 25, 32 + Math.sin(a) * 25);
      g.stroke();
      for (const r of [13, 19]) {
        const bx = 32 + Math.cos(a) * r;
        const by = 32 + Math.sin(a) * r;
        for (const s of [-1, 1]) {
          const ba = a + s * 0.85;
          g.beginPath();
          g.moveTo(bx, by);
          g.lineTo(bx + Math.cos(ba) * 6, by + Math.sin(ba) * 6);
          g.stroke();
        }
      }
    }
  });
}

export function buildWeather(ctx: Ctx) {
  const rnd = makeRng(118);

  // Volumetric-looking cloud sprite: dim undersides, bright tops and soft edges.
  const cloudMap = canvasTexture(512, 256, (g, w, _h) => {
    const puff = (x: number, y: number, r: number, tone: string) => {
      const grad = g.createRadialGradient(x, y - r * 0.18, r * 0.08, x, y, r);
      grad.addColorStop(0, tone);
      grad.addColorStop(0.62, tone.replace(/[\d.]+\)$/, "0.14)"));
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    for (let cluster = 0; cluster < 7; cluster++) {
      const cx = 50 + rnd() * (w - 100);
      const cy = 72 + rnd() * 105;
      const puffs = 10 + Math.floor(rnd() * 9);
      for (let i = 0; i < puffs; i++) {
        const x = cx + (rnd() - 0.5) * 150;
        const y = cy + (rnd() - 0.5) * 48;
        const r = 22 + rnd() * 58;
        puff(x, y + r * 0.18, r, "rgba(126,145,178,0.20)");
        puff(x, y, r * 0.92, "rgba(250,252,255,0.24)");
        puff(x - r * 0.16, y - r * 0.22, r * 0.48, "rgba(255,255,255,0.20)");
      }
    }
  });
  const clouds = new THREE.Group();
  clouds.name = "drifting sky clouds";
  for (let i = 0; i < 18; i++) {
    const a = TAU * (i / 18) + rnd() * 0.2;
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudMap, transparent: true, depthWrite: false, fog: false, opacity: 0.56 }));
    m.position.set(Math.sin(a) * 248, 52 + rnd() * 96, Math.cos(a) * 248);
    m.scale.set(105 + rnd() * 70, 34 + rnd() * 22, 1);
    clouds.add(m);
  }
  ctx.root.add(clouds);

  // Rain: 1,100 wind-slanted instanced drops in a volume that follows the visitor.
  const count = 1100;
  const dropGeo = new THREE.CylinderGeometry(0.006, 0.006, 1, 5, 1, true);
  const dropMat = new THREE.MeshBasicMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.34, depthWrite: false });
  const rain = new THREE.InstancedMesh(dropGeo, dropMat, count);
  rain.name = "falling rain";
  rain.frustumCulled = false;
  rain.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  rain.visible = false;
  ctx.root.add(rain);
  const dropSeeds = Array.from({ length: count }, () => [rnd(), rnd(), rnd(), rnd()]);

  const splashCount = 90;
  const splashGeo = new THREE.RingGeometry(0.72, 1, 20);
  const splashMat = new THREE.MeshBasicMaterial({ color: 0xbfe0ef, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
  const splashes = new THREE.InstancedMesh(splashGeo, splashMat, splashCount);
  splashes.name = "rain splashes";
  splashes.frustumCulled = false;
  splashes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  splashes.visible = false;
  ctx.root.add(splashes);
  const splashSeeds = Array.from({ length: splashCount }, () => [rnd(), rnd(), rnd(), rnd()]);

  // Low drifting mist puffs that soften the street and garden in wet weather.
  const mistCount = 220;
  const mistPos = new Float32Array(mistCount * 3);
  const mistSeeds = Array.from({ length: mistCount }, () => [rnd(), rnd(), rnd(), rnd()]);
  const mistGeo = new THREE.BufferGeometry();
  mistGeo.setAttribute("position", new THREE.BufferAttribute(mistPos, 3).setUsage(THREE.DynamicDrawUsage));
  const mist = new THREE.Points(
    mistGeo,
    new THREE.PointsMaterial({ color: 0xdcecf5, size: 0.85, transparent: true, opacity: 0.1, depthWrite: false, sizeAttenuation: true }),
  );
  mist.name = "weather mist";
  mist.frustumCulled = false;
  mist.visible = false;
  ctx.root.add(mist);

  // Snow: fast flakes plus a shared blanket material that deepens over time.
  const snowCount = 1600;
  const snowPos = new Float32Array(snowCount * 3);
  const snowSeeds = Array.from({ length: snowCount }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3).setUsage(THREE.DynamicDrawUsage));
  const snowfall = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ map: snowflakeTex(), color: 0xffffff, size: 0.15, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true }),
  );
  snowfall.name = "falling snow";
  snowfall.frustumCulled = false;
  snowfall.visible = false;
  ctx.root.add(snowfall);

  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf6f9fc, roughness: 0.92, transparent: true, opacity: 0, depthWrite: false });
  const blankets: { mesh: THREE.Mesh; baseY: number }[] = [];
  const blanket = (w: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), snowMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    m.renderOrder = 2;
    m.name = "snow blanket";
    ctx.root.add(m);
    blankets.push({ mesh: m, baseY: y });
    return m;
  };
  blanket(46, 44, 0, 0.014, 4); // plot + park ground
  blanket(112, 1.15, 0, 0.042, 14.35); // north footpath (approx. via street coords below)
  blanket(3.4, 3.4, -5.1, 0.062, 8.1); // garden swing apron
  blanket(12.4, 13.6, 0, F2 + 0.078, -6.4); // terrace paving/lawn/deck level
  blanket(3.2, 3.9, 0.61, F2 + WALL_H + 0.245, -2.44); // mumty roof
  blanket(6.4, 6.5, 5.3, 3.41, 6.8); // carport canopy
  snowMat.opacity = 0;

  const velocity = new THREE.Vector3();
  const dropQuat = new THREE.Quaternion();
  const splashQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const scale = new THREE.Vector3();
  let raining = false;
  let snowing = false;
  let accumulation = 0;

  ctx.anim.push({
    update(t, dt, px, py, pz) {
      const night = ctx.isNight?.() ?? false;
      clouds.rotation.y = t * 0.0017;
      clouds.children.forEach((c, i) => {
        (c as THREE.Sprite).material.opacity = (night ? 0.16 : 0.54) * (0.82 + 0.18 * Math.sin(t * 0.14 + i));
      });

      accumulation = THREE.MathUtils.clamp(accumulation + (snowing ? dt / 45 : -dt / 90), 0, 1);
      snowMat.opacity = accumulation * 0.96;
      for (const b of blankets) {
        b.mesh.visible = accumulation > 0.01;
        b.mesh.position.y = b.baseY + accumulation * 0.03;
      }

      const indoors = py < F2 - 0.5 && px > hx(0) && px < hx(40) && pz > hz(0) && pz < hz(44);
      const showRain = raining && px < 1e5 && !indoors;
      rain.visible = showRain;
      splashes.visible = showRain;
      mist.visible = showRain;
      if (showRain) {
        // Gusting wind: drops slant and drift with a slow breathing variation.
        velocity.set(-1.35 + Math.sin(t * 0.11) * 0.55, -11.5, -0.45 + Math.cos(t * 0.09) * 0.3).normalize();
        dropQuat.setFromUnitVectors(new THREE.Vector3(0, 1, 0), velocity.clone().negate());
        for (let i = 0; i < count; i++) {
          const [sx, sy, sz, speed] = dropSeeds[i];
          const cycle = mod(sy + t * (0.58 + speed * 0.22), 1);
          const x = px + mod(sx * 30 - cycle * 2.4 + 15, 30) - 15;
          const z = pz + mod(sz * 30 - cycle * 0.55 + 15, 30) - 15;
          const y = py + (1 - cycle) * 14 - 2;
          position.set(x, y, z);
          scale.set(1, 0.34 + speed * 0.34, 1);
          matrix.compose(position, dropQuat, scale);
          rain.setMatrixAt(i, matrix);
        }
        rain.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < splashCount; i++) {
          const [sx, sy, sz, speed] = splashSeeds[i];
          const cycle = mod(sy + t * (0.45 + speed * 0.35), 1);
          const x = px + (sx - 0.5) * 26;
          const z = pz + (sz - 0.5) * 26;
          const r = 0.07 + cycle * 0.3;
          position.set(x, py + 0.035, z);
          scale.set(r, r, r);
          matrix.compose(position, splashQuat, scale);
          splashes.setMatrixAt(i, matrix);
        }
        splashes.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < mistCount; i++) {
          const [sx, sy, sz, speed] = mistSeeds[i];
          const drift = mod(sx * 30 - t * (0.25 + speed * 0.35) + 15, 30) - 15;
          mistPos[i * 3] = px + drift;
          mistPos[i * 3 + 1] = py + 0.25 + sy * 1.6 + Math.sin(t * 0.4 + i) * 0.12;
          mistPos[i * 3 + 2] = pz + (sz - 0.5) * 30;
        }
        mistGeo.attributes.position.needsUpdate = true;
      }

      const showSnow = snowing && px < 1e5 && !indoors;
      snowfall.visible = showSnow;
      if (showSnow) {
        for (let i = 0; i < snowCount; i++) {
          const [sx, sy, sz, speed, phase] = snowSeeds[i];
          const fallSpeed = 2.2 + speed * 2.0;
          const cycle = mod(sy + (t * fallSpeed) / 14, 1);
          const x = px + mod(sx * 30 - cycle * 3.2 + Math.sin(t * 1.25 + phase * 20) * 0.45 + 15, 30) - 15;
          const z = pz + mod(sz * 30 - cycle * 0.8 + Math.cos(t * 0.9 + phase * 16) * 0.35 + 15, 30) - 15;
          const y = py + (1 - cycle) * 14 - 1.5;
          snowPos[i * 3] = x;
          snowPos[i * 3 + 1] = y;
          snowPos[i * 3 + 2] = z;
        }
        snowGeo.attributes.position.needsUpdate = true;
      }
    },
  });
  return {
    setRain(on: boolean) {
      raining = on;
      rain.visible = on;
      splashes.visible = on;
      mist.visible = on;
    },
    getRain() {
      return raining;
    },
    setSnow(on: boolean) {
      snowing = on;
      snowfall.visible = on;
    },
    getSnow() {
      return snowing;
    },
  };
}
