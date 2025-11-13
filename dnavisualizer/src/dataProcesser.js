export const processTumorData = (rawData) => {
  return {
    patientId: rawData.patient_id,
    cancerType: rawData.cancer_type,
    historyData: rawData.timeline,
    mutations: rawData.mutations,
    cloneData: rawData.timeline.map(t => ({
      generation: t.generation,
      clones: t.clones
    }))
  };
};