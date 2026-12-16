# DNA Visualizer (GENEX)

An educational web app that simulates how DNA mutations build up as cells divide, and how that can lead to tumor formation. Enter a DNA sequence, set the mutation rate and carcinogen exposure, and watch the mutations spread across a cell population.

## Highlights

- Enter a DNA sequence or generate a random one, and see it drawn as an annotated sequence map. Google Gemini labels features such as promoters, coding regions and restriction sites.
- Adjust the mutation rate, carcinogen level and number of codons.
- Run a cell-division simulation in which cells with 5 or more mutations become tumor cells (green cells are normal, red are tumor).
- Explore the results with a population-over-time chart, a 3D tumor view you can rotate and zoom, a clone lineage tree, a mutation timeline and a heatmap.
- Save runs, compare them, replay a simulation and export the data.

## Overview

The simulator and charts run entirely in the browser using React, D3 and React Three Fiber. Sequence annotation is the only step that calls an external service (Gemini). The app includes a small built-in table of cancer genes (TP53, KRAS, BRCA1, BRCA2 and others). The "TCGA" tumor view currently uses a placeholder sample record, not real patient data.

`UML_DNA_Visualizer.pdf` contains the class design.

## Usage

1. Enter a DNA sequence (or click **Random DNA Sequence**) and submit it.
2. Set the parameters in **Parameter Controls**.
3. Run the **Cell Division & Mutation Simulator**.
4. Review the tumor visualizations and statistics, and save the run if you want to compare it later.

## Installation

Requirements: Node.js 20+, npm, and a [Google Gemini API key](https://aistudio.google.com/apikey).

Several source files import with absolute paths under `/workspaces/dnavisualizer/`, so the app currently runs as-is only in a GitHub Codespace (or any checkout at that path).

```bash
# in a Codespace for this repository
cd dnavisualizer
npm install
echo "VITE_GOOGLE_API_KEY=your-key" > .env
npm run dev
```

Then open the forwarded port 5173. The app throws an error on load if `VITE_GOOGLE_API_KEY` is missing. The key is read in the browser through Vite, so only use this setup for local development.

## Tech stack

- React 19 and Vite
- D3 for the 2D charts and lineage tree
- Three.js with React Three Fiber and Drei for the 3D tumor view
- SeqViz for the DNA sequence map
- Google Gemini (`@google/genai`, `gemini-2.0-flash-lite`) for sequence annotation

## Author

Built by [swordrakhi](https://github.com/swordrakhi). Released under the MIT License.
