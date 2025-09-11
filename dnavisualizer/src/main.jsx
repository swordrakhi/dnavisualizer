import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Header from './components/Header.jsx'
import DnaInput from './components/DnaInput.jsx'
/*import App from './components/App.jsx'*/
/*
import Header from './components/Header.jsx'
import DnaInput from './components/DnaInput.jsx'
import DnaVisualizer from './components/DnaVisualizer.jsx'
import MutationSimulator from './components/MutationSimulator.jsx'
import ParameterControl from './components/ParameterControls.jsx'
import StatisticsPanel from './components/StatisticsPanel.jsx'
import TumorVisualizer from './components/TumorVisualizer.jsx'
*/

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DnaInput />
  </StrictMode>,
)
