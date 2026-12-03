
import { Vec2 } from "./engine/vec2.js";
import { MouseSpring } from "./engine/forces.js";

function eventToWorld(event, canvas, camera) {
  const rect = canvas.getBoundingClientRect();

  // Convert browser coordinates to the canvas's internal pixel coordinates.
  const pixelX = (event.clientX - rect.left) * (canvas.width / rect.width);
  const pixelY = (event.clientY - rect.top) * (canvas.height / rect.height);

  return camera.toWorld(pixelX, pixelY);
}

function bodyAt(world, position) {
  for (let i = world.bodies.length - 1; i >= 0; i--) {
    const body = world.bodies[i];

    if (body.isStatic) continue;

    const dx = body.pos.x - position.x;
    const dy = body.pos.y - position.y;
    const radius = Math.max(body.radius, 0.25);

    if (dx * dx + dy * dy <= radius * radius) {
      return body;
    }
  }

  return null;
}

function setupPointerInput(canvas, camera, getWorld, options = {}) {
  const {
    onPositionChange = () => {},
    onSlingshotPreview = () => {},
    launchScale = 3
  } = options;

  let pointerPosition = new Vec2(0, 0);
  let selectedBody = null;
  let mouseSpring = null;

  let slingshotBody = null;
  let slingshotStart = null;
  let slingshotCurrent = null;

  let activePointerId = null;
  let dragMode = null;

  function updatePosition(event) {
    pointerPosition = new Vec2(
      ...Object.values(eventToWorld(event, canvas, camera))
    );

    onPositionChange(pointerPosition);
  }

  function removeMouseSpring() {
    if (!mouseSpring) return;

    const world = getWorld();
    world.forces = world.forces.filter(
      force => force !== mouseSpring
    );

    mouseSpring = null;
    selectedBody = null;
  }

  function clearSlingshot() {
    slingshotBody = null;
    slingshotStart = null;
    slingshotCurrent = null;
    onSlingshotPreview(null);
  }

  function releasePointer() {
    if (dragMode === "grab") {
      removeMouseSpring();
    }

    if (dragMode === "slingshot" && slingshotBody) {
      const dx = slingshotStart.x - slingshotCurrent.x;
      const dy = slingshotStart.y - slingshotCurrent.y;

      // Launch velocity is proportional to the pull-back distance.
      slingshotBody.vel.x = dx * launchScale;
      slingshotBody.vel.y = dy * launchScale;

      clearSlingshot();
    }

    dragMode = null;
    activePointerId = null;
  }

  canvas.addEventListener("pointerdown", event => {
    event.preventDefault();

    const world = getWorld();
    updatePosition(event);

    activePointerId = event.pointerId;
    canvas.setPointerCapture(event.pointerId);

    const body = bodyAt(world, pointerPosition);

    if (!body) return;

    // Shift-click a body to use slingshot mode.
    if (event.shiftKey) {
      slingshotBody = body;
      slingshotStart = new Vec2(body.pos.x, body.pos.y);
      slingshotCurrent = new Vec2(
        pointerPosition.x,
        pointerPosition.y
      );

      dragMode = "slingshot";
      onSlingshotPreview({
        start: slingshotStart,
        current: slingshotCurrent,
        body: slingshotBody
      });

      return;
    }

    // Normal click-and-drag uses a spring force.
    selectedBody = body;
    mouseSpring = new MouseSpring(
      selectedBody,
      pointerPosition
    );

    world.addForce(mouseSpring);
    dragMode = "grab";
  });

  canvas.addEventListener("pointermove", event => {
    updatePosition(event);

    if (activePointerId !== null &&
        event.pointerId !== activePointerId) {
      return;
    }

    if (dragMode === "grab" && mouseSpring) {
      mouseSpring.setTarget(pointerPosition);
    }

    if (dragMode === "slingshot" && slingshotBody) {
      slingshotCurrent = new Vec2(
        pointerPosition.x,
        pointerPosition.y
      );

      onSlingshotPreview({
        start: slingshotStart,
        current: slingshotCurrent,
        body: slingshotBody
      });
    }
  });

  canvas.addEventListener("pointerup", releasePointer);
  canvas.addEventListener("pointercancel", releasePointer);
  canvas.addEventListener("lostpointercapture", releasePointer);

  return {
    get pointerPosition() {
      return pointerPosition;
    },

    get selectedBody() {
      return selectedBody;
    },

    get slingshotPreview() {
      if (!slingshotBody) return null;

      return {
        start: slingshotStart,
        current: slingshotCurrent,
        body: slingshotBody
      };
    }
  };
}

export {
  eventToWorld,
  bodyAt,
  setupPointerInput
};
