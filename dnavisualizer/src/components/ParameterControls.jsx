// ParameterControl.jsx
import React from "react";
import "/workspaces/dnavisualizer/dnavisualizer/src/ParameterControl.css";

const ParameterControl = ({ mutationRate, carcinogenLevel, setMutationRate, setCarcinogenLevel }) => {
  return (
    <div className="parameter-control-container">
      <h2>Parameter Controls</h2>

      <div className="slider-group">
        <label htmlFor="mutationRate">Mutation Rate: {mutationRate}%</label>
        <input
          id="mutationRate"
          type="range"
          min="0"
          max="100"
          value={mutationRate}
          onChange={(e) => setMutationRate(Number(e.target.value))}
        />
      </div>

      <div className="slider-group">
        <label htmlFor="carcinogenLevel">Carcinogen Level: {carcinogenLevel}%</label>
        <input
          id="carcinogenLevel"
          type="range"
          min="0"
          max="100"
          value={carcinogenLevel}
          onChange={(e) => setCarcinogenLevel(Number(e.target.value))}
        />
      </div>
    </div>
  );
};

export default ParameterControl;
