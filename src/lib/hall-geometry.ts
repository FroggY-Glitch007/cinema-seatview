import { BLOCKS, ROWS, SEATS_PER_ROW } from "./cinema-data";

/** Shared real-world layout (metres) used by the 3D hall. */
export const HALL = {
  seatWidth: 0.62,
  aisleWidth: 1.25,
  rowDepth: 1.15,
  rowRise: 0.34,
  firstRowZ: -5.2,
  screenZ: -13.6,
  screenWidth: 14,
  screenHeight: 6,
  screenBottom: 1.9,
  ceiling: 9.2,
  sideWalkway: 1.3,
  coupleDividerHeight: 1.48,
  coupleDividerDepth: 0.98,
  coupleDividerThickness: 0.06,
};

export const ROW_SPAN =
  SEATS_PER_ROW * HALL.seatWidth + (BLOCKS.length - 1) * HALL.aisleWidth;
export const HALL_HALF_WIDTH = ROW_SPAN / 2 + HALL.sideWalkway;
export const BACK_Z = HALL.firstRowZ + ROWS.length * HALL.rowDepth + 1.6;

/** x centre of seat number n (1-based). */
export function seatX(n: number): number {
  let idx = n - 1;
  let x = -ROW_SPAN / 2;
  for (let b = 0; b < BLOCKS.length; b++) {
    if (idx < BLOCKS[b]) return x + idx * HALL.seatWidth + HALL.seatWidth / 2;
    x += BLOCKS[b] * HALL.seatWidth + HALL.aisleWidth;
    idx -= BLOCKS[b];
  }
  return x;
}

/** x centres of the walkable aisles (outer walkways + inner aisles). */
export function aisleXs(): number[] {
  const xs = [-ROW_SPAN / 2 - HALL.sideWalkway / 2];
  let x = -ROW_SPAN / 2;
  for (let b = 0; b < BLOCKS.length - 1; b++) {
    x += BLOCKS[b] * HALL.seatWidth;
    xs.push(x + HALL.aisleWidth / 2);
    x += HALL.aisleWidth;
  }
  xs.push(ROW_SPAN / 2 + HALL.sideWalkway / 2);
  return xs;
}

export function rowZ(rowIndex: number): number {
  return HALL.firstRowZ + rowIndex * HALL.rowDepth;
}

/** Height of the tier platform a row sits on. */
export function rowY(rowIndex: number): number {
  return rowIndex * HALL.rowRise;
}

/** Floor height at a given z (stepped tiers, smoothed for walking). */
export function floorYAt(z: number, smooth = 0.3): number {
  const start = HALL.firstRowZ - HALL.rowDepth / 2;
  if (z <= start) return 0;
  const t = (z - start) / HALL.rowDepth;
  const band = Math.min(Math.floor(t), ROWS.length);
  const f = Math.floor(t) > ROWS.length ? 1 : t - Math.floor(t);
  const cur = band * HALL.rowRise;
  const prev = Math.max(0, (band - 1) * HALL.rowRise);
  const s = f < smooth ? f / smooth : 1;
  const eased = s * s * (3 - 2 * s);
  return prev + (cur - prev) * eased;
}

export function distanceToScreen(rowIndex: number, n: number): number {
  const dz = rowZ(rowIndex) - HALL.screenZ;
  const dx = seatX(n);
  return Math.sqrt(dz * dz + dx * dx);
}

/** Horizontal viewing angle the screen occupies, degrees. */
export function screenFov(rowIndex: number): number {
  const d = rowZ(rowIndex) - HALL.screenZ;
  return (2 * Math.atan(HALL.screenWidth / 2 / d) * 180) / Math.PI;
}

export function viewQuality(rowIndex: number, n: number): { label: string; score: number } {
  const fov = screenFov(rowIndex);
  const off = Math.abs(seatX(n)) / (ROW_SPAN / 2);
  // ideal ~40-50° screen width, centred
  const fovScore = 1 - Math.min(1, Math.abs(fov - 45) / 35);
  const score = Math.round((fovScore * 0.65 + (1 - off) * 0.35) * 100);
  const label = score >= 80 ? "Excellent" : score >= 62 ? "Great" : score >= 45 ? "Good" : "Close-up";
  return { label, score };
}
