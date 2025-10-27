import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SeqViz } from "seqviz"
import DnaInput from "./components/DnaInput"
import Header from './components/Header'
import '/workspaces/dnavisualizer/dnavisualizer/src/seqviz.css'
import DnaVisualizer from './components/DnaVisualizer'
import ParameterControl from './components/ParameterControls'
import MutationSimulator from './components/MutationSimulator'
/*import TumorVisualizer from './components/TumorVisualizer'*/
const root = createRoot(document.getElementById("root")) 

import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import './App.css';
import './index.css';

function BackgroundParticles() {
  const particles = Array.from({ length: 200 });

  return (
    <div className="dna-particles">
      {particles.map((_, i) => {
        const size = Math.random() * 6 + 4;
        const duration = Math.random() * 8 + 12;
        const delay = Math.random() * 10;
        const color =
          Math.random() > 0.5
            ? 'radial-gradient(circle, #3b82f6 0%, transparent 70%)' 
            : 'radial-gradient(circle, #22c55e 0%, transparent 70%)';

        return (
          <div
            key={i}
            className="dna-particle"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${size}px`,
              height: `${size}px`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
              background: color,
              filter: 'blur(0.4px)',
            }}
          />
        );
      })}
    </div>
  );
}


function App() {
  const [sequence, setSequence] = useState('');
  const [mutationRate, setMutationRate] = useState(10);
  const [carcinogenLevel, setCarcinogenLevel] = useState(5);
  const [numCodons, setNumCodons] = useState(331);
  const [simulationData, setSimulationData] = useState(null);
  const [received, setReceived] = useState(false);

  const handleSequenceLoaded = (seq) => {
    setSequence(seq);
  };

  const handleSimulationData = (data) => {
    setSimulationData(data);
  };

  return (
    <div className="background-container">
      <BackgroundParticles />
      <Header />
      
      <main className="main-content">
        <div className="input-section" style={{ display: 'flex', justifyContent: 'center', 
    width: '100%'  }}>
          <DnaInput 
            onSequenceLoaded={handleSequenceLoaded}
            numCodons={numCodons}
            setCodons={setNumCodons}
            setSeq={setSequence}
          />
          
          <ParameterControl 
            mutationRate={mutationRate}
            carcinogenLevel={carcinogenLevel}
            setMutationRate={setMutationRate}
            setCarcinogenLevel={setCarcinogenLevel}
          />
        </div>
        <div style={{ width: '100%'}}>
            <DnaVisualizer 
              sequence={sequence}
              mutationRate={mutationRate}
              carcinogenLevel={carcinogenLevel}
              setReceived={setReceived}
            />
            </div>
          {received && (
            <MutationSimulator 
              sequence={sequence}
              mutationRate={mutationRate}
              carcinogenLevel={carcinogenLevel}
              onSimulationData={handleSimulationData}
            />
        )}
      </main>
    </div>
  );
}

export default App;


root.render(
    <App />
)
/*import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: "AIzaSyALqzxzvfcTQvQx3R5-kT-kNQ88Wut3zA4" });

async function main() {
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash-lite",
    contents: `You are a DNA sequence analyzer. Analyze DNA sequences and return a JSON array of features, and have at least 25 that are biologically accurate.
            Each feature should have: 
            - name: string (feature name)
            - start: number (0-based start position)
            - end: number (0-based end position)
            - type: string (one of: "promoter", "regulatory", "coding", "restriction", "other")
            - direction: number (1 for forward, -1 for reverse)
            Example output format:
            [{"name": "Start Codon", "start": 0, "end": 2, "type": "coding", "direction": 1}]
            Analyze this DNA sequence and identify biological features: AGTCTACTTGTTTAATCATCTCACGGCGAAAGTCGGGGGGACAGCAGCCGCTGCAGACATTATACCGCAACTACACTAAGCTGAGATAACTCCGTAGTTGACTACGCATCCCTCTAGGCCTTACTTAACCGGATACAGTGACTTTGACAGGTTTGTGGGCTACAGCAATCACTTGCATAGCTGCGTATGGAGGAAGCAACTCTTGAGTGTTAATATGTTGACCCCTGTATTAGGGATGCGGGTAGTAGATGTGGGCAGAGACACCCAGGTCAAGTACATAACCCTCTCGTAGGAGGTGTTCCAGATCACCATACCACCATATCATTCGAGCATGACACTATGTACGCTGTCCCCATTCTGGTAGTCATCATCCCTATCACGGTTTCGAGTGACTGGTGACGGATATCCCCCACGAATGAAAATCTTATTCACAGTCGGTCATATTGGGGTGCTCCTTGGCTTTTCCGCTTGGCTCGGTCTGTTAGGCCTCCGTGCCCCGAGTTTCGGCGCTGTGCTGCCGAGAGTCGGCCATTGTCATTGGGGCCTCACTTGTGGATACCCCGACCTATTTTGACGGGACCACTCGCGGTAGTCGTTGGGCTTATGCACCGTAAAGTCCTCCGCCGGCCTCCCCCCTACAAAAGATGATAAGCTCCGGCAAGCAATATTGAACAACGCAAGGATCGGCGATATAAACAGAGAAACGGCTGATTACTCTTGTTGGTGTGGTATCGCTAAACTGCGTCGCGGAGCCTTATGGCATAGTCGTCCGCGGAGCACTCTGGTAACGCTTATGGTCCATAGCACATTCATCGCATCCGGGCATGCGCTCTATTTGACGATCCCTTGGCGCAGAGATGCTGGCCACGAGCTAAATTAAAGCGACTGCACTACTGTAAGGTCCGTCACGCAGACGACGGCCCGGGGAGAGCACTAACCCATCAACCTGTACGGGAACTTTCTATATCGTTCTCGGACGGAGAGATAACTACAGTGCCG`,
    });
  console.log(response.text.substring(8));
}


main();*/