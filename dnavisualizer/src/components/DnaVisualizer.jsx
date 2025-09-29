import { SeqViz } from "seqviz"
import '/workspaces/dnavisualizer/dnavisualizer/src/seqviz.css'
import { findDnaPatterns } from '/workspaces/dnavisualizer/dnavisualizer/src/dnaUtils.js'

const DnaVisualizer = ({ sequence }) => {
  const displaySequence = sequence || 'taccataagcttcgtacccttaggtctctcgcgttttgatggcgctgacaagtcagtactttgagcatgcgatcgatactggccgcgagaagtgtcctagactagtactggatgccagtggtcacgatacaaagctggcgttttcagtagcgccttaccgaaggataaaagttcaccacggagcaggcaactacctcggaggtccggggcaccctagacgctcagaggacagagcgatacacacggccctgattcgtttccggacgggttcccgacccggcctctctgtcggggttgggcttgtatgtaagtccgacataatcttgccaagtatgtagccggcctctgctttcaacaccacatttaatgtctgcaatatgtgatttttgcgtcgtgtcaacgctttgttaggcacgtctcgacataagtacccctccctataaaatattgtcaagggtctgacgccaccgcccacaaggccgtcattgcgaaggcgactatccagatcttatcttaagacaatgcgaccatctcttaattgatctgtgctagggcgtctagtaaaagactatgctggcagtaacgtgtcgcggaacctacatcgcttaagaacacacaccctctgtctactgcggatgacctcaaccgctagggtagtcggatgataacctgacaacgacgtttgctcgaaggaacaaagcatagacccggcagaaaaacgatggccttaccgcctagggcgtaaatcgtggcacagacagcaaaatcacgaaggatatatggttcccccagtacgggaacgcatcactcaagcacctacttagagacatccttgaagcgttcgttcaggggaccatgtaaatgccggtagctgcactgcagattacgtcggatctagcacagttttgccggtctgataaccttgaagctagtgagtgaatcaacttcattatggtggatgcataccgaagggctcgttccctgatgcgtcagtattctt'
  const dynamicAnnotations = findDnaPatterns(displaySequence.toUpperCase());
  
  return (
    <div className='seqviz-wrapper'>
      <div className='seqviz-container'>
        <h2>DNA Sequence Visualization</h2>
        <div className='seqviz-content'>
          <SeqViz 
            name='New Strand' 
            seq={displaySequence}
            viewer="both"
            style={{ 
              height: "500px", 
              width: "100%",
              overflow: "hidden"
            }}
            options={{
              viewer: {
                maximumHeightPx: 500,
                zoomLevel: 0.8,
              },
              base: {
                color: "#e2e8f0",
                thickness: 1.5,
              },
              highlight: {
                color: "#3b82f6",
              },
              showAxis: true,
              showIndex: true,
              showComplement: true,
              rotateOnScroll: false,
              backbone: {
                color: "#94a3b8",
              },
              selection: {
                color: "#3b82f6",
              },
            }} 
            annotations={dynamicAnnotations} 
          />
        </div>
      </div>
    </div>
  );
}

export default DnaVisualizer;
