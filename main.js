
import { setupPointerInput } from "./input.js";

import { Vec2 } from "./engine/vec2.js";
import { Body } from "./engine/body.js";
import {
  Gravity,
  Spring,
  NewtonGravity
} from "./engine/forces.js";
import {
  Euler,
  EulerCromer,
  VelocityVerlet
} from "./engine/integrators.js";
import { World } from "./engine/world.js";

import { Camera } from "./render/camera.js";
import { Renderer } from "./render/renderer.js";
import { HUD } from "./render/hud.js";

// Canvas and rendering setup.
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const camera = new Camera(canvas, 20);
const renderer = new Renderer(canvas, camera);
const hud = new HUD();

// Simulation settings.
let integrator = new EulerCromer();
let paused = false;
let stepOnce = false;
let speed = 1;

let previousTime = 0;
let accumulator = 0;

const fixedDt = 1 / 120;
const maxFrameTime = 0.05;

let fps = 0;
let frameCount = 0;
let fpsTimer = 0;

// HTML controls.
const sceneSelect = document.getElementById("sceneSelect");
const integratorSelect = document.getElementById("integratorSelect");

const restitutionSlider = document.getElementById("restitution");
const restitutionValue = document.getElementById("restitutionValue");

const gravitySlider = document.getElementById("gravity");
const gravityValue = document.getElementById("gravityValue");

const springStiffnessSlider =
  document.getElementById("springStiffness");
const springStiffnessValue =
  document.getElementById("springStiffnessValue");

const speedSlider = document.getElementById("speed");
const speedValue = document.getElementById("speedValue");

const pauseButton = document.getElementById("pauseButton");
const stepButton = document.getElementById("stepButton");
const resetButton = document.getElementById("resetButton");

// Visual toggles.
const trailsToggle = document.getElementById("trailsToggle");
const velocityToggle = document.getElementById("velocityToggle");
const forceToggle = document.getElementById("forceToggle");

// Create scenes.
function createScene(name) {
  const world = new World({
    bounds: {
      left: -24,
      right: 24,
      bottom: -16,
      top: 16
    },
    integrator
  });

  if (name === "billiards") {
    const numberOfBodies = 20;
    const columns = Math.ceil(Math.sqrt(numberOfBodies));
    const rows = Math.ceil(numberOfBodies / columns);

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        if (row * columns + col >= numberOfBodies) break;

        world.addBody(new Body({
          pos: new Vec2(-8 + col * 2, -3 + row * 2),
          vel: new Vec2(
            (Math.random() - 0.5) * 8,
            (Math.random() - 0.5) * 8
          ),
          mass: 1,
          radius: 0.5,
          restitution: Number(restitutionSlider.value)
        }));
      }
    }
  }

  else if (name === "gravity") {
    const gravityForce = new NewtonGravity(
      Number(gravitySlider.value) / 9.5,
      0.5
    );

    world.addForce(gravityForce);

    world.addBody(new Body({
      pos: new Vec2(-5, 0),
      vel: new Vec2(0, 1),
      mass: 10,
      radius: 0.5,
      restitution: Number(restitutionSlider.value)
    }));

    world.addBody(new Body({
      pos: new Vec2(5, 0),
      vel: new Vec2(0, -1),
      mass: 10,
      radius: 0.5,
      restitution: Number(restitutionSlider.value)
    }));

    world.addBody(new Body({
      pos: new Vec2(0, 7),
      vel: new Vec2(-1, 0),
      mass: 5,
      radius: 0.4,
      restitution: Number(restitutionSlider.value)
    }));
  }

  else if (name === "custom") {
    const anchor = world.addBody(new Body({
      pos: new Vec2(0, 7),
      mass: 1,
      radius: 0.5,
      isStatic: true
    }));

    const bob = world.addBody(new Body({
      pos: new Vec2(4, 3),
      vel: new Vec2(0, 0),
      mass: 1,
      radius: 0.6,
      restitution: Number(restitutionSlider.value)
    }));

    world.addForce(
      new Gravity(
        new Vec2(0, -Number(gravitySlider.value))
      )
    );

    world.addForce(
      new Spring(
        anchor,
        bob,
        Number(springStiffnessSlider.value),
        5
      )
    );
  }

  return world;
}

// Start simulation.
let world = createScene(sceneSelect.value);
hud.resetEnergy(world);

// Pointer interaction.
const pointerInput = setupPointerInput(
  canvas,
  camera,
  () => world
);

// Update visual options.
function updateVisuals() {
  renderer.setVisuals({
    trails: trailsToggle.checked,
    velocityVectors: velocityToggle.checked,
    forceVectors: forceToggle.checked
  });
}

trailsToggle.addEventListener("change", updateVisuals);
velocityToggle.addEventListener("change", updateVisuals);
forceToggle.addEventListener("change", updateVisuals);

updateVisuals();

// Apply current bounciness to all movable bodies.
function updateRestitution() {
  const value = Number(restitutionSlider.value);

  restitutionValue.textContent = value.toFixed(1);

  for (const body of world.bodies) {
    body.restitution = value;
  }
}

// Scene selector.
sceneSelect.addEventListener("change", () => {
  world = createScene(sceneSelect.value);

  accumulator = 0;
  stepOnce = false;

  hud.resetEnergy(world);
});

// Bounciness slider.
restitutionSlider.addEventListener("input", () => {
  updateRestitution();
});

// Gravity slider.
gravitySlider.addEventListener("input", () => {
  const value = Number(gravitySlider.value);

  gravityValue.textContent = value.toFixed(1);

  for (const force of world.forces) {
    if (force instanceof Gravity) {
      force.g.y = -value;
    }

    if (force instanceof NewtonGravity) {
      force.G = value / 9.5;
    }
  }
});

// Spring stiffness slider.
springStiffnessSlider.addEventListener("input", () => {
  const value = Number(springStiffnessSlider.value);

  springStiffnessValue.textContent = value.toFixed(0);

  for (const force of world.forces) {
    if (force instanceof Spring) {
      force.stiffness = value;
    }
  }
});

// Simulation speed slider.
speedSlider.addEventListener("input", () => {
  speed = Number(speedSlider.value);
  speedValue.textContent = speed.toFixed(2) + "x";
});

// Integrator selector.
integratorSelect.addEventListener("change", () => {
  const choice = integratorSelect.value;

  if (choice === "euler") {
    integrator = new Euler();
  }
  else if (choice === "euler-cromer") {
    integrator = new EulerCromer();
  }
  else {
    integrator = new VelocityVerlet();
  }

  world.integrator = integrator;
});

// Pause / Resume.
pauseButton.addEventListener("click", () => {
  paused = !paused;
  pauseButton.textContent = paused ? "Resume" : "Pause";
});

// Single step.
stepButton.addEventListener("click", () => {
  paused = true;
  stepOnce = true;
  accumulator = 0;
  pauseButton.textContent = "Resume";
});

// Reset.
resetButton.addEventListener("click", () => {
  world = createScene(sceneSelect.value);

  accumulator = 0;
  stepOnce = false;
  paused = false;

  pauseButton.textContent = "Pause";

  hud.resetEnergy(world);
});

// Keyboard controls.
window.addEventListener("keydown", (event) => {
  if (event.target?.closest?.("input, select, textarea, button")) {
    return;
  }

  if (event.code === "Space") {
    event.preventDefault();
    pauseButton.click();
  }

  if (event.code === "Period") {
    event.preventDefault();
    stepButton.click();
  }

  if (event.code === "KeyR") {
    resetButton.click();
  }

  if (
    event.code === "Equal" ||
    event.code === "NumpadAdd"
  ) {
    speed = Math.min(2, speed + 0.25);
    speedSlider.value = speed;
    speedValue.textContent = speed.toFixed(2) + "x";
  }

  if (
    event.code === "Minus" ||
    event.code === "NumpadSubtract"
  ) {
    speed = Math.max(0.25, speed - 0.25);
    speedSlider.value = speed;
    speedValue.textContent = speed.toFixed(2) + "x";
  }

  if (event.code === "KeyI") {
    integratorSelect.selectedIndex =
      (integratorSelect.selectedIndex + 1) %
      integratorSelect.options.length;

    integratorSelect.dispatchEvent(
      new Event("change")
    );
  }
});

// Animation loop.
function animate(timestamp) {
  if (previousTime === 0) {
    previousTime = timestamp;
  }

  let frameTime = (timestamp - previousTime) / 1000;
  previousTime = timestamp;

  frameTime = Math.min(frameTime, maxFrameTime);

  const physicsStart = performance.now();

  if (!paused) {
    accumulator += frameTime * speed;
  }

  if (paused && stepOnce) {
    world.step(fixedDt);
    stepOnce = false;
  }
  else if (!paused) {
    while (accumulator >= fixedDt) {
      world.step(fixedDt);
      accumulator -= fixedDt;
    }
  }

  const physicsMs = performance.now() - physicsStart;

  frameCount++;
  fpsTimer += frameTime;

  if (fpsTimer >= 1) {
    fps = frameCount / fpsTimer;
    frameCount = 0;
    fpsTimer = 0;
  }

  const renderStart = performance.now();

  renderer.render(world);

  const renderMs = performance.now() - renderStart;

  hud.render(ctx, world, {
    fps,
    physicsMs,
    renderMs
  });

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
