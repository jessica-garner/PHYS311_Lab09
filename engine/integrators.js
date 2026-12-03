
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

    for (const body of world.bodies) {
      if (body.isStatic) continue;

      const oldAcc = body.force.mul(body.invMass);
      oldAccelerations.set(body, oldAcc);

      body.pos.addScaled(body.vel, dt);
      body.pos.addScaled(oldAcc, 0.5 * dt * dt);
    }

    for (const body of world.bodies) {
      body.clearForce();
    }

    for (const force of world.forces) {
      force.apply(world);
    }

    for (const body of world.bodies) {
      if (body.isStatic) continue;

      const oldAcc = oldAccelerations.get(body);
      const newAcc = body.force.mul(body.invMass);

      body.vel.addScaled(oldAcc.add(newAcc), 0.5 * dt);
      body.acc = newAcc.clone();
    }
  }
}

export { Euler, EulerCromer, VelocityVerlet };
