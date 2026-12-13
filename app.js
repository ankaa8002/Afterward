
"use strict";

/* =========================================
   AFTERWARD — RESEARCH ATLAS ENGINE
   Research database: data/studies.json
========================================= */

const $ = id => document.getElementById(id);

const STORAGE_KEY = "afterward_candidate_studies_v4";

const state = {
  studies: [],
  candidates: [],
  selectedStudies: [],
  activeGapStatus: ""
};

const OUTCOME_STATUSES = [
  "Studied",
  "Not Assessed",
  "Not Reported",
  "Unclear"
];

/* =========================================
   HELPERS
========================================= */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function normalize(value) {
  return String(value ?? "").trim().toLowerCase();
}

function displayValue(value) {
  if (value === undefined || value === null || value === "") {
    return "Not reported in this record";
  }

  return Array.isArray(value) ? value.join(", ") : String(value);
}

function getOutcomes(study) {
  return Array.isArray(study.outcome) ? study.outcome : [];
}

function getAssessments(study) {
  return Array.isArray(study.outcomeAssessments)
    ? study.outcomeAssessments
    : [];
}

function isCandidate(study) {
  return study.verificationStatus === "UNVERIFIED";
}

function getDesign(study) {
  return study.design || study.type || "Not specified";
}

function validURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function allStudies() {
  return [...state.studies, ...state.candidates];
}

function showMessage(message, type = "info") {
  const element = $("submission-message");
  if (!element) return;

  element.textContent = message;
  element.dataset.status = type;
}

/* =========================================
   STORAGE
========================================= */

function loadCandidates() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      state.candidates = [];
      return;
    }

    const parsed = JSON.parse(saved);

    state.candidates = Array.isArray(parsed)
      ? parsed.filter(item =>
          item &&
          item.id &&
          item.title &&
          item.verificationStatus === "UNVERIFIED"
        )
      : [];

  } catch (error) {
    console.error("Storage loading failed:", error);
    state.candidates = [];
    showMessage("Saved drafts could not be loaded.", "error");
  }
}

function saveCandidates() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(state.candidates)
    );
    return true;
  } catch (error) {
    console.error("Storage saving failed:", error);
    return false;
  }
}

/* =========================================
   LOAD RESEARCH DATABASE
========================================= */

async function loadStudies() {
  const message = $("results-message");

  try {
    // IMPORTANT: GitHub Pages is case-sensitive.
    // The actual folder must be named "data".

    const databaseURL = new URL(
      "./data/studies.json",
      document.baseURI
    );

    const response = await fetch(databaseURL.href);

    if (!response.ok) {
      throw new Error(
        `Database request failed: HTTP ${response.status}`
      );
    }

    const data = await response.json();

    const records = Array.isArray(data)
      ? data
      : data.studies;

    if (!Array.isArray(records)) {
      throw new Error("The JSON file must contain a studies array.");
    }

    state.studies = records.filter(study =>
      study && study.id && study.title
    );

    console.log(
      "AFTERWARD database loaded:",
      state.studies.length,
      "studies"
    );

    if (message) {
      message.textContent =
        `${state.studies.length} research records loaded successfully.`;
    }

  } catch (error) {
    console.error("AFTERWARD database error:", error);

    state.studies = [];

    if (message) {
      message.textContent =
        "Research database unavailable. Check that data/studies.json exists and contains valid JSON.";
    }
  }

  loadCandidates();
  initializeAtlas();
}

/* =========================================
   STATISTICS
========================================= */

function updateStatistics() {
  const outcomes = new Set(
    state.studies.flatMap(getOutcomes)
  );

  const years = new Set(
    state.studies.map(study => study.year).filter(Boolean)
  );

  if ($("study-count")) {
    $("study-count").textContent = state.studies.length;
  }

  if ($("outcome-count")) {
    $("outcome-count").textContent = outcomes.size;
  }

  if ($("year-count")) {
    $("year-count").textContent = years.size;
  }
}

/* =========================================
   SEARCH AND FILTER
========================================= */

function filterStudies() {
  const query = normalize($("study-search")?.value);
  const outcome = normalize($("outcome-filter")?.value);
  const type = normalize($("type-filter")?.value);

  const filtered = allStudies().filter(study => {

    const searchable = [
      study.id,
      study.title,
      study.authors,
      study.journal,
      study.country,
      study.year,
      study.design,
      study.type,
      study.population,
      study.sampleSize,
      study.followUp,
      study.summary,
      study.findings,
      study.limitations,
      study.doi,
      study.url,
      study.notes,
      ...getOutcomes(study)
    ].join(" ").toLowerCase();

    const matchesSearch =
      !query || searchable.includes(query);

    const matchesOutcome =
      !outcome ||
      getOutcomes(study).some(item =>
        normalize(item).includes(outcome)
      );

    const matchesType =
      !type ||
      normalize(study.design).includes(type) ||
      normalize(study.type).includes(type);

    const matchesGap =
      !state.activeGapStatus ||
      getAssessments(study).some(item =>
        normalize(item.status) === normalize(state.activeGapStatus)
      );

    return matchesSearch &&
      matchesOutcome &&
      matchesType &&
      matchesGap;
  });

  displayStudies(filtered);
}

/* =========================================
   RESEARCH ATLAS
========================================= */

function displayStudies(records) {
  const container = $("study-list");
  if (!container) return;

  container.innerHTML = "";

  if (!records.length) {
    container.innerHTML = `
      <article class="study-card">
        <h3>No matching records found.</h3>
        <p>Try changing your search or filters.</p>
      </article>
    `;
    return;
  }

  records.forEach(study => {
    const card = document.createElement("article");
    card.className = "study-card";

    card.innerHTML = `
      <span class="eyebrow">
        ${escapeHTML(study.id)} · ${escapeHTML(study.year || "Year unavailable")}
      </span>

      <span class="tag">
        ${isCandidate(study) ? "UNVERIFIED SUBMISSION" : "DATASET RECORD"}
      </span>

      <h3>${escapeHTML(study.title)}</h3>

      <p>${escapeHTML(displayValue(study.authors))}</p>

      <p>
        ${escapeHTML(displayValue(study.journal))}
        · ${escapeHTML(displayValue(study.country))}
      </p>

      <p><strong>Design:</strong>
        ${escapeHTML(displayValue(getDesign(study)))}
      </p>

      <p><strong>Population:</strong>
        ${escapeHTML(displayValue(study.population))}
      </p>

      <p><strong>Follow-up:</strong>
        ${escapeHTML(displayValue(study.followUp))}
      </p>

      <div>
        ${getOutcomes(study).map(item =>
          `<span class="tag">${escapeHTML(item)}</span>`
        ).join("")}
      </div>

      <button type="button"
        data-action="details"
        data-id="${escapeHTML(study.id)}">
        EXPLORE STUDY
      </button>

      <button type="button"
        data-action="compare"
        data-id="${escapeHTML(study.id)}">
        ${state.selectedStudies.includes(study.id)
          ? "REMOVE FROM COMPARISON"
          : "COMPARE"}
      </button>

      ${isCandidate(study) ? `
        <button type="button"
          data-action="delete"
          data-id="${escapeHTML(study.id)}">
          DELETE DRAFT
        </button>
      ` : ""}
    `;

    container.appendChild(card);
  });

  const message = $("results-message");

  if (message) {
    message.textContent =
      `${records.length} research records displayed.`;
  }
}

/* =========================================
   STUDY DETAILS
========================================= */

function openStudyDetails(id) {
  const study = allStudies().find(item => item.id === id);
  const dialog = $("study-dialog");
  const content = $("study-details");

  if (!study || !dialog || !content) return;

  const assessments = getAssessments(study).map(item => `
    <p>
      <strong>${escapeHTML(item.outcome)}:</strong>
      ${escapeHTML(item.status)}
      ${item.note ? " — " + escapeHTML(item.note) : ""}
    </p>
  `).join("");

  content.innerHTML = `
    <span class="eyebrow">${escapeHTML(study.id)}</span>

    <h2>${escapeHTML(study.title)}</h2>

    <p><strong>Record status:</strong>
      ${isCandidate(study) ? "UNVERIFIED" : "DATASET RECORD"}
    </p>

    <p><strong>Authors:</strong> ${escapeHTML(displayValue(study.authors))}</p>
    <p><strong>Year:</strong> ${escapeHTML(displayValue(study.year))}</p>
    <p><strong>Journal:</strong> ${escapeHTML(displayValue(study.journal))}</p>
    <p><strong>Country:</strong> ${escapeHTML(displayValue(study.country))}</p>
    <p><strong>Population:</strong> ${escapeHTML(displayValue(study.population))}</p>
    <p><strong>Sample size:</strong> ${escapeHTML(displayValue(study.sampleSize))}</p>
    <p><strong>Design:</strong> ${escapeHTML(displayValue(getDesign(study)))}</p>
    <p><strong>Follow-up:</strong> ${escapeHTML(displayValue(study.followUp))}</p>

    <hr>

    <h3>Study overview</h3>
    <p>${escapeHTML(displayValue(study.summary || study.notes))}</p>

    <h3>Outcomes</h3>
    <p>${escapeHTML(displayValue(getOutcomes(study)))}</p>

    <h3>Findings</h3>
    <p>${escapeHTML(displayValue(study.findings))}</p>

    <h3>Limitations</h3>
    <p>${escapeHTML(displayValue(study.limitations))}</p>

    <h3>Outcome assessments</h3>
    ${assessments || "<p>No outcome assessment classifications supplied.</p>"}

    <hr>

    <p><strong>DOI:</strong> ${escapeHTML(displayValue(study.doi))}</p>

    ${validURL(study.url || "") ? `
      <a href="${escapeHTML(study.url)}"
         target="_blank"
         rel="noopener noreferrer">
         OPEN ORIGINAL PUBLICATION ↗
      </a>
    ` : "<p>Publication link unavailable.</p>"}

    ${study.verificationNote
      ? `<p>${escapeHTML(study.verificationNote)}</p>`
      : ""}
  `;

  if (!dialog.open) dialog.showModal();
}

/* =========================================
   EVIDENCE RECORDS
========================================= */

function renderEvidenceRecords() {
  const container = $("evidence-list");
  if (!container) return;

  container.innerHTML = "";

  allStudies().forEach(study => {
    const card = document.createElement("article");
    card.className = "evidence-card";

    card.innerHTML = `
      <span class="eyebrow">${escapeHTML(study.id)}</span>

      <h3>${escapeHTML(study.title)}</h3>

      <p>${escapeHTML(displayValue(study.journal))}</p>

      <span class="tag">
        ${isCandidate(study) ? "UNVERIFIED" : "DATASET RECORD"}
      </span>

      <button type="button"
        data-evidence-id="${escapeHTML(study.id)}">
        VIEW FULL RECORD →
      </button>

      ${isCandidate(study) ? `
        <button type="button"
          data-delete-evidence="${escapeHTML(study.id)}">
          DELETE DRAFT
        </button>
      ` : ""}
    `;

    container.appendChild(card);
  });
}

/* =========================================
   DELETE DRAFT
========================================= */

function deleteCandidate(id) {
  if (!state.candidates.some(item => item.id === id)) return;

  if (!confirm("Delete this saved draft from this browser?")) return;

  const previous = [...state.candidates];

  state.candidates =
    state.candidates.filter(item => item.id !== id);

  if (!saveCandidates()) {
    state.candidates = previous;
    showMessage("Deletion failed. Please try again.", "error");
    return;
  }

  state.selectedStudies =
    state.selectedStudies.filter(item => item !== id);

  renderEvidenceRecords();
  renderComparison();
  filterStudies();

  showMessage("Draft deleted successfully.", "success");
}

/* =========================================
   STUDY COMPARISON
========================================= */

function toggleComparison(id) {
  if (state.selectedStudies.includes(id)) {
    state.selectedStudies =
      state.selectedStudies.filter(item => item !== id);
  } else {
    if (state.selectedStudies.length >= 4) {
      alert("Maximum four studies can be compared.");
      return;
    }

    state.selectedStudies.push(id);
  }

  renderComparison();
  filterStudies();
}

function renderComparison() {
  const body = $("comparison-table-body");
  const area = $("comparison-area");

  if (!body || !area) return;

  const records = allStudies().filter(study =>
    state.selectedStudies.includes(study.id)
  );

  area.textContent = records.length
    ? `${records.length} studies selected for comparison.`
    : "Select studies from the Research Atlas to compare them.";

  body.innerHTML = "";

  if (!records.length) {
    body.innerHTML = `
      <tr>
        <td colspan="6">No studies selected yet.</td>
      </tr>
    `;
    return;
  }

  const fields = [
    ["Study", study => study.title],
    ["Record status", study =>
      isCandidate(study) ? "UNVERIFIED" : "DATASET RECORD"],
    ["Population", study => study.population],
    ["Sample size", study => study.sampleSize],
    ["Design", study => getDesign(study)],
    ["Follow-up", study => study.followUp],
    ["Outcomes", study => getOutcomes(study)],
    ["Findings", study => study.findings],
    ["Limitations", study => study.limitations]
  ];

  fields.forEach(([label, getter]) => {
    const row = document.createElement("tr");

    const heading = document.createElement("th");
    heading.textContent = label;
    row.appendChild(heading);

    records.forEach(study => {
      const cell = document.createElement("td");
      cell.textContent = displayValue(getter(study));
      row.appendChild(cell);
    });

    body.appendChild(row);
  });
}

/* =========================================
   RESEARCH GAP ATLAS
========================================= */

function renderGapAtlas() {
  const grid = $("gap-grid");
  if (!grid) return;

  const counts = Object.fromEntries(
    OUTCOME_STATUSES.map(status => [status, 0])
  );

  state.studies.forEach(study => {
    getAssessments(study).forEach(item => {
      const matching = OUTCOME_STATUSES.find(status =>
        normalize(status) === normalize(item.status)
      );

      if (matching) counts[matching]++;
    });
  });

  const descriptions = {
    "Studied": "The outcome was explicitly assessed.",
    "Not Assessed": "The study did not evaluate this outcome.",
    "Not Reported": "The publication does not report this outcome.",
    "Unclear": "Available information is insufficient to classify it."
  };

  grid.innerHTML = OUTCOME_STATUSES.map((status, index) => `
    <article class="gap-card">
      <span class="eyebrow">0${index + 1}</span>
      <h3>${escapeHTML(status)}</h3>
      <p>${escapeHTML(descriptions[status])}</p>
      <span class="tag">${counts[status]} classified assessments</span>

      <button type="button"
        data-gap-status="${escapeHTML(status)}">
        EXPLORE RECORDS
      </button>
    </article>
  `).join("");
}

/* =========================================
   DATA EXPLORER
========================================= */

function renderBarChart(id, data) {
  const container = $(id);
  if (!container) return;

  container.innerHTML = "";

  const entries = Object.entries(data);
  const max = Math.max(1, ...entries.map(item => item[1]));

  if (!entries.length) {
    container.textContent = "No available data.";
    return;
  }

  entries.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "bar-row";

    const labelElement = document.createElement("span");
    labelElement.className = "bar-label";
    labelElement.textContent = label;

    const track = document.createElement("div");
    track.className = "bar-track";

    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = `${value / max * 100}%`;

    const count = document.createElement("span");
    count.className = "bar-value";
    count.textContent = value;

    track.appendChild(fill);
    row.append(labelElement, track, count);
    container.appendChild(row);
  });
}

function renderCharts() {
  const years = {};
  const outcomes = {};
  const designs = {};
  const followups = {};

  state.studies.forEach(study => {
    if (study.year) {
      years[study.year] = (years[study.year] || 0) + 1;
    }

    getOutcomes(study).forEach(outcome => {
      outcomes[outcome] = (outcomes[outcome] || 0) + 1;
    });

    const design = getDesign(study);
    designs[design] = (designs[design] || 0) + 1;

    const followup = study.followUp || "Not specified";
    followups[followup] = (followups[followup] || 0) + 1;
  });

  renderBarChart("year-chart", years);
  renderBarChart("outcome-chart", outcomes);
  renderBarChart("design-chart", designs);
  renderBarChart("followup-chart", followups);
}

/* =========================================
   ADD A STUDY
========================================= */

function setupStudyForm() {
  const form = $("study-form");

  if (!form || form.dataset.initialized === "true") return;

  form.dataset.initialized = "true";

  form.addEventListener("submit", event => {
    event.preventDefault();

    showMessage("Checking submission...", "info");

    if (!form.reportValidity()) {
      showMessage("Please complete the required fields.", "error");
      return;
    }

    const formData = new FormData(form);
    const get = name => String(formData.get(name) || "").trim();

    const title = get("title");
    const authors = get("authors");
    const year = Number(get("year"));
    const identifier = get("doi");

    const currentYear = new Date().getFullYear();

    if (!title || !authors) {
      showMessage("Title and authors are required.", "error");
      return;
    }

    if (
      !Number.isInteger(year) ||
      year < 1900 ||
      year > currentYear
    ) {
      showMessage("Enter a valid publication year.", "error");
      return;
    }

    const doi = identifier
      .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
      .replace(/^doi:\s*/i, "")
      .trim();

    const duplicate = allStudies().some(study => {
      const sameTitle =
        normalize(study.title) === normalize(title);

      const existingDOI = String(study.doi || "")
        .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
        .replace(/^doi:\s*/i, "")
        .trim();

      const sameDOI = doi &&
        existingDOI &&
        normalize(doi) === normalize(existingDOI);

      return sameTitle || sameDOI;
    });

    if (duplicate) {
      showMessage(
        "A record with the same title or DOI already exists.",
        "error"
      );
      return;
    }

    let url = "";

    if (/^https?:\/\//i.test(identifier)) {
      if (!validURL(identifier)) {
        showMessage("Enter a valid HTTP or HTTPS URL.", "error");
        return;
      }
      url = identifier;
    } else if (doi) {
      url = "https://doi.org/" + doi;
    }

    const outcomes = get("outcomes")
      .split(",")
      .map(item => item.trim())
      .filter(Boolean);

    const candidate = {
      id: "CAND-" + Date.now(),
      title,
      authors,
      year,
      journal: get("journal"),
      country: get("country"),
      design: get("design"),
      type: "candidate",
      population: get("population"),
      sampleSize: get("sampleSize"),
      followUp: get("followUp"),
      outcome: outcomes,
      outcomeAssessments: [],
      summary: get("summary"),
      findings: get("findings"),
      limitations: get("limitations"),
      doi,
      url,
      notes: get("notes"),
      verificationStatus: "UNVERIFIED",
      verificationNote:
        "This is a user-submitted draft awaiting independent verification."
    };

    state.candidates.push(candidate);

    if (!saveCandidates()) {
      state.candidates.pop();

      showMessage(
        "Could not save your submission. Browser storage may be disabled or full.",
        "error"
      );
      return;
    }

    form.reset();

    renderEvidenceRecords();
    renderComparison();
    filterStudies();

    showMessage(
      "Submission saved successfully! Status: UNVERIFIED.",
      "success"
    );

    $("evidence-list")?.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  });
}

/* =========================================
   EXPORT
========================================= */

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportJSON() {
  downloadFile(
    "AFTERWARD_records.json",
    JSON.stringify({
      verifiedStudies: state.studies,
      unverifiedSubmissions: state.candidates
    }, null, 2),
    "application/json"
  );
}

function exportCSV() {
  const fields = [
    "id", "title", "authors", "year", "journal",
    "country", "population", "sampleSize", "design",
    "followUp", "outcome", "summary", "findings",
    "limitations", "doi", "url", "verificationStatus"
  ];

  const quote = value =>
    '"' + String(value ?? "").replace(/"/g, '""') + '"';

  const rows = [
    fields.map(quote).join(","),
    ...allStudies().map(study =>
      fields.map(field =>
        quote(Array.isArray(study[field])
          ? study[field].join("; ")
          : study[field])
      ).join(",")
    )
  ];

  downloadFile(
    "AFTERWARD_records.csv",
    "\uFEFF" + rows.join("\n"),
    "text/csv;charset=utf-8"
  );
}

/* =========================================
   EVENT LISTENERS
========================================= */

$("study-search")?.addEventListener("input", () => {
  state.activeGapStatus = "";
  filterStudies();
});

$("outcome-filter")?.addEventListener("change", filterStudies);
$("type-filter")?.addEventListener("change", filterStudies);

$("close-dialog")?.addEventListener("click", () => {
  $("study-dialog")?.close();
});

$("clear-comparison")?.addEventListener("click", () => {
  state.selectedStudies = [];
  renderComparison();
  filterStudies();
});

$("study-list")?.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = button.dataset.id;

  if (button.dataset.action === "details") {
    openStudyDetails(id);
  }

  if (button.dataset.action === "compare") {
    toggleComparison(id);
  }

  if (button.dataset.action === "delete") {
    deleteCandidate(id);
  }
});

$("evidence-list")?.addEventListener("click", event => {
  const view = event.target.closest("[data-evidence-id]");
  const remove = event.target.closest("[data-delete-evidence]");

  if (view) openStudyDetails(view.dataset.evidenceId);

  if (remove) {
    deleteCandidate(remove.dataset.deleteEvidence);
  }
});

$("gap-grid")?.addEventListener("click", event => {
  const button = event.target.closest("[data-gap-status]");
  if (!button) return;

  state.activeGapStatus =
    state.activeGapStatus === button.dataset.gapStatus
      ? ""
      : button.dataset.gapStatus;

  if ($("study-search")) $("study-search").value = "";
  if ($("outcome-filter")) $("outcome-filter").value = "";
  if ($("type-filter")) $("type-filter").value = "";

  $("atlas")?.scrollIntoView({ behavior: "smooth" });

  filterStudies();
});

$("export-data")?.addEventListener("click", () => {
  exportJSON();
  exportCSV();
});

/* =========================================
   INITIALIZE ATLAS
========================================= */

function initializeAtlas() {
  updateStatistics();
  filterStudies();
  renderComparison();
  renderEvidenceRecords();
  renderCharts();
  renderGapAtlas();
  setupStudyForm();
}

loadStudies();
