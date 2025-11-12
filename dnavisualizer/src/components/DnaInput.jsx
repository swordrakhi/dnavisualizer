import React, { useState } from 'react';
import '/workspaces/dnavisualizer/dnavisualizer/src/DnaInput.css';

const DnaInput = ({ onSequenceLoaded, numCodons, setCodons, setSeq, setReceived }) => {
  const [textInput, setTextInput] = useState('');
  const [error, setError] = useState('');
  const [codonValue, setCodonValue] = useState(0);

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
    if(codonValue == 0){
      setError('Number of codons must be at least 2 (for start and stop codons)');
      return;
    }
    else{
      let sequence = 'ATG';
      const numberOfCodons = codonValue; // Generate 331 codons
      for (let i = 0; i < numberOfCodons; i++) {
        const randomCodon = validCodons[Math.floor(Math.random() * validCodons.length)];
        sequence += randomCodon;
      }
      const stopCodon = stopCodons[Math.floor(Math.random() * stopCodons.length)];
      sequence += stopCodon;
      
      setTextInput(sequence);
      setError('');
    }
  };

  const validateDnaSequence = (sequence) => {
    const validNucleotides = /^[ATCG]+$/i;
    return validNucleotides.test(sequence);
  };

  const handleTextSubmit = (e) => {
    console.log('Submitting sequence:', textInput);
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
    if(textInput.toUpperCase() == setSeq){
      let randCodonN = Math.floor(Math.random() * validCodons.length);
      let randCodon = validCodons[randCodonN];
      onSequenceLoaded(textInput.toUpperCase().slice(0,5) + randCodon + textInput.toUpperCase().slice(5));
    }
    else{
    onSequenceLoaded(textInput.toUpperCase());
    }
    console.log('Sequence loaded:', textInput.toUpperCase());
  };


  const handleCodonChange = (event) => {
    setCodonValue(event.target.value);
  };
const setCodon = () => {
    setCodons(codonValue-2); // Subtract 2 for start and stop codons
  };
  const setReceive = () => {
    setReceived(true);
  }
  const clearCache = () => {
    setTextInput('');
    setCodonValue(0);
  }
  return (
    <div className="dna-input-container">
      <h2>Input DNA Sequence</h2>
      
      <form onSubmit={handleTextSubmit} className="text-input-form">
        <div className='text-area-container' style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent: 'center' }}>
          <div className='text-area-div' style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h4 style={{alignItems: 'center'}}>Enter DNA Sequence</h4>
        <textarea
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Enter DNA sequence (A, T, C, G)"
          rows="4"
        />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingLeft: '20px' }}>
          <h4>Number of Codons</h4>
        <input type="number" name="codonCount" value={codonValue} onChange={handleCodonChange}/>
        <div style={{ display: 'flex', flexDirection: 'row', marginTop: '10px' }}>
        <button type="button" onClick={setCodon} className='green-circle-button'>Set</button>
        <button type="button" onClick={setReceive} className='red-circle-button'>Obey</button>
        </div>
        </div>
        </div>
        <button className='random' type='button'  onClick={randomSeq}>Random DNA Sequence</button>
        <button type="submit" className='submitSeq'>Submit Sequence</button>
        <button className='reset' type='button' onClick={clearCache}>Clear Cache</button>
      </form>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
};
export default DnaInput;