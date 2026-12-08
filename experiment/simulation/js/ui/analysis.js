const periodTwoLimit = 1 + Math.sqrt(6);
const chaosThreshold = 3.5699457;

export function updateIterationTable(values, tableBody) {
  const rows = document.createDocumentFragment();
  values.forEach((value, iteration) => {
    const row = document.createElement("tr");
    const iterationCell = document.createElement("td");
    const stateCell = document.createElement("td");
    iterationCell.textContent = String(iteration);
    stateCell.textContent = value.toFixed(8);
    row.append(iterationCell, stateCell);
    rows.append(row);
  });
  tableBody.replaceChildren(rows);
}

export function updateAnalysis(state, behaviourText, fixedPointText) {
  const { r } = state;
  const fixedPoint = r > 1 ? (r - 1) / r : 0;

  if (r < 1) {
    behaviourText.textContent = "Stable equilibrium: the state approaches zero.";
    fixedPointText.textContent = `The zero fixed point is stable (multiplier r = ${r.toFixed(2)}).`;
  } else if (r === 1) {
    behaviourText.textContent = "At r = 1, positive states approach zero slowly.";
    fixedPointText.textContent = "The zero fixed point is at a stability boundary (multiplier 1).";
  } else if (r < 3) {
    behaviourText.textContent = `Stable equilibrium: the state approaches x* ≈ ${fixedPoint.toFixed(5)}.`;
    fixedPointText.textContent = `The nonzero fixed point is stable; its multiplier is 2 − r = ${(2 - r).toFixed(2)}.`;
  } else if (r === 3) {
    behaviourText.textContent = "Period doubling begins: the stable fixed point reaches its stability boundary.";
    fixedPointText.textContent = `The nonzero point is x* ≈ ${fixedPoint.toFixed(5)} with multiplier −1.`;
  } else if (r < periodTwoLimit) {
    behaviourText.textContent = "Typical trajectories approach a repeating period-2 cycle.";
    fixedPointText.textContent = `The nonzero fixed point x* ≈ ${fixedPoint.toFixed(5)} is unstable.`;
  } else if (r < chaosThreshold) {
    behaviourText.textContent = "Higher-period cycles form through successive period doublings.";
    fixedPointText.textContent = `The nonzero fixed point x* ≈ ${fixedPoint.toFixed(5)} is unstable.`;
  } else {
    behaviourText.textContent = "Chaotic behaviour is common here; periodic windows and exceptional initial states also occur.";
    fixedPointText.textContent = `The nonzero fixed point x* ≈ ${fixedPoint.toFixed(5)} is unstable.`;
  }
}
