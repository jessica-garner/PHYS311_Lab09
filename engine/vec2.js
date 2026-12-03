
class Vec2 {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  clone() {
    return new Vec2(this.x, this.y);
  }

  set(x, y) {
    this.x = x;
    this.y = y;
    return this;
  }

  add(vector) {
    return new Vec2(
      this.x + vector.x,
      this.y + vector.y
    );
  }

  addTo(vector) {
    this.x += vector.x;
    this.y += vector.y;
    return this;
  }

  sub(vector) {
    return new Vec2(
      this.x - vector.x,
      this.y - vector.y
    );
  }

  subFrom(vector) {
    this.x -= vector.x;
    this.y -= vector.y;
    return this;
  }

  mul(scalar) {
    return new Vec2(
      this.x * scalar,
      this.y * scalar
    );
  }

  scale(scalar) {
    this.x *= scalar;
    this.y *= scalar;
    return this;
  }

  div(scalar) {
    if (scalar === 0) {
      throw new Error("Cannot divide a vector by zero.");
    }

    return new Vec2(
      this.x / scalar,
      this.y / scalar
    );
  }

  addScaled(vector, scalar) {
    this.x += vector.x * scalar;
    this.y += vector.y * scalar;
    return this;
  }

  dot(vector) {
    return this.x * vector.x + this.y * vector.y;
  }

  lengthSq() {
    return this.x * this.x + this.y * this.y;
  }

  length() {
    return Math.sqrt(this.lengthSq());
  }

  normalize() {
    const magnitude = this.length();

    if (magnitude === 0) {
      return new Vec2(0, 0);
    }

    return this.div(magnitude);
  }

  distanceTo(vector) {
    const dx = this.x - vector.x;
    const dy = this.y - vector.y;

    return Math.sqrt(dx * dx + dy * dy);
  }

  distanceToSq(vector) {
    const dx = this.x - vector.x;
    const dy = this.y - vector.y;

    return dx * dx + dy * dy;
  }

  negate() {
    return new Vec2(-this.x, -this.y);
  }
}

export { Vec2 };
