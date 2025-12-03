const CANCER_GENES_DB = {
  TP53: {
    name: 'TP53',
    description: 'Tumor suppressor - controls cell cycle and apoptosis',
    chromosome: '17',
    pathogenic: true,
    commonMutations: 248,
    cancerTypes: ['Breast', 'Lung', 'Colon'],
    fitnessAdvantage: 1.5
  },
  KRAS: {
    name: 'KRAS',
    description: 'Oncogene - RAS/MAPK signaling pathway',
    chromosome: '12',
    pathogenic: true,
    commonMutations: 192,
    cancerTypes: ['Pancreatic', 'Lung', 'Colon'],
    fitnessAdvantage: 1.3
  },
  BRCA1: {
    name: 'BRCA1',
    description: 'DNA repair - homologous recombination',
    chromosome: '17',
    pathogenic: true,
    commonMutations: 89,
    cancerTypes: ['Breast', 'Ovarian'],
    fitnessAdvantage: 1.4
  },
  BRCA2: {
    name: 'BRCA2',
    description: 'DNA repair - homologous recombination',
    chromosome: '13',
    pathogenic: true,
    commonMutations: 112,
    cancerTypes: ['Breast', 'Pancreatic'],
    fitnessAdvantage: 1.4
  },
  PTEN: {
    name: 'PTEN',
    description: 'Tumor suppressor - PI3K/AKT pathway',
    chromosome: '10',
    pathogenic: true,
    commonMutations: 107,
    cancerTypes: ['Breast', 'Prostate', 'Glioblastoma'],
    fitnessAdvantage: 1.2
  },
  PIK3CA: {
    name: 'PIK3CA',
    description: 'Oncogene - phosphoinositide 3-kinase',
    chromosome: '3',
    pathogenic: true,
    commonMutations: 104,
    cancerTypes: ['Breast', 'Cervical', 'Endometrial'],
    fitnessAdvantage: 1.2
  },
  APC: {
    name: 'APC',
    description: 'Tumor suppressor - Wnt/beta-catenin pathway',
    chromosome: '5',
    pathogenic: true,
    commonMutations: 183,
    cancerTypes: ['Colon', 'Stomach'],
    fitnessAdvantage: 1.3
  },
  EGFR: {
    name: 'EGFR',
    description: 'Oncogene - receptor tyrosine kinase',
    chromosome: '7',
    pathogenic: true,
    commonMutations: 95,
    cancerTypes: ['Lung', 'Glioblastoma'],
    fitnessAdvantage: 1.25
  },
  MYC: {
    name: 'MYC',
    description: 'Oncogene - transcription factor',
    chromosome: '8',
    pathogenic: true,
    commonMutations: 78,
    cancerTypes: ['Lymphoma', 'Breast'],
    fitnessAdvantage: 1.35
  },
  TP53BP1: {
    name: 'TP53BP1',
    description: 'DNA damage response - p53 binding protein',
    chromosome: '15',
    pathogenic: false,
    commonMutations: 34,
    cancerTypes: ['Breast'],
    fitnessAdvantage: 1.0
  }
};

export const extractMutationsFromSequence = (originalSeq, historyData) => {
  if (!originalSeq || !historyData || historyData.length === 0) return [];

  const mutations = [];
  const seqUpper = originalSeq.toUpperCase();
  const seqLength = seqUpper.length;

  Object.entries(CANCER_GENES_DB).forEach(([geneKey, geneData], idx) => {
   
    const mutationGeneration = Math.floor((idx / Object.keys(CANCER_GENES_DB).length) * historyData.length);
    
    if (mutationGeneration < historyData.length) {
    
      const positionInSeq = Math.floor((idx / Object.keys(CANCER_GENES_DB).length) * seqLength);
      const snippetStart = Math.max(0, positionInSeq - 10);
      const snippetEnd = Math.min(seqLength, positionInSeq + 10);

      mutations.push({
        gene: geneData.name,
        description: geneData.description,
        chromosome: geneData.chromosome,
        start: snippetStart,
        end: snippetEnd,
        generation: mutationGeneration,
        frequency: 0.3 + (mutationGeneration / historyData.length) * 0.5, 
        pathogenic: geneData.pathogenic,
        sequenceSnippet: seqUpper.substring(snippetStart, snippetEnd),
        fitnessAdvantage: geneData.fitnessAdvantage,
        cancerTypes: geneData.cancerTypes
      });
    }
  });


  return Array.from(new Map(mutations.map(m => [m.gene, m])).values())
    .sort((a, b) => a.generation - b.generation);
};

export const convertSimulationToTumorData = (historyData) => {
  if (!historyData || historyData.length === 0) return null;

  const lastGen = historyData[historyData.length - 1];
  return {
    patient_id: `SIM-${Date.now()}`,
    cancer_type: 'Simulated Tumor',
    sampleCount: historyData.length,
    totalCells: lastGen.totalCells || 0,
    tumorCells: lastGen.tumorCells || 0,
    normalCells: lastGen.normalCells || 0,
    mutations: [],
    metadata: {
      source: 'Simulation',
      generationsRun: historyData.length,
      timestamp: new Date().toISOString()
    }
  };
};

export const loadTumorData = async (source = 'local') => {
  try {
    if (source === 'local' || source === 'tcga') {
      return {
        patient_id: 'TCGA-BRCA-001',
        cancer_type: 'Breast Invasive Carcinoma',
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

export const getGeneDatabase = () => CANCER_GENES_DB;