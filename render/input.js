
import { setupPointerInput } from "./input.js";


function eventToWorld(event, canvas, camera) {
  const rect = canvas.getBoundingClientRect();

  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);

  return camera.toWorld(px, py);
}

function bodyAt(world, position) {
  for (let i = world.bodies.length - 1; i >= 0; i--) {
    const body = world.bodies[i];

    if (body.isStatic) continue;

    const dx = body.pos.x - position.x;
    const dy = body.pos.y - position.y;

    const pickRadius = Math.max(body.radius, 0.25);

    if (dx * dx + dy * dy <= pickRadius * pickRadius) {
      return body;
    }
  }

  return null;
}

class MouseSpring {
  constructor(body, target, stiffness = 80, damping = 12) {
    this.body = body;
    this.target = target;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  apply(world) {
    const dx = this.target.x - this.body.pos.x;
    const dy = this.target.y - this.body.pos.y;

    const fx = this.stiffness * dx - this.damping * this.body.vel.x;
    const fy = this.stiffness * dy - this.damping * this.body.vel.y;

    this.body.force.x += fx;
    this.body.force.y += fy;
  }
}

function setupPointerInput(canvas, camera, getWorld) {
  let selectedBody = null;
  let mouseSpring = null;
  let pointerPosition = { x: 0, y: 0 };

  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();

    const world = getWorld();
    pointerPosition = eventToWorld(event, canvas, camera);

    selectedBody = bodyAt(world, pointerPosition);

    if (selectedBody) {
      mouseSpring = new MouseSpring(selectedBody, pointerPosition);
      world.addForce(mouseSpring);
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    pointerPosition = eventToWorld(event, canvas, camera);

    if (mouseSpring) {
      mouseSpring.target.x = pointerPosition.x;
      mouseSpring.target.y = pointerPosition.y;
    }
  });

  function releasePointer() {
    if (!mouseSpring) return;

    const world = getWorld();
    world.forces = world.forces.filter(force => force !== mouseSpring);

    mouseSpring = null;
    selectedBody = null;
  }

  canvas.addEventListener("pointerup", releasePointer);
  canvas.addEventListener("pointercancel", releasePointer);

  return {
    get pointerPosition() {
      return pointerPosition;
    },

    get selectedBody() {
      return selectedBody;
    }
  };
}

export { eventToWorld, bodyAt, MouseSpring, setupPointerInput };
