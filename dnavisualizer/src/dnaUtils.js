//import { API_ENDPOINT, MODEL, getApiKey } from './utils/apiConfig';
const API_ENDPOINT = 'https://api.openai.com/v1/chat/completions';
const MODEL = 'gpt-3.5-turbo';
const getApiKey = () => {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OpenAI API key not found. Please check your .env file.');
  }
  return apiKey;
};
export const findDnaPatterns = async (sequence) => {
  try {
    const response = await fetch(API_ENDPOINT, {
      mode: 'no-cors',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getApiKey()}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{
          role: "system",
          content: "You are a DNA sequence analyzer..."
        }, {
          role: "user",
          content: `Analyze this DNA sequence: ${sequence}`
        }],
        temperature: 0.3
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    return formatAnnotations(data.choices[0].message.content);
  } catch (error) {
    console.error('Error analyzing DNA sequence:', error);
    throw error;
  }
};

const formatAnnotations = (gptResponse) => {
  try {
    const features = JSON.parse(gptResponse);
    return features.map(feature => ({
      name: feature.name,
      start: feature.start,
      end: feature.end,
      direction: feature.direction || 1,
      color: getPatternColor(feature.type),
      type: feature.type
    }));
  } catch (error) {
    console.error('Error parsing GPT response:', error);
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