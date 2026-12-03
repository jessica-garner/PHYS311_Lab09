
class Euler {
  step(world, dt) {
    for (const body of world.bodies) {
      if (body.isStatic) continue;

      const acceleration = body.force.mul(body.invMass);

      body.pos.addScaled(body.vel, dt);
      body.vel.addScaled(acceleration, dt);

      body.acc = acceleration.clone();
    }
  }
}

class EulerCromer {
  step(world, dt) {
    for (const body of world.bodies) {
      if (body.isStatic) continue;

      const acceleration = body.force.mul(body.invMass);

      body.vel.addScaled(acceleration, dt);
      body.pos.addScaled(body.vel, dt);

      body.acc = acceleration.clone();
    }
  }
}

class VelocityVerlet {
  step(world, dt) {
    const oldAccelerations = new Map();

    // Calculate the initial acceleration and update positions.
    for (const body of world.bodies) {
      if (body.isStatic) continue;

      const oldAcceleration = body.force.mul(body.invMass);

      oldAccelerations.set(body, oldAcceleration.clone());

      body.pos.addScaled(body.vel, dt);
      body.pos.addScaled(oldAcceleration, 0.5 * dt * dt);
    }

    // Recalculate forces at the new positions.
    for (const body of world.bodies) {
      body.clearForce();
    }

    for (const force of world.forces) {
      force.apply(world);
    }

    // Use the average of the old and new accelerations.
    for (const body of world.bodies) {
      if (body.isStatic) continue;

      const oldAcceleration = oldAccelerations.get(body);
      const newAcceleration = body.force.mul(body.invMass);

      body.vel.addScaled(
        oldAcceleration.add(newAcceleration),
        0.5 * dt
      );

      body.acc = newAcceleration.clone();
    }
  }
}

export {
  Euler,
  EulerCromer,
  VelocityVerlet
};
