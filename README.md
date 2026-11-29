# HerdBook

Professional offline-first livestock and farm operations tracker built with React 18, Vite 6, Tailwind CSS 3, and Lucide icons.

## Modules
- **Operations Dashboard:** Active headcount KPIs, withdrawal and scheduled vet alerts, upcoming births, and species distribution.
- **Herd Directory & Animal Dossiers:** Ear tag registry, species/breed, sex, age, status (`Active`, `Quarantined`, `Sold`, `Deceased`), paddock location, clickable Sire/Dam/Offspring lineage, and weight history with ADG tracking.
- **Health & Veterinary Logs:** Vaccinations, treatments, medications, automatic withdrawal period countdowns, and scheduled checkups.
- **Breeding & Reproduction:** Natural service and AI records, automatic gestation due-date estimates, calving/farrowing/kidding outcomes, and one-click offspring registration.
- **Crop Tracking (Lightweight):** Simple plot/bed planting table with growth status, harvest dates, and notes.
- **Data Utilities:** Local browser persistence (`localStorage`), CSV herd export, and JSON backup export/import.

## Development
```bash
npm install
npm run dev
npm run build
```
