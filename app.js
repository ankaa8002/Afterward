
"use strict";

/* =========================================
   AFTERWARD — RESEARCH ATLAS ENGINE
   Version 2.0
   Verified dataset: data/studies.json
   ========================================= */

const $ = id => document.getElementById(id);

const STORAGE_KEY = "afterward_candidate_studies_v2";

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
   1. SAFE HELPERS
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

function displayValue(value) {
  if (value === undefined || value === null || value === "") {
    return "Not available in record";
  }

  return Array.isArray(value)
    ? value.join(", ")
    : String(value);
}

function normalize(value) {
  return String(value ?? "").trim().toLowerCase();
}

function validURL(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function allStudies() {
  return [...state.studies, ...state.candidates];
}

function isCandidate(study) {
  return study.verificationStatus === "UNVERIFIED";
}

function getAssessments(study) {
  return Array.isArray(study.outcomeAssessments)
    ? study.outcomeAssessments
    : [];
}

function getOutcomes(study) {
  return Array.isArray(study.outcome)
    ? study.outcome
    : [];
}

function getDesign(study) {
  return study.design || study.type || "Not specified";
}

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

/* =========================================
   2. LOAD DATABASE AND SAVED SUBMISSIONS
   ========================================= */

async function loadStudies() {
  try {
    const response = await fetch("data/studies.json");

    if (!response.ok) {
      throw new Error("Could not load data/studies.json");
    }

    const data = await response.json();

    const records = Array.isArray(data)
      ? data
      : data.studies;

    if (!Array.isArray(records)) {
      throw new Error("Invalid research database format.");
    }

    state.studies = records.filter(study =>
      study &&
      study.id &&
      study.title &&
      study.year &&
      Array.isArray(study.outcome)
    );

    loadCandidates();

    initializeAtlas();

  } catch (error) {
    console.error("AFTERWARD database error:", error);

    $("results-message").textContent =
      "Research dataset unavailable. Check that data/studies.json exists and contains valid JSON.";

    state.studies = [];

    loadCandidates();
    initializeAtlas();
  }
}

function loadCandidates() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    state.candidates = Array.isArray(saved)
      ? saved.filter(study =>
          study &&
          study.id &&
          study.title &&
          study.verificationStatus === "UNVERIFIED"
        )
      : [];

  } catch (error) {
    console.error("Could not load saved submissions:", error);
    state.candidates = [];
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
    console.error("Could not save submissions:", error);
    return false;
  }
}

/* =========================================
   3. STATISTICS
   Verified studies only
   ========================================= */

function updateStatistics() {
  const outcomes = new Set(
    state.studies.flatMap(getOutcomes)
  );

  const years = new Set(
    state.studies.map(study => study.year)
  );

  $("study-count").textContent = state.studies.length;
  $("outcome-count").textContent = outcomes.size;
  $("year-count").textContent = years.size;
}

/* =========================================
   4. SEARCH AND FILTERS
   ========================================= */

function filterStudies() {
  const query = normalize($("study-search").value);
  const outcome = normalize($("outcome-filter").value);
  const type = normalize($("type-filter").value);

  const filtered = allStudies().filter(study => {

    const searchable = [
      study.id,
      study.title,
      study.authors,
      study.journal,
      study.country,
      study.year,
      study.design,
      study.population,
      study.summary,
      study.findings,
      study.limitations,
      study.doi
    ].join(" ").toLowerCase();

    const matchesQuery =
      !query || searchable.includes(query);

    const matchesOutcome =
      !outcome ||
      getOutcomes(study).some(item =>
        normalize(item) === outcome
      );

    const matchesType =
      !type ||
      normalize(study.type) === type ||
      normalize(study.design).includes(type);

    const matchesGap =
      !state.activeGapStatus ||
      getAssessments(study).some(item =>
        normalize(item.status) === normalize(state.activeGapStatus)
      );

    return matchesQuery &&
      matchesOutcome &&
      matchesType &&
      matchesGap;
  });

  displayStudies(filtered);
}

/* =========================================
   5. RESEARCH ATLAS CARDS
   ========================================= */

function displayStudies(records) {
  const container = $("study-list");
  container.innerHTML = "";

  if (!records.length) {
    container.innerHTML = `
      <article class="study-card">
        <h3>No matching studies found.</h3>
        <p>Try changing your search or filters.</p>
      </article>
    `;

    $("results-message").textContent = "0 studies found.";
    return;
  }

  records.forEach(study => {
    const card = document.createElement("article");
    card.className = "study-card";

    const tags = getOutcomes(study).map(item => `
      <span class="tag">${escapeHTML(item)}</span>
    `).join("");

    const selected =
      state.selectedStudies.includes(study.id);

    card.innerHTML = `
      <span class="eyebrow">
        ${escapeHTML(study.id)} · ${escapeHTML(study.year)}
      </span>

      ${isCandidate(study)
        ? '<span class="tag">UNVERIFIED SUBMISSION</span>'
        : '<span class="tag">VERIFIED DATASET RECORD</span>'}

      <h3>${escapeHTML(study.title)}</h3>

      <p>${escapeHTML(displayValue(study.authors))}</p>

      <p>
        ${escapeHTML(displayValue(study.journal))}
        · ${escapeHTML(displayValue(study.country))}
      </p>

      <div>${tags}</div>

      <p>
        <strong>Design:</strong>
        ${escapeHTML(displayValue(getDesign(study)))}
      </p>

      <p>
        <strong>Follow-up:</strong>
        ${escapeHTML(displayValue(study.followUp))}
      </p>

      <button type="button"
        data-action="details"
        data-id="${escapeHTML(study.id)}">
        EXPLORE STUDY
      </button>

      <button type="button"
        class="secondary-button"
        data-action="compare"
        data-id="${escapeHTML(study.id)}">
        ${selected ? "REMOVE FROM COMPARISON" : "COMPARE"}
      </button>
    `;

    container.appendChild(card);
  });

  $("results-message").textContent =
    `Showing ${records.length} of ${allStudies().length} research records.`;
}

/* =========================================
   6. STUDY DETAILS
   ========================================= */

function openStudyDetails(id) {
  const study = allStudies().find(item => item.id === id);

  if (!study) return;

  const assessments = getAssessments(study).map(item => `
    <p>
      <strong>${escapeHTML(item.outcome)}:</strong>
      ${escapeHTML(item.status)}
      ${item.note || item.notes
        ? " — " + escapeHTML(item.note || item.notes)
        : ""}
    </p>
  `).join("");

  const publicationLink = validURL(study.url)
    ? `<a href="${escapeHTML(study.url)}"
         target="_blank" rel="noopener noreferrer">
         OPEN ORIGINAL PUBLICATION ↗
       </a>`
    : `<p>Publication URL not available.</p>`;

  $("study-details").innerHTML = `
    <span class="eyebrow">
      ${escapeHTML(study.id)} · ${escapeHTML(study.year)}
    </span>

    ${isCandidate(study)
      ? "<p><strong>UNVERIFIED SUBMISSION — NOT PART OF THE VERIFIED DATASET</strong></p>"
      : ""}

    <h2>${escapeHTML(study.title)}</h2>

    <p><strong>Authors:</strong> ${escapeHTML(displayValue(study.authors))}</p>
    <p><strong>Journal:</strong> ${escapeHTML(displayValue(study.journal))}</p>
    <p><strong>Country:</strong> ${escapeHTML(displayValue(study.country))}</p>
    <p><strong>Population:</strong> ${escapeHTML(displayValue(study.population))}</p>
    <p><strong>Sample size:</strong> ${escapeHTML(displayValue(study.sampleSize))}</p>
    <p><strong>Study design:</strong> ${escapeHTML(displayValue(getDesign(study)))}</p>
    <p><strong>Follow-up:</strong> ${escapeHTML(displayValue(study.followUp))}</p>

    <hr>

    <h3>Study overview</h3>
    <p>${escapeHTML(displayValue(study.summary || study.notes))}</p>

    <h3>Reported findings</h3>
    <p>${escapeHTML(displayValue(study.findings))}</p>

    <h3>Methodological limitations</h3>
    <p>${escapeHTML(displayValue(study.limitations))}</p>

    <h3>Outcome assessment</h3>
    ${assessments || "<p>No outcome classifications supplied. This does not establish that an outcome was not assessed.</p>"}

    <hr>

    <p><strong>DOI:</strong> ${escapeHTML(displayValue(study.doi))}</p>

    ${publicationLink}

    ${study.verificationNote
      ? `<p><strong>Verification note:</strong> ${escapeHTML(study.verificationNote)}</p>`
      : ""}
  `;

  $("study-dialog").showModal();
}

/* =========================================
   7. EVIDENCE RECORDS
   ========================================= */

function renderEvidenceRecords() {
  const container = $("evidence-list");
  container.innerHTML = "";

  allStudies().forEach(study => {
    const card = document.createElement("article");
    card.className = "evidence-card";

    card.innerHTML = `
      <span class="eyebrow">
        ${escapeHTML(study.id)}
      </span>

      <h3>${escapeHTML(study.title)}</h3>

      <p>${escapeHTML(displayValue(study.journal))}</p>

      <p>
        ${escapeHTML(displayValue(study.country))}
        · ${escapeHTML(study.year)}
      </p>

      ${isCandidate(study)
        ? '<span class="tag">UNVERIFIED</span>'
        : ""}

      <button type="button"
        data-evidence-id="${escapeHTML(study.id)}">
        VIEW FULL RECORD →
      </button>
    `;

    container.appendChild(card);
  });
}

/* =========================================
   8. STUDY COMPARISON
   Maximum four records
   ========================================= */

function toggleComparison(id) {
  if (state.selectedStudies.includes(id)) {
    state.selectedStudies =
      state.selectedStudies.filter(item => item !== id);

  } else {
    if (state.selectedStudies.length >= 4) {
      alert("You can compare a maximum of four studies.");
      return;
    }

    state.selectedStudies.push(id);
  }

  renderComparison();
  filterStudies();
}

function renderComparison() {
  const records = allStudies().filter(study =>
    state.selectedStudies.includes(study.id)
  );

  $("comparison-area").innerHTML = records.length
    ? `<p>${records.length} of 4 studies selected. Candidate submissions are labelled unverified.</p>`
    : `<p>Select studies from the Research Atlas to compare them.</p>`;

  const body = $("comparison-table-body");
  body.innerHTML = "";

  if (!records.length) {
    body.innerHTML = `
      <tr>
        <td colspan="5">No studies selected yet.</td>
      </tr>
    `;
    return;
  }

  const fields = [
    ["Study", study => study.title],
    ["Record status", study =>
      isCandidate(study) ? "UNVERIFIED" : "VERIFIED DATASET"],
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

    row.innerHTML = `
      <th>${escapeHTML(label)}</th>
      ${records.map(study => `
        <td>${escapeHTML(displayValue(getter(study)))}</td>
      `).join("")}
    `;

    body.appendChild(row);
  });
}

/* =========================================
   9. DATA EXPLORER
   Verified records only
   ========================================= */

function renderBarChart(elementId, data) {
  const container = $(elementId);
  container.innerHTML = "";

  const entries = Object.entries(data)
    .sort((a, b) => String(a[0]).localeCompare(String(b[0])));

  if (!entries.length) {
    container.textContent = "No available data.";
    return;
  }

  const max = Math.max(...entries.map(item => item[1]), 1);

  entries.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "bar-row";

    row.innerHTML = `
      <span class="bar-label">${escapeHTML(label)}</span>
      <div class="bar-track">
        <div class="bar-fill"
          style="width:${(value / max) * 100}%">
        </div>
      </div>
      <span class="bar-value">${value}</span>
    `;

    container.appendChild(row);
  });
}

function renderCharts() {
  const years = {};
  const outcomes = {};
  const designs = {};
  const followups = {};

  state.studies.forEach(study => {
    years[study.year] = (years[study.year] || 0) + 1;

    getOutcomes(study).forEach(item => {
      outcomes[item] = (outcomes[item] || 0) + 1;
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
   10. GAP ATLAS
   Only explicitly classified assessments
   ========================================= */

function renderGapAtlas() {
  const grid = $("gap-grid");
  const counts = {};

  OUTCOME_STATUSES.forEach(status => {
    counts[status] = 0;
  });

  state.studies.forEach(study => {
    getAssessments(study).forEach(item => {
      const status = OUTCOME_STATUSES.find(
        value => normalize(value) === normalize(item.status)
      );

      if (status) counts[status]++;
    });
  });

  const descriptions = {
    "Studied": "The outcome was explicitly assessed.",
    "Not Assessed": "The study did not evaluate this outcome.",
    "Not Reported": "The available publication does not report it.",
    "Unclear": "Available information is insufficient to classify it."
  };

  grid.innerHTML = OUTCOME_STATUSES.map((status, index) => `
    <article class="gap-card">
      <span class="eyebrow">0${index + 1}</span>

      <h3>${escapeHTML(status)}</h3>

      <p>${escapeHTML(descriptions[status])}</p>

      <span class="tag">
        ${counts[status]} classified assessments
      </span>

      <button type="button"
        class="secondary-button"
        data-gap-status="${escapeHTML(status)}">
        EXPLORE RECORDS
      </button>
    </article>
  `).join("");
}

/* =========================================
   11. ADD A STUDY
   Saves unverified candidate locally
   ========================================= */

function setupStudyForm() {
  const form = $("study-form");

  form.addEventListener("submit", event => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const title = String(data.get("title") || "").trim();
    const authors = String(data.get("authors") || "").trim();
    const year = Number(data.get("year"));
    const country = String(data.get("country") || "").trim();
    const design = String(data.get("design") || "").trim();
    const identifier = String(data.get("doi") || "").trim();
    const notes = String(data.get("notes") || "").trim();

    const message = $("submission-message");

    if (
      !title ||
      !authors ||
      !Number.isInteger(year) ||
      year < 1900 ||
      year > 2100
    ) {
      message.textContent =
        "Please enter a valid title, author list and publication year.";
      return;
    }

    const cleanIdentifier = identifier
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

      const sameDOI =
        cleanIdentifier &&
        existingDOI &&
        normalize(cleanIdentifier) === normalize(existingDOI);

      return sameTitle || sameDOI;
    });

    if (duplicate) {
      message.textContent =
        "Possible duplicate detected. Please check the existing research records.";
      return;
    }

    const url = /^https?:\/\//i.test(identifier)
      ? identifier
      : cleanIdentifier
        ? "https://doi.org/" + cleanIdentifier
        : "";

    if (url && !validURL(url)) {
      message.textContent = "Please provide a valid publication URL or DOI.";
      return;
    }

    const candidate = {
      id: "CAND-" + Date.now(),
      title,
      authors,
      year,
      country,
      design,
      type: "candidate",
      doi: cleanIdentifier,
      url,
      notes,
      summary: notes,
      population: "Not supplied",
      sampleSize: "Not supplied",
      followUp: "Not supplied",
      outcome: [],
      outcomeAssessments: [],
      findings: "Not independently reviewed.",
      limitations: "Candidate record. Original publication requires verification.",
      verificationStatus: "UNVERIFIED"
    };

    state.candidates.push(candidate);

    if (!saveCandidates()) {
      state.candidates.pop();

      message.textContent =
        "Could not save this submission. Browser storage may be unavailable or full.";
      return;
    }

    form.reset();

    message.textContent =
      "Study draft saved successfully in this browser. Status: UNVERIFIED.";

    renderEvidence();
    filterStudies();
    renderComparison();
  });
}

/* =========================================
   12. EXPORT DATA
   ========================================= */

function exportJSON() {
  downloadFile(
    "AFTERWARD_research_records.json",
    JSON.stringify({
      verifiedStudies: state.studies,
      unverifiedSubmissions: state.candidates
    }, null, 2),
    "application/json"
  );
}

function exportCSV() {
  const fields = [
    "id",
    "title",
    "year",
    "authors",
    "journal",
    "country",
    "population",
    "sampleSize",
    "design",
    "followUp",
    "outcome",
    "summary",
    "findings",
    "limitations",
    "doi",
    "url",
    "verificationStatus"
  ];

  const quote = value =>
    '"' + String(value ?? "").replace(/"/g, '""') + '"';

  const records = allStudies();

  const rows = [
    fields.map(quote).join(","),

    ...records.map(study =>
      fields.map(field =>
        quote(Array.isArray(study[field])
          ? study[field].join("; ")
          : study[field])
      ).join(",")
    )
  ];

  downloadFile(
    "AFTERWARD_research_records.csv",
    "\uFEFF" + rows.join("\n"),
    "text/csv;charset=utf-8"
  );
}

/* =========================================
   13. EVENT LISTENERS
   ========================================= */

$("study-search").addEventListener("input", filterStudies);
$("outcome-filter").addEventListener("change", filterStudies);
$("type-filter").addEventListener("change", filterStudies);

$("close-dialog").addEventListener("click", () => {
  $("study-dialog").close();
});

$("study-dialog").addEventListener("click", event => {
  if (event.target === $("study-dialog")) {
    $("study-dialog").close();
  }
});

$("clear-comparison").addEventListener("click", () => {
  state.selectedStudies = [];
  renderComparison();
  filterStudies();
});

$("study-list").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const id = button.dataset.id;

  if (button.dataset.action === "details") {
    openStudyDetails(id);
  }

  if (button.dataset.action === "compare") {
    toggleComparison(id);
  }
});

$("evidence-list").addEventListener("click", event => {
  const button = event.target.closest("[data-evidence-id]");

  if (button) {
    openStudyDetails(button.dataset.evidenceId);
  }
});

$("gap-grid").addEventListener("click", event => {
  const button = event.target.closest("[data-gap-status]");

  if (!button) return;

  state.activeGapStatus =
    state.activeGapStatus === button.dataset.gapStatus
      ? ""
      : button.dataset.gapStatus;

  $("study-search").value = "";
  $("outcome-filter").value = "";
  $("type-filter").value = "";

  $("atlas").scrollIntoView({ behavior: "smooth" });

  filterStudies();
});

$("export-data").addEventListener("click", () => {
  exportJSON();
  exportCSV();
});

/* =========================================
   14. INITIALIZATION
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

/* END OF AFTERWARD */
