import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useTexture } from '@react-three/drei';
import * as THREE from 'three';

// This component represents the 3D tumor
function TumorMesh({ sequenceData }) {
  const meshRef = useRef();

  // Create a texture from the DNA data
  const texture = useTexture(sequenceData);

  // Rotate the tumor on each frame
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
    }
  });

  // Assign different materials based on sequence properties
  const materials = [
    new THREE.MeshStandardMaterial({ color: 'lightgray', roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 'red', emissive: 'red', emissiveIntensity: 0.5 }),
    new THREE.MeshStandardMaterial({ color: 'blue', emissive: 'blue', emissiveIntensity: 0.5 }),
  ];

  // Logic to determine which material to apply
  const getColorFromSequence = (index, totalLength) => {
    // A simplified example: use sequence data to determine color
    const mutationIndex = 150; // Example mutation location
    if (index > mutationIndex - 10 && index < mutationIndex + 10) {
      return materials[1]; // Highlight a "mutated" area
    }
    return materials[0]; // Default color
  };

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <sphereGeometry args={[2, 64, 64]} />
      {/* Assign materials to different parts of the mesh */}
      <meshStandardMaterial color="lightgray" />
    </mesh>
  );
}

// The main visualizer component containing the 3D scene
const TumorVisualizer = ({ dnaSequence }) => {
  // Pass the DNA sequence down to the 3D mesh component
  return (
    <div style={{ height: '500px' }}>
      <Canvas camera={{ position: [0, 0, 5] }}>
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
        <pointLight position={[-10, -10, -10]} />
        <TumorMesh sequenceData={dnaSequence} />
        <OrbitControls />
      </Canvas>
    </div>
  );
};

export default TumorVisualizer;
