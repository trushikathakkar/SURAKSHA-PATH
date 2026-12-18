# SURAKSHA-PATH prototype (frontend phase)

## Requirements
- Node.js 20+ (recommended)
- VS Code

## Run in VS Code terminal
```bash
npm install
npm run dev
```
Open the local URL shown by Vite (usually http://localhost:5173).

## What works in this first phase
- New Emergency form and required-support selection
- Navigation between the five sidebar sections
- Simulated hospital matching results
- Simulated Readiness Receipt
- Route screen with OpenStreetMap tiles, ambulance marker, hospital marker and demo route line

## Important
Hospital records, confirmation and ETA are simulated demo data. This is not connected to real hospitals or emergency dispatch services. Do not use for real emergencies.

## Next development phase
Connect FastAPI + Supabase, add real OSRM route calculation, persistent emergency cases, hospital-side acceptance and timed revalidation.
