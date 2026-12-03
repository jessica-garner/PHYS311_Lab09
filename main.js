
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

const canvas = document.getElementById("canvas");

if (!canvas) {
  throw new Error('Could not find the canvas element with id="canvas".');
}

const ctx = canvas.getContext("2d");

const sceneSelect = document.getElementById("sceneSelect");
const integratorSelect = document.getElementById("integratorSelect");

const restitutionSlider = document.getElementById("restitution");
const gravitySlider = document.getElementById("gravity");
const springSlider = document.getElementById("springStiffness");
const speedSlider = document.getElementById("speed");

const restitutionValue = document.getElementById("restitutionValue");
const gravityValue = document.getElementById("gravityValue");
const springValue = document.getElementById("springStiffnessValue");
const speedValue = document.getElementById("speedValue");

const pauseButton = document.getElementById("pauseButton");
const stepButton = document.getElementById("stepButton");
const resetButton = document.getElementById("resetButton");

const trailsToggle = document.getElementById("trailsToggle");
const velocityToggle = document.getElementById("velocityToggle");
const forceToggle = document.getElementById("forceToggle");

// Simulation settings
const FIXED_DT = 1 / 120;
const MAX_FRAME_TIME = 0.05;

let accumulator = 0;
let previousTime = 0;
let speedMultiplier = 1;
let paused = false;
let singleStepRequested = false;

let world;
let camera;
let renderer;
let pointerInput;

let currentScene = "billiards";
let currentIntegrator = "euler-cromer";

let initialEnergy = 0;

// Create the camera and renderer.
camera = new Camera(canvas, 20);
renderer = new Renderer(canvas, ctx, camera);

// Create a coordinate display if the HTML does not already contain one.
let coordinateDisplay = document.getElementById("cursorCoordinates");

if (!coordinateDisplay) {
  coordinateDisplay = document.createElement("div");
  coordinateDisplay.id = "cursorCoordinates";
  coordinateDisplay.textContent = "Cursor: x = 0.00, y = 0.00";
  canvas.parentElement.appendChild(coordinateDisplay);
}

// Create a diagnostics display if one does not already exist.
let diagnosticsDisplay = document.getElementById("diagnostics");

if (!diagnosticsDisplay) {
  diagnosticsDisplay = document.createElement("div");
  diagnosticsDisplay.id = "diagnostics";
  canvas.parentElement.appendChild(diagnosticsDisplay);
}

function getIntegrator(name) {
  if (name === "euler") return new Euler();
  if (name === "verlet") return new VelocityVerlet();

  return new EulerCromer();
}

function getSliderValue(slider, fallback) {
  if (!slider) return fallback;

  const value = parseFloat(slider.value);

  return Number.isFinite(value) ? value : fallback;
}

function updateSliderLabels() {
  if (restitutionValue && restitutionSlider) {
    restitutionValue.textContent =
      getSliderValue(restitutionSlider, 0.9).toFixed(2);
  }

  if (gravityValue && gravitySlider) {
    gravityValue.textContent =
      getSliderValue(gravitySlider, 9.8).toFixed(2);
  }

  if (springValue && springSlider) {
    springValue.textContent =
      getSliderValue(springSlider, 8).toFixed(2);
  }

  if (speedValue && speedSlider) {
    speedValue.textContent =
      getSliderValue(speedSlider, 1).toFixed(2) + "x";
  }
}

function getCanvasBounds() {
  return {
    left: -20,
    right: 20,
    bottom: -12,
    top: 12
  };
}

function createBilliardsScene() {
  const bounds = getCanvasBounds();

  const newWorld = new World({
    bounds,
    integrator: getIntegrator(currentIntegrator)
  });

  const restitution = getSliderValue(restitutionSlider, 0.9);

  const columns = 5;
  const rows = 4;
  const spacing = 1.8;

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = (column - (columns - 1) / 2) * spacing;
      const y = (row - (rows - 1) / 2) * spacing;

      const body = new Body({
        pos: new Vec2(x, y),
        vel: new Vec2(
          (Math.random() - 0.5) * 5,
          (Math.random() - 0.5) * 5
        ),
        mass: 1,
        radius: 0.5,
        restitution
      });

      newWorld.addBody(body);
    }
  }

  return newWorld;
}

function createGravityScene() {
  const newWorld = new World({
    bounds: getCanvasBounds(),
    integrator: getIntegrator(currentIntegrator)
  });

  const gravityStrength = getSliderValue(gravitySlider, 9.8);

  newWorld.addForce(
    newtonGravityForScene()
  );

  newWorld.addBody(new Body({
    pos: new Vec2(-5, 0),
    vel: new Vec2(0, 1.2),
    mass: 8,
    radius: 0.9,
    restitution: 1
  }));

  newWorld.addBody(new Body({
    pos: new Vec2(5, 0),
    vel: new Vec2(0, -1.2),
    mass: 8,
    radius: 0.9,
    restitution: 1
  }));

  newWorld.addBody(new Body({
    pos: new Vec2(0, 5),
    vel: new Vec2(-1.2, 0),
    mass: 2,
    radius: 0.55,
    restitution: 1
  }));

  // Use the gravity slider to control the gravitational constant
  // in this scene.
  newWorld.forces[0].G = gravityStrength / 9.8;

  return newWorld;
}

function newtonGravityForScene() {
  return new NewtonGravity(1);
}

function createSpringScene() {
  const newWorld = new World({
    bounds: getCanvasBounds(),
    integrator: getIntegrator(currentIntegrator)
  });

  const gravityStrength = getSliderValue(gravitySlider, 9.8);
  const stiffness = getSliderValue(springSlider, 8);

  const anchor = new Body({
    pos: new Vec2(0, 7),
    mass: 1,
    radius: 0.25,
    isStatic: true
  });

  const bob = new Body({
    pos: new Vec2(4, 3),
    vel: new Vec2(0, 0),
    mass: 1,
    radius: 0.65
  });

  newWorld.addBody(anchor);
  newWorld.addBody(bob);

  newWorld.addForce(
    new Gravity(new Vec2(0, -gravityStrength))
  );

  newWorld.addForce(
    new Spring(anchor, bob, stiffness, 5, 0.5)
  );

  return newWorld;
}

function createScene() {
  if (currentScene === "gravity") {
    return createGravityScene();
  }

  if (currentScene === "custom") {
    return createSpringScene();
  }

  return createBilliardsScene();
}

function calculateKineticEnergy() {
  let energy = 0;

  for (const body of world.bodies) {
    energy += body.kineticEnergy();
  }

  return energy;
}

function calculateMomentum() {
  let momentumX = 0;
  let momentumY = 0;

  for (const body of world.bodies) {
    if (body.isStatic) continue;

    momentumX += body.mass * body.vel.x;
    momentumY += body.mass * body.vel.y;
  }

  return new Vec2(momentumX, momentumY);
}

function resetEnergyBaseline() {
  initialEnergy = calculateKineticEnergy();
}

function resetSimulation() {
  world = createScene();

  accumulator = 0;
  singleStepRequested = false;

  renderer.clearTrails();
  renderer.setSlingshotPreview(null);

  resetEnergyBaseline();
}

function updateIntegrator() {
  if (!integratorSelect) return;

  currentIntegrator = integratorSelect.value;
  world.integrator = getIntegrator(currentIntegrator);
}

function updateSpeed() {
  speedMultiplier = Math.max(
    0.25,
    Math.min(2, getSliderValue(speedSlider, 1))
  );

  updateSliderLabels();
}

function updateVisualSettings() {
  if (trailsToggle) {
    renderer.showTrails = trailsToggle.checked;
  }

  if (velocityToggle) {
    renderer.showVelocity = velocityToggle.checked;
  }

  if (forceToggle) {
    renderer.showForces = forceToggle.checked;
  }
}

// Set up pointer input, including dragging and slingshot aiming.
pointerInput = setupPointerInput(
  canvas,
  camera,
  () => world,
  {
    onPositionChange(position) {
      renderer.setPointerPosition(position);

      coordinateDisplay.textContent =
        `Cursor: x = ${position.x.toFixed(2)}, ` +
        `y = ${position.y.toFixed(2)}`;
    },

    onSlingshotPreview(preview) {
      renderer.setSlingshotPreview(preview);
    }
  }
);

// Connect the controls.
if (sceneSelect) {
  sceneSelect.addEventListener("change", () => {
    currentScene = sceneSelect.value;
    resetSimulation();
  });
}

if (integratorSelect) {
  integratorSelect.addEventListener("change", updateIntegrator);
}

if (restitutionSlider) {
  restitutionSlider.addEventListener("input", () => {
    updateSliderLabels();

    for (const body of world.bodies) {
      if (!body.isStatic) {
        body.restitution = getSliderValue(
          restitutionSlider,
          0.9
        );
      }
    }
  });
}

if (gravitySlider) {
  gravitySlider.addEventListener("input", () => {
    updateSliderLabels();
    resetSimulation();
  });
}

if (springSlider) {
  springSlider.addEventListener("input", () => {
    updateSliderLabels();
    resetSimulation();
  });
}

if (speedSlider) {
  speedSlider.addEventListener("input", updateSpeed);
}

if (pauseButton) {
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    pauseButton.textContent = paused ? "Resume" : "Pause";
  });
}

if (stepButton) {
  stepButton.addEventListener("click", () => {
    if (paused) {
      singleStepRequested = true;
    }
  });
}

if (resetButton) {
  resetButton.addEventListener("click", resetSimulation);
}

if (trailsToggle) {
  trailsToggle.addEventListener("change", updateVisualSettings);
}

if (velocityToggle) {
  velocityToggle.addEventListener("change", updateVisualSettings);
}

if (forceToggle) {
  forceToggle.addEventListener("change", updateVisualSettings);
}

// Keyboard controls.
window.addEventListener("keydown", event => {
  const target = event.target;

  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement ||
    target instanceof HTMLTextAreaElement
  ) {
    return;
  }

  if (event.code === "Space") {
    event.preventDefault();

    paused = !paused;

    if (pauseButton) {
      pauseButton.textContent = paused ? "Resume" : "Pause";
    }
  }

  if (event.key === ".") {
    if (paused) {
      singleStepRequested = true;
    }
  }

  if (event.key.toLowerCase() === "r") {
    resetSimulation();
  }

  if (event.key === "+" || event.key === "=") {
    speedMultiplier = Math.min(2, speedMultiplier + 0.25);

    if (speedSlider) {
      speedSlider.value = speedMultiplier;
    }

    updateSliderLabels();
  }

  if (event.key === "-") {
    speedMultiplier = Math.max(0.25, speedMultiplier - 0.25);

    if (speedSlider) {
      speedSlider.value = speedMultiplier;
    }

    updateSliderLabels();
  }
});

// Responsive canvas with device-pixel-ratio support.
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const bounds = world ? world.bounds : getCanvasBounds();

  const horizontalScale =
    canvas.width / (bounds.right - bounds.left);

  const verticalScale =
    canvas.height / (bounds.top - bounds.bottom);

  camera.scale = Math.min(horizontalScale, verticalScale) * 0.85;

  renderer.clearTrails();
}

window.addEventListener("resize", resizeCanvas);

// Update diagnostics shown on the page.
function updateDiagnostics() {
  const kineticEnergy = calculateKineticEnergy();
  const momentum = calculateMomentum();

  const energyDifference = kineticEnergy - initialEnergy;

  const energyDrift = initialEnergy === 0
    ? 0
    : (energyDifference / initialEnergy) * 100;

  diagnosticsDisplay.textContent =
    `Time: ${world.time.toFixed(2)} s | ` +
    `Kinetic Energy: ${kineticEnergy.toFixed(3)} | ` +
    `Energy Change: ${energyDrift.toFixed(2)}% | ` +
    `Momentum: (${momentum.x.toFixed(2)}, ${momentum.y.toFixed(2)})`;
}

// Main animation loop.
function animate(timestamp) {
  if (!previousTime) {
    previousTime = timestamp;
  }

  let frameTime = (timestamp - previousTime) / 1000;
  previousTime = timestamp;

  frameTime = Math.min(frameTime, MAX_FRAME_TIME);

  if (!paused) {
    accumulator += frameTime * speedMultiplier;

    while (accumulator >= FIXED_DT) {
      world.step(FIXED_DT);
      accumulator -= FIXED_DT;
    }
  } else if (singleStepRequested) {
    world.step(FIXED_DT);
    singleStepRequested = false;
    accumulator = 0;
  }

  renderer.render(world);
  updateDiagnostics();

  requestAnimationFrame(animate);
}

// Initial setup.
updateSliderLabels();
updateSpeed();
updateVisualSettings();

if (integratorSelect) {
  currentIntegrator = integratorSelect.value;
}

if (sceneSelect) {
  currentScene = sceneSelect.value;
}

resetSimulation();
resizeCanvas();

requestAnimationFrame(animate);
