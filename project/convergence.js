
import { Vec2 } from "../engine/vec2.js";
import { Body } from "../engine/body.js";
import { World } from "../engine/world.js";
import { VelocityVerlet } from "../engine/integrators.js";

const MU = 30;
const PLANET_RADIUS = 2.2;
const SHIP_RADIUS = 0.3;
const TOTAL_TIME = 60;

// The same inverse-square gravitational model used by Orbital Golf.
const gravity = {
  apply(world) {
    for (const body of world.bodies) {
      if (body.isStatic) continue;

      const dx = -body.pos.x;
      const dy = -body.pos.y;
      const distanceSquared = dx * dx + dy * dy;
      const distance = Math.sqrt(distanceSquared);

      if (distance < PLANET_RADIUS + body.radius) continue;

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

function runSimulation(dt) {
  const world = new World({
    bounds: {
      left: -25,
      right: 25,
      bottom: -15,
      top: 15
    },
    integrator: new VelocityVerlet()
  });

  const planet = new Body({
    pos: new Vec2(0, 0),
    vel: new Vec2(0, 0),
    mass: 1000,
    radius: PLANET_RADIUS,
    isStatic: true
  });

  const orbitalRadius = 10;

  const ship = new Body({
    pos: new Vec2(orbitalRadius, 0),
    vel: new Vec2(0, Math.sqrt(MU / orbitalRadius)),
    mass: 1,
    radius: SHIP_RADIUS,
    restitution: 1
  });

  world.addBody(planet);
  world.addBody(ship);
  world.addForce(gravity);

  const steps = Math.round(TOTAL_TIME / dt);

  for (let i = 0; i < steps; i++) {
    world.step(dt);
  }

  return {
    dt,
    steps,
    x: ship.pos.x,
    y: ship.pos.y,
    radius: ship.pos.length()
  };
}

const timeSteps = [
  1 / 60,
  1 / 120,
  1 / 240,
  1 / 480,
  1 / 960,
  1 / 1920
];

const results = timeSteps.map(runSimulation);
const finest = results[results.length - 1];

const rows = results.map((result, index) => {
  const error = Math.hypot(
    result.x - finest.x,
    result.y - finest.y
  );

  let ratio = "N/A";
  let order = "N/A";

  if (index > 0 && error > 0) {
    const previousError = rowsPlaceholder(index);
    ratio = (previousError / error).toFixed(4);
    order = Math.log2(previousError / error).toFixed(4);
  }

  return {
    dt: result.dt.toFixed(7),
    steps: result.steps,
    finalX: result.x.toFixed(9),
    finalY: result.y.toFixed(9),
    error: error.toExponential(6),
    errorRatio: ratio,
    impliedOrder: order
  };
});

function rowsPlaceholder(index) {
  const previous = results[index - 1];

  return Math.hypot(
    previous.x - finest.x,
    previous.y - finest.y
  );
}

console.table(rows);

const validOrders = rows
  .map(row => Number(row.impliedOrder))
  .filter(value => Number.isFinite(value));

const averageOrder = validOrders.length
  ? validOrders.reduce((sum, value) => sum + value, 0) /
    validOrders.length
  : NaN;

console.log("Total simulated time:", TOTAL_TIME, "seconds");
console.log("Integrator: Velocity Verlet");
console.log("Finest reference timestep: 1/1920 second");
console.log("Average implied order:", averageOrder.toFixed(3));
console.log("Expected order for Velocity Verlet: approximately 2");
