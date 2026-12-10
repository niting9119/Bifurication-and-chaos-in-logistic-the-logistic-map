export function drawTrajectoryChart(canvas, trajectory) {
  const context = canvas.getContext("2d");
  if (!context || trajectory.length < 2) {
    return;
  }

  const rect = canvas.getBoundingClientRect();
  if (rect.width < 2) {
    return;
  }

  const width = rect.width;
  const height = 260;
  const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(width * devicePixelRatio);
  canvas.height = Math.round(height * devicePixelRatio);
  context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

  context.clearRect(0, 0, width, height);
  context.fillStyle = "#091728";
  context.fillRect(0, 0, width, height);

  const left = 48;
  const right = 16;
  const top = 18;
  const bottom = 32;
  const plotWidth = Math.max(1, width - left - right);
  const plotHeight = height - top - bottom;

  context.font = "12px Arial";
  context.lineWidth = 1;
  context.strokeStyle = "#243b54";
  context.fillStyle = "#9db0ca";

  for (let index = 0; index <= 5; index += 1) {
    const y = top + plotHeight * index / 5;

    context.beginPath();
    context.moveTo(left, y);
    context.lineTo(width - right, y);
    context.stroke();

    context.textAlign = "right";
    context.fillText((1 - index / 5).toFixed(1), left - 9, y + 4);
  }

  for (let index = 0; index <= 4; index += 1) {
    const x = left + plotWidth * index / 4;

    context.beginPath();
    context.moveTo(x, top);
    context.lineTo(x, top + plotHeight);
    context.stroke();

    context.textAlign = "center";
    const iteration = Math.round((trajectory.length - 1) * index / 4);
    context.fillText(String(iteration), x, height - 10);
  }

  context.save();
  context.beginPath();
  context.rect(left, top, plotWidth, plotHeight);
  context.clip();
  context.beginPath();

  trajectory.forEach((value, index) => {
    const x = left + index / (trajectory.length - 1) * plotWidth;
    const y = top + (1 - value) * plotHeight;
    if (index === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  });

  context.strokeStyle = "#42d9ff";
  context.lineWidth = 2.2;
  context.lineJoin = "round";
  context.lineCap = "round";
  context.shadowColor = "#42d9ff";
  context.shadowBlur = 3;
  context.stroke();
  context.restore();

  const last = trajectory[trajectory.length - 1];
  context.beginPath();
  context.arc(left + plotWidth, top + (1 - last) * plotHeight, 4, 0, Math.PI * 2);
  context.fillStyle = "#ffbd69";
  context.shadowColor = "#ffbd69";
  context.shadowBlur = 8;
  context.fill();
  context.shadowBlur = 0;
}
