
import { resolveCollisions } from "./collisions.js";

class World {
  constructor({
    bounds = {
      left: -20,
      right: 20,
      bottom: -12,
      top: 12
    },
    integrator
  } = {}) {
    this.bodies = [];
    this.forces = [];
    this.integrator = integrator;
    this.bounds = bounds;
    this.time = 0;
    this.stepCount = 0;
  }

  addBody(body) {
    this.bodies.push(body);
    return body;
  }

  addForce(force) {
    this.forces.push(force);
    return force;
  }

  removeForce(force) {
    this.forces = this.forces.filter(
      existingForce => existingForce !== force
    );
  }

  clearForces() {
    for (const body of this.bodies) {
      body.clearForce();
    }
  }

  applyForces() {
    for (const force of this.forces) {
      force.apply(this);
    }
  }

  step(dt) {
    if (!Number.isFinite(dt) || dt <= 0) {
      throw new Error("The timestep must be a positive number.");
    }

    if (!this.integrator) {
      throw new Error("No integration method has been selected.");
    }

    // Reset forces before calculating the next physics step.
    this.clearForces();

    // Apply gravity, springs, drag, and other forces.
    this.applyForces();

    // Advance all moving bodies by one timestep.
    this.integrator.step(this, dt);

    // Resolve collisions after the positions have been updated.
    resolveCollisions(this);

    this.time += dt;
    this.stepCount++;
  }

  resetTime() {
    this.time = 0;
    this.stepCount = 0;
  }
}

export { World };
