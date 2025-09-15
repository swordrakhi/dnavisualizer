import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SeqViz } from "seqviz"
import './index.css'


export default function Index() {
  return (
    <div>
      <SeqViz name='frt' seq='tcgcgcgtttcggtgatgacggtgaaaacctctgacacatgcatgagacgctcgcgcgtttcggtgatgacggtgaaaacct' annotations={[{ start: 0, end: 22, name: "Strong promoter", direction: 1 }, 
  { start: 23, end: 40, name: "GFP" },
  { start: 300, end: 325, name: "Weak promoter", direction: -1, color: "#FAA887" }]} primers={[
  { start: 3, end: 25, name: "LacZ Foward Primer", direction: 1 },
  { start: 14, end: 58, name: "LacZ Reverse Primer", direction: -1, color: "#FAA887" },
]} style={{ height: "100vh", width: "100vh" }} translations={[
  { start: 0, end: 20, direction: 1, name: "ORF 1", color: "#FAA887" }, 
  { start: 31, end: 52, direction: -1, name: "" },
]}/>
    </div>
  )
}