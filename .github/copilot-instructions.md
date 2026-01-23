# Copilot Instructions for DNA Visualizer

## Project Overview
DNA Visualizer is a React + Vite web app for simulating tumor mutations and visualizing DNA sequence evolution. Users input DNA sequences, set mutation parameters (rate, carcinogen exposure), run cell division simulations, and explore results through multiple visualization views.

## Architecture Overview

### Core Data Flow
1. **DnaInput**: User provides DNA sequence (validates codons)
2. **ParameterControls**: Sets mutation rate (0-100) and carcinogen level (0-100)
3. **MutationSimulator**: Iterates through generations, tracking cells with mutations
4. **Visualizations**: DnaVisualizer (D3), TumorVisualizer (Three.js 3D), other views consume simulation output
5. **DataExport**: Exports results and run history

### State Management (App.jsx)
Central React state shared via props (no Redux/Context API):
- `sequence`, `mutationRate`, `carcinogenLevel`, `numCodons`
- `historyData`, `mutationEvents`, `simulationData`
- `resetTrigger` (for coordinating component resets across UI)

**Pattern**: Props flow down, callbacks bubble up. Components call `onSimulationData()`, `setHistoryData()`, etc.

## Key Technologies & Libraries
- **React 19 + Vite**: Component framework and bundler
- **D3.js 7.9**: 2D DNA sequence and mutation timeline visualization
- **Three.js + @react-three/fiber + @react-three/drei**: 3D tumor visualization
- **SeqViz**: Pre-built DNA sequence annotation visualization
- **Google Gemini 2.0 Flash Lite API**: Analyzes DNA sequences, identifies biological features
- **Environment**: `.env` file requires `VITE_GOOGLE_API_KEY` for dnaUtils.js

## Developer Workflows

### Build & Run
```bash
cd dnavisualizer
npm run dev        # Start Vite dev server (http://localhost:5173)
npm run build      # Build for production
npm run preview    # Preview production build locally
npm run lint       # Run ESLint
```

### Key Entry Points
- **main.jsx**: App component root, renders Header, DnaInput, ParameterControl, MutationSimulator, visualizations
- **vite.config.js**: Environment variable loading for Google API key

## Code Patterns & Conventions

### DNA Sequence Validation (DnaInput.jsx)
- Sequences must use valid codons (codon lookup table in file)
- Start with ATG (start codon), end with TAA/TAG/TGA (stop codons)
- `numCodons` parameter controls sequence length
- Invalid sequences set `error` state visible in UI

### Mutation Simulation (MutationSimulator.jsx)
- **Generations**: 0-50 max; each cycle cells divide or mutate
- **Mutation tracking**: Each cell object stores `{ id, generation, mutations[], sequence, isTumor }`
- **Threshold logic**: `MUTATION_THRESHOLD = 5` — cells with ≥5 mutations marked as tumor
- **Animation**: Uses D3 for SVG rendering, `animationRef` handles continuous updates
- **Reset flow**: `onReset()` callback coordinates with parent App to clear history

### Data Processing (dataProcesser.js)
- `processTumorData()`: Converts tumor object to historyData (timeline) + cloneData (mutation trees)
- `processTCGASamples()`: Groups samples by patient, generates synthetic timelines
- `generateTimelineFromSamples()`: Creates generation snapshots with exponential growth model (multiplier = 1.25^generation)

### AI-Powered Feature Detection (dnaUtils.js)
- `findDnaPatterns()`: Calls Google Gemini to annotate sequences with biological features
- Expects JSON array of features: `[{name, start, end, type, direction}]`
- Types: promoter, regulatory, coding, restriction, other
- Error handling: Validates API key presence, catches malformed responses, calls `formatAnnotations()` to normalize

## Component Responsibilities
- **Header**: App title/branding
- **DnaInput**: Sequence generation or manual entry
- **ParameterControls**: Mutation rate/carcinogen sliders
- **MutationSimulator**: Simulation logic + D3 2D cell visualization
- **DnaVisualizer**: SeqViz DNA annotation display
- **TumorVisualizer**: Three.js 3D tumor growth visualization
- **MutationTimeline/Heatmap**: Statistical views of mutation evolution
- **SimulationReplay**: Step-through historical simulation states
- **BackgroundParticles**: Three.js particle effects

## Critical Integration Points
1. **Google API**: All DNA feature analysis requires valid API key in `.env` — failures silently caught but logged
2. **Simulation resets**: `resetTrigger` state change triggers `useEffect()` across multiple components
3. **Cross-component callbacks**: `onMutationEvent`, `setHistoryData`, `onSimulationData` are prop chains
4. **D3 + React**: MutationSimulator holds SVG ref, manages its own DOM updates (not React-controlled)

## Common Pitfalls
- Missing `VITE_GOOGLE_API_KEY` → dnaUtils throws error on sequence analysis
- Codon validation in DnaInput is strict — typos in sequence won't auto-correct
- Three.js canvas resizing must be handled manually (watch for OrbitControls binding)
- Props passing 5+ levels deep for `historyData` — consider refactoring with Context for future maintainability

## File Organization
```
src/
  main.jsx              # App root
  dataProcesser.js      # Tumor data transformations
  dnaUtils.js          # AI-powered sequence analysis
  dataLoader.js        # Gene database (if used)
  components/          # React components (14 total)
    MutationSimulator.jsx  # Core simulation logic
    DnaInput.jsx           # Sequence input
    TumorVisualizer.jsx    # 3D visualization
  *.css                # Component styles
```

---

**Last Updated**: January 2026  
**Maintainer**: Focus areas: simulation logic, visualizations, Google API integration
