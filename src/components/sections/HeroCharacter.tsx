import { memo, useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { aimAt, isTap } from '@/lib/heroAim'
import { fillNeck } from '@/lib/neckFill'

// 3D Adriel rendered in 9 pitch × 21 yaw head poses (LivePortrait). The body is one static image with
// the head area cut out; each pose is just the head tile, laid over it at the same spot.
const BODY = '/images/hero-body.webp'
const SUIT = '/images/hero-suit.webp' // same framing, suit from the chest down, revealed by the cursor lens
// a firm edge: a wide soft rim half-erased the hood and left a see-through ghost of it around the lens
const LENS = 'radial-gradient(circle var(--lr, 0px) at var(--lx, -999px) var(--ly, -999px), #000 78%, transparent 100%)'
const mask = (image: string) => {
  const m = `linear-gradient(#000 0 0), url(${image}), ${LENS}`
  const fit = '100% 100%'
  return { maskImage: m, WebkitMaskImage: m, maskSize: fit, WebkitMaskSize: fit, maskComposite: 'exclude, intersect', WebkitMaskComposite: 'xor, source-in' }
}
// The suit fades in over the jacket (plain source-over, so the lens edge never thins out to the page);
// under the lens the jacket is cut away only where the suit has no cloth: the body and head in the outfit
// area (off the face), and the per-pose jacket scraps beside the neck anywhere without cloth
const BODY_MASK = mask('/images/hero-suit-erase.webp')
const SCRAPS_MASK = mask('/images/hero-suit-cloth.webp')
// rows of a tile around the neck (0.44–0.53 of the frame) where jacket scraps ride along with each pose
const NECK_ROWS = [432, 545]
const ROWS = 9 // r0 looks up … r8 looks down (every 3°)
const COLS = 21 // c0 faces screen-right … c20 faces screen-left (every 2.5°)
const MID = 4 * COLS + 10
const TILE = { w: 640, h: 630 } // pixel size of every head tile
const tile = (i: number) => `/head/r${Math.floor(i / COLS)}c${i % COLS}.webp`
// where the tiles sit in the square frame (left, top, width, height in %)
const BOX = { left: '23.9%', top: '9.6%', width: '51.1%', height: '50.2%' }

/** Character whose head and eyes follow the cursor; on touch screens it turns toward wherever you tap. */
export const HeroCharacter = memo(function HeroCharacter() {
  const ref = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scraps = useRef<HTMLCanvasElement>(null)
  const still = useRef<HTMLImageElement>(null)
  const poses = useRef<HTMLImageElement[]>([])
  const shown = useRef(MID)
  const [loadAll, setLoadAll] = useState(false)
  const reduceMotion = useReducedMotion()
  const lensOn = loadAll && !reduceMotion
  const tx = useMotionValue(0)
  const ty = useMotionValue(0)
  const spring = { stiffness: 70, damping: 18, mass: 0.7 }
  const x = useSpring(tx, spring)
  const y = useSpring(ty, spring)
  const shiftX = useTransform(x, (v) => `${v * 0.8}%`)
  const shiftY = useTransform(y, (v) => `${v * 0.4}%`)

  // one crisp pose at a time, painted onto a single canvas: clear + draw lands in the same frame, so the
  // head never vanishes between poses (swapping <img> opacity flashed the hole in the body while decoding)
  const draw = (img: HTMLImageElement) => {
    const ctx = canvas.current?.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    ctx.clearRect(0, 0, TILE.w, TILE.h)
    ctx.drawImage(img, 0, 0)
    if (still.current) still.current.style.visibility = 'hidden' // the canvas has taken over from the first pose
    const cut = scraps.current?.getContext('2d')
    if (!cut) return
    // keep the neck; everything else in the collar band (jacket, hood) moves to the scraps canvas, so under
    // the lens it is cut away wherever the suit has no cloth
    const [y0, y1] = NECK_ROWS
    // the scraps also carry a 2px rim of the untouched pose around every hole: both canvases are scaled,
    // and two exactly complementary layers leave hairline gaps where the page shows through as specks
    const RIM = 2
    const W = TILE.w
    const original = ctx.getImageData(0, y0 - RIM, W, y1 - y0 + 2 * RIM)
    const band = ctx.getImageData(0, y0, W, y1 - y0)
    const d = band.data
    const rows = y1 - y0
    const lum = (i: number) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]
    // seed: the lit skin just under the chin closest to the middle; from there the neck is flood-filled, so
    // a warm highlight on the hood (close to skin in colour, but beyond the jacket's edge) is never taken
    let seed = -1
    for (let row = 0; row < 6 && seed < 0; row++) {
      for (let off = 0; off < W / 2 && seed < 0; off++) {
        for (const col of [W / 2 - off, W / 2 + off]) {
          const i = (row * W + col) * 4
          if (d[i + 3] > 128 && lum(i) > 115 && d[i] > d[i + 1]) {
            seed = row * W + col
            break
          }
        }
      }
    }
    // hole = band pixel that leaves the main canvas; the scraps get it plus a RIM-wide border of the original
    const H2 = rows + 2 * RIM
    const hole = new Uint8Array(W * H2)
    if (seed >= 0) {
      const neck = fillNeck(d, W, rows, seed % W, Math.floor(seed / W))
      for (let p = 0; p < W * rows; p++) {
        if (neck[p] || d[p * 4 + 3] === 0) continue
        hole[p + RIM * W] = 1
        d[p * 4 + 3] = 0
      }
    }
    // box-dilate by RIM, columns then rows (cheap typed-array passes instead of a RIM x RIM loop per hole)
    const wide = new Uint8Array(W * H2)
    for (let r = 0; r < H2; r++) {
      for (let c = 0; c < W; c++) {
        if (!hole[r * W + c]) continue
        for (let k = Math.max(0, c - RIM); k <= Math.min(W - 1, c + RIM); k++) wide[r * W + k] = 1
      }
    }
    const scrap = new ImageData(W, H2)
    const from = new Uint32Array(original.data.buffer)
    const to = new Uint32Array(scrap.data.buffer)
    for (let r = 0; r < H2; r++) {
      for (let c = 0; c < W; c++) {
        if (!wide[r * W + c]) continue
        for (let k = Math.max(0, r - RIM); k <= Math.min(H2 - 1, r + RIM); k++) to[k * W + c] = from[k * W + c]
      }
    }
    ctx.putImageData(band, 0, y0)
    cut.clearRect(0, 0, TILE.w, TILE.h)
    cut.putImageData(scrap, 0, y0 - RIM)
  }

  const pick = () => {
    const c = Math.round(((1 - x.get()) / 2) * (COLS - 1))
    const r = Math.round(((y.get() + 1) / 2) * (ROWS - 1))
    const next = r * COLS + c
    const img = poses.current[next]
    if (next === shown.current || !img?.complete || !img.naturalWidth) return // keep the last pose while one loads
    draw(img)
    shown.current = next
  }
  useMotionValueEvent(x, 'change', pick)
  useMotionValueEvent(y, 'change', pick)

  // the other poses wait until the page has loaded and gone idle
  useEffect(() => {
    const go = () => ('requestIdleCallback' in window ? requestIdleCallback(() => setLoadAll(true)) : setLoadAll(true))
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
    return () => window.removeEventListener('load', go)
  }, [])

  useEffect(() => {
    if (!loadAll) return
    poses.current = Array.from({ length: ROWS * COLS }, (_, i) => {
      const img = new Image()
      if (i === MID) img.onload = () => shown.current === MID && draw(img) // the lens needs a head before the first turn
      img.src = tile(i)
      return img
    })
  }, [loadAll])

  useEffect(() => {
    if (reduceMotion || !loadAll) return
    const look = (clientX: number, clientY: number) => {
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      const aim = aimAt(clientX, clientY, r, { width: innerWidth, height: innerHeight })
      tx.set(aim.x)
      ty.set(aim.y)
    }
    if (!matchMedia('(pointer: fine)').matches) {
      // touch: no cursor to follow, so the head turns toward each tap anywhere on the page and stays there;
      // scrolls and long presses leave it alone
      let down: { x: number; y: number; t: number } | null = null
      const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY, t: e.timeStamp })
      const onUp = (e: PointerEvent) => {
        if (down && isTap(down, { x: e.clientX, y: e.clientY, t: e.timeStamp })) look(e.clientX, e.clientY)
        down = null
      }
      window.addEventListener('pointerdown', onDown, { passive: true })
      window.addEventListener('pointerup', onUp, { passive: true })
      return () => {
        window.removeEventListener('pointerdown', onDown)
        window.removeEventListener('pointerup', onUp)
      }
    }
    // One update per frame: high-rate mice fire several pointermoves per frame, and each one used to
    // force layout reads and repaint the masked layers.
    let frame = 0
    let last: PointerEvent | null = null
    let lensShown = false
    const update = () => {
      frame = 0
      const e = last
      const s = stage.current
      const b = s?.getBoundingClientRect()
      if (!e || !s || !b) return
      look(e.clientX, e.clientY)
      // suit lens: CSS variables on the stage, so the mask follows the pointer without re-rendering.
      // While the lens is hidden, its position does not matter, so skip the repaint it would cause.
      const inside = e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom
      if (!inside && !lensShown) return
      lensShown = inside
      s.style.setProperty('--lx', `${e.clientX - b.left}px`)
      s.style.setProperty('--ly', `${e.clientY - b.top}px`)
      s.style.setProperty('--lr', inside ? `${b.width * 0.13}px` : '0px')
    }
    const onMove = (e: PointerEvent) => {
      last = e
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [reduceMotion, loadAll, tx, ty])

  return (
    // square stage that fits the box like object-contain, pinned to the bottom
    <div ref={ref} className="relative h-full w-full [container-type:size]">
      <motion.div
        ref={stage}
        className="absolute bottom-0 left-1/2 aspect-square -translate-x-1/2"
        style={{ width: 'min(100cqw, 100cqh)', x: shiftX, y: shiftY }}
      >
        {/* the masks only kick in once the lens exists; full-stage wrappers keep mask coordinates on the stage */}
        <div className="absolute inset-0" style={lensOn ? BODY_MASK : undefined}>
          <img
            src={BODY}
            alt="Adriel Walintukan, 3D character"
            width={1254}
            height={1254}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full"
          />
          {/* front-facing head straight from the HTML, shown until the canvas draws its first pose */}
          <img ref={still} src={tile(MID)} alt="" aria-hidden="true" fetchPriority="high" className="absolute" style={BOX} />
          <canvas ref={canvas} width={TILE.w} height={TILE.h} aria-hidden="true" className="absolute" style={BOX} />
        </div>
        {lensOn && (
          // only fine pointers set the lens variables, so on touch these stay fully masked
          <>
            <div className="absolute inset-0" style={SCRAPS_MASK}>
              <canvas ref={scraps} width={TILE.w} height={TILE.h} aria-hidden="true" className="absolute" style={BOX} />
            </div>
            <img
              src={SUIT}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full"
              style={{ maskImage: LENS, WebkitMaskImage: LENS }}
            />
          </>
        )}
      </motion.div>
    </div>
  )
})
