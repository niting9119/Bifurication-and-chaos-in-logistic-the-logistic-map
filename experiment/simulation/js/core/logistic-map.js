export function logisticMapStep(r, x) {
  return r * x * (1 - x);
}

export function calculateTrajectory(r, x0, iterations) {
  const values = [x0];
  let x = x0;

  for (let iteration = 0; iteration < iterations; iteration += 1) {
    x = logisticMapStep(r, x);

    if (!Number.isFinite(x)) {
      x = 0;
    }

    x = Math.max(0, Math.min(1, x));
    values.push(x);
  }

  return values;
}

export function calculateBifurcationPoints(
  resolution = 700,
  transient = 450,
  retainedIterations = 90
) {
  const points = new Float32Array(resolution * retainedIterations * 2);
  let offset = 0;

  for (let index = 0; index < resolution; index += 1) {
    const r = 4 * index / (resolution - 1);
    let x = 0.314159;

    for (let iteration = 0; iteration < transient + retainedIterations; iteration += 1) {
      x = logisticMapStep(r, x);
      if (iteration >= transient) {
        points[offset] = r;
        points[offset + 1] = x;
        offset += 2;
      }
    }
  }

  return points;
}
