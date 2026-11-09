import test from "node:test";
import assert from "node:assert/strict";
import {
  isPointInRiverBasin,
  spawnRippleDrop,
  stepRippleSimulation,
  computeButtonGlowVariables,
  type RippleEnergyState,
} from "./waterRippleMath";

test("isPointInRiverBasin identifies lake water region and rejects sky/mountains", () => {
  assert.equal(isPointInRiverBasin(0.5, 0.72), true);
  assert.equal(isPointInRiverBasin(0.45, 0.55), true);
  assert.equal(isPointInRiverBasin(0.5, 0.18), false);
  assert.equal(isPointInRiverBasin(-0.1, 0.7), false);
});

test("spawnRippleDrop coalesces micro-movements and caps pool length", () => {
  let drops = spawnRippleDrop([], 0.5, 0.65, 0.8, 3);
  // Very close second point merges smoothly rather than stacking noisy rings
  drops = spawnRippleDrop(drops, 0.51, 0.65, 0.9, 3);
  assert.equal(drops.length, 1);

  // Distinct touch locations add up to maxDrops
  drops = spawnRippleDrop(drops, 0.25, 0.7, 0.7, 3);
  drops = spawnRippleDrop(drops, 0.75, 0.75, 0.7, 3);
  drops = spawnRippleDrop(drops, 0.4, 0.82, 0.7, 3);
  assert.equal(drops.length, 3);
});

test("stepRippleSimulation excites button edge lighting on touch and settles to zero when untouched", () => {
  let state: RippleEnergyState = {
    drops: spawnRippleDrop([], 0.5, 0.7, 0.9),
    energy: 0,
    pointerInWater: true,
    pointerUv: { x: 0.5, y: 0.7 },
  };

  state = stepRippleSimulation(state, 0.05);
  assert.ok(state.energy > 0.2, `Expected energy > 0.2, got ${state.energy}`);

  state = { ...state, pointerInWater: false };
  for (let i = 0; i < 40; i++) {
    state = stepRippleSimulation(state, 0.1);
  }
  assert.ok(state.energy < 0.02, `Expected settled energy < 0.02, got ${state.energy}`);
  assert.equal(state.drops.length, 0);
});

test("computeButtonGlowVariables scales monochrome border alpha and intensity with energy", () => {
  const idle = computeButtonGlowVariables(0, { x: 0.5, y: 0.5 });
  const active = computeButtonGlowVariables(0.95, { x: 0.7, y: 0.8 });

  assert.equal(idle.glowIntensity, "0.000");
  assert.ok(parseFloat(active.glowIntensity) > 0.8);
  assert.ok(parseFloat(active.borderAlpha) > parseFloat(idle.borderAlpha));
});
