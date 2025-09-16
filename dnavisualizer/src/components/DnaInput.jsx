import React from 'react';
import { useState } from 'react';
import { SeqViz } from "seqviz";
import '/workspaces/dnavisualizer/dnavisualizer/src/DnaInput.css';

const DnaInput = ({ onSequenceLoaded }) => {
  const [inputMethod, setInputMethod] = useState('text');
  const [textInput, setTextInput] = useState('');
  const [error, setError] = useState('');

const validateDnaSequence = (sequence) => {
    const validNucleotides = /^[ATCG]+$/i; // Search for only A, T, C, G - found from online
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
      
      <div className="input-method-selector">
        <button 
          className={inputMethod === 'text' ? 'active' : ''} 
          onClick={() => setInputMethod('text')}
        >
          Text Input
        </button>
        <button 
          className={inputMethod === 'file' ? 'active' : ''} 
          onClick={() => setInputMethod('file')}
        >
          File Upload
        </button>
      </div>

      {inputMethod === 'text' ? (
        <form onSubmit={handleTextSubmit} className="text-input-form">
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Enter DNA sequence (A, T, C, G)"
            rows="4"
          />
          <button type="submit">Submit Sequence</button>
        </form>
      ) : (
        <div className="file-input-container">
          <input
            type="file"
            accept=".txt,.fasta"
            onChange={handleFileUpload}
            className="file-input"
          />
          <p className="file-info">Accepted formats: .txt</p>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}
    </div>
  );
};
export default DnaInput;