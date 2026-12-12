import { crc32, deflateSync } from 'zlib'

/** Small songbird for the tray. Same colors as the card logo, drawn without an image file. */
export function renderTrayPng(size: number): Buffer {
  const pixels = Buffer.alloc(size * size * 4)

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const color = birdPixel((x + 0.5) / size, (y + 0.5) / size, size >= 24)
      if (!color) continue
      const offset = (y * size + x) * 4
      pixels[offset] = color[0]
      pixels[offset + 1] = color[1]
      pixels[offset + 2] = color[2]
      pixels[offset + 3] = 255
    }
  }

  return encodePng(size, size, pixels)
}

type Rgb = readonly [number, number, number]

const BODY: Rgb = [62, 207, 200]
const BELLY: Rgb = [231, 248, 246]
const WING: Rgb = [26, 127, 120]
const CREST: Rgb = [20, 92, 76]
const CHEEK: Rgb = [246, 180, 198]
const FEET: Rgb = [244, 180, 200]
const BEAK: Rgb = [240, 148, 78]
const EYE: Rgb = [22, 51, 47]
const NOTE: Rgb = [17, 94, 89]
const BRANCH: Rgb = [196, 163, 106]

function birdPixel(nx: number, ny: number, withNote: boolean): Rgb | null {
  let color: Rgb | null = null
  if (nx > 0.02 && nx < 0.98 && Math.abs(ny - branchCenter(nx)) < 0.03) color = BRANCH
  if (insideEllipse(nx, ny, 0.22, 0.58, 0.14, 0.1)) color = WING
  if (insideEllipse(nx, ny, 0.74, 0.58, 0.14, 0.1)) color = WING
  if (insideEllipseRotated(nx, ny, 0.5, 0.2, 0.045, 0.1, -28)) color = CREST
  if (insideEllipse(nx, ny, 0.5, 0.52, 0.19, 0.28)) color = BODY
  if (insideEllipse(nx, ny, 0.5, 0.64, 0.11, 0.12)) color = BELLY
  if (insideEllipse(nx, ny, 0.38, 0.52, 0.05, 0.035) || insideEllipse(nx, ny, 0.62, 0.52, 0.05, 0.035)) color = CHEEK
  if (insideEllipse(nx, ny, 0.41, 0.44, 0.04, 0.045) || insideEllipse(nx, ny, 0.59, 0.44, 0.04, 0.045)) color = EYE
  if (insideEllipse(nx, ny, 0.5, 0.56, 0.06, 0.035)) color = BEAK
  if (nearFoot(nx, ny, 0.4) || nearFoot(nx, ny, 0.58)) color = FEET
  if (withNote && insideEllipse(nx, ny, 0.84, 0.2, 0.045, 0.03)) color = NOTE
  if (withNote && nx > 0.86 && nx < 0.9 && ny > 0.08 && ny < 0.22) color = NOTE
  return color
}

/** Branch sits under the feet, then rises toward the right. */
function branchCenter(nx: number): number {
  if (nx < 0.7) return 0.88 - nx * 0.03
  const t = (nx - 0.7) / 0.28
  return 0.859 - t * t * 0.18
}

/** Toes resting on the branch. */
function nearFoot(nx: number, ny: number, ankleX: number): boolean {
  const ankleY = 0.76
  const grips: Array<readonly [number, number, number, number]> = [
    [ankleX - 0.06, 0.86, ankleX - 0.02, 0.91],
    [ankleX, 0.88, ankleX + 0.025, 0.92],
    [ankleX + 0.06, 0.86, ankleX + 0.02, 0.91],
  ]
  return grips.some(
    ([midX, midY, toeX, toeY]) =>
      nearSegment(nx, ny, ankleX, ankleY, midX, midY, 0.016) ||
      nearSegment(nx, ny, midX, midY, toeX, toeY, 0.016),
  )
}

function nearSegment(
  nx: number,
  ny: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
): boolean {
  const dx = x2 - x1
  const dy = y2 - y1
  const lengthSquared = dx * dx + dy * dy
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((nx - x1) * dx + (ny - y1) * dy) / lengthSquared))
  const px = x1 + t * dx - nx
  const py = y1 + t * dy - ny
  return px * px + py * py <= thickness * thickness
}

function insideEllipse(nx: number, ny: number, cx: number, cy: number, rx: number, ry: number): boolean {
  const dx = (nx - cx) / rx
  const dy = (ny - cy) / ry
  return dx * dx + dy * dy <= 1
}

function insideEllipseRotated(
  nx: number,
  ny: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  degrees: number,
): boolean {
  const rad = (degrees * Math.PI) / 180
  const dx = nx - cx
  const dy = ny - cy
  const lx = dx * Math.cos(rad) + dy * Math.sin(rad)
  const ly = -dx * Math.sin(rad) + dy * Math.cos(rad)
  return (lx / rx) ** 2 + (ly / ry) ** 2 <= 1
}

function encodePng(width: number, height: number, rgba: Buffer): Buffer {
  const raw = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 4 + 1)
    raw[row] = 0
    rgba.copy(raw, row + 1, y * width * 4, (y + 1) * width * 4)
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 6

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const checksum = Buffer.alloc(4)
  checksum.writeUInt32BE(crc32(typeAndData) >>> 0, 0)
  return Buffer.concat([length, typeAndData, checksum])
}
