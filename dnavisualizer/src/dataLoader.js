

export const extractMutationsFromSequence = (originalSeq, historyData) => {
  if (!originalSeq || !historyData || historyData.length === 0) return [];
  
  const mutations = [];
  const commonGenes = ['TP53', 'KRAS', 'BRCA1', 'BRCA2', 'PTEN', 'PIK3CA', 'APC'];
  
  historyData.forEach((dataPoint, idx) => {
    if (dataPoint.mutationCount > 0) {
      
      const genesInGen = Math.min(dataPoint.mutationCount, commonGenes.length);
      for (let i = 0; i < genesInGen; i++) {
        mutations.push({
          gene: commonGenes[i],
          generation: dataPoint.generation,
          pathogenic: Math.random() > 0.5,
          frequency: Math.random() * 0.8 + 0.2
        });
      }
    }
  });
  
  
  return Array.from(new Map(mutations.map(m => [m.gene, m])).values());
};

export const convertSimulationToTumorData = (historyData) => {
  if (!historyData || historyData.length === 0) return null;
  
  const lastGen = historyData[historyData.length - 1];
  return {
    patient_id: `SIM-${Date.now()}`,
    cancer_type: 'Simulated Tumor',
    sampleCount: historyData.length,
    totalCells: lastGen.totalCells,
    tumorCells: lastGen.tumorCells,
    normalCells: lastGen.normalCells,
    mutations: [],
    metadata: {
      source: 'Simulation',
      generationsRun: historyData.length
    }
  };
};

export const loadTumorData = async (source = 'tcga') => {
  try {
    if (source === 'local' || source === 'tcga') {
      // mock data
      return {
        patient_id: 'TCGA-BRCA-001',
        cancer_type: 'Breast Cancer',
        sampleCount: 3,
        mutations: [],
        metadata: { source: 'TCGA' }
      };
    }
  } catch (error) {
    console.error('Error loading tumor data:', error);
    return null;
  }
};