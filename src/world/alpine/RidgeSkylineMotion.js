// Convert the displayed ridge's displacement from its resting contour into
// screen-height fractions at evenly spaced columns. No accumulated state.
export function ridgeSkylineSamples(ridge, width, height, count = 16, reducedMotion = false) {
  const result = Array(count).fill(0);
  if (reducedMotion || !ridge?.points?.length || ridge.points.length !== ridge.neutralPoints?.length || !(width > 0 && height > 0)) return result;
  const points = ridge.points, neutral = ridge.neutralPoints;
  for (let i = 0; i < count; i++) {
    const x = width * i / Math.max(1, count - 1);
    let j = 0;
    while (j < points.length - 2 && points[j + 1].x < x) j++;
    const a = points[j], b = points[Math.min(j + 1, points.length - 1)];
    const t = Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x || 1)));
    const liftA = neutral[j].y - a.y, liftB = neutral[Math.min(j + 1, points.length - 1)].y - b.y;
    result[i] = Math.max(-1, Math.min(1, (liftA + (liftB - liftA) * t) / height));
  }
  return result;
}
