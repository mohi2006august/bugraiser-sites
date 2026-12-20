// The BugRaiser logo mark, redrawn as vectors from brand/logo-original.png: two
// circles (head and body), lines at 22.5° and 30°, and two arcs closing the
// centre piece, fitted to the PNG's edges. Each outline is a list of segments:
// ["M" | "L", x, y] or ["A", centreX, centreY, radius, x, y] for an arc of
// under 180° from the previous point. The origin is the top-left of the mark.

export const WIDTH = 356;
export const HEIGHT = 429;

export const OUTLINES = {
  head: [["M",94.73,120.19],["L",178,85.7],["L",261.27,120.19],["A",178,130.85,83.95,94.73,120.19]],
  antennaLeft: [["M",94.04,11.5],["L",124.86,28.1],["L",143.47,63.41],["L",154.53,57.59],["L",134.14,18.9],["L",99.96,0.5]],
  antennaRight: [["M",261.96,11.5],["L",231.14,28.1],["L",212.53,63.41],["L",201.47,57.59],["L",221.86,18.9],["L",256.04,0.5]],
  wingLeft: [["M",172.76,105.47],["L",133.61,173.29],["L",165,160.28],["L",165,197.56],["L",44.51,406.25],["A",178,288.5,178,67.19,149.2]],
  wingRight: [["M",183.24,105.47],["L",222.39,173.29],["L",191,160.28],["L",191,197.56],["L",311.49,406.25],["A",178,288.5,178,288.81,149.2]],
  centre: [["M",178,215],["L",91.31,365.15],["A",254.75,232.5,210.5,178,428.51],["A",101.25,232.5,210.5,264.69,365.15]],
};

/** SVG path data for one outline. */
export function toPath(outline) {
  let [x, y] = [0, 0];
  const parts = outline.map((seg) => {
    if (seg[0] !== "A") {
      [x, y] = [seg[1], seg[2]];
      return `${seg[0]}${x} ${y}`;
    }
    const [, cx, cy, r, ex, ey] = seg;
    const sweep = sweepOf(cx, cy, x, y, ex, ey) > 0 ? 1 : 0;
    [x, y] = [ex, ey];
    return `A${r} ${r} 0 0 ${sweep} ${ex} ${ey}`;
  });
  return parts.join("") + "Z";
}

/** Signed angle (radians, under π) from the start to the end point around the centre. */
function sweepOf(cx, cy, sx, sy, ex, ey) {
  let delta = Math.atan2(ey - cy, ex - cx) - Math.atan2(sy - cy, sx - cx);
  if (delta > Math.PI) delta -= 2 * Math.PI;
  if (delta < -Math.PI) delta += 2 * Math.PI;
  return delta;
}

/** The outline as points, with arcs split into steps of at most `step` radians. */
export function toPoints(outline, step = Math.PI / 90) {
  const points = [];
  for (const seg of outline) {
    if (seg[0] !== "A") {
      points.push([seg[1], seg[2]]);
      continue;
    }
    const [, cx, cy, r, ex, ey] = seg;
    const [sx, sy] = points[points.length - 1];
    const start = Math.atan2(sy - cy, sx - cx);
    const delta = sweepOf(cx, cy, sx, sy, ex, ey);
    const n = Math.max(1, Math.ceil(Math.abs(delta) / step));
    for (let i = 1; i < n; i++) {
      const angle = start + (delta * i) / n;
      points.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
    }
    points.push([ex, ey]);
  }
  return points;
}
