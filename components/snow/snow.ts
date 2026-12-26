import { flake, snowball } from "./draw";
import { clamp, Edge } from "./edge";

interface Ball {
  hit: HTMLElement;
  x: number;
  y: number;
  r: number;
  angle: number;
  head: number;
  stackedAt: number;
  edge: Edge | null;
  fraction: number;
  velocity: number;
}

interface Sweep {
  edge: Edge;
  start: number;
  x: number;
  time: number;
  ball?: Ball;
}

function newFlake(width: number) {
  return {
    x: Math.random() * width,
    y: -6,
    r: Math.random() < 0.18 ? 3.4 + Math.random() * 1.6 : 0.85 + Math.random(),
    speed: 19 + Math.random() * 27,
    phase: Math.random() * Math.PI * 2,
  };
}

export function startSnow(layer: HTMLDivElement) {
  const canvas = layer.querySelector("canvas")!;
  const context = canvas.getContext("2d");
  if (!context) return;
  const pen = context;
  let width = 0,
    height = 0;
  let flakes: ReturnType<typeof newFlake>[] = [];
  const powder: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
  const balls: Ball[] = [];
  let sweep: Sweep | undefined;
  let drag: Ball | undefined;
  let pointer: number | undefined;
  let offsetX = 0,
    offsetY = 0;
  let frame = 0,
    last = 0;

  const edges = Array.from(
    layer.parentElement!.querySelectorAll<HTMLElement>("[data-snow-edge]"),
    (marker) => new Edge(marker, layer.appendChild(document.createElement("div"))),
  );
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const edge = edges.find((e) => e.marker === entry.target)!;
        edge.nearby = entry.isIntersecting;
      }
    },
    { rootMargin: "90px 0px" },
  );
  edges.forEach((e) => observer.observe(e.marker));

  function resize() {
    width = layer.clientWidth;
    height = layer.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = clamp(Math.round((width * height) / 25000), 14, 75);
    flakes = Array.from({ length: count }, () => ({
      ...newFlake(width),
      y: Math.random() * height,
    }));
  }

  function burst(x: number, y: number, count: number) {
    for (let i = 0; i < count && powder.length < 64; i++) {
      powder.push({ x, y, vx: Math.random() * 155 - 77, vy: -30 - Math.random() * 100, life: 0.5 });
    }
  }

  function snowfall(dt: number, time: number) {
    const dark = document.documentElement.classList.contains("dark");
    for (const f of flakes) {
      const angle = time * 0.0008 + f.phase;
      const prev = f.y;
      f.y += dt * f.speed;
      f.x += dt * (Math.cos(angle) * 14 + Math.sin(time * 0.0003) * 7);
      pen.globalAlpha = (dark ? 0.55 : 0.48) + Math.sin(angle) * 0.17;
      flake(pen, f.x, f.y, f.r, angle, dark);

      if (f.y > height + 6) {
        Object.assign(f, newFlake(width));
        continue;
      }
      for (const edge of edges) {
        if (!edge.visible || f.x < edge.x || f.x > edge.x + edge.width) continue;
        const top = edge.at(f.x) - edge.depth(f.x);
        if (prev <= top && f.y >= top) {
          edge.deposit(f.x);
          Object.assign(f, newFlake(width));
          break;
        }
      }
    }
    for (let i = powder.length - 1; i >= 0; i--) {
      const p = powder[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 340 * dt;
      p.life -= dt;
      if (p.life <= 0) powder.splice(i, 1);
      else {
        pen.globalAlpha = p.life * 2;
        flake(pen, p.x, p.y, 1.5, 0, dark);
      }
    }
    pen.globalAlpha = 1;
  }

  function makeBall(edge: Edge, x: number) {
    if (balls.length >= 12) {
      const oldest = balls.shift()!;
      oldest.hit.remove();
    }
    const hit = layer.appendChild(document.createElement("div"));
    hit.style.cssText =
      "position:absolute;left:0;top:0;pointer-events:auto;touch-action:none;cursor:grab;border-radius:50%";
    hit.dataset.snowball = "";
    const ball: Ball = {
      hit,
      edge,
      x,
      y: edge.at(x),
      r: 6,
      head: 0,
      stackedAt: 0,
      angle: 0,
      fraction: 0,
      velocity: 0,
    };
    balls.push(ball);
    return ball;
  }

  function roll(e: PointerEvent) {
    const x = e.clientX,
      y = e.clientY;
    const tolerance = e.pointerType === "touch" && sweep?.ball ? 16 : 0;
    const edge = edges.find(
      (s) =>
        s.visible &&
        x >= s.x &&
        x <= s.x + s.width &&
        y >= s.at(x) - 18 - tolerance &&
        y <= s.at(x) + 3 + tolerance,
    );
    if (!edge) {
      sweep = undefined;
      return;
    }
    if (!sweep || edge !== sweep.edge || (e.timeStamp - sweep.time > 350 && !sweep.ball)) {
      sweep = { edge, start: x, x, time: e.timeStamp };
      return;
    }
    const dx = x - sweep.x;
    const speed = Math.abs(dx) / Math.max(8, e.timeStamp - sweep.time);
    sweep.time = e.timeStamp;
    const prev = sweep.x;
    sweep.x = x;
    if (speed > (e.pointerType === "touch" ? 1.15 : 0.72)) {
      if (edge.sweep(prev, x, 4) > 0) burst(x, y, 6);
      sweep = undefined;
      return;
    }
    if (!sweep.ball && (Math.abs(x - sweep.start) < 8 || edge.depth(x) < 1.5)) return;
    const rolling = sweep.ball;
    if (
      balls.some((b) => b !== rolling && b.edge === edge && Math.abs(b.x - x) < b.r + (rolling?.r ?? 7))
    ) {
      sweep = undefined;
      return;
    }
    const area = edge.sweep(rolling ? prev : sweep.start, x, rolling?.r ?? 5);
    const b = rolling ?? makeBall(edge, x);
    sweep.ball = b;
    b.angle += dx / b.r;
    b.r = Math.min(25, Math.sqrt(b.r * b.r + area / Math.PI));
    b.fraction = clamp((x - edge.x) / edge.width, b.r / edge.width, 1 - b.r / edge.width);
  }

  function stackTarget(ball: Ball) {
    if (ball.head) return;
    return balls.find(
      (b) =>
        b !== ball &&
        !b.head &&
        !b.hit.hidden &&
        Math.abs(ball.x - b.x) < Math.max(22, b.r + ball.r * 0.6) &&
        ball.y <= b.y + 9 &&
        ball.y >= b.y - b.r - ball.r - 20,
    );
  }

  function down(e: PointerEvent) {
    if (e.button !== 0 || !e.isPrimary || pointer !== undefined) return;
    // Keep pencil strokes and selection out of a snow gesture.
    e.stopPropagation();
    pointer = e.pointerId;
    (e.target as HTMLElement).setPointerCapture(pointer);
    sweep = undefined;
    drag = balls.find((b) => b.hit === e.target);
    if (drag) {
      offsetX = drag.x - e.clientX;
      offsetY = drag.y - e.clientY;
      drag.hit.style.cursor = "grabbing";
    } else roll(e);
  }

  function move(e: PointerEvent) {
    if (!e.isPrimary || (pointer !== undefined && pointer !== e.pointerId)) return;
    if (drag) {
      drag.x = clamp(e.clientX + offsetX, drag.r, width - drag.r);
      drag.y = clamp(e.clientY + offsetY, drag.r, height - drag.r);
    } else if (pointer !== undefined || e.buttons === 0) roll(e);
  }

  function finish(e?: PointerEvent) {
    if (e && e.pointerId !== pointer) return;
    if (drag) {
      drag.hit.style.cursor = "grab";
      if (e?.type === "pointerup") {
        const base = stackTarget(drag);
        if (base) {
          // Pack the smaller ball into a head, keeping the larger one as the body.
          base.head = clamp((20 * Math.min(base.r, drag.r)) / Math.max(base.r, drag.r), 12, 16);
          base.r = Math.max(15, base.r, drag.r);
          base.stackedAt = performance.now();
          base.hit.dataset.snowball = "snowman";
          burst(base.x, base.y - base.r, 18);
          drag.hit.remove();
          balls.splice(balls.indexOf(drag), 1);
        } else {
          drag.edge = null;
          drag.fraction = drag.x / width;
          drag.velocity = 1;
        }
      }
    }
    drag = undefined;
    sweep = undefined;
    pointer = undefined;
  }

  function settle(b: Ball, dt: number) {
    if (b.velocity) {
      const previousY = b.y;
      b.velocity += 1200 * dt;
      b.y += b.velocity * dt;
      const surface = edges.find(
        (s) =>
          s.visible &&
          b.x >= s.x &&
          b.x <= s.x + s.width &&
          b.y + b.r >= s.at(b.x) - s.depth(b.x) &&
          previousY - b.r < s.at(b.x) + 10,
      );
      if (surface) {
        b.edge = surface;
        b.fraction = (b.x - surface.x) / surface.width;
      } else if (b.y + b.r < height) return;
      b.velocity = 0;
      burst(b.x, b.y + b.r, 5);
    }
    if (b.edge) {
      b.x = b.edge.x + b.fraction * b.edge.width;
      b.y = b.edge.at(b.x) - b.r - b.edge.depth(b.x) * 0.75;
    } else {
      b.x = clamp(b.fraction * width, b.r + 6, width - b.r - 64);
      b.y = height - b.r - 3;
    }
  }

  function drawBall(b: Ball, target: boolean) {
    const size = Math.max(32, b.r * 2 + 4);
    const extra = b.head ? b.r * 1.5 : 0;
    b.hit.style.width = size + "px";
    b.hit.style.height = size + extra + "px";
    b.hit.style.transform = `translate(${b.x - size / 2}px,${b.y - size / 2 - extra}px)`;
    pen.save();
    pen.translate(b.x, b.y);
    if (b !== drag && !b.velocity) {
      pen.fillStyle = "rgba(53, 84, 115, 0.22)";
      pen.beginPath();
      pen.ellipse(0, b.r, b.r * 0.75, 2, 0, 0, Math.PI * 2);
      pen.fill();
    }
    const age = (performance.now() - b.stackedAt) / 500;
    if (b.head && age < 1) pen.rotate(Math.sin(age * Math.PI * 3) * (1 - age) * 0.15);
    snowball(pen, b.r, b.angle, b.head, target);
    pen.restore();
  }

  function animate(time: number) {
    frame = requestAnimationFrame(animate);
    const active = drag || (sweep && time - sweep.time < 100) || balls.some((b) => b.velocity);
    if (!active && time - last < 1000 / 30 - 1) return;
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    // Batch layout reads before writes. Only nearby markers need measuring.
    for (const edge of edges) edge.measure();
    pen.clearRect(0, 0, width, height);
    snowfall(dt, time);
    for (const edge of edges) edge.paint(pen, dt);
    const target = drag && stackTarget(drag);
    for (const b of balls) {
      const hidden = b !== drag && !!b.edge && !b.edge.visible;
      if (b.hit.hidden !== hidden) b.hit.hidden = hidden;
      if (b.hit.hidden || b === drag) continue;
      settle(b, dt);
      drawBall(b, b === target);
    }
    if (drag) drawBall(drag, false);
  }

  const controller = new AbortController();
  const { signal } = controller;
  function pause() {
    cancelAnimationFrame(frame);
    finish();
    if (!document.hidden) frame = requestAnimationFrame(animate);
  }
  layer.addEventListener("pointerdown", down, { signal });
  layer.addEventListener("pointermove", move, { signal });
  layer.addEventListener("pointerup", finish, { signal });
  layer.addEventListener("lostpointercapture", finish, { signal });
  layer.addEventListener("pointercancel", finish, { signal });
  layer.addEventListener(
    "pointerleave",
    () => {
      if (pointer === undefined) sweep = undefined;
    },
    { signal },
  );
  window.addEventListener("blur", () => finish(), { signal });
  document.addEventListener("visibilitychange", pause, { signal });
  window.addEventListener("resize", resize, { signal });
  resize();
  pause();
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    controller.abort();
    edges.forEach((e) => e.strip.remove());
    balls.forEach((b) => b.hit.remove());
  };
}
