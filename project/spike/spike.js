
// Orbital Golf Risk Spike
// Tests predicted spacecraft motion against
//more accurate gravitational simulation.

const MU = 20;
const DT = 1 / 240;
const FINE_DT = 1 / 960;
const TOTAL_TIME = 5;
const TOLERANCE = 0.01;

const initialState = {
  x: 8,
  y: 0,
  vx: 0,
  vy: 1.8
};

function acceleration(x, y) {
  const rSquared = x * x + y * y;
  const r = Math.sqrt(rSquared);

  return {
    ax: -MU * x / (rSquared * r),
    ay: -MU * y / (rSquared * r)
  };
}

function verletStep(state, dt) {
  const oldA = acceleration(state.x, state.y);

  const newX =
    state.x + state.vx * dt + 0.5 * oldA.ax * dt * dt;

  const newY =
    state.y + state.vy * dt + 0.5 * oldA.ay * dt * dt;

  const newA = acceleration(newX, newY);

  state.vx += 0.5 * (oldA.ax + newA.ax) * dt;
  state.vy += 0.5 * (oldA.ay + newA.ay) * dt;

  state.x = newX;
  state.y = newY;
}

function copyState(state) {
  return { ...state };
}

function energy(state) {
  const speedSquared =
    state.vx ** 2 + state.vy ** 2;

  const radius = Math.sqrt(
    state.x ** 2 + state.y ** 2
  );

  return 0.5 * speedSquared - MU / radius;
}

function predictTrajectory(startState) {
  const state = copyState(startState);
  const points = [copyState(state)];

  const steps = Math.round(TOTAL_TIME / DT);

  for (let i = 0; i < steps; i++) {
    verletStep(state, DT);
    points.push(copyState(state));
  }

  return points;
}

function compareTrajectory(predictedPoints) {
  const actual = copyState(initialState);

  const stepsPerPredictionStep =
    Math.round(DT / FINE_DT);

  const totalSteps =
    Math.round(TOTAL_TIME / FINE_DT);

  let maximumError = 0;

  for (let i = 1; i <= totalSteps; i++) {
    verletStep(actual, FINE_DT);

    if (i % stepsPerPredictionStep === 0) {
      const predicted =
        predictedPoints[i / stepsPerPredictionStep];

      const dx = actual.x - predicted.x;
      const dy = actual.y - predicted.y;

      const error = Math.sqrt(dx * dx + dy * dy);

      maximumError = Math.max(maximumError, error);
    }
  }

  return { maximumError, finalState: actual };
}

const predictedPoints = predictTrajectory(initialState);
const result = compareTrajectory(predictedPoints);

const initialEnergy = energy(initialState);
const finalEnergy = energy(result.finalState);

const energyDrift =
  Math.abs((finalEnergy - initialEnergy) / initialEnergy);

const predictionPassed = result.maximumError < TOLERANCE;
const energyPassed = energyDrift < 0.01;

document.getElementById("results").textContent = `
ORBITAL GOLF RISK SPIKE

Simulation duration: ${TOTAL_TIME} seconds

PREDICTION TEST
Maximum position difference:
${result.maximumError.toFixed(8)} simulation units

Allowed difference: ${TOLERANCE}

Result: ${predictionPassed ? "PASS" : "FAIL"}

ENERGY TEST
Initial energy: ${initialEnergy.toFixed(8)}
Final energy: ${finalEnergy.toFixed(8)}

Relative energy drift:
${(energyDrift * 100).toFixed(6)}%

Allowed drift: 1%

Result: ${energyPassed ? "PASS" : "FAIL"}

FINAL SPACECRAFT POSITION
x = ${result.finalState.x.toFixed(6)}
y = ${result.finalState.y.toFixed(6)}
`;

console.log("Risk spike complete.");
