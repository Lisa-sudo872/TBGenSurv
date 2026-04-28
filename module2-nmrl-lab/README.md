# TBGenSurv — Module 2: NMRL Laboratory Processing Interface

## Setup (3 commands)
```bash
cd tbgensurv_module2
npm install
npm start
```
Opens at http://localhost:3000

## Demo Credentials
| Username | Password | Role |
|---|---|---|
| lab.tech.nmrl | Lab@NMRL2026 | Lab Technician |
| lab.senior | Senior@2026 | Senior Lab Scientist |
| lab.manager | Manager@2026 | Laboratory Manager |

## Features
- Sample intake queue from Module 1 clinics
- 4-step result entry: Smear → GeneXpert → Culture/DST → Review
- Auto TB classification (DS-TB / HR-TB / MDR-TB / XDR-TB)
- WGS auto-trigger when MDR/RR/XDR detected → feeds Module 3
- FHIR R4 DiagnosticReport generation (downloadable JSON)
- DHIS2 data value set export
- Interoperability panel: DHIS2, FHIR R4, WHO GLASS, Africa CDC PGI, OpenMRS, HL7

## Architecture
- Pure React — no backend needed
- All FHIR R4 resources built client-side with LOINC codes
- In production: POST FHIR resources to Flask API → PostgreSQL
