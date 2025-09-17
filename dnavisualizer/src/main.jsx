import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SeqViz } from "seqviz"
import './index.css'
import DnaInput from "./components/DnaInput"
import Header from './components/Header'
import '/workspaces/dnavisualizer/dnavisualizer/src/seqviz.css'
import DnaVisualizer from './components/DnaVisualizer'
const root = createRoot(document.getElementById("root"))
const [sequence, setSequence] = useState('')
root.render(<>
    <Header />
    <DnaInput onSequenceLoaded={(sequence) => {
      setSequence(sequence)
    }}  />
    <DnaVisualizer sequence={sequence}/>
    </>)