/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Place one marker per located issue at the centre of its box, nudging markers that would land on
 * top of each other (several issues often share the same region) so each stays clickable.
 * Positions are percentages of the image. Gaps approximate a 28 px marker on a ~700 px wide image.
 */
export function layoutPins(issues, { gapX = 4, gapY = 5.5 } = {}) {
  const placed = [];
  return issues
    .filter((i) => i.bbox)
    .map((issue) => {
      const { x, y, w, h } = issue.bbox;
      const minX = clamp(x + gapX / 2, 3, 97);
      const maxX = clamp(x + w - gapX / 2, minX, 97);
      const minY = clamp(y + gapY / 2, 4, 96);
      const maxY = clamp(y + h - gapY / 2, minY, 96);
      let px = clamp(x + w / 2, 3, 97);
      let py = clamp(y + h / 2, 4, 96);

      const collides = () => placed.some((p) => Math.abs(p.x - px) < gapX && Math.abs(p.y - py) < gapY);
      for (let attempt = 0; attempt < 24 && collides(); attempt += 1) {
        px += gapX;
        if (px > maxX) {
          px = minX;
          py += gapY;
          if (py > maxY) py = minY;
        }
      }
      placed.push({ x: px, y: py });
      return { id: issue.id, x: Number(px.toFixed(2)), y: Number(py.toFixed(2)) };
    });
}
