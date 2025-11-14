import tumorGrowthData from '/workspaces/dnavisualizer/dnavisualizer/src/components/tumor_growth.json';

export const loadTumorData = async (dataSource = 'local') => {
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