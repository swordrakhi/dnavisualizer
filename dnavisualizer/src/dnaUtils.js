import { GoogleGenAI } from "@google/genai";

const getApiKey = () => {
  const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error('Google API key not found. Please check your .env file.');
  }
  return apiKey;
};

const ai = new GoogleGenAI({ apiKey: getApiKey() });

export const findDnaPatterns = async (sequence, mutationRate, carcinogenLevel) => {
  console.log('Analyzing sequence with mutation rate:', mutationRate, 'and carcinogen level:', carcinogenLevel);
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-lite",
      contents: `You are a DNA sequence analyzer. Analyze DNA sequences and return a JSON array of features, and have at least 25 that are biologically accurate.
            Each feature should have: 
            - name: string (feature name)
            - start: number (0-based start position)
            - end: number (0-based end position)
            - type: string (one of: "promoter", "regulatory", "coding", "restriction", "other")
            - direction: number (1 for forward, -1 for reverse)
            Example output format:
            [{"name": "Start Codon", "start": 0, "end": 2, "type": "coding", "direction": 1}]
            This is it, do not add any additional text or explanation.
            Analyze this DNA sequence and identify biological features with the sequence provided having a mutation rate of ${mutationRate} and a carcinogen level of ${carcinogenLevel} : ${sequence}`,
    });
    const result = await response.text;
    //console.log('Raw AI Response:', result);
    return formatAnnotations(result);
  } catch (error) {
    console.error('Error analyzing DNA sequence:', error);
    if (error.message.includes('API key')) {
      throw new Error('API key configuration error. Please check your environment variables.');
    }
    throw error;
  }
};

const formatAnnotations = (gptResponse) => {
  const cleanResponse = gptResponse.replace(/```json/g, '').replace(/```/g, '').trim();
  //console.log('Cleaned Response:', cleanResponse);
  try {
    const features = JSON.parse(cleanResponse);
    if (!Array.isArray(features)) {
      throw new Error('Invalid response format: expected array');
    }
    else{
      //console.log('All good');
    }
    return features.map(feature => ({
      name: feature.name || 'Unknown feature',
      start: parseInt(feature.start) || 0,
      end: parseInt(feature.end) || 0,
      direction: feature.direction === -1 ? -1 : 1,
      color: getPatternColor(feature.type),
      type: feature.type || 'other'
    }));
  } catch (error) {
    console.error('Error parsing response:', error);
    return [];
  }
};

const getPatternColor = (type) => {
  const colors = {
    promoter: '#FF6B6B',
    regulatory: '#4ECDC4',
    coding: '#9CE37D',
    restriction: '#45B7D1',
    other: '#6C757D'
  };
  return colors[type] || colors.other;
};