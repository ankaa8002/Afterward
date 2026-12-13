
"use strict";

/* =========================================
   AFTERWARD — RESEARCH ATLAS ENGINE
   Dataset: data/studies.json
   ========================================= */

const $ = id => document.getElementById(id);

const state = {
  studies: [],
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

function validURL(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol);
  } catch {
    return false;
  }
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
   2. LOAD THE RESEARCH DATASET
   ========================================= */

async function loadStudies() {
  const message = $("results-message");

  try {
    const response = await fetch("data/studies.json");

    if (!response.ok) {
      throw new Error("Research dataset not found.");
    }

    const data = await response.json();

    const records = Array.isArray(data)
      ? data
      : data.studies;

    if (!Array.isArray(records)) {
      throw new Error("Invalid dataset format.");
    }

    state.studies = records.filter(study =>
      study &&
      study.id &&
      study.title &&
      study.year &&
      Array.isArray(study.outcome)
    );

    if (state.studies.length === 0) {
      message.textContent =
        "No verified research records are currently available.";
    }

    initializeAtlas();

  } catch (error) {
    console.error("AFTERWARD dataset error:", error);

    state.studies = [];

    message.textContent =
      "Research dataset unavailable. Check data/studies.json.";

    initializeAtlas();
  }
}

/* =========================================
   3. STATISTICS
   ========================================= */

function updateStatistics() {
  const studies = state.studies;

  const outcomes = new Set(
    studies.flatMap(study => study.outcome)
  );

  const years = new Set(
    studies.map(study => study.year)
  );

  $("study-count").textContent = studies.length;
  $("outcome-count").textContent = outcomes.size;
  $("year-count").textContent = years.size;
}

/* =========================================
   4. SEARCH AND FILTER
   ========================================= */

function filterStudies() {
  const query = $("study-search").value.trim().toLowerCase();
  const outcome = $("outcome-filter").value;
  const type = $("type-filter").value;

  const filtered = state.studies.filter(study => {
    const searchable = [
      study.id,
      study.title,
      study.authors,
      study.journal,
      study.country,
      study.year,
      study.design,
      study.summary,
      study.findings,
      study.outcome
    ].join(" ").toLowerCase();

    const matchesQuery = searchable.includes(query);

    const matchesOutcome =
      !outcome || study.outcome.some(item =>
        item.toLowerCase() === outcome.toLowerCase()
      );

    const matchesType =
      !type ||
      String(study.type || "").toLowerCase() === type.toLowerCase();

    const assessments = study.outcomeAssessments || [];

    const matchesGap =
      !state.activeGapStatus ||
      assessments.some(item =>
        item.status === state.activeGapStatus
      );

    return matchesQuery &&
      matchesOutcome &&
      matchesType &&
      matchesGap;
  });

  displayStudies(filtered);
}

/* =========================================
   5. STUDY CARDS
   ========================================= */

function displayStudies(records) {
  const container = $("study-list");

  container.innerHTML = "";

  if (!records.length) {
    container.innerHTML = `
      <article class="study-card">
        <h3>No studies match your search.</h3>
        <p>Try changing your filters.</p>
      </article>
    `;

    $("results-message").textContent = "0 studies found.";
    return;
  }

  records.forEach(study => {
    const card = document.createElement("article");
    card.className = "study-card";

    const tags = (study.outcome || []).map(item => `
      <span class="tag">${escapeHTML(item)}</span>
    `).join("");

    const selected =
      state.selectedStudies.includes(study.id);

    card.innerHTML = `
      <span class="eyebrow">
        ${escapeHTML(study.id)} · ${escapeHTML(study.year)}
      </span>

      <h3>${escapeHTML(study.title)}</h3>

      <p>${escapeHTML(displayValue(study.authors))}</p>

      <p>
        ${escapeHTML(displayValue(study.journal))}
        · ${escapeHTML(displayValue(study.country))}
      </p>

      <div>${tags}</div>

      <p>
        <strong>Design:</strong>
        ${escapeHTML(displayValue(study.design))}
      </p>

      <p>
        <strong>Follow-up:</strong>
        ${escapeHTML(displayValue(study.followUp))}
      </p>

      <button data-action="details"
        data-id="${escapeHTML(study.id)}">
        EXPLORE STUDY
      </button>

      <button class="secondary-button"
        data-action="compare"
        data-id="${escapeHTML(study.id)}">
        ${selected ? "REMOVE FROM COMPARISON" : "COMPARE"}
      </button>
    `;

    container.appendChild(card);
  });

  $("results-message").textContent =
    `Showing ${records.length} of ${state.studies.length} studies.`;
}

/* =========================================
   6. STUDY DETAILS
   ========================================= */

function openStudyDetails(id) {
  const study = state.studies.find(item => item.id === id);

  if (!study) return;

  const assessments = (study.outcomeAssessments || [])
    .map(item => `
      <p>
        <strong>${escapeHTML(item.outcome)}:</strong>
        ${escapeHTML(item.status)}
        ${item.notes ? " — " + escapeHTML(item.notes) : ""}
      </p>
    `).join("");

  const publicationLink = validURL(study.url)
    ? `<a href="${escapeHTML(study.url)}"
         target="_blank" rel="noopener noreferrer">
         OPEN ORIGINAL PUBLICATION →
       </a>`
    : `<p>Publication URL not available.</p>`;

  $("study-details").innerHTML = `
    <span class="eyebrow">
      ${escapeHTML(study.id)} · ${escapeHTML(study.year)}
    </span>

    <h2>${escapeHTML(study.title)}</h2>

    <p><strong>Authors:</strong> ${escapeHTML(displayValue(study.authors))}</p>
    <p><strong>Journal:</strong> ${escapeHTML(displayValue(study.journal))}</p>
    <p><strong>Country:</strong> ${escapeHTML(displayValue(study.country))}</p>
    <p><strong>Population:</strong> ${escapeHTML(displayValue(study.population))}</p>
    <p><strong>Sample size:</strong> ${escapeHTML(displayValue(study.sampleSize))}</p>
    <p><strong>Study design:</strong> ${escapeHTML(displayValue(study.design))}</p>
    <p><strong>Follow-up:</strong> ${escapeHTML(displayValue(study.followUp))}</p>

    <hr>

    <h3>Study overview</h3>
    <p>${escapeHTML(displayValue(study.summary))}</p>

    <h3>Reported findings</h3>
    <p>${escapeHTML(displayValue(study.findings))}</p>

    <h3>Methodological limitations</h3>
    <p>${escapeHTML(displayValue(study.limitations))}</p>

    <h3>Outcome assessment</h3>
    ${assessments || "<p>No outcome classifications supplied.</p>"}

    <hr>

    <p><strong>DOI:</strong> ${escapeHTML(displayValue(study.doi))}</p>

    ${publicationLink}
  `;

  $("study-dialog").showModal();
}

/* =========================================
   7. EVIDENCE RECORDS
   ========================================= */

function renderEvidenceRecords() {
  const container = $("evidence-list");
  container.innerHTML = "";

  state.studies.forEach(study => {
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

      <button data-evidence-id="${escapeHTML(study.id)}">
        VIEW FULL RECORD →
      </button>
    `;

    container.appendChild(card);
  });
}

/* =========================================
   8. STUDY COMPARISON
   ========================================= */

function toggleComparison(id) {
  if (state.selectedStudies.includes(id)) {
    state.selectedStudies =
      state.selectedStudies.filter(item => item !== id);

  } else {
    if (state.selectedStudies.length >= 3) {
      alert("You can compare a maximum of three studies.");
      return;
    }

    state.selectedStudies.push(id);
  }

  renderComparison();
  filterStudies();
}

function renderComparison() {
  const records = state.studies.filter(study =>
    state.selectedStudies.includes(study.id)
  );

  $("comparison-area").innerHTML = records.length
    ? `<p>${records.length} studies selected for comparison.</p>`
    : `<p>Select studies from the Research Atlas to compare them.</p>`;

  const body = $("comparison-table-body");
  body.innerHTML = "";

  const fields = [
    ["Study", "title"],
    ["Population", "population"],
    ["Sample size", "sampleSize"],
    ["Design", "design"],
    ["Follow-up", "followUp"],
    ["Outcomes", "outcome"],
    ["Findings", "findings"],
    ["Limitations", "limitations"]
  ];

  fields.forEach(([label, key]) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <th>${escapeHTML(label)}</th>
      ${records.map(study => `
        <td>${escapeHTML(displayValue(study[key]))}</td>
      `).join("")}
    `;

    body.appendChild(row);
  });
}

/* =========================================
   9. DATA EXPLORER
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

    (study.outcome || []).forEach(item => {
      outcomes[item] = (outcomes[item] || 0) + 1;
    });

    if (study.design) {
      designs[study.design] =
        (designs[study.design] || 0) + 1;
    }

    if (study.followUp) {
      followups[study.followUp] =
        (followups[study.followUp] || 0) + 1;
    }
  });

  renderBarChart("year-chart", years);
  renderBarChart("outcome-chart", outcomes);
  renderBarChart("design-chart", designs);
  renderBarChart("followup-chart", followups);
}

/* =========================================
   10. GAP ATLAS
   ========================================= */

function renderGapAtlas() {
  const grid = $("gap-grid");
  const counts = {};

  OUTCOME_STATUSES.forEach(status => {
    counts[status] = 0;
  });

  state.studies.forEach(study => {
    (study.outcomeAssessments || []).forEach(item => {
      if (OUTCOME_STATUSES.includes(item.status)) {
        counts[item.status]++;
      }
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
        ${counts[status]} classified records
      </span>

      <button class="secondary-button"
        data-gap-status="${escapeHTML(status)}">
        EXPLORE RECORDS
      </button>
    </article>
  `).join("");
}

/* =========================================
   11. ADD A STUDY — DRAFT EXPORT
   ========================================= */

$("study-form").addEventListener("submit", event => {
  event.preventDefault();

  const form = event.currentTarget;

  if (!form.reportValidity()) return;

  const data = new FormData(form);

  const draft = {
    id: "DRAFT-" + Date.now(),
    title: data.get("title").trim(),
    authors: data.get("authors").trim(),
    year: Number(data.get("year")),
    country: data.get("country").trim(),
    design: data.get("design").trim(),
    doi: data.get("doi").trim(),
    notes: data.get("notes").trim(),
    verificationStatus: "PENDING VERIFICATION",
    datasetStatus: "DRAFT — NOT INCLUDED IN VERIFIED DATA",
    outcome: [],
    outcomeAssessments: []
  };

  downloadFile(
    "AFTERWARD_study_draft.json",
    JSON.stringify(draft, null, 2),
    "application/json"
  );

  $("submission-message").textContent =
    "Draft exported. It has NOT been verified or added to the main dataset.";

  form.reset();
});

/* =========================================
   12. EXPORT DATA
   ========================================= */

function exportJSON() {
  downloadFile(
    "AFTERWARD_research_records.json",
    JSON.stringify(state.studies, null, 2),
    "application/json"
  );
}

function exportCSV() {
  const fields = [
    "id", "title", "year", "authors",
    "journal", "country", "population",
    "sampleSize", "design", "followUp",
    "outcome", "summary", "findings",
    "limitations", "doi", "url"
  ];

  const quote = value =>
    '"' + String(value ?? "").replace(/"/g, '""') + '"';

  const rows = [
    fields.map(quote).join(","),
    ...state.studies.map(study =>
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
  displayStudies(state.studies);
  renderComparison();
  renderEvidenceRecords();
  renderCharts();
  renderGapAtlas();
}

loadStudies();

/* END OF AFTERWARD */

