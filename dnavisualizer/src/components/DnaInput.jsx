import React, { useState } from 'react';
import '/workspaces/dnavisualizer/dnavisualizer/src/DnaInput.css';

const DnaInput = ({ onSequenceLoaded }) => {
  const [textInput, setTextInput] = useState('');
  const [error, setError] = useState('');

  const validateDnaSequence = (sequence) => {
    const validNucleotides = /^[ATCG]+$/i;
    return validNucleotides.test(sequence);
  };
  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!textInput) {
      setError('Please enter a DNA sequence');
      return;
    }
    
    if (!validateDnaSequence(textInput)) {
      setError('Invalid DNA sequence. Use only A, T, C, G.');
      return;
    }

    setError('');
    onSequenceLoaded(textInput.toUpperCase());
  };

  return (
    <div className="dna-input-container">
      <h2>Input DNA Sequence</h2>
      
      <form onSubmit={handleTextSubmit} className="text-input-form">
        <textarea
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Enter DNA sequence (A, T, C, G)"
          rows="4"
        />
        <button type="submit">Submit Sequence</button>
      </form>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
};
export default DnaInput;