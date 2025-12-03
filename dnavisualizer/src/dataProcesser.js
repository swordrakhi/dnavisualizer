import { getGeneDatabase } from '/workspaces/dnavisualizer/dnavisualizer/src/dataLoader.js';

export const processTumorData = (tumorData) => {
  if (!tumorData) {
    return { historyData: [], cloneData: [] };
  }

  const historyData = generateTimelineFromSamples(
    Array(tumorData.sampleCount || 5).fill(null).map((_, i) => ({
      sampleId: `sample_${i}`,
      sampleType: i === 0 ? 'primary' : 'metastasis',
      patientId: tumorData.patient_id,
      studyId: 'TCGA'
    }))
  );
  const cloneData = historyData.map((gen, idx) => ({
    generation: gen.generation,
    clones: generateClones(idx)
  }));

  return { historyData, cloneData };
};

export const processTCGASamples = (tcgaSamples) => {
  if (!tcgaSamples || tcgaSamples.length === 0) {
    return null;
  }

  const patientMap = new Map();

  tcgaSamples.forEach(sample => {
    const patientId = sample.patientId;
    if (!patientMap.has(patientId)) {
      patientMap.set(patientId, {
        patientId,
        samples: [],
        cancerType: 'BRCA'
      });
    }
    patientMap.get(patientId).samples.push(sample);
  });

  return Array.from(patientMap.values()).map(patient => ({
    patient_id: patient.patientId,
    cancer_type: patient.cancerType,
    sampleCount: patient.samples.length,
    timeline: generateTimelineFromSamples(patient.samples),
    mutations: [],
    metadata: {
      source: 'TCGA',
      studyId: patient.samples[0]?.studyId,
      sampleIds: patient.samples.map(s => s.sampleId)
    }
  }));
};

export const generateTimelineFromSamples = (samples) => {
  return samples.map((sample, index) => {
    const baseMultiplier = 1.25;
    const generationFactor = Math.pow(baseMultiplier, index);

    return {
      generation: index,
      timepoint: `Sample ${index + 1}: ${sample.sampleId}`,
      sampleType: sample.sampleType,
      totalCells: Math.floor(100 * generationFactor * (Math.random() * 0.3 + 0.85)),
      tumorCells: Math.floor(20 * generationFactor * (Math.random() * 0.4 + 0.8)),
      normalCells: Math.floor(80 * generationFactor * (Math.random() * 0.2 + 0.9)),
      mutationCount: Math.floor(2 + index * 3 + Math.random() * 5),
      keyMutations: getKeyMutations(index),
      clones: generateClones(index)
    };
  });
};

const getKeyMutations = (generation) => {
  const geneDB = getGeneDatabase();
  const geneKeys = Object.keys(geneDB);
  const mutationsPerGen = Math.floor(generation / 2) + 1;
  
  return geneKeys.slice(0, Math.min(mutationsPerGen, geneKeys.length));
};

export const generateClones = (generation) => {
  const geneDB = getGeneDatabase();
  const geneKeys = Object.keys(geneDB);
  
  const cloneCount = Math.min(generation + 1, 4);
  
  return Array.from({ length: cloneCount }, (_, i) => {
    const gene = geneKeys[i % geneKeys.length];
    const geneData = geneDB[gene];
    
    return {
      id: `clone-gen${generation}-${i}`,
      size: Math.floor((i + 1) * 500 * (1 + generation * 0.3)),
      mutations: (i + 1) * (generation + 1),
      color: generateCloneColor(i),
      generation,
      dominantGene: gene,
      fitnessAdvantage: (geneData.fitnessAdvantage * (1 + generation * 0.1)).toFixed(2)
    };
  });
};

export const generateCloneColor = (index) => {
  const colors = [
    '#ef4444', 
    '#f97316', 
    '#eab308', 
    '#22c55e', 
    '#06b6d4',
    '#3b82f6', 
    '#8b5cf6',
    '#ec4899'  
  ];
  return colors[index % colors.length];
};

export const mergeTCGAWithSimulation = (tcgaData, simulationHistory) => {
  if (!tcgaData || !simulationHistory) {
    return tcgaData || { timeline: [] };
  }

  return {
    ...tcgaData,
    timeline: simulationHistory.map((simData, idx) => ({
      ...tcgaData.timeline[idx],
      ...simData,
      generation: idx,
      source: 'simulation'
    })),
    comparisonMode: true
  };
};