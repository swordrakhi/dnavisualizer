import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SeqViz } from "seqviz"
import DnaInput from "./components/DnaInput"
import Header from './components/Header'
import '/workspaces/dnavisualizer/dnavisualizer/src/seqviz.css'
import DnaVisualizer from './components/DnaVisualizer'
import ParameterControl from './components/ParameterControls'
import MutationSimulator from './components/MutationSimulator'
import React, { useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import './App.css';
import './index.css';
import BackgroundParticles from './components/BackgroundParticles.jsx';
import { useRef } from 'react';
import TumorVisualizer from './components/TumorVisualizer.jsx'
import SimulationReplay from './components/SimulationReplay.jsx';

function App() {
  const [sequence, setSequence] = useState('');
  const [historyData, setHistoryData] = useState([]);
  const [mutationEvents, setMutationEvents] = useState([]);
  const [mutationRate, setMutationRate] = useState(25);
  const [carcinogenLevel, setCarcinogenLevel] = useState(20);
  const [numCodons, setNumCodons] = useState(331);
  const [simulationData, setSimulationData] = useState(null);
  const [received, setReceived] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(0);
  const backgroundRef = useRef(<BackgroundParticles />);
  const [runs, setRuns] = useState([]);

  const handleSequenceLoaded = useCallback((seq) => {
    setSequence(seq);
  }, []);

  const handleSimulationData = useCallback((data) => {
    setSimulationData(data);
  }, []);
  const handleReset = useCallback(() => {
    setResetTrigger(prev => prev + 1);
    setHistoryData([]);
    setSimulationData(null);
    setMutationEvents([]);
  }, []);

  const handleChildAction = useCallback((var1, var2, var3) => {
    if (var1?.current) var1.current = null;
    if (var2?.current) var2.current = null;
    if (var3?.current) var3.current = null;
  }, []);

  return (
    <div className="background-container">
      {backgroundRef.current}
      <Header />
      
      <main className="main-content">
        <div className="input-section" style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          width: '100%',  
          marginTop: '90px'
        }}>
          <DnaInput 
            onSequenceLoaded={handleSequenceLoaded}
            numCodons={numCodons}
            setCodons={setNumCodons}
            setSeq={setSequence}
            setReceived={setReceived}
          />
          
          <ParameterControl 
            mutationRate={mutationRate}
            carcinogenLevel={carcinogenLevel}
            setMutationRate={setMutationRate}
            setCarcinogenLevel={setCarcinogenLevel}
          />
        </div>
        
        <div style={{ width: '100%' }}>
          <DnaVisualizer 
            sequence={sequence}
            mutationRate={mutationRate}
            carcinogenLevel={carcinogenLevel}
            mutationEvents={mutationEvents}
            setReceived={setReceived}
          />
        </div>

        {received && (
  <div>
    <MutationSimulator 
      sequence={sequence}
      mutationRate={mutationRate}
      carcinogenLevel={carcinogenLevel}
      onSimulationData={handleSimulationData}
      onMutationEvent={(pos) => setMutationEvents([pos])}
      historyData={historyData}
      setHistoryData={setHistoryData}
      onReset={handleReset}
      setRuns={setRuns}
      runCount={runs.length}
    />
    <TumorVisualizer 
      simulationData={simulationData}
      historyData={historyData}
      onResetRequest={resetTrigger}
      sequence={sequence}
      runs={runs}
      setRuns={setRuns}
      mutationRate={mutationRate}
      carcinogenLevel={carcinogenLevel}
      setMutationRate={setMutationRate}
      setCarcinogenLevel={setCarcinogenLevel}
    />
  </div>
)}
      </main>
    </div>
  );
}

export default App;

const root = createRoot(document.getElementById("root")) 
root.render(
    <App />
)