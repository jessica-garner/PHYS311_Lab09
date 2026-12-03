
import { Vec2 } from "./vec2.js";

let nextId = 0;

class Body {
  constructor({
    pos = new Vec2(0, 0),
    vel = new Vec2(0, 0),
    mass = 1,
    radius = 0.5,
    isStatic = false,
    restitution = 1
  } = {}) {
    this.id = nextId++;

    this.pos = pos.clone();
    this.vel = vel.clone();
    this.acc = new Vec2(0, 0);
    this.force = new Vec2(0, 0);

    this.mass = mass;
    this.radius = radius;
    this.isStatic = isStatic;
    this.restitution = restitution;
  }

  get invMass() {
    if (this.isStatic || this.mass <= 0) {
      return 0;
    }

    return 1 / this.mass;
  }

  clearForce() {
    this.force.set(0, 0);
  }

  kineticEnergy() {
    if (this.isStatic) return 0;

    return 0.5 * this.mass * this.vel.lengthSq();
  }

  momentum() {
    if (this.isStatic) {
      return new Vec2(0, 0);
    }

    return this.vel.mul(this.mass);
  }
}

export { Body };
