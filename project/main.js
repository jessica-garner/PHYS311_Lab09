
import { Vec2 } from "../engine/vec2.js";
import { Body } from "../engine/body.js";
import { World } from "../engine/world.js";
import { VelocityVerlet } from "../engine/integrators.js";
import { Camera } from "../render/camera.js";
import { Renderer } from "../render/renderer.js";



// --------------------------------------------------
// ORBITAL GOLF SETTINGS
// --------------------------------------------------

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const FIXED_DT = 1 / 240;
const MAX_FRAME_TIME = 0.05;

const MU = 30;
const PLANET_RADIUS = 2.2;
const SHIP_RADIUS = 0.3;
const LAUNCH_SCALE = 0.35;
const MAX_LAUNCH_SPEED = 8;
const PREDICTION_TIME = 8;
const ENERGY_TOLERANCE = 1;

const START_POSITION = new Vec2(-14, -5);
const TARGET_POSITION = new Vec2(14, 5);
const TARGET_RADIUS = 1.1;

// --------------------------------------------------
// DISPLAY AND PHYSICS OBJECTS
// --------------------------------------------------

const camera = new Camera(canvas, 20);
const renderer = new Renderer(canvas, ctx, camera);

renderer.showTrails = true;
renderer.showVelocity = false;
renderer.showForces = false;

let world;
let ship;
let planet;
let initialEnergy = 0;

let accumulator = 0;
let previousTime = 0;
let fps = 0;
let frameCounter = 0;
let fpsTimer = 0;

let launched = false;
let dragging = false;
let dragPosition = null;
let debugEnabled = false;
let conservativeMode = false;
let closestDistance = Infinity;
let contactsThisStep = 0;

let keyboardAim = new Vec2(5, 2);

// --------------------------------------------------
// GRAVITY
// --------------------------------------------------

const planetaryGravity = {
  apply(currentWorld) {
    for (const body of currentWorld.bodies) {
      if (body.isStatic) continue;

      const dx = -body.pos.x;
      const dy = -body.pos.y;

      const distanceSquared = dx * dx + dy * dy;
      const distance = Math.sqrt(distanceSquared);

      if (distance < PLANET_RADIUS + body.radius) {
        continue;
      }

      const acceleration = MU / distanceSquared;

      body.force.addTo(
        new Vec2(
          body.mass * acceleration * dx / distance,
          body.mass * acceleration * dy / distance
        )
      );
    }
  }
};

// --------------------------------------------------
// CREATE AND RESET THE GAME
// --------------------------------------------------

function createGame() {
  world = new World({
    bounds: {
      left: -25,
      right: 25,
      bottom: -15,
      top: 15
    },
    integrator: new VelocityVerlet()
  });

  planet = new Body({
    pos: new Vec2(0, 0),
    vel: new Vec2(0, 0),
    mass: 1000,
    radius: PLANET_RADIUS,
    isStatic: true
  });

  ship = new Body({
    pos: START_POSITION.clone(),
    vel: new Vec2(0, 0),
    mass: 1,
    radius: SHIP_RADIUS,
    restitution: 1
  });

  world.addBody(planet);
  world.addBody(ship);
  world.addForce(planetaryGravity);

  launched = false;
  dragging = false;
  dragPosition = null;
  accumulator = 0;
  closestDistance = Infinity;
  contactsThisStep = 0;

  keyboardAim = new Vec2(5, 2);

  renderer.clearTrails();

  initialEnergy = calculateEnergy();

  document.getElementById("gameMessage").textContent =
    "Aim your spacecraft and launch!";

  document.getElementById("scoreDisplay").textContent =
    "Closest distance: --";

  updateDebug();
  draw();
}

function resetGame() {
  createGame();
}

// --------------------------------------------------
// ENERGY AND MOMENTUM
// --------------------------------------------------

function calculateEnergy() {
  const kinetic = ship.kineticEnergy();
  const distance = ship.pos.length();

  if (distance === 0) return kinetic;

  const potential = -MU * ship.mass / distance;

  return kinetic + potential;
}

function calculateMomentum() {
  return ship.momentum().length();
}

function calculateEnergyDrift() {
  if (initialEnergy === 0) return 0;

  return Math.abs(
    (calculateEnergy() - initialEnergy) / initialEnergy
  ) * 100;
}

// --------------------------------------------------
// TRAJECTORY PREDICTION
// --------------------------------------------------

function accelerationAt(position) {
  const distanceSquared =
    position.x * position.x + position.y * position.y;

  const distance = Math.sqrt(distanceSquared);

  if (distance < PLANET_RADIUS + SHIP_RADIUS) {
    return new Vec2(0, 0);
  }

  const factor = -MU / (distanceSquared * distance);

  return new Vec2(
    factor * position.x,
    factor * position.y
  );
}

function predictTrajectory() {
  if (launched) return [];

  const startPosition = ship.pos.clone();

  let velocity;

  if (dragging && dragPosition) {
    const pull = startPosition.sub(dragPosition);
    velocity = pull.mul(LAUNCH_SCALE);
  } else {
    velocity = keyboardAim.mul(LAUNCH_SCALE);
  }

  const speed = velocity.length();

  if (speed > MAX_LAUNCH_SPEED) {
    velocity = velocity.mul(MAX_LAUNCH_SPEED / speed);
  }

  let position = startPosition.clone();
  let currentVelocity = velocity.clone();

  const points = [];

  const steps = Math.round(PREDICTION_TIME / FIXED_DT);

  for (let i = 0; i < steps; i++) {
    const oldAcceleration = accelerationAt(position);

    const newPosition = position
      .add(currentVelocity.mul(FIXED_DT))
      .add(oldAcceleration.mul(0.5 * FIXED_DT * FIXED_DT));

    const newAcceleration = accelerationAt(newPosition);

    currentVelocity.addTo(
      oldAcceleration.add(newAcceleration).mul(0.5 * FIXED_DT)
    );

    position = newPosition;

    if (position.length() <= PLANET_RADIUS + SHIP_RADIUS) {
      break;
    }

    if (
      Math.abs(position.x) > 25 ||
      Math.abs(position.y) > 15
    ) {
      break;
    }

    if (i % 4 === 0) {
      points.push(position.clone());
    }
  }

  return points;
}

// --------------------------------------------------
// LAUNCHING
// --------------------------------------------------

function launchShip() {
  if (launched) return;

  let velocity;

  if (dragging && dragPosition) {
    velocity = ship.pos.sub(dragPosition).mul(LAUNCH_SCALE);
  } else {
    velocity = keyboardAim.mul(LAUNCH_SCALE);
  }

  const speed = velocity.length();

  if (speed > MAX_LAUNCH_SPEED) {
    velocity = velocity.mul(MAX_LAUNCH_SPEED / speed);
  }

  ship.vel = velocity.clone();

  launched = true;
  dragging = false;
  dragPosition = null;

  renderer.clearTrails();

  initialEnergy = calculateEnergy();

  document.getElementById("gameMessage").textContent =
    "Spacecraft launched! Watch its path.";

  updateDebug();
}

// --------------------------------------------------
// POINTER CONTROLS
// --------------------------------------------------

function pointerToWorld(event) {
  const rect = canvas.getBoundingClientRect();

  const x = (event.clientX - rect.left) *
    (canvas.width / rect.width);

  const y = (event.clientY - rect.top) *
    (canvas.height / rect.height);

  return camera.toWorld(x, y);
}

canvas.addEventListener("pointerdown", event => {
  if (launched) return;

  const position = pointerToWorld(event);

  if (ship.pos.distanceTo(new Vec2(position.x, position.y)) < 2) {
    dragging = true;
    dragPosition = new Vec2(position.x, position.y);
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointermove", event => {
  if (!dragging || launched) return;

  const position = pointerToWorld(event);

  dragPosition = new Vec2(position.x, position.y);
});

canvas.addEventListener("pointerup", event => {
  if (!dragging || launched) return;

  const position = pointerToWorld(event);

  dragPosition = new Vec2(position.x, position.y);

  launchShip();

  if (canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointercancel", () => {
  dragging = false;
  dragPosition = null;
});

// --------------------------------------------------
// KEYBOARD CONTROLS
// --------------------------------------------------

document.addEventListener("keydown", event => {
  if (
    ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]
      .includes(event.key)
  ) {
    event.preventDefault();
  }

  const adjustment = 0.5;

  if (!launched) {
    if (event.key === "ArrowUp") {
      keyboardAim.y += adjustment;
    }

    if (event.key === "ArrowDown") {
      keyboardAim.y -= adjustment;
    }

    if (event.key === "ArrowLeft") {
      keyboardAim.x -= adjustment;
    }

    if (event.key === "ArrowRight") {
      keyboardAim.x += adjustment;
    }
  }

  if (event.key === "Enter") {
    launchShip();
  }

  if (event.key.toLowerCase() === "r") {
    resetGame();
  }

  if (event.key.toLowerCase() === "d") {
    toggleDebug();
  }
});

// --------------------------------------------------
// BUTTONS AND TEST MODE
// --------------------------------------------------

document.getElementById("launchButton")
  .addEventListener("click", launchShip);

document.getElementById("resetButton")
  .addEventListener("click", resetGame);

document.getElementById("debugButton")
  .addEventListener("click", toggleDebug);

document.getElementById("conservativeToggle")
  .addEventListener("change", event => {
    conservativeMode = event.target.checked;

    document.getElementById("gameMessage").textContent =
      conservativeMode
        ? "Conservative mode enabled: no drag or thrust."
        : "Normal mode enabled.";
  });

function toggleDebug() {
  debugEnabled = !debugEnabled;

  document.getElementById("debugPanel").hidden = !debugEnabled;

  document.getElementById("debugButton").textContent =
    debugEnabled ? "Debug: On (D)" : "Debug: Off (D)";
}

// --------------------------------------------------
// GAME STATUS
// --------------------------------------------------

function updateGameStatus() {
  const distance = ship.pos.distanceTo(TARGET_POSITION);

  closestDistance = Math.min(closestDistance, distance);

  document.getElementById("scoreDisplay").textContent =
    `Closest distance: ${closestDistance.toFixed(3)} units`;

  if (distance < TARGET_RADIUS) {
    document.getElementById("gameMessage").textContent =
      "Target reached! Great shot!";
  }

  if (ship.pos.length() < PLANET_RADIUS + SHIP_RADIUS) {
    document.getElementById("gameMessage").textContent =
      "The spacecraft hit the planet. Press Reset to try again.";
  }
}

// --------------------------------------------------
// DEBUG HUD
// --------------------------------------------------

function updateDebug() {
  if (!debugEnabled) return;

  const drift = calculateEnergyDrift();

  document.getElementById("energyReadout").textContent =
    `Total energy: ${calculateEnergy().toFixed(6)}`;

  const driftElement = document.getElementById("driftReadout");

  driftElement.textContent =
    `Energy drift: ${drift.toFixed(6)}%`;

  driftElement.style.color =
    drift > ENERGY_TOLERANCE ? "#ef4444" : "#22c55e";

  document.getElementById("momentumReadout").textContent =
    `Momentum: ${calculateMomentum().toFixed(6)}`;

  document.getElementById("bodyCountReadout").textContent =
    `Body count: ${world.bodies.length}`;

  document.getElementById("contactsReadout").textContent =
    `Contacts resolved: ${contactsThisStep}`;

  document.getElementById("speedReadout").textContent =
    `Maximum speed: ${ship.vel.length().toFixed(6)}`;

  document.getElementById("fpsReadout").textContent =
    `FPS: ${fps.toFixed(1)}`;
}

// --------------------------------------------------
// DRAWING
// --------------------------------------------------


function drawScaleBar() {
  const barLength = 5 * camera.scale;
  const x = canvas.width - barLength - 30;
  const y = canvas.height - 35;

  ctx.save();

  ctx.strokeStyle = "#ffffff";
  ctx.fillStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.font = "13px Arial";

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + barLength, y);
  ctx.moveTo(x, y - 5);
  ctx.lineTo(x, y + 5);
  ctx.moveTo(x + barLength, y - 5);
  ctx.lineTo(x + barLength, y + 5);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillText("5 simulation units", x + barLength / 2, y - 10);

  ctx.restore();
}
function drawTarget() {
  const screen = camera.toScreen(TARGET_POSITION);

  ctx.beginPath();
  ctx.arc(
    screen.x,
    screen.y,
    TARGET_RADIUS * camera.scale,
    0,
    Math.PI * 2
  );

  ctx.strokeStyle = "#22c55e";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(screen.x, screen.y, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#22c55e";
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "15px Arial";
  ctx.fillText("TARGET", screen.x - 28, screen.y - 30);
}

function drawPlanet() {
  const screen = camera.toScreen(new Vec2(0, 0));

  const gradient = ctx.createRadialGradient(
    screen.x - 15,
    screen.y - 15,
    5,
    screen.x,
    screen.y,
    PLANET_RADIUS * camera.scale
  );

  gradient.addColorStop(0, "#93c5fd");
  gradient.addColorStop(1, "#1d4ed8");

  ctx.beginPath();
  ctx.arc(
    screen.x,
    screen.y,
    PLANET_RADIUS * camera.scale,
    0,
    Math.PI * 2
  );

  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.strokeStyle = "#bfdbfe";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawPredictedPath() {
  if (launched) return;

  const points = predictTrajectory();

  if (points.length < 2) return;

  ctx.beginPath();

  const first = camera.toScreen(points[0]);
  ctx.moveTo(first.x, first.y);

  for (let i = 1; i < points.length; i++) {
    const screen = camera.toScreen(points[i]);
    ctx.lineTo(screen.x, screen.y);
  }

  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function draw() {
  renderer.render(world);

  drawTarget();
  drawPlanet();
  drawPredictedPath();
  drawScaleBar();

  if (dragging && dragPosition) {
    renderer.setSlingshotPreview({
      start: ship.pos,
      current: dragPosition
    });
    renderer.drawSlingshotPreview();
  } else {
    renderer.setSlingshotPreview(null);
  }

  if (!launched) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "14px Arial";
    ctx.fillText(
      "Yellow dotted line = predicted path",
      15,
      canvas.height - 20
    );
  }
}

// --------------------------------------------------
// FIXED-TIMESTEP ANIMATION LOOP
// --------------------------------------------------

function animate(timestamp) {
  if (!previousTime) previousTime = timestamp;

  let frameTime = (timestamp - previousTime) / 1000;
  previousTime = timestamp;

  frameTime = Math.min(frameTime, MAX_FRAME_TIME);

  accumulator += frameTime;

  frameCounter++;
  fpsTimer += frameTime;

  if (fpsTimer >= 1) {
    fps = frameCounter / fpsTimer;
    frameCounter = 0;
    fpsTimer = 0;
  }

  while (accumulator >= FIXED_DT) {
    if (launched) {
      world.step(FIXED_DT);
      updateGameStatus();
    }

    accumulator -= FIXED_DT;
  }

  updateDebug();
  draw();

  requestAnimationFrame(animate);
}

// --------------------------------------------------
// START GAME
// --------------------------------------------------

createGame();
requestAnimationFrame(animate);
