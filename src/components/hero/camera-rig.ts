/**
 * Camera rig — a real photograph of a camera, taken apart.
 *
 * `scripts/camera-parts.mjs` cuts one public photograph of a Nikon Z5 + 50mm
 * into four layers along the lens axis: front element, focus barrel, mount,
 * and body. Assembled they recompose the original frame pixel-for-pixel; the
 * scroll pulls them apart along that same axis, so the camera comes apart the
 * way it screws together.
 *
 * Only four bitmaps are loaded (~430 kB total, WebP with alpha) rather than
 * the 100–300 stills a rendered image sequence would need, and because the
 * transform is continuous the motion is never quantised to a frame index.
 */

export type PartId = "body" | "mount" | "focus" | "front";

export type Manifest = {
  stage: { w: number; h: number };
  parts: Record<PartId, { x: number; y: number; w: number; h: number }>;
};

type PartSpec = {
  id: PartId;
  /** narrative group; matches heroStages[].part */
  group: string;
  /** distance travelled along the lens axis, in stage units */
  travel: number;
  /** +1 moves toward the front of the lens, -1 back behind the body */
  dir: 1 | -1;
  /** progress window over which this part separates */
  t0: number;
  t1: number;
  label: string;
  /** where the leader line attaches, as a fraction of the part's own box */
  anchor: [number, number];
};

/** Draw order: body first, optics over it, exactly as they occlude in life. */
export const PARTS: PartSpec[] = [
  {
    id: "body",
    group: "body",
    /* Deliberately short. The body carries the reconstructed front face where
       the lens used to sit; the further it travels, the more that fill reads
       as a shape of its own rather than as the camera's interior. */
    travel: 76,
    dir: -1,
    t0: 0.62,
    t1: 0.9,
    label: "MAGNESIUM BODY",
    anchor: [0.78, 0.82],
  },
  {
    id: "mount",
    group: "shutter",
    travel: 250,
    dir: 1,
    t0: 0.34,
    t1: 0.62,
    label: "MOUNT & SHUTTER PLANE",
    anchor: [0.72, 0.2],
  },
  {
    id: "focus",
    group: "focus",
    travel: 470,
    dir: 1,
    t0: 0.2,
    t1: 0.5,
    label: "FOCUS BARREL",
    anchor: [0.6, 0.86],
  },
  {
    id: "front",
    group: "lens",
    travel: 740,
    dir: 1,
    t0: 0.08,
    t1: 0.38,
    label: "FRONT ELEMENT",
    anchor: [0.3, 0.9],
  },
];

/** Unit vector of the lens axis, measured off the source photograph. */
const AXIS: [number, number] = [-0.819, 0.574];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export type RigTheme = {
  line: string;
  lineDim: string;
  accent: string;
  shadow: string;
  monoFamily: string;
};

export type RigFrame = {
  progress: number;
  activeGroup: string;
  images: Partial<Record<PartId, HTMLImageElement>>;
  manifest: Manifest | null;
  photo: HTMLImageElement | null;
  /**
   * "hero": full-viewport stage, camera sits right of centre to leave the
   * left third for the wordmark and narrative copy.
   * "block": a standalone box (the reduced-motion layout), so the camera
   * centres and fills it.
   */
  layout?: "hero" | "block";
};

export function renderRig(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  frame: RigFrame,
  theme: RigTheme
) {
  const { progress: p, activeGroup, images, manifest, photo, layout = "hero" } = frame;
  c.clearRect(0, 0, w, h);
  if (!manifest) return;

  const SW = manifest.stage.w;
  const SH = manifest.stage.h;
  const narrow = w < 760;
  const block = layout === "block";

  /* Composition: in the hero the camera sits right of centre, because the left
     third carries the wordmark and the narrative copy, and it is kept to
     roughly half the viewport — it is the subject, not the whole frame. In a
     standalone block it centres and fills instead. On a phone the copy sits
     above and below, so it centres either way, and the explosion is compressed
     because a width-bound stage would throw the optics off-canvas. */
  const spread = narrow ? 0.42 : 1;
  const centred = narrow || block;
  const margin = block ? 0.94 : narrow ? 0.9 : 0.52;
  const scale = Math.min(w / SW, h / SH) * margin;
  const originX = centred ? w / 2 : w * 0.63;

  c.save();
  c.translate(originX, h * (centred ? 0.5 : 0.48));
  c.scale(scale, scale);
  c.translate(-SW / 2, -SH / 2);

  /* --- the photograph resolves as the camera clears --- */
  const photoIn = clamp01((p - 0.8) / 0.17);
  if (photo && photoIn > 0) {
    const fw = narrow ? SW * 0.82 : SW * 0.62;
    const fh = fw * 0.66;
    const fx = SW / 2 - fw / 2;
    const fy = SH / 2 - fh / 2;

    c.save();
    c.globalAlpha = photoIn;
    // a shutter wipe, not a fade
    c.beginPath();
    c.rect(fx, fy, fw * easeOut(photoIn), fh);
    c.clip();

    const ir = photo.width / photo.height;
    const fr = fw / fh;
    let sw = photo.width;
    let sh = photo.height;
    if (ir > fr) sw = photo.height * fr;
    else sh = photo.width / fr;
    c.drawImage(
      photo,
      (photo.width - sw) / 2,
      (photo.height - sh) / 2,
      sw,
      sh,
      fx,
      fy,
      fw,
      fh
    );
    c.restore();

    c.globalAlpha = photoIn;
    c.strokeStyle = theme.line;
    c.lineWidth = 1.5 / scale;
    c.strokeRect(fx, fy, fw, fh);
    c.globalAlpha = 1;
  }

  /* --- the parts ---
     The camera clears before the photograph finishes resolving: the last
     frame belongs to the photograph alone. */
  const rigAlpha = 1 - clamp01((p - 0.78) / 0.12);
  if (rigAlpha <= 0.001) {
    c.restore();
    return;
  }

  let callout: { spec: PartSpec; box: DOMRect; local: number } | null = null;

  for (const spec of PARTS) {
    const img = images[spec.id];
    const box = manifest.parts[spec.id];
    if (!img || !box) continue;

    const local = easeOut(clamp01((p - spec.t0) / (spec.t1 - spec.t0)));
    const d = spec.travel * spread * local * spec.dir;
    const dx = AXIS[0] * d;
    const dy = AXIS[1] * d;
    const isActive = spec.group === activeGroup && p > 0.04;

    c.save();
    c.globalAlpha = rigAlpha;

    // A soft contact shadow keeps separated parts from looking like decals,
    // and reads on the light theme where a pure cut-out would float.
    if (local > 0.02) {
      c.shadowColor = theme.shadow;
      c.shadowBlur = 42 * local;
      c.shadowOffsetY = 26 * local;
    }
    c.drawImage(img, box.x + dx, box.y + dy, box.w, box.h);
    c.restore();

    if (isActive && local > 0.22) {
      callout = {
        spec,
        box: new DOMRect(box.x + dx, box.y + dy, box.w, box.h),
        local,
      };
    }
  }

  /* --- callout for the active part ---
     Suppressed on phones: at that canvas size the leader line and label land
     on top of the camera and read as clutter, and the narrative copy directly
     below already names the part. */
  if (callout && rigAlpha > 0.5 && !narrow) {
    const { spec, box, local } = callout;
    const ax = box.x + box.width * spec.anchor[0];
    const ay = box.y + box.height * spec.anchor[1];
    const dir = ax >= SW / 2 ? 1 : -1;

    c.save();
    c.globalAlpha = clamp01((local - 0.22) / 0.3) * rigAlpha;
    c.font = `500 ${narrow ? 30 : 24}px ${theme.monoFamily}`;
    c.textBaseline = "bottom";

    const textW = c.measureText(spec.label).width + 14;
    const elbowX = ax + 80 * dir;
    const ly = ay + (ay >= SH / 2 ? 62 : -62);

    // Clamp to what is actually on screen. The stage is not always centred on
    // the canvas (see the composition note above), so the visible window is
    // derived from the same origin rather than assumed symmetric.
    const lo = SW / 2 - originX / scale + 14;
    const hi = SW / 2 + (w - originX) / scale - 14;

    let textX = dir > 0 ? elbowX + 46 : elbowX - 46 - textW;
    if (textX < lo) textX = lo;
    if (textX + textW > hi) textX = hi - textW;
    const tipX = dir > 0 ? textX - 10 : textX + textW + 10;

    c.strokeStyle = theme.accent;
    c.lineWidth = 1.6 / scale;
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(elbowX, ly);
    c.lineTo(tipX, ly);
    c.stroke();

    c.beginPath();
    c.ellipse(ax, ay, 4.5, 4.5, 0, 0, Math.PI * 2);
    c.fillStyle = theme.accent;
    c.fill();

    c.textAlign = "left";
    c.fillText(spec.label, textX, ly - 12);
    c.restore();
  }

  c.restore();
}
