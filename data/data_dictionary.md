
# AFTERWARD — Data Dictionary

## Purpose

This document defines the fields used in the AFTERWARD research dataset.

AFTERWARD is an evidence-exploration and research-gap platform. It is not a diagnostic tool, clinical decision-support system or substitute for medical advice.

## Study record fields

| Field | Meaning |
|---|---|
| id | Unique identifier assigned to the dataset record |
| title | Published study title |
| authors | First authors and co-authors, abbreviated where appropriate |
| year | Publication year |
| journal | Journal in which the study appeared |
| country | Country where the research was conducted |
| population | Participant group described by the publication |
| sampleSize | Recruitment and analysed participant numbers, where available |
| design | Research design described by the authors |
| type | Simplified design category used by the website |
| followUp | Follow-up period, preserving the distinction between study follow-up and time since discharge |
| outcome | Outcome categories represented in the record |
| summary | Brief description of the study |
| findings | Selected findings reported by the publication |
| limitations | Important limitations and interpretation cautions |
| outcomeAssessments | Outcome categories and their evidence-classification status |
| doi | Digital Object Identifier, where available |
| url | Link to the publication or its indexed record |
| verificationNote | Additional clarification about the record |

## Outcome categories

- neurological: neurological symptoms, signs or disorders.
- cognitive: memory, attention, concentration or other cognitive outcomes.
- mental health: psychological or mental-health outcomes explicitly assessed or reported.

These categories may overlap, but they should not be treated as interchangeable.

## Evidence classification

### Studied
The publication explicitly assessed or reported the outcome.

### Not Assessed
The publication explicitly indicates that the outcome was not assessed.

### Not Reported
The available publication indicates that the outcome was not reported.

### Unclear
Available information is insufficient to determine whether the outcome was assessed or reported.

## Important interpretation rules

1. Missing information is not evidence of absence.
2. Not Reported does not mean Not Assessed.
3. Unclear does not mean negative.
4. A symptom report is not automatically equivalent to a formal clinical or neuropsychological diagnosis.
5. Enrolled participants and analysed participants must be distinguished.
6. Follow-up duration must not be confused with time elapsed since discharge.
7. Findings from one outbreak or population should not automatically be generalised to all Ebola survivors.
8. Percentages must retain their original denominators and context.

## Dataset scope

The current dataset is a selected collection of published studies, not an exhaustive systematic review of all Ebola survivor research.

The number of records displayed by AFTERWARD represents records currently included in this dataset. It must not be interpreted as the total number of studies published on the subject.

## Source verification

Each record should be checked against its original publication or a reliable bibliographic record.

No missing participant counts, findings, study methods, identifiers or outcome classifications should be invented.
