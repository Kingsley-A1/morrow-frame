/**
 * Cuts one real photograph of a camera into its component parts.
 *
 * Assembled, the parts recompose pixel-for-pixel into the original frame;
 * exploded, every piece is genuine photography rather than an illustration.
 * Each part is exported trimmed, with the offset needed to put it back.
 *
 * The body gets a dark "cavity" baked in behind it, filling the void the lens
 * leaves behind. Without it the body is a shell you can see the page through,
 * which falls apart on the light theme — and a real camera with its lens off
 * shows a dark throat anyway, so this is also the more honest picture.
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(root, 'public/camera')
await fs.mkdir(OUT, { recursive: true })

/* The polygon below was traced against a 1000px-wide render. */
const TRACE_W = 1000
const W = 1600
const K = W / TRACE_W

const srcRaw = await fs.readFile(process.env.CAMERA_SRC || path.join(root, 'assets/camera-source.png'))
const trimmedSrc = await sharp(srcRaw).trim({ threshold: 1 }).png().toBuffer()
const meta = await sharp(trimmedSrc).metadata()
const H = Math.round((meta.height / meta.width) * W)
const base = await sharp(trimmedSrc).resize(W, H).png().toBuffer()

const LENS = [
  [614, 164], [532, 188], [450, 226], [368, 274], [302, 318],
  [232, 336], [156, 364], [92, 428], [60, 518], [78, 622],
  [142, 716], [244, 764], [338, 766], [430, 742], [518, 688],
  [592, 634], [650, 566], [684, 486], [696, 394], [690, 298],
  [666, 216], [642, 174],
].map(([x, y]) => [x * K, y * K])

/* Lens axis: mount centre -> front element centre. Band cuts run
   perpendicular to it, so the lens comes apart the way it screws together. */
const O = [600 * K, 300 * K]
const FRONT = [250 * K, 545 * K]
const d = [FRONT[0] - O[0], FRONT[1] - O[1]]
const len = Math.hypot(d[0], d[1])
const u = [d[0] / len, d[1] / len]
const v = [-u[1], u[0]]

const poly = (pts) => pts.map((p) => p.map(Math.round).join(',')).join(' ')

function halfPlane(c, side) {
  const P = [O[0] + u[0] * c, O[1] + u[1] * c]
  const R = 4200
  const a = [P[0] + v[0] * R, P[1] + v[1] * R]
  const b = [P[0] - v[0] * R, P[1] - v[1] * R]
  const push = side > 0 ? u : [-u[0], -u[1]]
  return [a, b, [b[0] + push[0] * R, b[1] + push[1] * R], [a[0] + push[0] * R, a[1] + push[1] * R]]
}

const svg = (inner) =>
  Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`)

async function maskFor(kind, lo, hi) {
  if (kind === 'body') {
    return sharp(
      svg(`<defs><mask id="m"><rect width="${W}" height="${H}" fill="#fff"/>
             <polygon points="${poly(LENS)}" fill="#000"/></mask></defs>
           <rect width="${W}" height="${H}" fill="#fff" mask="url(#m)"/>`)
    ).png().toBuffer()
  }
  const clips = []
  if (lo != null) clips.push(`<polygon points="${poly(halfPlane(lo * K, -1))}" fill="#000"/>`)
  if (hi != null) clips.push(`<polygon points="${poly(halfPlane(hi * K, 1))}" fill="#000"/>`)
  return sharp(
    svg(`<defs><mask id="m"><polygon points="${poly(LENS)}" fill="#fff"/>${clips.join('')}</mask></defs>
         <rect width="${W}" height="${H}" fill="#fff" mask="url(#m)"/>`)
  ).png().toBuffer()
}

const cut = async (mask) =>
  sharp(base).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()

/* ---- the cavity ----
   The lens hides the body's front face, so when it lifts away there is a hole.
   Filling it with flat black reads as a hole punched in the picture. Instead
   we build the fill out of the real pixels that WERE there — the lens itself —
   blurred to mush and dropped several stops. That gives a dark surface with
   genuine tonal variation, which reads as an out-of-focus interior.

   The fill is confined to BODY_FACE, an estimate of how far the body's front
   continues behind the lens, and that mask is blurred so the fill dissolves
   into the body instead of ending on a hard edge. */
const FACE_RAW = [
  [352, 300], [438, 218], [552, 184], [660, 208], [706, 276],
  [714, 386], [698, 484], [640, 562], [548, 598], [452, 582],
  [386, 502], [356, 398],
]
/* Pulled in toward its own centroid: on the light theme an over-large fill
   reads as a smudge hanging off the body rather than as an interior. */
const FACE_SHRINK = 0.84
const cx0 = FACE_RAW.reduce((a, p) => a + p[0], 0) / FACE_RAW.length
const cy0 = FACE_RAW.reduce((a, p) => a + p[1], 0) / FACE_RAW.length
const BODY_FACE = FACE_RAW.map(([x, y]) => [
  (cx0 + (x - cx0) * FACE_SHRINK) * K,
  (cy0 + (y - cy0) * FACE_SHRINK) * K,
])

const faceMask = await sharp(
  svg(`<rect width="${W}" height="${H}" fill="#000"/>
       <polygon points="${poly(BODY_FACE)}" fill="#fff"/>`)
)
  .blur(26)
  .greyscale()
  .toColourspace('b-w')
  .png()
  .toBuffer()

const lensMask = await maskFor('lens', null, null)
const cavityTex = await sharp(await cut(lensMask))
  .blur(34)
  .modulate({ brightness: 0.24 })
  .png()
  .toBuffer()

const cavity = await sharp(cavityTex)
  .composite([{ input: faceMask, blend: 'dest-in' }])
  .png()
  .toBuffer()

const PARTS = [
  { id: 'body', kind: 'body' },
  { id: 'mount', kind: 'lens', lo: null, hi: 140 },
  { id: 'focus', kind: 'lens', lo: 140, hi: 330 },
  { id: 'front', kind: 'lens', lo: 330, hi: null },
]

const manifest = { stage: { w: W, h: H }, parts: {} }

for (const p of PARTS) {
  let layer = await cut(await maskFor(p.kind, p.lo, p.hi))

  if (p.id === 'body') {
    // cavity first, real body pixels over the top
    layer = await sharp({
      create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([{ input: cavity }, { input: layer }])
      .png()
      .toBuffer()
  }

  const { data, info } = await sharp(layer)
    .trim({ threshold: 1 })
    .webp({ quality: 88, alphaQuality: 92, effort: 6 })
    .toBuffer({ resolveWithObject: true })

  await fs.writeFile(path.join(OUT, `${p.id}.webp`), data)
  manifest.parts[p.id] = {
    x: info.trimOffsetLeft ? -info.trimOffsetLeft : 0,
    y: info.trimOffsetTop ? -info.trimOffsetTop : 0,
    w: info.width,
    h: info.height,
  }
  console.log(
    p.id.padEnd(7),
    `${info.width}x${info.height}`.padEnd(11),
    'at ' + manifest.parts[p.id].x + ',' + manifest.parts[p.id].y,
    (data.length / 1024).toFixed(0) + 'kB'
  )
}

await fs.writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2))
console.log('\nstage', W + 'x' + H)
