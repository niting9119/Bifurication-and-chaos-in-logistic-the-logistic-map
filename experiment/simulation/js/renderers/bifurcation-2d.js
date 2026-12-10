function prepareCanvas(canvas) {
  const bounds = canvas.getBoundingClientRect();
  if (bounds.width < 2 || bounds.height < 2) {
    return null;
  }

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(bounds.width * ratio);
  const pixelHeight = Math.round(bounds.height * ratio);

  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  const context = canvas.getContext("2d");
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { context, width: bounds.width, height: bounds.height };
}

export function drawBifurcationDiagram(canvas, state, points) {
  const prepared = prepareCanvas(canvas);
  if (!prepared) {
    return;
  }

  const { context, width, height } = prepared;
  const left = 54;
  const right = 18;
  const top = 18;
  const bottom = 45;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;

  context.clearRect(0, 0, width, height);
  context.fillStyle = "#050d18";
  context.fillRect(0, 0, width, height);
  context.font = "12px Arial, sans-serif";
  context.lineWidth = 1;
  context.strokeStyle = "#243b54";
  context.fillStyle = "#9db0ca";

  for (let tick = 0; tick <= 5; tick += 1) {
    const value = 1 - tick / 5;
    const y = top + tick * plotHeight / 5;

    context.beginPath();
    context.moveTo(left, y);
    context.lineTo(left + plotWidth, y);
    context.stroke();
    context.textAlign = "right";
    context.textBaseline = "middle";
    context.fillText(value.toFixed(1), left - 8, y);
  }

  for (let tick = 0; tick <= 4; tick += 1) {
    const x = left + tick * plotWidth / 4;

    context.beginPath();
    context.moveTo(x, top);
    context.lineTo(x, top + plotHeight);
    context.stroke();
    context.textAlign = "center";
    context.textBaseline = "top";
    context.fillText(String(tick), x, top + plotHeight + 6);
  }

  context.save();
  context.beginPath();
  context.rect(left, top, plotWidth, plotHeight);
  context.clip();
  context.fillStyle = "rgba(66, 217, 255, 0.72)";

  for (let index = 0; index < points.length; index += 2) {
    const x = left + points[index] / 4 * plotWidth;
    const y = top + (1 - points[index + 1]) * plotHeight;
    context.fillRect(x, y, 1, 1.2);
  }

  const markerX = left + state.r / 4 * plotWidth;
  context.beginPath();
  context.setLineDash([5, 4]);
  context.moveTo(markerX, top);
  context.lineTo(markerX, top + plotHeight);
  context.strokeStyle = "#ffbd69";
  context.lineWidth = 1.5;
  context.stroke();
  context.restore();

  context.fillStyle = "#cbd9ea";
  context.textAlign = "center";
  context.textBaseline = "bottom";
  context.fillText("Control parameter r", left + plotWidth / 2, height - 2);
  context.save();
  context.translate(13, top + plotHeight / 2);
  context.rotate(-Math.PI / 2);
  context.textAlign = "center";
  context.textBaseline = "top";
  context.fillText("State x", 0, 0);
  context.restore();
}
