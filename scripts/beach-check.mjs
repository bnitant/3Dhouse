import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--enable-webgl", "--ignore-gpu-blocklist", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text().slice(0, 2400)); });
  await page.addInitScript(() => {
    window.__testAudioContexts = [];
    const Original = window.AudioContext || window.webkitAudioContext;
    if (Original) {
      const Wrapped = new Proxy(Original, {
        construct(target, args) {
          const context = new target(...args);
          window.__testAudioContexts.push(context);
          return context;
        },
      });
      window.AudioContext = Wrapped;
      window.webkitAudioContext = Wrapped;
    }
  });
  await page.goto(process.env.URL || "http://127.0.0.1:5173/", { waitUntil: "domcontentloaded", timeout: 120000 });
  assert.match(await page.locator("body").innerText(), /Sound on/i, "Sound is on by default");
  await page.getByRole("button", { name: "Preview Crystal beach" }).click();
  assert.match(await page.locator("h1").innerText(), /Crystal\s*Beach/i);
  await page.screenshot({ path: "/tmp/beach-explorer.png" });
  await page.getByRole("button", { name: "Enter walkthrough", exact: true }).click();
  await page.waitForFunction(() => window.__DIKU__?.started, null, { timeout: 180000 });
  await page.waitForTimeout(2500);

  const initial = await page.evaluate(() => {
    const engine = window.__DIKU__;
    const gl = engine.renderer.getContext();
    return {
      pose: engine.getLoungePose(),
      player: { x: engine.player.x, z: engine.player.z, y: engine.player.feetY },
      pixelRatio: engine.renderer.getPixelRatio(),
      buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
      viewport: [innerWidth, innerHeight],
      support: engine.built.world.supportAt(52.2, 69, 1.2),
      deepSupport: engine.built.world.supportAt(70, 69, 0.2),
      controlsExpanded: document.querySelector('aside[aria-label="Scene controls"] button')?.getAttribute("aria-expanded"),
      muteLabel: document.querySelector('button[aria-label="Mute ambience"],button[aria-label="Unmute ambience"]')?.getAttribute("aria-label"),
      audioContexts: window.__testAudioContexts.map((context) => context.state),
      treesUseFullGeometry: !engine.built.scene.getObjectByName("distant-tree-crown"),
    };
  });
  console.log("INITIAL", JSON.stringify(initial));
  assert.equal(initial.pixelRatio, 1, "Native resolution is preserved");
  assert.deepEqual(initial.buffer, initial.viewport, "No reduced drawing buffer upscale");
  assert.equal(initial.controlsExpanded, "true", "Scene controls are expanded by default");
  assert.equal(initial.muteLabel, "Mute ambience", "Audio starts unmuted");
  assert.ok(initial.audioContexts.length > 0, "AudioContext starts after the enter gesture");
  assert.ok(initial.pose.nearBeach && initial.pose.nearSand && initial.pose.nearBeachSeat, "Beach interactions are available at arrival");
  assert.ok(initial.support !== null, "Dry beach has walking support");
  assert.equal(initial.deepSupport, null, "Deep water blocks walking");
  assert.ok(initial.treesUseFullGeometry, "Distance no longer substitutes shortened trees");

  const interaction = await page.evaluate(() => {
    const engine = window.__DIKU__;
    const builtCastle = engine.buildSandcastle();
    const count = engine.built.beach.castleCount();
    engine.built.update(engine.clock + 1, 0.1, engine.player.x, engine.player.feetY, engine.player.z);
    const castle = engine.built.scene.getObjectByName("player-sandcastle");
    engine.built.beach.footstep(engine.player.x, engine.player.feetY, engine.player.z, engine.player.yaw, 1);
    const footprints = engine.built.scene.getObjectByName("beach-footprints").count;
    engine.toggleSit();
    const seated = engine.getLoungePose().beachSeated;
    for (let i = 0; i < 20; i++) engine.updateWalker(0.04);
    const seatedCameraY = engine.camera.position.y;
    engine.toggleSit();
    const standing = !engine.getLoungePose().beachSeated;
    return { builtCastle, count, castleScale: castle?.scale.toArray(), footprints, seated, seatedCameraY, standing };
  });
  console.log("INTERACTION", JSON.stringify(interaction));
  assert.ok(interaction.builtCastle && interaction.count === 1, "Castle is constructed");
  assert.ok(interaction.castleScale[1] > 0.9, "Castle grows to full height");
  assert.ok(interaction.footprints > 0, "Footprints persist in sand");
  assert.ok(interaction.seated && interaction.standing, "Beach sitting toggles correctly");

  await page.evaluate(() => {
    const engine = window.__DIKU__;
    cancelAnimationFrame(engine.raf);
    engine.player.targetPitch = -0.2;
    engine.player.pitch = -0.2;
    engine.updateWalker(0.04);
    engine.built.update(engine.clock + 2, 0.1, engine.player.x, engine.player.feetY, engine.player.z);
    engine.built.setOcclusionView(engine.camera);
    engine.renderer.render(engine.built.scene, engine.camera);
  });
  await page.screenshot({ path: "/tmp/beach-live.png", timeout: 90000 });
  console.log("ERRORS", JSON.stringify(errors));
  assert.deepEqual(errors, [], "No browser or shader errors");
} finally {
  await browser.close();
}
