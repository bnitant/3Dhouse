import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

/**
 * Optional high-fidelity filmic pass for capable GPUs.
 * The adaptive renderer stays on the direct, cache-friendly path.
 */
export class CinematicPost {
  private readonly composer: EffectComposer;
  private readonly bloom: UnrealBloomPass;
  private enabled = true;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
    this.composer = new EffectComposer(renderer);
    this.composer.addPass(new RenderPass(scene, camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.17, 0.62, 0.84);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  setPixelRatio(ratio: number) {
    this.composer.setPixelRatio(ratio);
  }

  setSize(width: number, height: number) {
    this.composer.setSize(width, height);
  }

  render() {
    if (this.enabled) this.composer.render();
  }

  dispose() {
    this.bloom.dispose();
    this.composer.dispose();
  }
}
