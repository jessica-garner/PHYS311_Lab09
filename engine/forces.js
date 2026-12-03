
import { Vec2 } from "./vec2.js";

class Gravity {
  constructor(acceleration = new Vec2(0, -9.8)) {
    this.acceleration = acceleration.clone();
  }

  apply(world) {
    for (const body of world.bodies) {
      if (body.isStatic) continue;

      body.force.addTo(
        this.acceleration.mul(body.mass)
      );
    }
  }
}

class Drag {
  constructor(coefficient = 0.1) {
    this.coefficient = coefficient;
  }

  apply(world) {
    for (const body of world.bodies) {
      if (body.isStatic) continue;

      body.force.addTo(
        body.vel.mul(-this.coefficient)
      );
    }
  }
}

class Spring {
  constructor(
    bodyA,
    bodyB,
    stiffness = 10,
    restLength = 2,
    damping = 0.5
  ) {
    this.bodyA = bodyA;
    this.bodyB = bodyB;
    this.stiffness = stiffness;
    this.restLength = restLength;
    this.damping = damping;
  }

  apply() {
    const dx = this.bodyB.pos.x - this.bodyA.pos.x;
    const dy = this.bodyB.pos.y - this.bodyA.pos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) return;

    const nx = dx / distance;
    const ny = dy / distance;

    const stretch = distance - this.restLength;

    const relativeVx = this.bodyB.vel.x - this.bodyA.vel.x;
    const relativeVy = this.bodyB.vel.y - this.bodyA.vel.y;

    const dampingForce =
      this.damping * (relativeVx * nx + relativeVy * ny);

    const forceMagnitude =
      this.stiffness * stretch + dampingForce;

    const fx = forceMagnitude * nx;
    const fy = forceMagnitude * ny;

    if (!this.bodyA.isStatic) {
      this.bodyA.force.x += fx;
      this.bodyA.force.y += fy;
    }

    if (!this.bodyB.isStatic) {
      this.bodyB.force.x -= fx;
      this.bodyB.force.y -= fy;
    }
  }
}

class MouseSpring {
  constructor(body, target, stiffness = 80, damping = 12) {
    this.body = body;
    this.target = new Vec2(target.x, target.y);
    this.stiffness = stiffness;
    this.damping = damping;
  }

  setTarget(target) {
    this.target.x = target.x;
    this.target.y = target.y;
  }

  apply() {
    if (this.body.isStatic) return;

    const dx = this.target.x - this.body.pos.x;
    const dy = this.target.y - this.body.pos.y;

    const fx =
      this.stiffness * dx - this.damping * this.body.vel.x;

    const fy =
      this.stiffness * dy - this.damping * this.body.vel.y;

    this.body.force.x += fx;
    this.body.force.y += fy;
  }
}

class NewtonGravity {
  constructor(G = 1) {
    this.G = G;
  }

  apply(world) {
    for (let i = 0; i < world.bodies.length; i++) {
      for (let j = i + 1; j < world.bodies.length; j++) {
        const bodyA = world.bodies[i];
        const bodyB = world.bodies[j];

        const dx = bodyB.pos.x - bodyA.pos.x;
        const dy = bodyB.pos.y - bodyA.pos.y;

        const distanceSquared = dx * dx + dy * dy;

        if (distanceSquared === 0) continue;

        const distance = Math.sqrt(distanceSquared);

        const forceMagnitude =
          this.G * bodyA.mass * bodyB.mass / distanceSquared;

        const fx = forceMagnitude * dx / distance;
        const fy = forceMagnitude * dy / distance;

        if (!bodyA.isStatic) {
          bodyA.force.x += fx;
          bodyA.force.y += fy;
        }

        if (!bodyB.isStatic) {
          bodyB.force.x -= fx;
          bodyB.force.y -= fy;
        }
      }
    }
  }
}

export {
  Gravity,
  Drag,
  Spring,
  MouseSpring,
  NewtonGravity
};
