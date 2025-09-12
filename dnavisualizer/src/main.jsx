import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SeqViz } from "seqviz"
import './index.css'

const sequence = "TTGACGGCTAGCTCAGTCCTAGGTACAGTGCTAGC";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <div style={{ width: "100%", height: "500px" }}>
      <SeqViz
        name="Example Sequence"
        seq={sequence}
        viewer="linear"
        style={{ height: "100%", width: "100%" }}
        options={{
          viewer: {
            maximumHeightPx: 500,
          },
          base: {
            color: "#93928E",
            thickness: 12,
          },
          showIndex: true,
          showComplement: true,
          zoom: {
            linear: 50
          }
        }}
        annotations={[
          {
            name: "Sequence Region",
            start: 0,
            end: sequence.length - 1,
            direction: 1,
            color: "#3366BB",
            type: "gene"
          }
        ]}
      />
    </div>
  </StrictMode>
)
