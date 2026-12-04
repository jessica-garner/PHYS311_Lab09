const MU = 30;
const DT = 1 / 240;
const TOTAL_TIME = 60;

function accelerationAt(x, y) {
  const r = Math.sqrt(x * x + y * y);
  const factor = -MU / (r * r * r);

  return {
    x: factor * x,
    y: factor * y
  };
}

function runAccelerationTest() {
  const x = 3;
  const y = 4;
  const r = Math.sqrt(x * x + y * y);

  const expected = {
    x: -MU * x / (r * r * r),
    y: -MU * y / (r * r * r)
  };

  const measured = accelerationAt(x, y);

  const error = Math.sqrt(
    (measured.x - expected.x) ** 2 +
    (measured.y - expected.y) ** 2
  );

  const expectedMagnitude = Math.sqrt(
    expected.x ** 2 + expected.y ** 2
  );

  const percentError =
    expectedMagnitude === 0 ? 0 :
    error / expectedMagnitude * 100;

  return {
    percentError,
    passed: percentError < 0.1
  };
}

function runEnergyTest() {
  const radius = 10;

  let x = radius;
  let y = 0;
  let vx = 0;
  let vy = Math.sqrt(MU / radius);

  function energy() {
    const r = Math.sqrt(x * x + y * y);
    return 0.5 * (vx * vx + vy * vy) - MU / r;
  }

  const initialEnergy = energy();
  const steps = Math.round(TOTAL_TIME / DT);

  for (let i = 0; i < steps; i++) {
    const oldAcceleration = accelerationAt(x, y);

    const newX =
      x + vx * DT + 0.5 * oldAcceleration.x * DT * DT;
    const newY =
      y + vy * DT + 0.5 * oldAcceleration.y * DT * DT;

    const newAcceleration = accelerationAt(newX, newY);

    vx += 0.5 * (oldAcceleration.x + newAcceleration.x) * DT;
    vy += 0.5 * (oldAcceleration.y + newAcceleration.y) * DT;

    x = newX;
    y = newY;
  }

  const finalEnergy = energy();

  const drift =
    Math.abs((finalEnergy - initialEnergy) / initialEnergy) * 100;

  return {
    initialEnergy,
    finalEnergy,
    drift,
    passed: drift < 1
  };
}

const acceleration = runAccelerationTest();
const energy = runEnergyTest();

const output = [
  "TEST 1: GRAVITATIONAL ACCELERATION",
  `Relative error: ${acceleration.percentError.toFixed(8)}%`,
  `Tolerance: less than 0.1%`,
  `Result: ${acceleration.passed ? "PASS" : "FAIL"}`,
  "",
  "TEST 2: ENERGY CONSERVATION",
  `Time simulated: ${TOTAL_TIME} seconds`,
  `Time step: ${DT}`,
  `Initial energy: ${energy.initialEnergy.toFixed(12)}`,
  `Final energy: ${energy.finalEnergy.toFixed(12)}`,
  `Energy drift: ${energy.drift.toFixed(8)}%`,
  `Tolerance: less than 1%`,
  `Result: ${energy.passed ? "PASS" : "FAIL"}`,
  "",
  "These tests use a circular orbit and the same inverse-square",
  "gravity equation and Velocity Verlet update used by the project."
];

document.getElementById("results").textContent = output.join("\n");
