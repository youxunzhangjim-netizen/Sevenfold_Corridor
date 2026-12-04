import type { Point, Rect, Branch } from "./model";
export function overlaps(p: Point, r: Rect, radius: number) {
  const x = Math.max(r.x, Math.min(p.x, r.x + r.w)),
    y = Math.max(r.y, Math.min(p.y, r.y + r.h));
  return (p.x - x) ** 2 + (p.y - y) ** 2 < radius ** 2 - 1e-8;
}
export function crossings(a: Point, b: Point, branches: Branch[]) {
  if (![a.x, a.y, b.x, b.y].every(Number.isFinite))
    throw new Error("Non-finite movement");
  return branches
    .flatMap((point) => {
      const c = Math.cos(point.angle),
        s = Math.sin(point.angle);
      const rotate = (p: Point) => ({
        x: (p.x - point.x) * c + (p.y - point.y) * s,
        y: -(p.x - point.x) * s + (p.y - point.y) * c,
      });
      const p = rotate(a),
        q = rotate(b);
      if (Math.abs(p.y) < 1e-9) p.y = 0;
      if (Math.abs(q.y) < 1e-9) q.y = 0;
      let delta = 0;
      if (p.y <= 0 && q.y > 0) delta = 1;
      else if (p.y > 0 && q.y <= 0) delta = -1;
      if (!delta) return [];
      const t = -p.y / (q.y - p.y);
      return p.x + t * (q.x - p.x) > 1e-7 ? [{ point, delta, t }] : [];
    })
    .sort((a, b) => a.t - b.t || a.point.id.localeCompare(b.point.id));
}
export function roomWalls(r: Rect, top: boolean): Rect[] {
  const gap = 54,
    c = r.x + r.w / 2;
  return [
    { x: r.x, y: r.y, w: 6, h: r.h },
    { x: r.x + r.w - 6, y: r.y, w: 6, h: r.h },
    { x: r.x, y: top ? r.y + r.h - 6 : r.y, w: r.w, h: 6 },
    { x: r.x, y: top ? r.y : r.y + r.h - 6, w: c - gap / 2 - r.x, h: 6 },
    {
      x: c + gap / 2,
      y: top ? r.y : r.y + r.h - 6,
      w: r.x + r.w - c - gap / 2,
      h: 6,
    },
  ];
}
