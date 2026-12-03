
class Renderer {
  constructor(canvas, camera) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.camera = camera;

    // Lab 10 visual options.
    this.visuals = {
      trails: false,
      velocityVectors: false,
      forceVectors: false
    };

    // Store recent positions for motion trails.
    this.trails = new Map();
    this.maxTrailLength = 100;
  }

  setVisuals(options) {
    this.visuals = {
      ...this.visuals,
      ...options
    };
  }

  render(world) {
    const ctx = this.ctx;
    const canvas = this.canvas;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw the world boundaries.
    const bottomLeft = this.camera.toScreen({
      x: world.bounds.left,
      y: world.bounds.bottom
    });

    const topRight = this.camera.toScreen({
      x: world.bounds.right,
      y: world.bounds.top
    });

    ctx.strokeStyle = "#333333";
    ctx.lineWidth = 2;

    ctx.strokeRect(
      bottomLeft.x,
      topRight.y,
      topRight.x - bottomLeft.x,
      bottomLeft.y - topRight.y
    );

    // Update and draw motion trails.
    for (const body of world.bodies) {
      if (!this.trails.has(body.id)) {
        this.trails.set(body.id, []);
      }

      const trail = this.trails.get(body.id);

      trail.push({
        x: body.pos.x,
        y: body.pos.y
      });

      if (trail.length > this.maxTrailLength) {
        trail.shift();
      }

      if (this.visuals.trails && trail.length > 1) {
        ctx.beginPath();

        const first = this.camera.toScreen(trail[0]);
        ctx.moveTo(first.x, first.y);

        for (let i = 1; i < trail.length; i++) {
          const point = this.camera.toScreen(trail[i]);
          ctx.lineTo(point.x, point.y);
        }

        ctx.strokeStyle = "#999999";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Draw velocity and force vectors.
    for (const body of world.bodies) {
      const position = this.camera.toScreen(body.pos);

      if (this.visuals.velocityVectors && !body.isStatic) {
        const velocityEnd = this.camera.toScreen({
          x: body.pos.x + body.vel.x * 0.2,
          y: body.pos.y + body.vel.y * 0.2
        });

        this.drawVector(
          position,
          velocityEnd,
          "#008000"
        );
      }

      if (this.visuals.forceVectors && !body.isStatic) {
        const forceEnd = this.camera.toScreen({
          x: body.pos.x + body.force.x * 0.02,
          y: body.pos.y + body.force.y * 0.02
        });

        this.drawVector(
          position,
          forceEnd,
          "#cc5500"
        );
      }
    }

    // Draw each body.
    for (const body of world.bodies) {
      const p = this.camera.toScreen(body.pos);

      ctx.beginPath();
      ctx.arc(
        p.x,
        p.y,
        body.radius * this.camera.scale,
        0,
        Math.PI * 2
      );

      ctx.fillStyle = body.isStatic ? "#777777" : "#4169e1";
      ctx.fill();

      ctx.strokeStyle = "#222222";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  drawVector(start, end, color) {
    const ctx = this.ctx;

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Arrowhead.
    const angle = Math.atan2(
      end.y - start.y,
      end.x - start.x
    );

    const arrowSize = 8;

    ctx.beginPath();
    ctx.moveTo(end.x, end.y);
    ctx.lineTo(
      end.x - arrowSize * Math.cos(angle - Math.PI / 6),
      end.y - arrowSize * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      end.x - arrowSize * Math.cos(angle + Math.PI / 6),
      end.y - arrowSize * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();

    ctx.fillStyle = color;
    ctx.fill();
  }
}

export { Renderer };
