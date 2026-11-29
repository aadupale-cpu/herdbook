# HerdBook

Professional offline-first livestock and farm operations tracker built with React 18, Vite 6, Tailwind CSS 3, and Lucide icons.

## Modules
- **Operations Dashboard:** Active headcount KPIs (individuals + flocks/batches), withdrawal and scheduled vet alerts, upcoming births/hatches, 30-day harvest summaries, and species composition.
- **Herd Directory & Animal Dossiers:** Ear tag registry supporting individual animals and batch/flock records across Cattle, Buffalo, Swine, Goat, Sheep, Poultry, and Rabbit, with status tracking, clickable Sire/Dam/Offspring lineage, weight history + ADG charts, and per-animal harvest summaries.
- **Health & Veterinary Logs:** Vaccinations, treatments, medications, automatic meat/milk withdrawal countdowns, and scheduled checkups.
- **Multi-Offspring Birthing & Hatching:** Natural service, AI, and clutch incubation logs with species gestation estimates, born-alive vs. stillborn/unhatched counts, average birth weights, and bulk auto-incremented individual ID generation OR linked batch/flock creation.
- **Animal Harvest & Production Tracking:** Renewable/Live yields (milk, eggs, wool, fiber, lanolin, manure, feathers) and Terminal/Processing yields (meat, hides, pelts, tallow, lard, bristles) across pre-configured and custom species products, with withdrawal hold safety alerts and CSV export.
- **Crop Tracking (Lightweight):** Simple plot/bed planting table with growth status, harvest dates, and notes.
- **Instagram Showcase Assets:** `ig-exports/` contains 5 `1080x1080` carousel PNGs rendered from live app captures plus `caption.txt`.
- **Data Utilities:** Local browser persistence (`localStorage`), CSV exports (herd + harvests), and JSON backup/restore.

## Development
```bash
npm install
npm run dev
npm run build
```
