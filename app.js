
"use strict";

/* =========================================
   AFTERWARD — RESEARCH ATLAS ENGINE
========================================= */

/* 1. RESEARCH DATABASE */

const studies = [
    {
        id: "EVD-001",
        title: "Neurological Manifestations in Adult Survivors of Ebola Virus Disease",
        year: 2026,
        authors: "Billioux BJ, Reilly C, van Ryn C, et al.",
        journal: "JAMA Neurology",
        country: "Liberia",
        outcome: ["neurological", "cognitive"],
        type: "longitudinal",
        design: "Longitudinal cohort study",
        followUp: "7 years",
        population: "148 adult Ebola survivors; 81 close contacts enrolled as controls",
        summary: "A longitudinal investigation of neurological symptoms and examination findings among adult Ebola virus disease survivors in Liberia.",
        findings: "Reported neurological symptoms and examination findings across extended follow-up.",
        limitations: "Findings should be interpreted in the context of the study population, setting and assessment methods.",
        doi: "10.1001/jamaneurol.2026.2112",
        url: "https://doi.org/10.1001/jamaneurol.2026.2112",
        source: "JAMA Neurology"
    },
    {
        id: "EVD-002",
        title: "A Longitudinal Study of Ebola Sequelae in Liberia",
        year: 2019,
        authors: "PREVAIL III Study Group",
        journal: "New England Journal of Medicine",
        country: "Liberia",
        outcome: ["multisystem"],
        type: "cohort",
        design: "Prospective observational cohort",
        followUp: "12 months",
        population: "966 Ebola survivors and 2,350 close contacts",
        summary: "A prospective investigation comparing health outcomes among Ebola survivors and close contacts.",
        findings: "The study documented multiple health problems after Ebola virus disease. With the exception of uveitis, the prevalence of assessed conditions declined during follow-up in both groups.",
        limitations: "The study covers the first 12 months and investigates multiple organ systems.",
        doi: "10.1056/NEJMoa1805435",
        url: "https://doi.org/10.1056/NEJMoa1805435",
        source: "New England Journal of Medicine"
    },
    {
        id: "EVD-003",
        title: "Understanding Long-term Evolution and Predictors of Sequelae of Ebola Virus Disease Survivors in Guinea: A 48-Month Prospective, Longitudinal Cohort Study (PostEboGui)",
        year: 2021,
        authors: "Diallo MSK et al.",
        journal: "Clinical Infectious Diseases",
        country: "Guinea",
        outcome: ["neurological", "multisystem"],
        type: "longitudinal",
        design: "Prospective multicentre longitudinal cohort",
        followUp: "Up to 48 months",
        population: "722 survivors included in the final analysis",
        summary: "The PostEboGui study investigated long-term clinical, psychosocial and biological consequences of Ebola virus disease.",
        findings: "Symptoms were recurrent during follow-up, although their prevalence generally decreased between 18 and 48 months after discharge.",
        limitations: "Broad clinical categories should not be interpreted as standardized assessment of every cognitive domain.",
        doi: "10.1093/cid/ciab168",
        url: "https://doi.org/10.1093/cid/ciab168",
        source: "Clinical Infectious Diseases"
    },
    {
        id: "EVD-004",
        title: "Long-term sequelae after Ebola virus disease in Bundibugyo, Uganda: a retrospective cohort study",
        year: 2015,
        authors: "Clark DV et al.",
        journal: "The Lancet Infectious Diseases",
        country: "Uganda",
        outcome: ["neurological", "cognitive", "multisystem"],
        type: "retrospective",
        design: "Retrospective cohort study",
        followUp: "Approximately 29 months after the outbreak",
        population: "49 probable and confirmed survivors and 157 seronegative contacts",
        summary: "An investigation of longer-term health outcomes among survivors of the 2007 Bundibugyo Ebola outbreak.",
        findings: "Survivors reported several health problems more frequently than contacts. Memory loss or confusion was also reported more frequently among survivors.",
        limitations: "The study involved a relatively small survivor group and examined one specific outbreak.",
        doi: "10.1016/S1473-3099(15)70152-0",
        url: "https://doi.org/10.1016/S1473-3099(15)70152-0",
        source: "The Lancet Infectious Diseases"
    },
    {
        id: "EVD-005",
        title: "Post-Ebola Symptoms 7 Years After Infection: The Natural History of Long Ebola",
        year: 2023,
        authors: "Wohl DA et al.",
        journal: "Clinical Infectious Diseases",
        country: "Liberia",
        outcome: ["neurological", "multisystem"],
        type: "longitudinal",
        design: "Longitudinal cohort follow-up",
        followUp: "Median 5.9 years",
        population: "326 Ebola survivors enrolled",
        summary: "An investigation of the persistence and severity of symptoms among Ebola survivors over extended follow-up.",
        findings: "Symptoms generally declined over time, although many participants continued to report symptoms.",
        limitations: "The study examined selected symptoms rather than a comprehensive standardized assessment of cognition or neurological function.",
        doi: "10.1093/cid/ciac732",
        url: "https://doi.org/10.1093/cid/ciac732",
        source: "Clinical Infectious Diseases"
    }
];


/* 2. SELECT HTML ELEMENTS */

const $ = id => document.getElementById(id);

const studyList = $("study-list");
const searchInput = $("study-search");
const outcomeFilter = $("outcome-filter");
const typeFilter = $("type-filter");

const studyCount = $("study-count");
const outcomeCount = $("outcome-count");
const yearCount = $("year-count");

const resultsMessage = $("results-message");

const studyDialog = $("study-dialog");
const studyDetails = $("study-details");
const closeDialog = $("close-dialog");

const comparisonArea = $("comparison-area");
const clearComparisonButton = $("clear-comparison");

const exportButton = $("export-data");

const evidenceList = $("evidence-list");
const submissionForm = $("study-submission-form");
const submissionMessage = $("submission-message");


/* 3. APPLICATION STATE */

let selectedStudies = [];


/* 4. SAFE TEXT */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


/* 5. STATISTICS */

function updateStatistics() {

    studyCount.textContent = studies.length;

    const outcomes = new Set(
        studies.flatMap(study => study.outcome)
    );

    outcomeCount.textContent = outcomes.size;

    const years = new Set(
        studies.map(study => study.year)
    );

    yearCount.textContent = years.size;
}


/* 6. STUDY CARDS */

function displayStudies(records) {

    studyList.innerHTML = "";

    if (!records.length) {
        studyList.innerHTML = `
            <div class="empty-state">
                <h3>No research records found.</h3>
                <p>Try changing your search or filters.</p>
            </div>
        `;

        resultsMessage.textContent = "0 records found.";
        return;
    }

    records.forEach(study => {

        const card = document.createElement("article");
        card.className = "study-card";

        const tags = study.outcome.map(item => `
            <span class="study-tag">${escapeHTML(item)}</span>
        `).join("");

        const selected = selectedStudies.includes(study.id);

        card.innerHTML = `
            <span class="study-year">
                ${study.year} / ${escapeHTML(study.id)}
            </span>

            <h3>${escapeHTML(study.title)}</h3>

            <p>${escapeHTML(study.authors)}</p>

            <p>
                ${escapeHTML(study.journal)}
                · ${escapeHTML(study.country)}
            </p>

            <div class="study-tags">${tags}</div>

            <p>
                <strong>Design:</strong>
                ${escapeHTML(study.design)}
            </p>

            <div class="study-actions">
                <button data-action="details"
                    data-id="${escapeHTML(study.id)}">
                    Explore study
                </button>

                <button data-action="compare"
                    data-id="${escapeHTML(study.id)}">
                    ${selected ? "Remove comparison" : "Compare"}
                </button>
            </div>
        `;

        studyList.appendChild(card);
    });

    resultsMessage.textContent =
        `Showing ${records.length} of ${studies.length} records.`;
}


/* 7. SEARCH AND FILTER */

function filterStudies() {

    const query = searchInput.value.trim().toLowerCase();

    const outcome = outcomeFilter.value;
    const type = typeFilter.value;

    const filtered = studies.filter(study => {

        const searchable = [
            study.id,
            study.title,
            study.authors,
            study.journal,
            study.country,
            study.year,
            study.summary,
            study.findings,
            study.outcome.join(" ")
        ].join(" ").toLowerCase();

        return (
            searchable.includes(query) &&
            (outcome === "all" || study.outcome.includes(outcome)) &&
            (type === "all" || study.type === type)
        );
    });

    displayStudies(filtered);
}


/* 8. STUDY DETAILS */

function openStudyDetails(id) {

    const study = studies.find(item => item.id === id);

    if (!study) return;

    studyDetails.innerHTML = `
        <span class="study-year">
            ${study.year} / ${escapeHTML(study.id)}
        </span>

        <h2>${escapeHTML(study.title)}</h2>

        <p><strong>Authors:</strong> ${escapeHTML(study.authors)}</p>
        <p><strong>Journal:</strong> ${escapeHTML(study.journal)}</p>
        <p><strong>Country:</strong> ${escapeHTML(study.country)}</p>
        <p><strong>Design:</strong> ${escapeHTML(study.design)}</p>
        <p><strong>Follow-up:</strong> ${escapeHTML(study.followUp)}</p>
        <p><strong>Population:</strong> ${escapeHTML(study.population)}</p>

        <hr>

        <h3>Study overview</h3>
        <p>${escapeHTML(study.summary)}</p>

        <h3>Reported findings</h3>
        <p>${escapeHTML(study.findings)}</p>

        <h3>Limitations</h3>
        <p>${escapeHTML(study.limitations)}</p>

        <p><strong>DOI:</strong> ${escapeHTML(study.doi)}</p>

        <a href="${escapeHTML(study.url)}"
            target="_blank"
            rel="noopener noreferrer">
            Open original publication →
        </a>
    `;

    studyDialog.showModal();
}


/* 9. EVIDENCE RECORDS */

function renderEvidenceRecords() {

    evidenceList.innerHTML = "";

    studies.forEach(study => {

        const record = document.createElement("article");
        record.className = "evidence-card";

        record.innerHTML = `
            <span class="study-year">
                ${study.year} / ${escapeHTML(study.id)}
            </span>

            <h3>${escapeHTML(study.title)}</h3>

            <p>${escapeHTML(study.journal)}</p>

            <p>
                <strong>Country:</strong>
                ${escapeHTML(study.country)}
            </p>

            <p>
                <strong>Follow-up:</strong>
                ${escapeHTML(study.followUp)}
            </p>

            <button type="button"
                data-evidence-id="${escapeHTML(study.id)}">
                View full record →
            </button>
        `;

        evidenceList.appendChild(record);
    });
}

evidenceList.addEventListener("click", event => {

    const button = event.target.closest("[data-evidence-id]");

    if (!button) return;

    openStudyDetails(button.dataset.evidenceId);
});


/* 10. COMPARISON */

function toggleComparison(id) {

    if (selectedStudies.includes(id)) {

        selectedStudies = selectedStudies.filter(
            item => item !== id
        );

    } else {

        if (selectedStudies.length >= 3) {
            alert("Maximum three studies can be compared.");
            return;
        }

        selectedStudies.push(id);
    }

    renderComparison();
    filterStudies();
}


function renderComparison() {

    if (!selectedStudies.length) {
        comparisonArea.innerHTML = `
            <p>
                No studies selected yet. Choose studies
                from the Study Atlas to begin.
            </p>
        `;
        return;
    }

    const records = studies.filter(
        study => selectedStudies.includes(study.id)
    );

    const fields = [
        ["Year", "year"],
        ["Authors", "authors"],
        ["Country", "country"],
        ["Journal", "journal"],
        ["Study design", "design"],
        ["Follow-up", "followUp"],
        ["Population", "population"],
        ["Outcomes", "outcome"],
        ["Limitations", "limitations"]
    ];

    let html = `
        <div class="comparison-scroll">
        <table class="comparison-table">
        <thead><tr><th>Research details</th>
    `;

    records.forEach(study => {
        html += `<th>${escapeHTML(study.id)}</th>`;
    });

    html += `</tr></thead><tbody>`;

    fields.forEach(([label, key]) => {

        html += `<tr><th>${escapeHTML(label)}</th>`;

        records.forEach(study => {

            const value = Array.isArray(study[key])
                ? study[key].join(", ")
                : study[key];

            html += `<td>${escapeHTML(value)}</td>`;
        });

        html += `</tr>`;
    });

    html += `</tbody></table></div>`;

    comparisonArea.innerHTML = html;
}


/* 11. DATA EXPLORER */

function renderBarChart(elementId, data, emptyMessage) {

    const container = $(elementId);

    if (!container) return;

    const entries = Object.entries(data);

    if (!entries.length) {
        container.textContent = emptyMessage;
        return;
    }

    const max = Math.max(...entries.map(item => item[1]), 1);

    container.innerHTML = entries.map(([label, value]) => {

        const width = (value / max) * 100;

        return `
            <div class="bar-row">
                <div class="bar-label">
                    <span>${escapeHTML(label)}</span>
                    <strong>${value}</strong>
                </div>

                <div class="bar-track">
                    <div class="bar-fill"
                        style="width:${width}%"></div>
                </div>
            </div>
        `;
    }).join("");
}


function renderCharts() {

    const years = {};
    const outcomes = {};
    const designs = {};
    const followups = {};

    studies.forEach(study => {

        years[study.year] = (years[study.year] || 0) + 1;

        study.outcome.forEach(outcome => {
            outcomes[outcome] = (outcomes[outcome] || 0) + 1;
        });

        designs[study.design] = (designs[study.design] || 0) + 1;

        followups[study.followUp] =
            (followups[study.followUp] || 0) + 1;
    });

    renderBarChart("year-chart", years, "No year data.");
    renderBarChart("outcome-chart", outcomes, "No outcome data.");
    renderBarChart("design-chart", designs, "No design data.");
    renderBarChart("followup-chart", followups, "No follow-up data.");
}


/* 12. GAP ATLAS */

function renderGapAtlas() {

    const grid = $("gap-grid");

    if (!grid) return;

    const categories = [
        {
            title: "Long-term trajectories",
            description: "How consistently are neurological and cognitive outcomes tracked over extended periods?",
            keyword: "follow-up"
        },
        {
            title: "Cognitive assessment",
            description: "Which standardized tools assess memory, attention and other cognitive functions?",
            keyword: "cognitive"
        },
        {
            title: "Population representation",
            description: "Which countries and survivor populations appear in the included research?",
            keyword: "population"
        },
        {
            title: "Daily functioning",
            description: "How are symptoms connected to daily functioning and quality of life?",
            keyword: "functioning"
        }
    ];

    grid.innerHTML = categories.map((item, index) => `
        <article class="gap-card">
            <span>0${index + 1}</span>
            <h3>${escapeHTML(item.title)}</h3>
            <p>${escapeHTML(item.description)}</p>
            <small>QUESTION FOR INVESTIGATION</small>
        </article>
    `).join("");
}


/* 13. STUDY SUBMISSION */

if (submissionForm) {

    submissionForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!submissionForm.reportValidity()) return;

        const formData = new FormData(submissionForm);

        const suggestion = {
            title: formData.get("title"),
            authors: formData.get("authors"),
            year: formData.get("year"),
            journal: formData.get("journal"),
            doi: formData.get("doi"),
            notes: formData.get("notes")
        };

        submissionMessage.textContent =
            "Your suggestion has been recorded in this form session. It has NOT been sent to a server or added to the verified research database.";

        console.info("AFTERWARD study suggestion:", suggestion);

        submissionForm.reset();
    });
}


/* 14. CSV EXPORT */

function exportResearchData() {

    const headers = [
        "ID", "Title", "Year", "Authors", "Journal",
        "Country", "Outcomes", "Study Type", "Study Design",
        "Follow-up", "Population", "Summary", "Findings",
        "Limitations", "DOI", "Publication URL"
    ];

    const rows = studies.map(study => [
        study.id,
        study.title,
        study.year,
        study.authors,
        study.journal,
        study.country,
        study.outcome.join("; "),
        study.type,
        study.design,
        study.followUp,
        study.population,
        study.summary,
        study.findings,
        study.limitations,
        study.doi,
        study.url
    ]);

    const csvEscape = value =>
        `"${String(value).replace(/"/g, '""')}"`;

    const csv = [
        headers.map(csvEscape).join(","),
        ...rows.map(row => row.map(csvEscape).join(","))
    ].join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "AFTERWARD_Research_Atlas.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}


/* 15. EVENT LISTENERS */

closeDialog.addEventListener("click", () => {
    studyDialog.close();
});

studyDialog.addEventListener("click", event => {
    if (event.target === studyDialog) {
        studyDialog.close();
    }
});

clearComparisonButton.addEventListener("click", () => {
    selectedStudies = [];
    renderComparison();
    filterStudies();
});

searchInput.addEventListener("input", filterStudies);
outcomeFilter.addEventListener("change", filterStudies);
typeFilter.addEventListener("change", filterStudies);

exportButton.addEventListener("click", exportResearchData);

studyList.addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    if (button.dataset.action === "details") {
        openStudyDetails(button.dataset.id);
    }

    if (button.dataset.action === "compare") {
        toggleComparison(button.dataset.id);
    }
});


/* 16. INITIALIZE */

function initializeAtlas() {

    updateStatistics();
    displayStudies(studies);
    renderComparison();
    renderEvidenceRecords();
    renderCharts();
    renderGapAtlas();

}

initializeAtlas();

/* END OF AFTERWARD */


    
