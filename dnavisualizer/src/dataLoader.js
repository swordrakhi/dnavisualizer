import tumorGrowthData from '/workspaces/dnavisualizer/dnavisualizer/src/components/tumor_growth.json';
export const extractMutationsFromSequence = (sequence, historyData) => {
  if (!sequence || !historyData || historyData.length === 0) {
    return [];
  }

  const cancerGenes = {
    TP53: { sequence: 'GGCCAGACTGAGCCAGGAGAAC', description: 'Tumor suppressor' },
    KRAS: { sequence: 'GGTGTGAGCGACTG', description: 'Oncogene' },
    BRCA1: { sequence: 'GCTCACTGCCTCTG', description: 'DNA repair' },
    EGFR: { sequence: 'GCGCGTGGTGGTG', description: 'Growth signaling' },
    PIK3CA: { sequence: 'CATCCAGAGTGAG', description: 'PI3K pathway' },
    MYC: { sequence: 'CGGACGAGTGAAG', description: 'Oncogene' },
    PTEN: { sequence: 'CCCAGTCAGAGGC', description: 'Tumor suppressor' }
  };

  const mutations = [];
  const seqUpper = sequence.toUpperCase();

  Object.entries(cancerGenes).forEach(([gene, geneData]) => {
    const index = seqUpper.indexOf(geneData.sequence);
    if (index !== -1) {
      const generation = Math.floor((historyData.length * index) / sequence.length);
      
      mutations.push({
        gene,
        description: geneData.description,
        start: index,
        end: index + geneData.sequence.length,
        generation: Math.min(generation, historyData.length - 1),
        frequency: Math.random() * 0.5 + 0.3,
        pathogenic: true,
        sequenceSnippet: seqUpper.substring(index, index + 20)
      });
    }
  });

  return mutations.sort((a, b) => a.generation - b.generation);
};

export const loadTumorData = async (dataSource = 'tcga') => {
  try {
    if (dataSource === 'local') {
      return tumorGrowthData;
    } else if (dataSource === 'tcga') {
      const response = await fetch(
        'https://www.cbioportal.org/api/studies/brca_tcga/samples'
      );
      return await response.json();
    }
  } catch (error) {
    console.error('Error loading tumor data:', error);
    return null;
  }
};

export const convertSimulationToTumorData = (historyData) => {
  if (!historyData || historyData.length === 0) {
    return null;
  }

  return {
    patient_id: "SIM-001",
    cancer_type: "Simulated Tumor",
    timeline: historyData.map((data, idx) => ({
      generation: idx,
      timepoint: `Generation ${idx}`,
      totalCells: data.totalCells || 0,
      tumorCells: data.tumorCells || 0,
      normalCells: data.normalCells || data.totalCells - data.tumorCells,
      mutationCount: data.mutationCount || 0,
      keyMutations: data.keyMutations || [],
      clones: data.clones || []
    })),
    mutations: []
  };
};