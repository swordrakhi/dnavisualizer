import React, { useState } from 'react';
import '/workspaces/dnavisualizer/dnavisualizer/src/DnaInput.css';

const DnaInput = ({ onSequenceLoaded }) => {
  const [textInput, setTextInput] = useState('');
  const [error, setError] = useState('');

  const randomSeq = () => {
    console.log('Generating random sequence...');
    const length = 1000;
    const nucleotides = ['a', 't', 'c', 'g'];
    let randomSequence = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * nucleotides.length);
      randomSequence += nucleotides[randomIndex];
    }
    setTextInput(randomSequence);
    setError('');
    /*onSequenceLoaded(randomSequence);*/
  }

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
        <button className='random' type='button'  onClick={randomSeq}>Random DNA Sequence</button>
        <button type="submit" className='submitSeq'>Submit Sequence</button>
      </form>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
};
export default DnaInput;