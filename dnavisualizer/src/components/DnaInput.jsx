import React from 'react';
import { useState } from 'react';
import { SeqViz } from "seqviz";
import React, { useState } from 'react';
import './DnaInput.css';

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
          <p className="file-info">Accepted formats: .txt, .fasta</p>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}
    </div>
  );

export default DnaInput;
/*export default () => (
  <SeqViz
    name="J23100"
    seq="TTGACGGCTAGCTCAGTCCTAGGTACAGTGCTAGC"
    annotations={[{ name: "promoter", start: 0, end: 34, direction: 1, color: "blue" }]}
  />
);*/