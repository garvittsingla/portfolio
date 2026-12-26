import { drift } from "./draw";

export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export class Edge {
  x = 0;
  y = 0;
  width = 0;
  slope = 0;
  visible = false;
  nearby = false;
  private depths: number[] = [];
  private peaks: number[] = [];
  private reveal: Element | null;

  constructor(
    readonly marker: HTMLElement,
    readonly strip: HTMLElement,
  ) {
    this.reveal = marker.closest("[data-scroll-reveal]");
    strip.style.cssText =
      "position:absolute;left:0;top:-18px;height:20px;transform-origin:0 18px;pointer-events:auto;touch-action:pan-y pinch-zoom;cursor:ew-resize";
  }

  measure() {
    this.visible = false;
    if (!this.nearby) return;
    if (this.reveal) {
      if (Number(getComputedStyle(this.reveal).opacity) < 0.5) return;
      this.reveal = null;
    }
    const left = this.marker.firstElementChild!.getBoundingClientRect();
    const right = this.marker.lastElementChild!.getBoundingClientRect();
    this.width = right.x - left.x;
    if (this.width < 32) return;
    this.x = left.x;
    this.y = left.y;
    this.slope = (right.y - left.y) / this.width;
    this.visible = true;
    if (!this.depths.length) {
      // Stable, tapered ridges. Keep relative positions across responsive resizes.
      const n = Math.ceil(this.width / 4);
      const phase = Math.random() * 6;
      this.peaks = Array.from(
        { length: n + 1 },
        (_, i) =>
          Math.min(1, i / 5, (n - i) / 5) *
          (8 + 2.4 * Math.sin(i * 0.19 + phase) + 1.6 * Math.sin(i * 0.62) + Math.random() * 3),
      );
      this.depths = this.peaks.map((h) => h * 0.28);
    }
  }

  at(x: number) {
    return this.y + (x - this.x) * this.slope;
  }

  private index(x: number) {
    return Math.round(((x - this.x) / this.width) * (this.depths.length - 1));
  }

  depth(x: number) {
    return this.depths[this.index(x)] ?? 0;
  }

  deposit(x: number) {
    const center = this.index(x);
    for (let i = center - 2; i <= center + 2; i++) {
      if (this.peaks[i]) {
        this.depths[i] = Math.min(this.peaks[i], this.depths[i] + (3 - Math.abs(center - i)) * 0.8);
      }
    }
  }

  // Integrate the cross-sectional area removed along a sweep, even between events.
  sweep(from: number, to: number, radius: number) {
    const start = Math.max(0, this.index(Math.min(from, to) - radius));
    const end = Math.min(this.depths.length - 1, this.index(Math.max(from, to) + radius));
    let sum = 0;
    for (let i = start; i <= end; i++) {
      sum += this.depths[i];
      this.depths[i] = 0;
    }
    return (sum * this.width) / (this.depths.length - 1);
  }

  paint(ctx: CanvasRenderingContext2D, dt: number) {
    if (this.strip.hidden === this.visible) this.strip.hidden = !this.visible;
    if (!this.visible) return;
    this.strip.style.width = this.width + "px";
    this.strip.style.transform = `matrix(1,${this.slope},0,1,${this.x},${this.y})`;
    // Fine powder settles between the larger, individually simulated flakes.
    for (let i = 0; i < this.depths.length; i++) {
      this.depths[i] = Math.min(this.peaks[i], this.depths[i] + this.peaks[i] * dt * 0.055);
    }
    ctx.save();
    ctx.transform(1, this.slope, 0, 1, this.x, this.y);
    drift(ctx, this.depths, this.width);
    ctx.restore();
  }
}
