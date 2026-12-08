import { calculateTrajectory, logisticMapStep } from "../core/logistic-map.js";
import { drawTrajectoryChart } from "../renderers/trajectory-chart.js";

export async function initializeSimulation(onStateChange) {
  const statusBox = document.getElementById("status");

  function setStatus(message) {
    statusBox.textContent = message;
  }

  try {
    const THREE = await import("three");

    const { OrbitControls } =
      await import("three/addons/controls/OrbitControls.js");

    const $ = id => document.getElementById(id);

    const sceneCanvas = $("scene");
    const chartCanvas = $("chart");
    let scene;
    let camera;
    let renderer;
    let controls;
    let cloud;
    let trajectoryLine;
    let trajectoryGeometry;
    let marker;

    let trajectory = [];

    function getParameters() {
      return {
        r: Number($("rSlider").value),
        x0: Number($("xSlider").value),
        iterations: Number($("nSlider").value)
      };
    }

    function createBifurcationCloud() {
      const positions = [];
      const colors = [];

      const rSteps = 220;
      const transient = 180;
      const retained = 90;

      const colorA = new THREE.Color("#35d9ff");
      const colorB = new THREE.Color("#a38cff");

      for (let ri = 0; ri < rSteps; ri++) {
        const r = 2.5 + (4 - 2.5) * ri / (rSteps - 1);
        let x = 0.314159;

        for (let n = 0; n < transient + retained; n++) {
          x = logisticMapStep(r, x);

          if (n >= transient) {
            const px = ((r - 3.25) / 1.5) * 5.3;
            const py = (x - 0.5) * 5;
            const pz =
              ((n - transient) / (retained - 1)) * 5 - 2.5;

            positions.push(px, py, pz);

            const color = colorA.clone().lerp(
              colorB,
              (r - 2.5) / 1.5
            );

            colors.push(color.r, color.g, color.b);
          }
        }
      }

      const geometry = new THREE.BufferGeometry();

      geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3)
      );

      geometry.setAttribute(
        "color",
        new THREE.Float32BufferAttribute(colors, 3)
      );

      const material = new THREE.PointsMaterial({
        size: 0.035,
        vertexColors: true,
        sizeAttenuation: true
      });

      cloud = new THREE.Points(geometry, material);
      scene.add(cloud);
    }

    function createScene() {
      scene = new THREE.Scene();
      scene.background = new THREE.Color("#06101d");
      scene.fog = new THREE.Fog("#06101d", 28, 65);

      camera = new THREE.PerspectiveCamera(48, 1, 0.1, 150);
      camera.position.set(12, 10, 16);

      renderer = new THREE.WebGLRenderer({
        canvas: sceneCanvas,
        antialias: true
      });

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2)
      );

      renderer.outputColorSpace = THREE.SRGBColorSpace;

      controls = new OrbitControls(
        camera,
        renderer.domElement
      );

      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.target.set(0, 0, 0);

      scene.add(new THREE.AmbientLight(0xffffff, 1.5));

      const light = new THREE.DirectionalLight(0xffffff, 2);
      light.position.set(7, 12, 10);
      scene.add(light);

      const grid = new THREE.GridHelper(
        12, 12, 0x31516d, 0x20374e
      );

      grid.position.y = -2.6;
      scene.add(grid);

      const axes = new THREE.AxesHelper(5);
      axes.position.set(-5.5, -2.6, -2.5);
      scene.add(axes);

      createBifurcationCloud();

      trajectoryGeometry = new THREE.BufferGeometry();

      trajectoryLine = new THREE.Line(
        trajectoryGeometry,
        new THREE.LineBasicMaterial({
          color: 0xffbd69
        })
      );

      scene.add(trajectoryLine);

      marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 16),
        new THREE.MeshStandardMaterial({
          color: 0xffbd69,
          emissive: 0x57300a
        })
      );

      scene.add(marker);
      resizeScene();
    }

    function updateTrajectory() {
      const { r, x0, iterations } = getParameters();

      trajectory = calculateTrajectory(
        r,
        x0,
        iterations
      );

      const state = {
        r,
        x0,
        iterations,
        values: trajectory.slice()
      };
      onStateChange(state);

      const positions = [];

      trajectory.forEach((x, n) => {
        positions.push(
          ((r - 3.25) / 1.5) * 5.3,
          (x - 0.5) * 5,
          (n / iterations) * 5 - 2.5
        );
      });

      trajectoryGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3)
      );

      trajectoryGeometry.computeBoundingSphere();

      const last = trajectory[trajectory.length - 1];

      marker.position.set(
        ((r - 3.25) / 1.5) * 5.3,
        (last - 0.5) * 5,
        2.5
      );

      $("rValue").textContent = r.toFixed(2);
      $("xValue").textContent = x0.toFixed(2);
      $("nValue").textContent = String(iterations);

      $("metricX").textContent = last.toFixed(5);

      $("metricRange").textContent =
        Math.min(...trajectory).toFixed(2) +
        "–" +
        Math.max(...trajectory).toFixed(2);

      drawTrajectoryChart(chartCanvas, trajectory);
    }

    function resizeScene() {
      if (!renderer || !camera) {
        return;
      }

      const width = Math.max(1, sceneCanvas.clientWidth);
      const height = Math.max(1, sceneCanvas.clientHeight);

      renderer.setSize(width, height, false);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      drawTrajectoryChart(chartCanvas, trajectory);
    }

    function resetView() {
      camera.position.set(12, 10, 16);
      controls.target.set(0, 0, 0);
      controls.update();
    }

    function animate() {
      requestAnimationFrame(animate);

      if (cloud) {
        cloud.rotation.y += 0.0005;
      }

      controls.update();
      renderer.render(scene, camera);
    }

    function updateSimulation() {
      updateTrajectory();

      const { r } = getParameters();

      setStatus(
        "Simulation updated. Current r = " + r.toFixed(2)
      );
    }

    $("rSlider").addEventListener("input", updateSimulation);
    $("xSlider").addEventListener("input", updateSimulation);
    $("nSlider").addEventListener("input", updateSimulation);

    $("runButton").addEventListener("click", () => {
      updateSimulation();

      setStatus(
        "Simulation complete. Drag the 3D model to rotate and zoom."
      );
    });

    $("resetButton").addEventListener("click", () => {
      $("rSlider").value = "3.70";
      $("xSlider").value = "0.50";
      $("nSlider").value = "120";

      updateSimulation();
      resetView();

      setStatus("Parameters and camera view reset.");
    });

    window.addEventListener("resize", resizeScene);

    createScene();
    updateTrajectory();
    animate();

    setStatus(
      "Ready. Adjust the sliders to explore the logistic map."
    );

  } catch (error) {
    console.error(error);

    setStatus(
      "3D library failed to load. Check internet, use Live Server, " +
      "and inspect the browser Console (F12)."
    );
  }
}
