/**
 * The neck in the collar band of a head tile: every opaque pixel reachable from (seedX, seedY) through
 * neighbours whose colour changes smoothly (sum of RGB differences under `tol`). Shading inside the neck
 * is a smooth change, so it stays; the jacket's edge is a sharp one, so a warm hood highlight beyond it is
 * never reached even though its colour is close to skin. Returns 1 for neck pixels, 0 elsewhere.
 */
export function fillNeck(data: Uint8ClampedArray, w: number, h: number, seedX: number, seedY: number, tol = 60) {
  const neck = new Uint8Array(w * h)
  const at = (x: number, y: number) => (y * w + x) * 4
  const opaque = (i: number) => data[i + 3] > 128
  if (!opaque(at(seedX, seedY))) return neck
  const queue = [seedY * w + seedX]
  neck[queue[0]] = 1
  while (queue.length) {
    const p = queue.pop()!
    const x = p % w
    const y = (p - x) / w
    const i = p * 4
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
      const q = ny * w + nx
      const j = q * 4
      // never into dark cloth, even through a soft antialiased edge
      if (neck[q] || !opaque(j) || 0.3 * data[j] + 0.59 * data[j + 1] + 0.11 * data[j + 2] < 70) continue
      const step = Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2])
      if (step >= tol) continue
      neck[q] = 1
      queue.push(q)
    }
  }
  return neck
}
