import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SeqViz } from "seqviz"
import './index.css'
import DnaInput from "./components/DnaInput"
import Header from './components/Header'
import '/workspaces/dnavisualizer/dnavisualizer/src/seqviz.css'
import React, { useState } from 'react';
import DnaVisualizer from './components/DnaVisualizer'
const root = createRoot(document.getElementById("root")) 

const App = () => {
  const [sequence, setSequence] = useState('')
  return (
    <div style={{backgroundColor: '#1a1b1e' }}>
      <Header />
      <div>
      <DnaInput onSequenceLoaded={(newSequence) => {
        setSequence(newSequence)
      }} />
      </div>
      <DnaVisualizer sequence={sequence} />
    </div>
  )
}

root.render(
    <App />
)