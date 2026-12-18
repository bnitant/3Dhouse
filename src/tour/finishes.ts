import * as THREE from "three";
import type { Ctx } from "./context";
import { box, cyl, group, materialCache, mesh, planeMesh, textures } from "./lib";
import { realTex } from "./realtex";

let cache: Map<string, THREE.MeshStandardMaterial> | null = null;

export function floorMat(key: string): THREE.MeshStandardMaterial {
  if (!cache) cache = new Map();
  const hit = cache.get(key);
  if (hit) return hit;
  const defs: Record<string, [THREE.Texture, number]> = {
    oakWarm: [realTex.floorWarm(), 0.5],
    oakPale: [realTex.floorPale(), 0.52],
    oakDark: [realTex.floorDark(), 0.5],
    marbleCream: [realTex.marble([3, 3]), 0.24],
    marbleGrey: [realTex.marble([3, 3]), 0.28],
    stoneKota: [realTex.concreteFloor([4.5, 5.5]), 0.72],
    terraceTile: [realTex.concreteFloor([3.4, 3.8]), 0.84],
    bathTile: [realTex.concreteFloor([2.2, 3.4]), 0.42],
  };
  const d = defs[key];
  const mat = new THREE.MeshStandardMaterial(
    d ? { map: d[0], roughness: d[1], envMapIntensity: 0.35 } : { color: 0x555555, roughness: 0.8 },
  );
  if (key.startsWith("marble")) {
    mat.color.set(key === "marbleCream" ? 0xf2eadc : 0xb9bcba);
    mat.normalMap = realTex.marbleNormal([3, 3]);
    mat.normalScale = new THREE.Vector2(0.32, 0.32);
    mat.roughnessMap = realTex.marbleRoughness([3, 3]);
  } else if (key === "stoneKota" || key === "terraceTile" || key === "bathTile") {
    const rep: [number, number] = key === "stoneKota" ? [4.5, 5.5] : key === "terraceTile" ? [3.4, 3.8] : [2.2, 3.4];
    mat.color.set(key === "stoneKota" ? 0xd8cdb8 : key === "terraceTile" ? 0xcfc2ab : 0xe2ddd2);
    mat.normalMap = realTex.concreteFloorNormal(rep);
    mat.normalScale = new THREE.Vector2(0.62, 0.62);
    mat.roughnessMap = realTex.concreteFloorRoughness(rep);
  }
  if (!d) {
    const map = key === "carpetCharcoal" ? textures.rug("#242220", "#302e2b", "#181716", 2) : textures.stoneFloor();
    mat.map = map;
  }
  cache.set(key, mat);
  return mat;
}

/** Horizontal plane at yTop + a hair, so it never z-fights with the slab beneath. */
export function finishFloor(
  ctx: Ctx,
  xMin: number,
  xMax: number,
  zMin: number,
  zMax: number,
  yTop: number,
  key: string,
  emissiveGlow = false,
) {
  const m = mesh(
    ctx.root,
    new THREE.PlaneGeometry(xMax - xMin, zMax - zMin),
    floorMat(key),
    (xMin + xMax) / 2,
    yTop + 0.013,
    (zMin + zMax) / 2,
    { rx: -Math.PI / 2, cast: false, receive: !emissiveGlow },
  );
  m.name = "floor finish";
  return m;
}

export function wallPanel(
  _ctx: Ctx,
  parent: THREE.Object3D,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  z: number,
  zThick = 0.02,
  mat: THREE.Material = materialCache.walnut,
) {
  return box(parent, xMax - xMin, yMax - yMin, zThick, mat, (xMin + xMax) / 2, (yMin + yMax) / 2, z, {
    cast: false,
    receive: true,
  });
}

export function frontPanelZ(
  _ctx: Ctx,
  parent: THREE.Object3D,
  x: number,
  yMin: number,
  yMax: number,
  zMin: number,
  zMax: number,
  mat: THREE.Material = materialCache.walnut,
) {
  return box(parent, 0.02, yMax - yMin, zMax - zMin, mat, x, (yMin + yMax) / 2, (zMin + zMax) / 2, {
    cast: false,
    receive: true,
  });
}

/** Small recessed downlight: dark trim ring with a warm emissive core. */
export function downlight(_ctx: Ctx, parent: THREE.Object3D, x: number, ceilY: number, z: number, r = 0.07) {
  const g = group(parent, x, ceilY, z);
  cyl(g, r * 1.35, r * 1.35, 0.012, materialCache.trim, 0, -0.006, 0, { seg: 20, cast: false });
  const d = cyl(g, r, r, 0.014, materialCache.bulb, 0, -0.013, 0, { seg: 20, cast: false });
  d.receiveShadow = false;
  return g;
}

/** Slim cove strip with a warm LED face, sitting just under the ceiling. */
export function coveRing(
  _ctx: Ctx,
  parent: THREE.Object3D,
  xMin: number,
  xMax: number,
  zMin: number,
  zMax: number,
  ceilY: number,
  mat: THREE.Material = materialCache.ledWarm,
) {
  const t = 0.045;
  const y = ceilY - 0.055;
  box(parent, xMax - xMin, 0.02, t, mat, (xMin + xMax) / 2, y, zMin + t / 2, { cast: false, receive: false });
  box(parent, xMax - xMin, 0.02, t, mat, (xMin + xMax) / 2, y, zMax - t / 2, { cast: false, receive: false });
  box(parent, t, 0.02, zMax - zMin, mat, xMin + t / 2, y, (zMin + zMax) / 2, { cast: false, receive: false });
  box(parent, t, 0.02, zMax - zMin, mat, xMax - t / 2, y, (zMin + zMax) / 2, { cast: false, receive: false });
}

/** Framed art on a wall. `facing` is the direction the art faces. */
export function framedArt(
  _ctx: Ctx,
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  kind: number,
  facing: "north" | "south" | "east" | "west" = "south",
) {
  const g = group(parent, x, y, z);
  const ry = facing === "south" ? 0 : facing === "north" ? Math.PI : facing === "east" ? Math.PI / 2 : -Math.PI / 2;
  g.rotation.y = ry;
  box(g, w + 0.09, h + 0.09, 0.045, materialCache.brassDark, 0, 0, -0.02, { cast: false });
  box(g, w, h, 0.02, materialCache.linenWhite, 0, 0, 0.006, { cast: false });
  const art = new THREE.MeshStandardMaterial({ map: textures.painting(kind), roughness: 0.85 });
  planeMesh(g, w - 0.05, h - 0.05, art, 0, 0, 0.02);
  return g;
}

/** Add a white ceiling rosette + hanging pendant made from thin brass rings. */
export function ringPendant(ctx: Ctx, parent: THREE.Object3D, x: number, ceilY: number, z: number, dropTo: number, radius = 0.32, mat: THREE.Material = materialCache.brass) {
  const g = group(parent, x, ceilY, z);
  cyl(g, 0.055, 0.055, 0.02, mat, 0, -0.01, 0, { seg: 16, cast: false });
  cyl(g, 0.008, 0.008, ceilY - dropTo, mat, 0, -(ceilY - dropTo) / 2, 0, { seg: 8, cast: false });
  const ring = mesh(g, new THREE.TorusGeometry(radius, 0.014, 10, 40), mat, 0, -(ceilY - dropTo), 0, { rx: Math.PI / 2, cast: false });
  ring.receiveShadow = false;
  const ring2 = mesh(g, new THREE.TorusGeometry(radius * 0.62, 0.011, 10, 36), mat, 0, -(ceilY - dropTo) - 0.12, 0, { rx: Math.PI / 2, cast: false });
  ring2.receiveShadow = false;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), materialCache.bulb);
    bulb.position.set(Math.cos(a) * radius * 0.62, -(ceilY - dropTo) - 0.07, Math.sin(a) * radius * 0.62);
    g.add(bulb);
  }
  void ctx;
  return g;
}
