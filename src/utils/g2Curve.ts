/**
 * Builds an SVG path string with G2 curvature-continuous corners
 * (zero-curvature cubic transitions meeting straight edges + symmetric corner arc).
 */
export function buildG2SquirclePath(
  width: number,
  height: number,
  extensionX: number,
  extensionY: number = extensionX,
): string {
  const w = Math.max(width, 2);
  const h = Math.max(height, 2);
  const ex = Math.min(Math.max(extensionX, 0.001), w / 2);
  const ey = Math.min(Math.max(extensionY, 0.001), h / 2);

  const fmt = (n: number) => Number(n.toFixed(4));

  return [
    `M ${fmt(ex)} 0`,
    `L ${fmt(w - ex)} 0`,
    // Top-Right
    `C ${fmt(w - 0.62 * ex)} 0, ${fmt(w - 0.36 * ex)} 0, ${fmt(w - 0.185 * ex)} ${fmt(0.088 * ey)}`,
    `C ${fmt(w - 0.1325 * ex)} ${fmt(0.1144 * ey)}, ${fmt(w - 0.1144 * ex)} ${fmt(0.1325 * ey)}, ${fmt(w - 0.088 * ex)} ${fmt(0.185 * ey)}`,
    `C ${fmt(w)} ${fmt(0.36 * ey)}, ${fmt(w)} ${fmt(0.62 * ey)}, ${fmt(w)} ${fmt(ey)}`,
    `L ${fmt(w)} ${fmt(h - ey)}`,
    // Bottom-Right
    `C ${fmt(w)} ${fmt(h - 0.62 * ey)}, ${fmt(w)} ${fmt(h - 0.36 * ey)}, ${fmt(w - 0.088 * ex)} ${fmt(h - 0.185 * ey)}`,
    `C ${fmt(w - 0.1144 * ex)} ${fmt(h - 0.1325 * ey)}, ${fmt(w - 0.1325 * ex)} ${fmt(h - 0.1144 * ey)}, ${fmt(w - 0.185 * ex)} ${fmt(h - 0.088 * ey)}`,
    `C ${fmt(w - 0.36 * ex)} ${fmt(h)}, ${fmt(w - 0.62 * ex)} ${fmt(h)}, ${fmt(w - ex)} ${fmt(h)}`,
    `L ${fmt(ex)} ${fmt(h)}`,
    // Bottom-Left
    `C ${fmt(0.62 * ex)} ${fmt(h)}, ${fmt(0.36 * ex)} ${fmt(h)}, ${fmt(0.185 * ex)} ${fmt(h - 0.088 * ey)}`,
    `C ${fmt(0.1325 * ex)} ${fmt(h - 0.1144 * ey)}, ${fmt(0.1144 * ex)} ${fmt(h - 0.1325 * ey)}, ${fmt(0.088 * ex)} ${fmt(h - 0.185 * ey)}`,
    `C 0 ${fmt(h - 0.36 * ey)}, 0 ${fmt(h - 0.62 * ey)}, 0 ${fmt(h - ey)}`,
    `L 0 ${fmt(ey)}`,
    // Top-Left
    `C 0 ${fmt(0.62 * ey)}, 0 ${fmt(0.36 * ey)}, ${fmt(0.088 * ex)} ${fmt(0.185 * ey)}`,
    `C ${fmt(0.1144 * ex)} ${fmt(0.1325 * ey)}, ${fmt(0.1325 * ex)} ${fmt(0.1144 * ey)}, ${fmt(0.185 * ex)} ${fmt(0.088 * ey)}`,
    `C ${fmt(0.36 * ex)} 0, ${fmt(0.62 * ex)} 0, ${fmt(ex)} 0`,
    'Z',
  ].join(' ');
}
