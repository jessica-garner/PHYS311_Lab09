
function resolveCircleCollision(bodyA, bodyB) {
  const dx = bodyB.pos.x - bodyA.pos.x;
  const dy = bodyB.pos.y - bodyA.pos.y;

  const distanceSquared = dx * dx + dy * dy;
  const minimumDistance = bodyA.radius + bodyB.radius;

  if (distanceSquared >= minimumDistance * minimumDistance) {
    return;
  }

  const distance = Math.sqrt(distanceSquared);

  // Calculate the collision normal.
  let normalX;
  let normalY;

  if (distance === 0) {
    normalX = 1;
    normalY = 0;
  } else {
    normalX = dx / distance;
    normalY = dy / distance;
  }

  const inverseMassA = bodyA.invMass;
  const inverseMassB = bodyB.invMass;
  const totalInverseMass = inverseMassA + inverseMassB;

  if (totalInverseMass === 0) return;

  // Separate overlapping bodies.
  const overlap = minimumDistance - distance;
  const correction = overlap / totalInverseMass;

  bodyA.pos.x -= normalX * correction * inverseMassA;
  bodyA.pos.y -= normalY * correction * inverseMassA;

  bodyB.pos.x += normalX * correction * inverseMassB;
  bodyB.pos.y += normalY * correction * inverseMassB;

  // Calculate relative velocity.
  const relativeVelocityX = bodyB.vel.x - bodyA.vel.x;
  const relativeVelocityY = bodyB.vel.y - bodyA.vel.y;

  const velocityAlongNormal =
    relativeVelocityX * normalX +
    relativeVelocityY * normalY;

  // Do not apply an impulse if the bodies are separating.
  if (velocityAlongNormal > 0) return;

  const restitution = Math.min(
    bodyA.restitution,
    bodyB.restitution
  );

  const impulseMagnitude =
    -(1 + restitution) * velocityAlongNormal /
    totalInverseMass;

  const impulseX = impulseMagnitude * normalX;
  const impulseY = impulseMagnitude * normalY;

  if (!bodyA.isStatic) {
    bodyA.vel.x -= impulseX * inverseMassA;
    bodyA.vel.y -= impulseY * inverseMassA;
  }

  if (!bodyB.isStatic) {
    bodyB.vel.x += impulseX * inverseMassB;
    bodyB.vel.y += impulseY * inverseMassB;
  }
}

function resolveWallCollisions(world) {
  const bounds = world.bounds;

  for (const body of world.bodies) {
    if (body.isStatic) continue;

    const radius = body.radius;
    const restitution = body.restitution;

    // Left wall.
    if (body.pos.x - radius < bounds.left) {
      body.pos.x = bounds.left + radius;

      if (body.vel.x < 0) {
        body.vel.x = -body.vel.x * restitution;
      }
    }

    // Right wall.
    if (body.pos.x + radius > bounds.right) {
      body.pos.x = bounds.right - radius;

      if (body.vel.x > 0) {
        body.vel.x = -body.vel.x * restitution;
      }
    }

    // Bottom wall.
    if (body.pos.y - radius < bounds.bottom) {
      body.pos.y = bounds.bottom + radius;

      if (body.vel.y < 0) {
        body.vel.y = -body.vel.y * restitution;
      }
    }

    // Top wall.
    if (body.pos.y + radius > bounds.top) {
      body.pos.y = bounds.top - radius;

      if (body.vel.y > 0) {
        body.vel.y = -body.vel.y * restitution;
      }
    }
  }
}

function resolveCollisions(world) {
  // Check every pair of bodies.
  for (let i = 0; i < world.bodies.length; i++) {
    for (let j = i + 1; j < world.bodies.length; j++) {
      resolveCircleCollision(
        world.bodies[i],
        world.bodies[j]
      );
    }
  }

  // Check collisions with the simulation boundaries.
  resolveWallCollisions(world);
}

export {
  resolveCollisions,
  resolveCircleCollision,
  resolveWallCollisions
};
