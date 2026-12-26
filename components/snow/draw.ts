type Pen = CanvasRenderingContext2D;

function dot(ctx: Pen, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
}

export function flake(ctx: Pen, x: number, y: number, r: number, angle: number, dark: boolean) {
  const ink = dark ? "#eefaff" : "#629cc7";
  if (r < 2) {
    dot(ctx, x, y, r, ink);
    return;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = "round";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, r);
    ctx.moveTo(-1.2, r * 0.62);
    ctx.lineTo(0, r * 0.42);
    ctx.lineTo(1.2, r * 0.62);
  }
  ctx.stroke();
  ctx.restore();
}

export function drift(ctx: Pen, depths: number[], width: number) {
  const step = width / (depths.length - 1);
  const wash = ctx.createLinearGradient(0, -9, 0, 2);
  wash.addColorStop(0, "#fff");
  wash.addColorStop(0.5, "#effaff");
  wash.addColorStop(1, "#acd5ee");
  ctx.fillStyle = wash;
  ctx.strokeStyle = "#6395b8b0";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let i = 1; i < depths.length; i++) {
    ctx.quadraticCurveTo(
      (i - 1) * step,
      -depths[i - 1],
      (i - 0.5) * step,
      -(depths[i] + depths[i - 1]) / 2,
    );
  }
  ctx.lineTo(width, 0);
  // A soft overhang, broken up along the little tracks left by each ball.
  for (let i = depths.length - 2; i > 0; i--) {
    ctx.lineTo(i * step, Math.min(1.6 + 0.7 * Math.sin(i * 0.76), depths[i] / 3));
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  for (let i = 2; i < depths.length; i += 3) {
    if (depths[i] > 4) {
      dot(ctx, step * i, -depths[i] * 0.48, 0.8, "#fff");
      dot(ctx, step * i - 2, -1.5, 0.55, "#749bc080");
    }
  }
}

// Ball and snowman artwork in local units (one unit = one CSS pixel at r=20).
function round(ctx: Pen, r: number) {
  const wash = ctx.createRadialGradient(-r * 0.32, -r * 0.4, 1, 0, 0, r);
  wash.addColorStop(0, "#fff");
  wash.addColorStop(0.67, "#f3fbff");
  wash.addColorStop(1, "#b7dcf3");
  ctx.fillStyle = wash;
  ctx.strokeStyle = "#587995";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, 2 * Math.PI);
  ctx.fill();
  ctx.stroke();
}

export function snowball(ctx: Pen, radius: number, angle: number, head: number, target: boolean) {
  ctx.save();
  ctx.scale(radius / 20, radius / 20);
  ctx.lineCap = ctx.lineJoin = "round";
  if (target) {
    ctx.save();
    ctx.strokeStyle = "#499ac7";
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (!head) {
    round(ctx, 20);
    ctx.rotate(angle);
    for (const [x, y] of [
      [-11, 6],
      [-8, 9],
      [12, -5],
      [4, -14],
      [9, 11],
    ]) {
      dot(ctx, x, y, 1.2, "#83b0cf");
    }
    ctx.restore();
    return;
  }

  for (const side of [-1, 1]) {
    ctx.strokeStyle = "#765139";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(side * 13, -2);
    ctx.lineTo(side * 31, -15);
    ctx.moveTo(side * 25, -11);
    ctx.lineTo(side * 25, -17);
    ctx.stroke();
  }
  round(ctx, 20);
  const coal = "#263348";
  dot(ctx, 0, -4, 2, coal);
  dot(ctx, 0, 5, 2, coal);

  ctx.translate(0, -16);
  ctx.rotate(-0.09);
  ctx.strokeStyle = "#b5353a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, 2);
  ctx.lineTo(14, 15);
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(0, 6, 14, 0);
  ctx.stroke();

  ctx.scale(head / 15, head / 15);
  ctx.translate(0, -14);
  round(ctx, 15);
  for (const side of [-1, 1]) {
    dot(ctx, side * 5, -2, 1.8, coal);
    dot(ctx, side * 9, 2, 2.2, "#f7afa5");
  }
  ctx.fillStyle = "#ee812b";
  ctx.fill(new Path2D("M-1 0 L10 3 L-1 4 Z"));
  for (let i = -2; i <= 2; i++) dot(ctx, i * 2.6, 8 - i * i * 0.5, 0.9, coal);

  ctx.rotate(0.24);
  ctx.fillStyle = "#cf4845";
  ctx.fill(new Path2D("M-14 -9 Q-12 -25 2 -23 Q13 -22 14 -9 Z"));
  ctx.strokeStyle = "#942f38";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-14, -9);
  ctx.lineTo(14, -9);
  ctx.stroke();
  dot(ctx, 2, -24, 4, "#ffe6aa");
  ctx.restore();
}
