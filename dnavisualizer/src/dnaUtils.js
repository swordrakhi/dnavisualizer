export const findDnaPatterns = (sequence) => {
  const patterns = {
    
    TATA_BOX: /TATA[AT]A[AT]/gi,
    CAAT_BOX: /[CG]CAAT/gi,
    GC_BOX: /GGGCGG/gi,
    
    
    ENHANCER: /GTGG[AT]{4}[AG]/gi,
    SILENCER: /CCCTC/gi,
    
  
    START_CODON: /ATG/gi,
    STOP_CODONS: /TAA|TAG|TGA/gi,
    
   
    ECORI: /GAATTC/gi,
    BAMHI: /GGATCC/gi,
    HINDIII: /AAGCTT/gi
  };

  let annotations = [];

  for (const [patternName, regex] of Object.entries(patterns)) {
    let match;
    while ((match = regex.exec(sequence)) !== null) {
      annotations.push({
        name: patternName.replace(/_/g, ' '),
        start: match.index,
        end: match.index + match[0].length - 1,
        direction: 1,
        color: getPatternColor(patternName),
        type: getPatternType(patternName)
      });
    }
  }

  return annotations;
};
const getPatternColor = (patternName) => {
  const colors = {
    TATA_BOX: '#FF6B6B',
    CAAT_BOX: '#4ECDC4',
    GC_BOX: '#45B7D1',
    ENHANCER: '#96CEB4',
    SILENCER: '#D4A5A5',  
    START_CODON: '#9CE37D', 
    STOP_CODONS: '#FF9999',
    DEFAULT: '#6C757D'
  };
  return colors[patternName] || colors.DEFAULT;
};

const getPatternType = (patternName) => {
  if (patternName.includes('BOX')) return 'promoter';
  if (patternName.includes('CODON')) return 'coding';
  if (patternName.includes('ENHANCER') || patternName.includes('SILENCER')) return 'regulatory';
  return 'other';
};
