import {
  calculateBifurcationPoints,
  calculateTrajectory
} from "./core/logistic-map.js";
import { drawBifurcationDiagram } from "./renderers/bifurcation-2d.js";
import { initializeSimulation } from "./controllers/simulation.js";
import { updateAnalysis, updateIterationTable } from "./ui/analysis.js";

const bifurcationCanvas = document.getElementById("addonBifurcationCanvas");
const viewer = document.querySelector(".viewer");
const sceneCanvas = document.getElementById("scene");
const diagramHeading = document.getElementById("addonDiagramHeading");
const tableBody = document.getElementById("addonIterationRows");
const behaviourText = document.getElementById("addonBehaviourText");
const fixedPointText = document.getElementById("addonFixedPointText");
const rSlider = document.getElementById("rSlider");
const xSlider = document.getElementById("xSlider");
const iterationSlider = document.getElementById("nSlider");
const bifurcationPoints = calculateBifurcationPoints();
let activeView = "3d";
let currentState = readCurrentControls();

function readCurrentControls() {
  const r = Number(rSlider.value);
  const x0 = Number(xSlider.value);
  const iterations = Number(iterationSlider.value);
  const values = calculateTrajectory(r, x0, iterations);
  return { r, x0, iterations, values };
}

function renderFeatures(state) {
  currentState = state;
  updateAnalysis(state, behaviourText, fixedPointText);
  updateIterationTable(state.values, tableBody);

  if (activeView === "2d") {
    drawBifurcationDiagram(bifurcationCanvas, state, bifurcationPoints);
  }
}

function setDiagramView(viewName) {
  activeView = viewName;
  viewer.dataset.addonMode = viewName;
  diagramHeading.textContent = viewName === "2d"
    ? "Numerical 2D Bifurcation Diagram"
    : "Interactive 3D Bifurcation Diagram";
  sceneCanvas.hidden = viewName === "2d";
  bifurcationCanvas.hidden = viewName !== "2d";

  document.querySelectorAll("[data-addon-view]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.addonView === viewName));
  });

  if (viewName === "2d") {
    drawBifurcationDiagram(bifurcationCanvas, currentState, bifurcationPoints);
  } else {
    window.dispatchEvent(new Event("resize"));
  }
}

document.querySelectorAll("[data-addon-view]").forEach((button) => {
  button.addEventListener("click", () => setDiagramView(button.dataset.addonView));
});

document.querySelectorAll("[data-addon-r]").forEach((button) => {
  button.addEventListener("click", () => {
    rSlider.value = button.dataset.addonR;
    rSlider.dispatchEvent(new Event("input", { bubbles: true }));
  });
});

window.addEventListener("resize", () => {
  if (activeView === "2d") {
    drawBifurcationDiagram(bifurcationCanvas, currentState, bifurcationPoints);
  }
});

setDiagramView("3d");
renderFeatures(currentState);
initializeSimulation(renderFeatures);
