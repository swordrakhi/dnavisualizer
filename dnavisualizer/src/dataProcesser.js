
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
  return samples.map((sample, index) => ({
    generation: index,
    timepoint: `Sample ${index + 1}: ${sample.sampleId}`,
    sampleType: sample.sampleType,
    totalCells: Math.floor(Math.random() * 10000) + 5000,
    tumorCells: Math.floor(Math.random() * 8000) + 2000,
    normalCells: Math.floor(Math.random() * 6000) + 1000,
    mutationCount: Math.floor(Math.random() * 150) + 20,
    keyMutations: [],
    clones: generateClones(index)
  }));
};

export const generateClones = (generation) => {
  const cloneCount = Math.floor(Math.random() * 3) + 1;
  return Array.from({ length: cloneCount }, (_, i) => ({
    id: `clone-gen${generation}-${i}`,
    size: Math.floor(Math.random() * 5000) + 1000,
    mutations: Math.floor(Math.random() * 20) + 1,
    color: generateCloneColor(i),
    generation
  }));
};

export const generateCloneColor = (index) => {
  const colors = [
    '#ef4444', '#f97316', '#eab308', '#22c55e',
    '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'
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