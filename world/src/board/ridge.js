// A single walk over the actual SVG cubics serves both the watercolour
// washes and the tangent/pressure samples along the stroke. Calling the
// browser's getPointAtLength at every sample remeasures the complete path.
export function sampleRidge({start, segments}) {
  const samples = [{x: start[0], y: start[1], d: 0}];
  let total = 0;
  const add = (x, y) => {
    const prev = samples.at(-1);
    const delta = Math.hypot(x - prev.x, y - prev.y);
    if (!delta) return;
    total += delta;
    samples.push({x, y, d: total});
  };
  add(...segments[0][0]);
  for (const [p, a, b, q] of segments) {
    // Dense enough to preserve the pressure peaks even on very tall screens.
    const steps = Math.max(96, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2));
    for (let j = 1; j <= steps; j++) {
      const t = j / steps, u = 1 - t;
      const axis = i => p[i] * u ** 3 + 3 * t * u * (u * a[i] + t * b[i]) + q[i] * t ** 3;
      add(axis(0), axis(1));
    }
  }
  function pointAt(d) {
    if (d <= 0) return samples[0];
    if (d >= total) return samples.at(-1);
    let lo = 0, hi = samples.length - 1;
    while (hi > lo + 1) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].d < d) lo = mid; else hi = mid;
    }
    const p = samples[lo], q = samples[hi], t = (d - p.d) / (q.d - p.d);
    return {x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t};
  }
  return {total, pointAt};
}
