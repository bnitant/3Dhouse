import * as THREE from "three";

import grassUrl from "../assets/tex/grass.jpg";
import grassNUrl from "../assets/tex/grass-n.jpg";
import fabricUrl from "../assets/tex/fabric-detail.jpg";
import floorWarmUrl from "../assets/tex/floor-warm.jpg";
import floorPaleUrl from "../assets/tex/floor-pale.jpg";
import floorDarkUrl from "../assets/tex/floor-dark.jpg";
import woodWalnutUrl from "../assets/tex/wood-walnut.jpg";
import woodWalnutDarkUrl from "../assets/tex/wood-walnut-dark.jpg";
import woodTeakUrl from "../assets/tex/wood-teak.jpg";
import woodOakUrl from "../assets/tex/wood-oak.jpg";
import asphaltUrl from "../assets/tex/asphalt.jpg";
import asphaltNUrl from "../assets/tex/asphalt-n.jpg";
import asphaltRUrl from "../assets/tex/asphalt-r.jpg";
import concreteFloorUrl from "../assets/tex/concrete-floor.jpg";
import concreteFloorNUrl from "../assets/tex/concrete-floor-n.jpg";
import concreteFloorRUrl from "../assets/tex/concrete-floor-r.jpg";
import marbleUrl from "../assets/tex/marble.jpg";
import marbleNUrl from "../assets/tex/marble-n.jpg";
import marbleRUrl from "../assets/tex/marble-r.jpg";

/**
 * Real photographic texture maps used to dress the procedural architecture.
 *
 * - Grass + its normal map and the hessian weave come from TheWizardsCode/Textures
 *   (Apache-2.0, see THIRD_PARTY_NOTICES.md) and were downsampled for the inline build.
 * - The wood / floor maps are derived from Poly Haven's `oak_veneer_01` (CC0).
 */
type TextureName =
  | "grass"
  | "grassN"
  | "fabric"
  | "floorWarm"
  | "floorPale"
  | "floorDark"
  | "woodWalnut"
  | "woodWalnutDark"
  | "woodTeak"
  | "woodOak"
  | "asphalt"
  | "asphaltN"
  | "asphaltR"
  | "concreteFloor"
  | "concreteFloorN"
  | "concreteFloorR"
  | "marble"
  | "marbleN"
  | "marbleR";

const SOURCES: Record<TextureName, string> = {
  grass: grassUrl,
  grassN: grassNUrl,
  fabric: fabricUrl,
  floorWarm: floorWarmUrl,
  floorPale: floorPaleUrl,
  floorDark: floorDarkUrl,
  woodWalnut: woodWalnutUrl,
  woodWalnutDark: woodWalnutDarkUrl,
  woodTeak: woodTeakUrl,
  woodOak: woodOakUrl,
  asphalt: asphaltUrl,
  asphaltN: asphaltNUrl,
  asphaltR: asphaltRUrl,
  concreteFloor: concreteFloorUrl,
  concreteFloorN: concreteFloorNUrl,
  concreteFloorR: concreteFloorRUrl,
  marble: marbleUrl,
  marbleN: marbleNUrl,
  marbleR: marbleRUrl,
};

const loader = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();

export function realTexture(name: TextureName, repeat: [number, number] = [1, 1]): THREE.Texture {
  const key = `${name}|${repeat[0]}x${repeat[1]}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = loader.load(SOURCES[name]);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.colorSpace = name.endsWith("N") || name.endsWith("R") ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
}

/** Named accessors so call sites read like the old procedural helper. */
export const realTex = {
  grass: (repeat: [number, number] = [14, 10]) => realTexture("grass", repeat),
  grassNormal: (repeat: [number, number] = [14, 10]) => realTexture("grassN", repeat),
  fabric: (repeat: [number, number] = [2, 2]) => realTexture("fabric", repeat),
  floorWarm: (repeat: [number, number] = [2.6, 2.6]) => realTexture("floorWarm", repeat),
  floorPale: (repeat: [number, number] = [2.6, 2.6]) => realTexture("floorPale", repeat),
  floorDark: (repeat: [number, number] = [2.6, 2.6]) => realTexture("floorDark", repeat),
  woodWalnut: (repeat: [number, number] = [1, 1]) => realTexture("woodWalnut", repeat),
  woodWalnutDark: (repeat: [number, number] = [1, 1]) => realTexture("woodWalnutDark", repeat),
  woodTeak: (repeat: [number, number] = [1, 1]) => realTexture("woodTeak", repeat),
  woodOak: (repeat: [number, number] = [1, 1]) => realTexture("woodOak", repeat),
  asphalt: (repeat: [number, number] = [26, 4]) => realTexture("asphalt", repeat),
  asphaltNormal: (repeat: [number, number] = [26, 4]) => realTexture("asphaltN", repeat),
  asphaltRoughness: (repeat: [number, number] = [26, 4]) => realTexture("asphaltR", repeat),
  concreteFloor: (repeat: [number, number] = [4, 4]) => realTexture("concreteFloor", repeat),
  concreteFloorNormal: (repeat: [number, number] = [4, 4]) => realTexture("concreteFloorN", repeat),
  concreteFloorRoughness: (repeat: [number, number] = [4, 4]) => realTexture("concreteFloorR", repeat),
  marble: (repeat: [number, number] = [3, 3]) => realTexture("marble", repeat),
  marbleNormal: (repeat: [number, number] = [3, 3]) => realTexture("marbleN", repeat),
  marbleRoughness: (repeat: [number, number] = [3, 3]) => realTexture("marbleR", repeat),
};
