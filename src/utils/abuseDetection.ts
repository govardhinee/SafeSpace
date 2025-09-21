// Advanced abuse detection with expanded dataset
const ABUSE_PATTERNS = {
  mild: [
    'stupid', 'idiot', 'dumb', 'moron', 'loser', 'worthless', 'useless', 'pathetic',
    'shut up', 'get lost', 'nobody likes you', 'boring', 'weird', 'lame'
  ],
  offensive: [
    'f*ck', 'sh*t', 'b*tch', 'a**hole', 'damn', 'crap', 'slut', 'wh*re',
    'pervert', 'creep', 'go to hell', 'screw you', 'piss off'
  ],
  severe: [
    'kill yourself', 'go die', 'i\'ll kill you', 'i\'ll hurt you', 'watch your back',
    'you\'ll regret this', 'i\'ll hit you', 'threat', 'violence', 'murder'
  ]
};

// Non-offensive / positive words + negations
const NON_OFFENSIVE_WORDS = [
  'not stupid', 'not idiot', 'not dumb', 'not moron', 'not loser', 'not worthless',
  'not useless', 'not pathetic', 'not ugly', 'not lazy', 'not selfish', 'not evil',
  'not coward', 'not liar', 'not toxic', 'not poor', 'not hate',
  'not annoying', 'not trash',
  'intelligent', 'smart', 'clever', 'wise', 'beautiful', 'fit', 'valuable', 'useful',
  'strong', 'hardworking', 'successful', 'kind', 'generous', 'brave', 'honest',
  'positive', 'rich', 'winner', 'love', 'pleasant', 'precious', 
  'amazing', 'awesome', 'good', 'friendly', 'helpful', 'respectful', 'loyal'
];

const CONTEXTUAL_PATTERNS = [
  /\b(kill|hurt|hit|punch|beat)\s+(you|yourself|him|her)\b/gi,
  /\b(go\s+)?(die|kill\s+yourself)\b/gi,
  /\bi\s*['']?ll\s+(kill|hurt|hit|beat|destroy)\s+you\b/gi,
  /\bwatch\s+your\s+back\b/gi,
  /\byou\s*['']?ll\s+regret\s+(this|it)\b/gi
];

export interface DetectionResult {
  flagged: boolean;
  severity: 'mild' | 'offensive' | 'severe' | null;
  confidence: number;
  matchedTerms: string[];
  snippet: string;
}

export function detectAbuse(content: string): DetectionResult {
  const lowerContent = content.toLowerCase();
  const words = lowerContent.split(/\s+/);

  let flagged = false;
  let severity: 'mild' | 'offensive' | 'severe' | null = null;
  let confidence = 0;
  const matchedTerms: string[] = [];

  // Step 0: Check non-offensive words first
  for (const term of NON_OFFENSIVE_WORDS) {
    if (lowerContent.includes(term)) {
      return {
        flagged: false,
        severity: null,
        confidence: 1,
        matchedTerms: [term],
        snippet: content.length > 100 ? content.substring(0, 100) + '...' : content
      };
    }
  }

  // Step 1: Check for severe contextual patterns
  for (const pattern of CONTEXTUAL_PATTERNS) {
    if (pattern.test(content)) {
      flagged = true;
      severity = 'severe';
      confidence = 0.95;
      matchedTerms.push('contextual threat pattern');
      break;
    }
  }

  if (!flagged) {
    // Step 2: Check word-level patterns
    for (const word of words) {
      if (ABUSE_PATTERNS.severe.some(term => word.includes(term))) {
        flagged = true;
        severity = 'severe';
        confidence = 0.9;
        matchedTerms.push(word);
      } else if (ABUSE_PATTERNS.offensive.some(term => word.includes(term))) {
        flagged = true;
        if (severity !== 'severe') {
          severity = 'offensive';
          confidence = Math.max(confidence, 0.75);
        }
        matchedTerms.push(word);
      } else if (ABUSE_PATTERNS.mild.some(term => word.includes(term))) {
        flagged = true;
        if (!severity) {
          severity = 'mild';
          confidence = Math.max(confidence, 0.6);
        }
        matchedTerms.push(word);
      }
    }
  }

  const snippet = content.length > 100 ? content.substring(0, 100) + '...' : content;

  return {
    flagged,
    severity,
    confidence,
    matchedTerms: [...new Set(matchedTerms)],
    snippet
  };
}

// ---------------------
// Email & Audio wrappers
// ---------------------
export function detectEmailAbuse(subject: string, body: string): DetectionResult {
  const combinedContent = `${subject} ${body}`;
  return detectAbuse(combinedContent);
}

export function detectAudioAbuse(transcript: string): DetectionResult {
  return detectAbuse(transcript);
}