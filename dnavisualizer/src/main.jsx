import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SeqViz } from "seqviz"
import './index.css'
import DnaInput from "./components/DnaInput"
import Header from './components/Header'
import '/workspaces/dnavisualizer/dnavisualizer/src/seqviz.css'
import React, { useState } from 'react';
import DnaVisualizer from './components/DnaVisualizer'
import ParameterControl from './components/ParameterControls'
import TumorVisualizer from './components/TumorVisualizer'
import MutationSimulator from './components/MutationSimulator'
const root = createRoot(document.getElementById("root")) 

const App = () => {
  const [sequence, setSequence] = useState('');
  const [mutationRate, setMutationRate] = useState(0);
  const [carcinogenLevel, setCarcinogenLevel] = useState(0);
  const [codonCount, setCodonCount] = useState(100);
  return (
    <div style={{backgroundColor: '#1a1b1e' }}>
      <Header />
      <div style={{ display: 'flex', justifyContent: 'center',
    paddingLeft: '5%', paddingRight: '5%', paddingBottom: '2%', paddingTop: '2%', 
    width: '100%'  }}>
      <DnaInput onSequenceLoaded={(newSequence) => {
        setSequence(newSequence)
      }} numCodons={codonCount} setCodons={setCodonCount} setSeq={sequence}/>
      <ParameterControl 
  mutationRate={mutationRate}
  carcinogenLevel={carcinogenLevel}
  setMutationRate={setMutationRate}
  setCarcinogenLevel={setCarcinogenLevel}
/>
      </div>
      <DnaVisualizer sequence={sequence} mutationRate={mutationRate}
  carcinogenLevel={carcinogenLevel}/>
    <TumorVisualizer dna={sequence} />
    <MutationSimulator
  sequence={sequence}
  mutationRate={mutationRate}
  carcinogenLevel={carcinogenLevel}
  onMutate={(newSeq) => setSequence(newSeq)}
/>

    </div>
  )
}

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