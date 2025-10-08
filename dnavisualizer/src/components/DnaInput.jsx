import React, { useState } from 'react';
import '/workspaces/dnavisualizer/dnavisualizer/src/DnaInput.css';

const DnaInput = ({ onSequenceLoaded }) => {
  const [textInput, setTextInput] = useState('');
  const [error, setError] = useState('');

  const validCodons = [
    'GCT', 'GCC', 'GCA', 'GCG', // Alanine
    'CGT', 'CGC', 'CGA', 'CGG', 'AGA', 'AGG', // Arginine
    'AAT', 'AAC', // Asparagine
    'GAT', 'GAC', // Aspartic acide
    'TGT', 'TGC', // Cysteine
    'CAA', 'CAG', // Glutamine
    'GAA', 'GAG', // Glutamic acid
    'GGT', 'GGC', 'GGA', 'GGG', // Glycine
    'CAT', 'CAC', // Histidine
    'ATT', 'ATC', 'ATA', // Isoleucine
    'CTT', 'CTC', 'CTA', 'CTG', 'TTA', 'TTG', // Leucine
    'AAA', 'AAG', // Lysine
    'TTT', 'TTC', // Phenylalanine
    'CCT', 'CCC', 'CCA', 'CCG', // Proline
    'TCT', 'TCC', 'TCA', 'TCG', 'AGT', 'AGC', // Serine
    'ACT', 'ACC', 'ACA', 'ACG', // Threonine
    'TGG', // Tryptophan
    'TAT', 'TAC', // Tyrosine
    'GTT', 'GTC', 'GTA', 'GTG' // Valine
  ];

  const stopCodons = ['TAA', 'TAG', 'TGA'];

  const randomSeq = () => {
    let sequence = 'ATG';
    const numberOfCodons = 331; // Generate 331 codons
    for (let i = 0; i < numberOfCodons; i++) {
      const randomCodon = validCodons[Math.floor(Math.random() * validCodons.length)];
      sequence += randomCodon;
    }
    const stopCodon = stopCodons[Math.floor(Math.random() * stopCodons.length)];
    sequence += stopCodon;
    
    setTextInput(sequence);
    setError('');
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