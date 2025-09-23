import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SeqViz } from "seqviz"
import '/workspaces/dnavisualizer/dnavisualizer/src/seqviz.css'
const DnaVisualizer = ({ sequence }) => {
  const displaySequence = sequence || 'tcgcgcgtttcggtgatgacggtgaaaacctctgacacatgcatgagacgctcgcgcgtttcggtgatgacggtgaaaacct'
    return (
        <div className='seqviz-wrapper'>
        <div className='seqviz-container'>
        <h2>DNA Sequence Visualization</h2>
      <SeqViz 
            name='New Strand' 
            seq={displaySequence}
            viewer="both"
            style={{ 
              height: "500px", 
              width: "100%" 
            }}
            options={{
              viewer: {
                maximumHeightPx: 500,
                zoomLevel: 0.8,
              },
              base: {
                color: "#2B88D9",
                thickness: 1.5,
              },
              highlight: {
                color: "#FFE4B5",
              },
              showAxis: true,
              showIndex: true,
              showComplement: true,
              rotateOnScroll: false,
        
            }} 
            annotations={[
              { start: 0, end: 22, name: "Strong promoter", direction: 1 }, 
              { start: 23, end: 40, name: "GFP" },
              { start: 300, end: 325, name: "Weak promoter", direction: -1, color: "#FAA887" }
            ]} 
            primers={[
              { start: 3, end: 25, name: "LacZ Forward Primer", direction: 1 },
              { start: 14, end: 58, name: "LacZ Reverse Primer", direction: -1, color: "#FAA887" },
            ]}
            translations={[
              { start: 0, end: 20, direction: 1, name: "ORF 1", color: "#FAA887" }, 
              { start: 31, end: 52, direction: -1, name: "ORF 2" },
            ]}
          />
</div>
</div>
      );
    }

    export default DnaVisualizer;
