
/* =========================================
   AFTERWARD — RESEARCH ATLAS ENGINE
   Ebola virus disease survivor research only
========================================= */

"use strict";

/* =========================================
   1. VERIFIED RESEARCH DATABASE
========================================= */

const studies = [

    {
        id: "EVD-001",
        title: "Neurological Manifestations in Adult Survivors of Ebola Virus Disease",
        year: 2026,
        authors: "Billioux BJ et al.",
        journal: "JAMA Neurology",
        country: "Liberia",
        outcome: ["neurological", "cognitive"],
        type: "longitudinal",
        design: "Prospective longitudinal cohort",
        followUp: "More than 7 years",
        population: "148 Ebola survivors and 81 control individuals",
        summary: "A longitudinal neurological investigation examining symptoms and neurological examination findings among adult Ebola survivors. Many symptoms improved over time, although memory difficulties and other neurological symptoms remained at final follow-up.",
        findings: "The study reported persistent memory loss and concentration difficulties at final evaluation compared with close contacts.",
        limitations: "The study was conducted at a specific research site in Liberia. Findings should not automatically be generalized to every Ebola survivor population.",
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
        outcome: ["multisystem", "neurological"],
        type: "cohort",
        design: "Prospective observational cohort",
        followUp: "12 months",
        population: "966 Ebola antibody-positive survivors and 2,350 close contacts",
        summary: "A prospective study comparing health outcomes in Ebola survivors with those in close contacts.",
        findings: "The study documented multiple health problems following Ebola virus disease and used a comparison group to investigate their association with infection.",
        limitations: "The main follow-up period reported in this publication was 12 months. The paper investigated multiple organ systems rather than focusing exclusively on neurological outcomes.",
        doi: "10.1056/NEJMoa1805435",
        url: "https://doi.org/10.1056/NEJMoa1805435",
        source: "New England Journal of Medicine"
    },

    {
        id: "EVD-003",
        title: "Understanding Long-term Evolution and Predictors of Sequelae of Ebola Virus Disease Survivors in Guinea: A 48-Month Prospective, Longitudinal Cohort Study (PostEboGui)",
        year: 2021,
        authors: "Barry A et al.",
        journal: "Clinical Infectious Diseases",
        country: "Guinea",
        outcome: ["neurological", "multisystem"],
        type: "longitudinal",
        design: "Prospective longitudinal cohort",
        followUp: "48 months",
        population: "802 Ebola survivors",
        summary: "The PostEboGui study followed Ebola survivors for 48 months and investigated the evolution, incidence, prevalence and duration of post-Ebola symptoms.",
        findings: "Neurological sequelae were still reported 48 months after discharge. The study reported a neurological sequelae prevalence of 30.55% at that point.",
        limitations: "The study assessed multiple categories of clinical sequelae. Its neurological category should not be interpreted as a detailed assessment of every cognitive domain.",
        doi: "10.1093/cid/ciab152",
        url: "https://doi.org/10.1093/cid/ciab152",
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
        population: "49 probable and confirmed survivors and 157 seronegative contacts in the analysis",
        summary: "An investigation of longer-term health outcomes among survivors of the 2007 Bundibugyo Ebola virus outbreak.",
        findings: "Survivors more frequently reported certain long-term health problems, including limitations associated with memory loss or confusion.",
        limitations: "The study involved a relatively small survivor group and examined a specific outbreak and Ebola virus species.",
        doi: "10.1016/S1473-3099(15)70152-0",
        url: "https://doi.org/10.1016/S1473-3099(15)70152-0",
        source: "The Lancet Infectious Diseases"
    },

    {
        id: "EVD-005",
        title: "Post-Ebola Symptoms 7 Years After Infection: The Natural History of Long Ebola",
        year: 2023,
        authors: "PREVAIL III research investigators",
        journal: "Clinical Infectious Diseases",
        country: "Liberia",
        outcome: ["neurological", "multisystem"],
        type: "longitudinal",
        design: "Longitudinal follow-up study",
        followUp: "Median 5.9 years",
        population: "326 Ebola survivors enrolled during initial follow-up",
        summary: "A study examining the evolution of post-Ebola symptoms over an extended follow-up period.",
        findings: "The reporting of symptoms generally declined over time, but many survivors continued to report symptoms several years after infection.",
        limitations: "The study considered a broad range of post-Ebola symptoms rather than focusing exclusively on neurological or cognitive outcomes.",
        doi: "10.1093/cid/ciad252",
        url: "https://doi.org/10.1093/cid/ciad252",
        source: "Clinical Infectious Diseases"
    }

];


/* =========================================
   2. SELECT HTML ELEMENTS
========================================= */

const studyList = document.getElementById("study-list");

const searchInput = document.getElementById("study-search");

const outcomeFilter = document.getElementById("outcome-filter");

const typeFilter = document.getElementById("type-filter");

const studyCount = document.getElementById("study-count");

const outcomeCount = document.getElementById("outcome-count");

const yearCount = document.getElementById("year-count");

const resultsMessage = document.getElementById("results-message");

const studyDialog = document.getElementById("study-dialog");

const studyDetails = document.getElementById("study-details");

const closeDialog = document.getElementById("close-dialog");

const comparisonArea = document.getElementById("comparison-area");

const clearComparisonButton = document.getElementById("clear-comparison");

const exportButton = document.getElementById("export-data");


/* =========================================
   3. APPLICATION STATE
========================================= */

let selectedStudies = [];


/* =========================================
   4. DATABASE STATISTICS
========================================= */

function updateStatistics() {

    studyCount.textContent = studies.length;

    const categories = new Set();

    studies.forEach(study => {
        study.outcome.forEach(category => {
            categories.add(category);
        });
    });

    outcomeCount.textContent = categories.size;

    const years = new Set(
        studies.map(study => study.year)
    );

    yearCount.textContent = years.size;

}


/* =========================================
   5. DISPLAY STUDY CARDS
========================================= */

function displayStudies(records) {

    studyList.innerHTML = "";

    if (records.length === 0) {

        studyList.innerHTML = `
            <div class="empty-state">
                <h3>No research records found.</h3>
                <p>Try another search or change your filters.</p>
            </div>
        `;

        resultsMessage.textContent = "0 research records found.";

        return;
    }

    records.forEach(study => {

        const card = document.createElement("article");

        card.className = "study-card";

        const tags = study.outcome.map(category => `
            <span class="study-tag">${escapeHTML(category)}</span>
        `).join("");

        const isSelected = selectedStudies.includes(study.id);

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

            <div class="study-tags">
                ${tags}
            </div>

            <p>
                <strong>Study design:</strong>
                ${escapeHTML(study.design)}
            </p>

            <div class="study-actions">

                <button
                    type="button"
                    data-action="details"
                    data-id="${study.id}">
                    Explore study
                </button>

                <button
                    type="button"
                    data-action="compare"
                    data-id="${study.id}">
                    ${isSelected ? "Remove comparison" : "Compare"}
                </button>

            </div>

        `;

        studyList.appendChild(card);

    });

    resultsMessage.textContent =
        `Showing ${records.length} of ${studies.length} research records.`;

}


/* =========================================
   6. SAFE HTML TEXT
========================================= */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


/* =========================================
   7. SEARCH AND FILTER
========================================= */

function filterStudies() {

    const query = searchInput.value
        .trim()
        .toLowerCase();

    const selectedOutcome = outcomeFilter.value;

    const selectedType = typeFilter.value;

    const filtered = studies.filter(study => {

        const searchableText = [

            study.title,
            study.authors,
            study.journal,
            study.country,
            study.year,
            study.summary,
            study.id,
            study.outcome.join(" ")

        ].join(" ").toLowerCase();

        const matchesSearch =
            searchableText.includes(query);

        const matchesOutcome =
            selectedOutcome === "all" ||
            study.outcome.includes(selectedOutcome);

        const matchesType =
            selectedType === "all" ||
            study.type === selectedType;

        return matchesSearch && matchesOutcome && matchesType;

    });

    displayStudies(filtered);

}


/* =========================================
   8. OPEN STUDY DETAILS
========================================= */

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

        <p><strong>Study design:</strong> ${escapeHTML(study.design)}</p>

        <p><strong>Follow-up:</strong> ${escapeHTML(study.followUp)}</p>

        <p><strong>Population:</strong> ${escapeHTML(study.population)}</p>

        <hr>

        <p><strong>Study overview</strong></p>
        <p>${escapeHTML(study.summary)}</p>

        <p><strong>Reported findings</strong></p>
        <p>${escapeHTML(study.findings)}</p>

        <p><strong>Interpretation and limitations</strong></p>
        <p>${escapeHTML(study.limitations)}</p>

        <p><strong>DOI:</strong> ${escapeHTML(study.doi)}</p>

        <p>
            <a
                href="${escapeHTML(study.url)}"
                target="_blank"
                rel="noopener noreferrer">
                Open original publication →
            </a>
        </p>

    `;

    studyDialog.showModal();

}


/* =========================================
   9. CLOSE STUDY DETAILS
========================================= */

closeDialog.addEventListener("click", () => {

    studyDialog.close();

});

studyDialog.addEventListener("click", event => {

    if (event.target === studyDialog) {
        studyDialog.close();
    }

});


/* =========================================
   10. STUDY COMPARISON
========================================= */

function toggleComparison(id) {

    if (selectedStudies.includes(id)) {

        selectedStudies = selectedStudies.filter(
            selectedId => selectedId !== id
        );

    } else {

        if (selectedStudies.length >= 3) {

            alert("You can compare a maximum of 3 studies at once.");

            return;
        }

        selectedStudies.push(id);

    }

    renderComparison();

    filterStudies();

}


function renderComparison() {

    if (selectedStudies.length === 0) {

        comparisonArea.innerHTML = `
            <p>
                No studies selected yet. Choose studies
                from the Research Atlas to begin.
            </p>
        `;

        return;
    }

    const selectedRecords = studies.filter(
        study => selectedStudies.includes(study.id)
    );

    const fields = [

        ["Publication year", "year"],
        ["Authors", "authors"],
        ["Country", "country"],
        ["Journal", "journal"],
        ["Study design", "design"],
        ["Follow-up", "followUp"],
        ["Population", "population"],
        ["Outcomes", "outcome"],
        ["Limitations", "limitations"]

    ];

    let table = `
        <table class="comparison-table">
            <thead>
                <tr>
                    <th>Research details</th>
    `;

    selectedRecords.forEach(study => {

        table += `
            <th>${escapeHTML(study.id)}</th>
        `;

    });

    table += `
                </tr>
            </thead>
            <tbody>
    `;

    fields.forEach(([label, key]) => {

        table += `
            <tr>
                <th>${escapeHTML(label)}</th>
        `;

        selectedRecords.forEach(study => {

            const value = Array.isArray(study[key])
                ? study[key].join(", ")
                : study[key];

            table += `
                <td>${escapeHTML(value)}</td>
            `;

        });

        table += `</tr>`;

    });

    table += `
            </tbody>
        </table>
    `;

    comparisonArea.innerHTML = table;

}


/* =========================================
   11. CLEAR COMPARISON
========================================= */

clearComparisonButton.addEventListener("click", () => {

    selectedStudies = [];

    renderComparison();

    filterStudies();

});


/* =========================================
   12. EXPORT RESEARCH DATABASE
========================================= */

function exportResearchData() {

    const headers = [

        "ID",
        "Title",
        "Year",
        "Authors",
        "Journal",
        "Country",
        "Outcomes",
        "Study Type",
        "Study Design",
        "Follow-up",
        "Population",
        "Summary",
        "Findings",
        "Limitations",
        "DOI",
        "Publication URL"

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

    function csvEscape(value) {

        return `"${String(value).replace(/"/g, '""')}"`;

    }

    const csv = [

        headers.map(csvEscape).join(","),

        ...rows.map(row =>
            row.map(csvEscape).join(",")
        )

    ].join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "AFTERWARD_Ebola_Research_Atlas.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

}


/* =========================================
   13. EVENT LISTENERS
========================================= */

searchInput.addEventListener("input", filterStudies);

outcomeFilter.addEventListener("change", filterStudies);

typeFilter.addEventListener("change", filterStudies);

exportButton.addEventListener("click", exportResearchData);


studyList.addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    const action = button.dataset.action;

    if (action === "details") {

        openStudyDetails(id);

    }

    if (action === "compare") {

        toggleComparison(id);

    }

});


/* =========================================
   14. INITIALIZE APPLICATION
========================================= */

function initializeAtlas() {

    updateStatistics();

    displayStudies(studies);

    renderComparison();

}

initializeAtlas();

/* =========================================
   END OF AFTERWARD APPLICATION
========================================= */
