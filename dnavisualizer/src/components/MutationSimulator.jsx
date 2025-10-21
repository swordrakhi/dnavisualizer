import React, { useState } from 'react';

const nucleotides = ['A', 'T', 'C', 'G'];

const getRandomNucleotide = (exclude) => {
  const choices = nucleotides.filter(nuc => nuc !== exclude);
  return choices[Math.floor(Math.random() * choices.length)];
};

const mutateSequence = (sequence, mutationRate, carcinogenLevel) => {
  const combinedRate = (mutationRate + carcinogenLevel) / 200;
  let mutated = '';

  for (let i = 0; i < sequence.length; i++) {
    const rand = Math.random();
    if (rand < combinedRate) {
      const mutationType = Math.random();

      if (mutationType < 0.6) {
        mutated += getRandomNucleotide(sequence[i]);
      } else if (mutationType < 0.8) {
        continue;
      } else {
        mutated += sequence[i] + getRandomNucleotide();
      }
    } else {
      mutated += sequence[i];
    }
  }

  return mutated;
};

const MutationSimulator = ({ sequence, mutationRate, carcinogenLevel, onMutate }) => {
  const [mutatedSeq, setMutatedSeq] = useState('');

  const handleMutate = () => {
    const newSeq = mutateSequence(sequence, mutationRate, carcinogenLevel);
    setMutatedSeq(newSeq);
    onMutate && onMutate(newSeq);
  };

  return (
    <div className="mutation-simulator" style={{ marginTop: '2rem' }}>
      <h2>Mutation Simulator</h2>
      <button onClick={handleMutate}>Simulate Mutation</button>
      {mutatedSeq && (
        <div style={{ marginTop: '1rem' }}>
          <h4>Mutated Sequence:</h4>
          <textarea
            readOnly
            rows={4}
            value={mutatedSeq}
            style={{ width: '100%', fontFamily: 'monospace' }}
          />
        </div>
      )}
    </div>
  );
};

export default MutationSimulator;
