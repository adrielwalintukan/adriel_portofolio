type Box = { left: number; top: number; width: number; height: number }
type Point = { x: number; y: number; t: number }

const clamp = (v: number) => Math.max(-1, Math.min(1, v))

/** Where the hero character should look (-1..1 each way) for a point on screen; 0,0 is its face. */
export function aimAt(clientX: number, clientY: number, box: Box, view: { width: number; height: number }) {
  return {
    x: clamp((clientX - (box.left + box.width / 2)) / (view.width / 2)) || 0,
    y: clamp((clientY - (box.top + box.height * 0.3)) / (view.height / 2)) || 0,
  }
}

/** A touch that ends close to where it started, and quickly, is a tap rather than a scroll or a long press. */
export const isTap = (down: Point, up: Point) => Math.hypot(up.x - down.x, up.y - down.y) < 10 && up.t - down.t < 500
