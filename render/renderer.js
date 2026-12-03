
class Renderer {
  constructor(canvas, context, camera) {
    this.canvas = canvas;
    this.ctx = context;
    this.camera = camera;

    this.showTrails = true;
    this.showVelocity = true;
    this.showForces = true;
    this.showSpeedColors = true;

    this.trails = new Map();
    this.maxTrailLength = 45;

    this.pointerPosition = null;
    this.slingshotPreview = null;
  }

  setPointerPosition(position) {
    this.pointerPosition = position;
  }

  setSlingshotPreview(preview) {
    this.slingshotPreview = preview;
  }

  clearTrails() {
    this.trails.clear();
  }

  worldToScreen(position) {
    return this.camera.toScreen(position);
  }

  drawLine(start, end, color = "#ffffff", width = 2) {
    const ctx = this.ctx;

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  drawVector(start, vector, color) {
    const end = {
      x: start.x + vector.x,
      y: start.y - vector.y
    };

    this.drawLine(start, end, color, 2);

    const angle = Math.atan2(
      end.y - start.y,
      end.x - start.x
    );

    const headLength = 8;

    this.ctx.beginPath();
    this.ctx.moveTo(end.x, end.y);
    this.ctx.lineTo(
      end.x - headLength * Math.cos(angle - Math.PI / 6),
      end.y - headLength * Math.sin(angle - Math.PI / 6)
    );
    this.ctx.moveTo(end.x, end.y);
    this.ctx.lineTo(
      end.x - headLength * Math.cos(angle + Math.PI / 6),
      end.y - headLength * Math.sin(angle + Math.PI / 6)
    );

    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
  }

  updateTrails(world) {
    for (const body of world.bodies) {
      if (body.isStatic) continue;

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
    }
  }

  drawTrails() {
    if (!this.showTrails) return;

    const ctx = this.ctx;

    for (const trail of this.trails.values()) {
      if (trail.length < 2) continue;

      for (let i = 1; i < trail.length; i++) {
        const start = this.worldToScreen(trail[i - 1]);
        const end = this.worldToScreen(trail[i]);

        ctx.globalAlpha = i / trail.length;
        this.drawLine(start, end, "#7dd3fc", 2);
      }
    }

    ctx.globalAlpha = 1;
  }

  getBodyColor(body) {
    if (!this.showSpeedColors) return "#60a5fa";

    const speed = Math.sqrt(body.vel.lengthSq());
    const normalized = Math.min(speed / 10, 1);

    const red = Math.round(60 + normalized * 195);
    const green = Math.round(160 - normalized * 110);
    const blue = Math.round(255 - normalized * 200);

    return `rgb(${red}, ${green}, ${blue})`;
  }

  drawBodies(world) {
    const ctx = this.ctx;

    for (const body of world.bodies) {
      const screen = this.worldToScreen(body.pos);
      const radius = Math.max(2, body.radius * this.camera.scale);

      ctx.beginPath();
      ctx.arc(screen.x, screen.y, radius, 0, Math.PI * 2);

      ctx.fillStyle = body.isStatic
        ? "#facc15"
        : this.getBodyColor(body);

      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  drawVectors(world) {
    for (const body of world.bodies) {
      if (body.isStatic) continue;

      const screen = this.worldToScreen(body.pos);

      if (this.showVelocity) {
        this.drawVector(
          screen,
          {
            x: body.vel.x * 0.35 * this.camera.scale,
            y: body.vel.y * 0.35 * this.camera.scale
          },
          "#22c55e"
        );
      }

      if (this.showForces) {
        this.drawVector(
          screen,
          {
            x: body.force.x * 0.025 * this.camera.scale,
            y: body.force.y * 0.025 * this.camera.scale
          },
          "#f97316"
        );
      }
    }
  }

  drawWorldBounds(world) {
    const ctx = this.ctx;
    const bounds = world.bounds;

    const topLeft = this.worldToScreen({
      x: bounds.left,
      y: bounds.top
    });

    const bottomRight = this.worldToScreen({
      x: bounds.right,
      y: bounds.bottom
    });

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.strokeRect(
      topLeft.x,
      topLeft.y,
      bottomRight.x - topLeft.x,
      bottomRight.y - topLeft.y
    );
  }

  drawCrosshair() {
    if (!this.pointerPosition) return;

    const ctx = this.ctx;
    const screen = this.worldToScreen(this.pointerPosition);
    const size = 10;

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(screen.x - size, screen.y);
    ctx.lineTo(screen.x + size, screen.y);
    ctx.moveTo(screen.x, screen.y - size);
    ctx.lineTo(screen.x, screen.y + size);
    ctx.stroke();
  }

  drawSlingshotPreview() {
    if (!this.slingshotPreview) return;

    const { start, current } = this.slingshotPreview;

    const startScreen = this.worldToScreen(start);
    const currentScreen = this.worldToScreen(current);

    this.drawLine(
      startScreen,
      currentScreen,
      "#f97316",
      3
    );

    // The launch direction is opposite the pull-back direction.
    const launchEnd = {
      x: startScreen.x + (startScreen.x - currentScreen.x),
      y: startScreen.y + (startScreen.y - currentScreen.y)
    };

    this.drawLine(
      startScreen,
      launchEnd,
      "#22c55e",
      2
    );
  }

  drawLegend() {
    const ctx = this.ctx;

    ctx.font = "12px Arial";
    ctx.fillStyle = "#ffffff";

    const items = [
      { color: "#22c55e", label: "Velocity" },
      { color: "#f97316", label: "Force" },
      { color: "#7dd3fc", label: "Trail" }
    ];

    let y = 22;

    for (const item of items) {
      ctx.fillStyle = item.color;
      ctx.fillRect(12, y - 9, 12, 12);

      ctx.fillStyle = "#ffffff";
      ctx.fillText(item.label, 30, y);

      y += 20;
    }

    if (this.showSpeedColors) {
      ctx.fillStyle = "#ffffff";
      ctx.fillText("Body color = speed", 12, y + 2);
    }
  }

  render(world) {
    const ctx = this.ctx;

    ctx.clearRect(
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );

    ctx.fillStyle = "#111827";
    ctx.fillRect(
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );

    this.updateTrails(world);
    this.drawWorldBounds(world);
    this.drawTrails();
    this.drawVectors(world);
    this.drawBodies(world);
    this.drawSlingshotPreview();
    this.drawCrosshair();
    this.drawLegend();
  }
}

export { Renderer };
