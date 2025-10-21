import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { SeqViz } from 'seqviz';
import './App.css';

// Load the 3D model using drei's useGLTF hook
function TumorModel(props) {
  const { scene } = useGLTF('/workspaces/dnavisualizer/dnavisualizer/public/brain_tumor.glb'); // Your 3D model file
  return <primitive object={scene} {...props} />;
}

function App() {
  // Sample DNA sequence for visualization
  const [dnaSequence, setDnaSequence] = useState(
    'TTGACGGCTAGCTCAGTCCTAGGTACAGTGCTAGCTTTCGGTGGACCGGTCGCTAGGGACCCAGATTTTCA'
  );

  // Annotations to highlight a specific area of the DNA
  const [annotations, setAnnotations] = useState([
    {
      name: 'oncogene',
      start: 10,
      end: 20,
      direction: 1,
      color: 'red'
    }
  ]);

  // Simulate a click event that highlights a mutation on both the sequence and the 3D model
  const handleTumorClick = () => {
    alert('Simulating a click on the 3D tumor model to highlight a DNA segment.');
    setAnnotations([
      { name: 'activated_region', start: 40, end: 50, direction: 1, color: 'magenta' }
    ]);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Tumor Genomics Visualizer</h1>
      </header>
      <div className="visualizer-container">
        <div className="canvas-container">
          <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
            <ambientLight intensity={0.5} />
            <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
            <pointLight position={[-10, -10, -10]} />
            <TumorModel onClick={handleTumorClick} />
            <OrbitControls />
          </Canvas>
          <div className="model-info">Click the tumor to highlight a mutation.</div>
        </div>
        <div className="sequence-container">
          <h2>DNA Sequence</h2>
          <SeqViz
            name="Tumor DNA"
            seq={dnaSequence}
            annotations={annotations}
            style={{ height: '500px' }}
          />
          <div className="sequence-info">
            <p>Highlighted annotations correspond to detected mutations.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
