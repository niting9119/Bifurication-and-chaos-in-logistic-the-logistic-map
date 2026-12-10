const SECTIONS = [
  { id: "aim", label: "Aim", type: "markdown", file: "experiment/aim.md" },
  { id: "theory", label: "Theory", type: "markdown", file: "experiment/theory.md" },
  { id: "pretest", label: "Pretest", type: "quiz", file: "experiment/pretest.json", title: "Pretest" },
  { id: "procedure", label: "Procedure", type: "markdown", file: "experiment/procedure.md" },
  { id: "simulation", label: "Simulation", type: "simulation" },
  { id: "posttest", label: "Posttest", type: "quiz", file: "experiment/posttest.json", title: "Posttest" },
  { id: "references", label: "References", type: "references", file: "experiment/references.md" },
  { id: "feedback", label: "Feedback", type: "feedback" }
];

const shell = document.getElementById("vlShell");
const menuToggle = document.getElementById("vlMenuToggle");
const backdrop = document.getElementById("vlBackdrop");
const navLinks = Array.from(document.querySelectorAll(".vl-nav-link"));
const contentRoot = document.getElementById("vlSectionContent");
const titleElement = document.getElementById("vlExperimentTitle");

const cache = new Map();

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatMathExpression(tex) {
  let expr = escapeHtml(tex.trim());
  expr = expr
    .replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, "($1) / ($2)")
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1) / ($2)")
    .replace(/\\sqrt\{([^{}]+)\}/g, "√($1)")
    .replace(/\\implies/g, "⇒")
    .replace(/\\approx/g, "≈")
    .replace(/\\lesssim/g, "≲")
    .replace(/\\le/g, "≤")
    .replace(/\\ge/g, "≥")
    .replace(/\\to/g, "→")
    .replace(/\\in/g, "∈")
    .replace(/\\dots/g, "…")
    .replace(/\\cdot/g, "·")
    .replace(/\\times/g, "×")
    .replace(/\\delta/g, "δ")
    .replace(/\\epsilon/g, "ε")
    .replace(/\\infty/g, "∞")
    .replace(/\\big\(/g, "(")
    .replace(/\\big\)/g, ")")
    .replace(/\\,/g, " ")
    .replace(/_\{([^{}]+)\}/g, "<sub>$1</sub>")
    .replace(/_([A-Za-z0-9*]+)/g, "<sub>$1</sub>")
    .replace(/\^\{([^{}]+)\}/g, "<sup>$1</sup>")
    .replace(/\^([A-Za-z0-9*]+)/g, "<sup>$1</sup>");
  return expr;
}

function formatInline(text) {
  const mathTokens = [];
  let working = text.replace(/\$([^$]+)\$/g, (_, math) => {
    const token = `@@MATH${mathTokens.length}@@`;
    mathTokens.push(`<span class="vl-math-inline">${formatMathExpression(math)}</span>`);
    return token;
  });

  working = escapeHtml(working);
  working = working.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  working = working.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  working = working.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  working = working.replace(/`([^`]+)`/g, "<code>$1</code>");

  mathTokens.forEach((html, index) => {
    working = working.replace(`@@MATH${index}@@`, html);
  });

  return working;
}

function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    if (trimmed === "---") {
      out.push("<hr>");
      index += 1;
      continue;
    }

    if (trimmed.startsWith("$$") && trimmed.endsWith("$$") && trimmed.length > 4) {
      const inner = trimmed.slice(2, -2);
      out.push(`<div class="vl-math-block">${formatMathExpression(inner)}</div>`);
      index += 1;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      out.push(`<h3>${formatInline(trimmed.slice(4))}</h3>`);
      index += 1;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      out.push(`<h2>${formatInline(trimmed.slice(3))}</h2>`);
      index += 1;
      continue;
    }

    if (trimmed.includes("|") && index + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[index + 1])) {
      const parseCells = (row) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
      const headers = parseCells(trimmed);
      index += 2;
      const bodyRows = [];
      while (index < lines.length && lines[index].includes("|") && lines[index].trim()) {
        bodyRows.push(parseCells(lines[index]));
        index += 1;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${formatInline(h)}</th>`).join("")}</tr></thead>`;
      const tbody = `<tbody>${bodyRows.map((row) => `<tr>${row.map((cell) => `<td>${formatInline(cell)}</td>`).join("")}</tr>`).join("")}</tbody>`;
      out.push(`<div class="vl-table-wrap"><table class="vl-table">${thead}${tbody}</table></div>`);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (index < lines.length) {
        const current = lines[index].trim();
        if (/^\d+\.\s+/.test(current)) {
          items.push(current.replace(/^\d+\.\s+/, ""));
          index += 1;
        } else if (/^\s+-\s+/.test(lines[index])) {
          items[items.length - 1] += `<br>• ${current.replace(/^-\s+/, "")}`;
          index += 1;
        } else {
          break;
        }
      }
      out.push(`<ol>${items.map((item) => `<li>${formatInline(item)}</li>`).join("")}</ol>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*]\s+/, ""));
        index += 1;
      }
      out.push(`<ul>${items.map((item) => `<li>${formatInline(item)}</li>`).join("")}</ul>`);
      continue;
    }

    const paragraph = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      !lines[index].trim().startsWith("#") &&
      !lines[index].trim().startsWith("$$") &&
      lines[index].trim() !== "---" &&
      !/^[-*]\s+/.test(lines[index].trim()) &&
      !/^\d+\.\s+/.test(lines[index].trim())
    ) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    out.push(`<p>${formatInline(paragraph.join(" "))}</p>`);
  }

  return out.join("\n");
}

async function fetchText(path) {
  if (cache.has(path)) {
    return cache.get(path);
  }
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Unable to load ${path}`);
  }
  const text = await response.text();
  cache.set(path, text);
  return text;
}

async function fetchJson(path) {
  if (cache.has(path)) {
    return cache.get(path);
  }
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Unable to load ${path}`);
  }
  const json = await response.json();
  cache.set(path, json);
  return json;
}

function renderQuiz(quizData, sectionTitle) {
  const questions = Array.isArray(quizData.questions) ? quizData.questions : [];
  const form = document.createElement("form");
  form.className = "vl-quiz-form";

  const intro = document.createElement("p");
  intro.className = "vl-quiz-intro";
  intro.textContent = `Answer the following ${questions.length} ${sectionTitle.toLowerCase()} questions and click Submit to check your understanding.`;
  form.appendChild(intro);

  const cards = questions.map((item, qIndex) => {
    const card = document.createElement("div");
    card.className = "vl-quiz-card";

    const questionHeading = document.createElement("p");
    questionHeading.className = "vl-quiz-question";
    questionHeading.textContent = `Q${qIndex + 1}. ${item.question}`;
    card.appendChild(questionHeading);

    const optionsWrap = document.createElement("div");
    optionsWrap.className = "vl-quiz-options";

    Object.entries(item.answers || {}).forEach(([key, label]) => {
      const optionLabel = document.createElement("label");
      optionLabel.className = "vl-quiz-option";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `question_${qIndex}`;
      radio.value = key;

      const textSpan = document.createElement("span");
      textSpan.textContent = `${key.toUpperCase()}) ${label}`;

      optionLabel.append(radio, textSpan);
      optionsWrap.appendChild(optionLabel);
    });

    const explanationBox = document.createElement("div");
    explanationBox.className = "vl-quiz-explanation";
    explanationBox.hidden = true;

    card.append(optionsWrap, explanationBox);
    form.appendChild(card);

    return { card, item, explanationBox };
  });

  const actions = document.createElement("div");
  actions.className = "vl-quiz-actions";

  const submitButton = document.createElement("button");
  submitButton.type = "submit";
  submitButton.className = "vl-btn";
  submitButton.textContent = `Submit ${sectionTitle}`;

  const resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.className = "vl-btn vl-btn-secondary";
  resetButton.textContent = "Reset";

  const scoreBox = document.createElement("span");
  scoreBox.className = "vl-quiz-score";

  actions.append(submitButton, resetButton, scoreBox);
  form.appendChild(actions);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let score = 0;

    cards.forEach(({ card, item, explanationBox }, qIndex) => {
      const selected = form.querySelector(`input[name="question_${qIndex}"]:checked`);
      const chosenKey = selected ? selected.value : null;
      const isCorrect = chosenKey === item.correctAnswer;

      card.classList.remove("is-correct", "is-incorrect");
      card.classList.add(isCorrect ? "is-correct" : "is-incorrect");

      if (isCorrect) {
        score += 1;
      }

      const explanationText =
        (chosenKey && item.explanations && item.explanations[chosenKey]) ||
        (item.explanations && item.explanations[item.correctAnswer]) ||
        "";

      explanationBox.hidden = false;
      explanationBox.innerHTML =
        `<strong>${isCorrect ? "Correct" : `Incorrect (Correct answer: ${String(item.correctAnswer).toUpperCase()})`}</strong>` +
        (explanationText ? `<br>${explanationText}` : "");
    });

    scoreBox.textContent = `Score: ${score} / ${questions.length}`;
  });

  resetButton.addEventListener("click", () => {
    form.reset();
    scoreBox.textContent = "";
    cards.forEach(({ card, explanationBox }) => {
      card.classList.remove("is-correct", "is-incorrect");
      explanationBox.hidden = true;
      explanationBox.innerHTML = "";
    });
  });

  contentRoot.replaceChildren(form);
}

function renderSimulation() {
  const toolbar = document.createElement("div");
  toolbar.className = "vl-sim-toolbar";

  const note = document.createElement("span");
  note.className = "vl-sim-note";
  note.textContent = "Interactive Logistic Map Simulator (3D & 2D Bifurcation Diagrams + Trajectory Plot)";

  const openLink = document.createElement("a");
  openLink.className = "vl-btn vl-btn-secondary";
  openLink.href = "experiment/simulation/index.html";
  openLink.target = "_blank";
  openLink.rel = "noopener noreferrer";
  openLink.textContent = "Open Fullscreen";

  toolbar.append(note, openLink);

  const frame = document.createElement("iframe");
  frame.className = "vl-sim-frame";
  frame.id = "vlSimulationFrame";
  frame.src = "experiment/simulation/index.html?embedded=1";
  frame.title = "Bifurcation and Chaos in the Logistic Map Simulation";

  contentRoot.replaceChildren(toolbar, frame);
}

function renderFeedback() {
  const container = document.createElement("div");
  container.innerHTML = `
    <p>Please share your feedback on the <strong>Bifurcation and Chaos in the Logistic Map</strong> virtual lab experiment.</p>
    <form class="vl-form" id="vlFeedbackForm">
      <div class="vl-form-row">
        <label for="fbName">Name</label>
        <input id="fbName" type="text" required placeholder="Enter your full name">
      </div>
      <div class="vl-form-row">
        <label for="fbEmail">Email ID</label>
        <input id="fbEmail" type="email" required placeholder="name@institute.edu">
      </div>
      <div class="vl-form-row">
        <label for="fbInstitute">Institute / Organization</label>
        <input id="fbInstitute" type="text" placeholder="Enter your college or university name">
      </div>
      <div class="vl-form-row">
        <label for="fbRating">How helpful was the interactive simulation?</label>
        <select id="fbRating">
          <option value="5">5 - Excellent</option>
          <option value="4" selected>4 - Very Good</option>
          <option value="3">3 - Good</option>
          <option value="2">2 - Fair</option>
          <option value="1">1 - Needs Improvement</option>
        </select>
      </div>
      <div class="vl-form-row">
        <label for="fbComments">Suggestions / Comments</label>
        <textarea id="fbComments" rows="4" required placeholder="Share your experience or suggestions..."></textarea>
      </div>
      <button type="submit" class="vl-btn">Submit Feedback</button>
      <div id="fbStatus" class="vl-alert-success" hidden></div>
    </form>
  `;

  contentRoot.replaceChildren(container);

  const form = document.getElementById("vlFeedbackForm");
  const status = document.getElementById("fbStatus");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("fbName").value.trim();
    status.textContent = `Thank you${name ? `, ${name}` : ""}! Your feedback for this Virtual Lab experiment has been recorded.`;
    status.hidden = false;
    form.reset();
  });
}

async function activateSection(sectionId, updateHash = true) {
  const section = SECTIONS.find((item) => item.id === sectionId) || SECTIONS[0];

  navLinks.forEach((link) => {
    const active = link.dataset.section === section.id;
    link.classList.toggle("is-active", active);
    if (active) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  if (updateHash && window.location.hash !== `#${section.id}`) {
    window.history.replaceState(null, "", `#${section.id}`);
  }

  if (window.innerWidth <= 820) {
    shell.classList.remove("is-mobile-open");
  }

  try {
    if (section.type === "markdown") {
      const md = await fetchText(section.file);
      contentRoot.innerHTML = renderMarkdown(md);
    } else if (section.type === "references") {
      const refsMd = await fetchText(section.file);
      let contributorsMd = "";
      try {
        contributorsMd = await fetchText("experiment/contributors.md");
      } catch {
        contributorsMd = "";
      }
      const trimmedContributors = contributorsMd.trim();
      contentRoot.innerHTML = renderMarkdown(refsMd) + (trimmedContributors ? `<hr>${renderMarkdown(trimmedContributors)}` : "");
    } else if (section.type === "quiz") {
      const quizData = await fetchJson(section.file);
      renderQuiz(quizData, section.title);
    } else if (section.type === "simulation") {
      renderSimulation();
    } else if (section.type === "feedback") {
      renderFeedback();
    }
  } catch (error) {
    contentRoot.innerHTML = `<p>Unable to load section content. Please run the local server using <code>npm start</code> and refresh the page.</p>`;
    console.error(error);
  }
}

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    activateSection(link.dataset.section);
  });
});

menuToggle.addEventListener("click", () => {
  if (window.innerWidth <= 820) {
    shell.classList.toggle("is-mobile-open");
  } else {
    shell.classList.toggle("is-sidebar-collapsed");
  }
});

backdrop.addEventListener("click", () => {
  shell.classList.remove("is-mobile-open");
});

window.addEventListener("message", (event) => {
  if (event.data && event.data.type === "vl-sim-height") {
    const frame = document.getElementById("vlSimulationFrame");
    if (frame && Number(event.data.height) > 200) {
      frame.style.height = `${Math.ceil(Number(event.data.height)) + 16}px`;
    }
  }
});

window.addEventListener("hashchange", () => {
  const target = window.location.hash.replace(/^#/, "");
  activateSection(target || "aim", false);
});

async function initializeApp() {
  try {
    const name = (await fetchText("experiment/experiment-name.md"))
      .replace(/^#+\s*/, "")
      .trim();
    if (name) {
      titleElement.textContent = name;
      document.title = `${name} | Virtual Labs`;
    }
  } catch {
    // Keep default title
  }

  const initialSection = window.location.hash.replace(/^#/, "") || "aim";
  activateSection(initialSection, false);
}

initializeApp();
