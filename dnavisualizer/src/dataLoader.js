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