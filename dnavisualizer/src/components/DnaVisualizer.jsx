import { SeqViz } from "seqviz"
import { useState, useEffect, useRef } from 'react'
import '/workspaces/dnavisualizer/dnavisualizer/src/seqviz.css'
import { findDnaPatterns } from '/workspaces/dnavisualizer/dnavisualizer/src/dnaUtils.js'

const DnaVisualizer = ({ sequence, mutationRate, carcinogenLevel }) => {
  const [dynamicAnnotations, setAnnotations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const displaySequence = sequence || 'taccataagcttcgtacccttaggtctctcgcgttttgatggcgctgacaagtcagtactttgagcatgcgatcgatactggccgcgagaagtgtcctagactagtactggatgccagtggtcacgatacaaagctggcgttttcagtagcgccttaccgaaggataaaagttcaccacggagcaggcaactacctcggaggtccggggcaccctagacgctcagaggacagagcgatacacacggccctgattcgtttccggacgggttcccgacccggcctctctgtcggggttgggcttgtatgtaagtccgacataatcttgccaagtatgtagccggcctctgctttcaacaccacatttaatgtctgcaatatgtgatttttgcgtcgtgtcaacgctttgttaggcacgtctcgacataagtacccctccctataaaatattgtcaagggtctgacgccaccgcccacaaggccgtcattgcgaaggcgactatccagatcttatcttaagacaatgcgaccatctcttaattgatctgtgctagggcgtctagtaaaagactatgctggcagtaacgtgtcgcggaacctacatcgcttaagaacacacaccctctgtctactgcggatgacctcaaccgctagggtagtcggatgataacctgacaacgacgtttgctcgaaggaacaaagcatagacccggcagaaaaacgatggccttaccgcctagggcgtaaatcgtggcacagacagcaaaatcacgaaggatatatggttcccccagtacgggaacgcatcactcaagcacctacttagagacatccttgaagcgttcgttcaggggaccatgtaaatgccggtagctgcactgcagattacgtcggatctagcacagttttgccggtctgataaccttgaagctagtgagtgaatcaacttcattatggtggatgcataccgaagggctcgttccctgatgcgtcagtattctt'
  //const dynamicAnnotations = findDnaPatterns(displaySequence.toUpperCase());
  const isFirstRender = useRef(true);
    useEffect(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        return;
      }
    const analyzeSequence = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log('Analyzing sequence with mutation rate:', mutationRate, 'and carcinogen level:', carcinogenLevel);
        const aiAnnotations = await findDnaPatterns(displaySequence.toUpperCase(), mutationRate, carcinogenLevel);
        console.log('AI Annotations:', aiAnnotations);
        setAnnotations(aiAnnotations);
      } catch (err) {
        setError('Failed to analyze sequence');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    analyzeSequence();
  }, [displaySequence]);

  return (
    <div className='seqviz-wrapper'>
      <div className='seqviz-container'>
        <h2>DNA Sequence Visualization</h2>
        <div className='seqviz-content'>
          {isLoading ? (
            <div className="loading-message">Analyzing DNA sequence...</div>
          ) : error ? (
            <div className="error-message">{error}</div>
          ) : (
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
          )}
        </div>
      </div>
    </div>
  );
}

export default DnaVisualizer;
