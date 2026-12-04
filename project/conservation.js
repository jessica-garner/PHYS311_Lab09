
import { Vec2 } from "../engine/vec2.js";
import { Body } from "../engine/body.js";
import { World } from "../engine/world.js";
import {
  VelocityVerlet,
  EulerCromer
} from "../engine/integrators.js";

const MU = 30;
const G = 1;
const PLANET_RADIUS = 2.2;
const SHIP_RADIUS = 0.3;
const DT = 1 / 240;
const DURATION = 60;

function makeCentralGravity() {
  return {
    apply(world) {
      for (const body of world.bodies) {
        if (body.isStatic) continue;

        const dx = -body.pos.x;
        const dy = -body.pos.y;
        const r2 = dx * dx + dy * dy;
        const r = Math.sqrt(r2);

        if (r < PLANET_RADIUS + body.radius) continue;

        const factor = MU * body.mass / (r2 * r);

        body.force.addTo(
          new Vec2(factor * dx, factor * dy)
        );
      }
    }
  };
}

function makeOrbit(integrator, radius, speed, dt, duration) {
  const world = new World({
    bounds: {
      left: -1000,
      right: 1000,
      bottom: -1000,
      top: 1000
    },
    integrator
  });

  const planet = new Body({
    pos: new Vec2(0, 0),
    vel: new Vec2(0, 0),
    mass: 1000,
    radius: PLANET_RADIUS,
    isStatic: true
  });

  const ship = new Body({
    pos: new Vec2(radius, 0),
    vel: new Vec2(0, speed),
    mass: 1,
    radius: SHIP_RADIUS,
    restitution: 1
  });

  world.addBody(planet);
  world.addBody(ship);
  world.addForce(makeCentralGravity());

  const initialEnergy =
    0.5 * ship.mass * ship.vel.lengthSq() -
    MU * ship.mass / ship.pos.length();

  const initialAngularMomentum =
    ship.pos.x * ship.vel.y -
    ship.pos.y * ship.vel.x;

  const steps = Math.round(duration / dt);

  for (let i = 0; i < steps; i++) {
    world.step(dt);
  }

  const finalEnergy =
    0.5 * ship.mass * ship.vel.lengthSq() -
    MU * ship.mass / ship.pos.length();

  const finalAngularMomentum =
    ship.pos.x * ship.vel.y -
    ship.pos.y * ship.vel.x;

  return {
    dt,
    steps,
    initialEnergy,
    finalEnergy,
    energyDriftPercent:
      Math.abs((finalEnergy - initialEnergy) / initialEnergy) * 100,
    initialAngularMomentum,
    finalAngularMomentum,
    angularMomentumDriftPercent:
      Math.abs(
        (finalAngularMomentum - initialAngularMomentum) /
        initialAngularMomentum
      ) * 100,
    finalRadius: ship.pos.length(),
    finalSpeed: ship.vel.length()
  };
}

// TEST 1: Standard circular orbit with Velocity Verlet.
const circularSpeed = Math.sqrt(MU / 10);

const standard = makeOrbit(
  new VelocityVerlet(),
  10,
  circularSpeed,
  DT,
  DURATION
);

// TEST 2: Same orbit and duration using Euler-Cromer.
const eulerCromer = makeOrbit(
  new EulerCromer(),
  10,
  circularSpeed,
  DT,
  DURATION
);

// TEST 3: High-speed, close-approach stress case.
const stress = makeOrbit(
  new VelocityVerlet(),
  3,
  4,
  1 / 60,
  DURATION
);

// TEST 4: Isolated two-body system for momentum conservation.
function runMomentumTest() {
  const world = new World({
    bounds: {
      left: -1000,
      right: 1000,
      bottom: -1000,
      top: 1000
    },
    integrator: new VelocityVerlet()
  });

  const first = new Body({
    pos: new Vec2(-5, 0),
    vel: new Vec2(0.3, 0.15),
    mass: 1,
    radius: 0.2
  });

  const second = new Body({
    pos: new Vec2(5, 0),
    vel: new Vec2(0.3, -0.15),
    mass: 1,
    radius: 0.2
  });

  world.addBody(first);
  world.addBody(second);

  const mutualGravity = {
    apply(currentWorld) {
      const a = currentWorld.bodies[0];
      const b = currentWorld.bodies[1];

      const dx = b.pos.x - a.pos.x;
      const dy = b.pos.y - a.pos.y;
      const r2 = dx * dx + dy * dy;
      const r = Math.sqrt(r2);

      const factor = G * a.mass * b.mass / (r2 * r);

      const force = new Vec2(
        factor * dx,
        factor * dy
      );

      a.force.addTo(force);
      b.force.subFrom(force);
    }
  };

  world.addForce(mutualGravity);

  function totalMomentum() {
    return {
      x: first.mass * first.vel.x + second.mass * second.vel.x,
      y: first.mass * first.vel.y + second.mass * second.vel.y
    };
  }

  const initial = totalMomentum();
  const initialMagnitude = Math.hypot(initial.x, initial.y);

  const steps = Math.round(DURATION / DT);

  for (let i = 0; i < steps; i++) {
    world.step(DT);
  }

  const final = totalMomentum();
  const change = Math.hypot(
    final.x - initial.x,
    final.y - initial.y
  );

  return {
    initialX: initial.x,
    initialY: initial.y,
    finalX: final.x,
    finalY: final.y,
    absoluteMomentumChange: change,
    relativeMomentumChange:
      change / initialMagnitude,
    steps,
    dt: DT,
    duration: DURATION
  };
}

const momentum = runMomentumTest();

console.log("B2 CONSERVATION TEST RESULTS");
console.log("Standard circular orbit — Velocity Verlet");
console.table(standard);

console.log("Integrator comparison");
console.table([
  {
    integrator: "Velocity Verlet",
    energyDriftPercent: standard.energyDriftPercent,
    angularMomentumDriftPercent:
      standard.angularMomentumDriftPercent
  },
  {
    integrator: "Euler-Cromer",
    energyDriftPercent: eulerCromer.energyDriftPercent,
    angularMomentumDriftPercent:
      eulerCromer.angularMomentumDriftPercent
  }
]);

console.log("Isolated two-body momentum test");
console.table(momentum);

console.log("High-speed close-approach stress test");
console.table(stress);

document.getElementById("status").textContent = [
  "B2 CONSERVATION TESTS FINISHED",
  "",
  "Standard circular orbit — Velocity Verlet",
  `Duration: ${DURATION} seconds`,
  `Timestep: ${DT}`,
  `Steps: ${standard.steps}`,
  `Energy drift: ${standard.energyDriftPercent.toExponential(6)}%`,
  `Angular momentum drift: ${standard.angularMomentumDriftPercent.toExponential(6)}%`,
  "",
  "Euler-Cromer comparison",
  `Energy drift: ${eulerCromer.energyDriftPercent.toExponential(6)}%`,
  `Angular momentum drift: ${eulerCromer.angularMomentumDriftPercent.toExponential(6)}%`,
  "",
  "Isolated two-body momentum test",
  `Relative momentum change: ${momentum.relativeMomentumChange.toExponential(6)}`,
  `Absolute momentum change: ${momentum.absoluteMomentumChange.toExponential(6)}`,
  "",
  "High-speed close-approach stress test",
  `Energy drift: ${stress.energyDriftPercent.toExponential(6)}%`,
  `Angular momentum drift: ${stress.angularMomentumDriftPercent.toExponential(6)}%`,
  `Final radius: ${stress.finalRadius.toFixed(6)}`,
  `Final speed: ${stress.finalSpeed.toFixed(6)}`,
  "",
  "Open the browser developer console for all test values."
].join("\n");
