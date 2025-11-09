// Character sets for password generation
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const SIMILAR_CHARS = 'il1Lo0O';
const AMBIGUOUS_CHARS = '{}[]()/\\\'"`~,;:.<>';

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeSimilar: boolean;
  excludeAmbiguous: boolean;
}

export const generatePassword = (options: PasswordOptions): string => {
  let charset = '';
  
  if (options.uppercase) charset += UPPERCASE;
  if (options.lowercase) charset += LOWERCASE;
  if (options.numbers) charset += NUMBERS;
  if (options.symbols) charset += SYMBOLS;
  
  if (!charset) {
    throw new Error('At least one character type must be selected');
  }
  
  // Remove excluded characters
  if (options.excludeSimilar) {
    charset = charset.split('').filter(char => !SIMILAR_CHARS.includes(char)).join('');
  }
  
  if (options.excludeAmbiguous) {
    charset = charset.split('').filter(char => !AMBIGUOUS_CHARS.includes(char)).join('');
  }
  
  // Use Web Crypto API for cryptographically secure random numbers
  const array = new Uint32Array(options.length);
  crypto.getRandomValues(array);
  
  let password = '';
  for (let i = 0; i < options.length; i++) {
    password += charset[array[i] % charset.length];
  }
  
  return password;
};

// Calculate password entropy (bits)
export const calculateEntropy = (password: string): number => {
  let charsetSize = 0;
  
  if (/[a-z]/.test(password)) charsetSize += 26;
  if (/[A-Z]/.test(password)) charsetSize += 26;
  if (/[0-9]/.test(password)) charsetSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 33;
  
  return Math.log2(Math.pow(charsetSize, password.length));
};

// Calculate time to crack password
export const calculateTimeToCrack = (password: string): {
  entropy: number;
  timeToCrack: string;
  seconds: number;
} => {
  const entropy = calculateEntropy(password);
  
  // Assume 10 billion guesses per second (modern GPU)
  const guessesPerSecond = 10_000_000_000;
  const totalCombinations = Math.pow(2, entropy);
  const seconds = totalCombinations / (2 * guessesPerSecond); // Divide by 2 for average case
  
  let timeToCrack = '';
  
  if (seconds < 1) {
    timeToCrack = 'Instant';
  } else if (seconds < 60) {
    timeToCrack = `${Math.round(seconds)} seconds`;
  } else if (seconds < 3600) {
    timeToCrack = `${Math.round(seconds / 60)} minutes`;
  } else if (seconds < 86400) {
    timeToCrack = `${Math.round(seconds / 3600)} hours`;
  } else if (seconds < 2592000) {
    timeToCrack = `${Math.round(seconds / 86400)} days`;
  } else if (seconds < 31536000) {
    timeToCrack = `${Math.round(seconds / 2592000)} months`;
  } else if (seconds < 31536000000) {
    timeToCrack = `${Math.round(seconds / 31536000)} years`;
  } else if (seconds < 31536000000000) {
    timeToCrack = `${Math.round(seconds / 31536000000)} thousand years`;
  } else if (seconds < 31536000000000000) {
    timeToCrack = `${Math.round(seconds / 31536000000000)} million years`;
  } else {
    timeToCrack = `${(seconds / 31536000000000000).toExponential(1)} billion years`;
  }
  
  return { entropy, timeToCrack, seconds };
};

export const calculatePasswordStrength = (password: string): {
  score: number;
  label: string;
  color: string;
  percentage: number;
} => {
  let score = 0;
  
  // Length scoring
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  if (password.length >= 20) score += 1;
  
  // Character variety scoring
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;
  
  // Additional entropy-based scoring
  const entropy = calculateEntropy(password);
  if (entropy >= 60) score += 1;
  if (entropy >= 80) score += 1;
  if (entropy >= 100) score += 1;
  
  const maxScore = 11;
  const percentage = (score / maxScore) * 100;
  
  // Determine label and color
  if (score <= 3) {
    return { score, label: 'Weak', color: 'hsl(var(--destructive))', percentage };
  } else if (score <= 5) {
    return { score, label: 'Fair', color: 'hsl(var(--warning))', percentage };
  } else if (score <= 7) {
    return { score, label: 'Good', color: 'hsl(var(--info))', percentage };
  } else if (score <= 9) {
    return { score, label: 'Strong', color: 'hsl(var(--success))', percentage };
  } else {
    return { score, label: 'Very Strong', color: 'hsl(var(--success))', percentage };
  }
};

// Generate memorable passphrase
export const generatePassphrase = (wordCount: number = 4, separator: string = '-'): string => {
  const wordList = [
    'ability', 'able', 'about', 'above', 'accept', 'according', 'account', 'across', 'action', 'activity',
    'actually', 'address', 'administration', 'admit', 'adult', 'affect', 'after', 'again', 'against', 'agency',
    'agent', 'agree', 'agreement', 'ahead', 'allow', 'almost', 'alone', 'along', 'already', 'also',
    'although', 'always', 'american', 'among', 'amount', 'analysis', 'animal', 'another', 'answer', 'anyone',
    'anything', 'appear', 'apply', 'approach', 'area', 'argue', 'around', 'arrive', 'article', 'artist',
    'assume', 'attack', 'attention', 'attorney', 'audience', 'author', 'authority', 'available', 'avoid', 'away',
    'baby', 'back', 'ball', 'bank', 'base', 'beat', 'beautiful', 'because', 'become', 'before',
    'begin', 'behavior', 'behind', 'believe', 'benefit', 'best', 'better', 'between', 'beyond', 'billion',
    'black', 'blood', 'blue', 'board', 'body', 'book', 'born', 'both', 'break', 'bring',
    'brother', 'budget', 'build', 'building', 'business', 'camera', 'campaign', 'cancer', 'candidate', 'capital',
    'card', 'care', 'career', 'carry', 'case', 'catch', 'cause', 'cell', 'center', 'central',
    'century', 'certain', 'certainly', 'chair', 'challenge', 'chance', 'change', 'character', 'charge', 'check',
    'child', 'choice', 'choose', 'church', 'citizen', 'city', 'civil', 'claim', 'class', 'clear',
    'clearly', 'close', 'coach', 'cold', 'collection', 'college', 'color', 'come', 'commercial', 'common',
    'community', 'company', 'compare', 'computer', 'concern', 'condition', 'conference', 'congress', 'consider', 'consumer',
    'contain', 'continue', 'control', 'cost', 'could', 'country', 'couple', 'course', 'court', 'cover',
    'create', 'crime', 'cultural', 'culture', 'current', 'customer', 'dark', 'data', 'daughter', 'dead',
    'deal', 'death', 'debate', 'decade', 'decide', 'decision', 'deep', 'defense', 'degree', 'democrat',
    'democratic', 'describe', 'design', 'despite', 'detail', 'determine', 'develop', 'development', 'difference', 'different',
    'difficult', 'dinner', 'direction', 'director', 'discover', 'discuss', 'discussion', 'disease', 'doctor', 'door',
    'down', 'draw', 'dream', 'drive', 'drop', 'drug', 'during', 'each', 'early', 'east',
    'easy', 'economic', 'economy', 'edge', 'education', 'effect', 'effort', 'eight', 'either', 'election',
    'else', 'employee', 'energy', 'enjoy', 'enough', 'enter', 'entire', 'environment', 'environmental', 'especially',
    'establish', 'even', 'evening', 'event', 'ever', 'every', 'everybody', 'everyone', 'everything', 'evidence',
    'exactly', 'example', 'executive', 'exist', 'expect', 'experience', 'expert', 'explain', 'face', 'fact',
    'factor', 'fail', 'fall', 'family', 'fast', 'father', 'fear', 'federal', 'feel', 'feeling',
    'few', 'field', 'fight', 'figure', 'fill', 'film', 'final', 'finally', 'financial', 'find',
    'fine', 'finger', 'finish', 'fire', 'firm', 'first', 'fish', 'five', 'floor', 'focus',
    'follow', 'food', 'foot', 'force', 'foreign', 'forget', 'form', 'former', 'forward', 'four',
    'free', 'friend', 'from', 'front', 'full', 'fund', 'future', 'game', 'garden', 'general',
    'generation', 'girl', 'give', 'glass', 'goal', 'good', 'government', 'great', 'green', 'ground',
    'group', 'grow', 'growth', 'guess', 'gun', 'hair', 'half', 'hand', 'hang', 'happen',
    'happy', 'hard', 'have', 'head', 'health', 'hear', 'heart', 'heat', 'heavy', 'help',
    'here', 'herself', 'high', 'himself', 'history', 'hold', 'home', 'hope', 'hospital', 'hotel',
    'hour', 'house', 'however', 'huge', 'human', 'hundred', 'husband', 'idea', 'identify', 'image',
    'imagine', 'impact', 'important', 'improve', 'include', 'including', 'increase', 'indeed', 'indicate', 'individual',
    'industry', 'information', 'inside', 'instead', 'institution', 'interest', 'interesting', 'international', 'interview', 'into',
    'investment', 'involve', 'issue', 'item', 'itself', 'join', 'just', 'keep', 'kill', 'kind',
    'kitchen', 'know', 'knowledge', 'land', 'language', 'large', 'last', 'late', 'later', 'laugh',
    'lawyer', 'lead', 'leader', 'learn', 'least', 'leave', 'left', 'legal', 'less', 'letter',
    'level', 'life', 'light', 'like', 'likely', 'line', 'list', 'listen', 'little', 'live',
    'local', 'long', 'look', 'lose', 'loss', 'love', 'machine', 'magazine', 'main', 'maintain',
    'major', 'majority', 'make', 'manage', 'management', 'manager', 'many', 'market', 'marriage', 'material',
    'matter', 'maybe', 'mean', 'measure', 'media', 'medical', 'meet', 'meeting', 'member', 'memory',
    'mention', 'message', 'method', 'middle', 'might', 'military', 'million', 'mind', 'minute', 'miss',
    'mission', 'model', 'modern', 'moment', 'money', 'month', 'more', 'morning', 'most', 'mother',
    'mouth', 'move', 'movement', 'movie', 'much', 'music', 'must', 'myself', 'name', 'nation',
    'national', 'natural', 'nature', 'near', 'nearly', 'necessary', 'need', 'network', 'never', 'news',
    'newspaper', 'next', 'nice', 'night', 'none', 'normal', 'north', 'note', 'nothing', 'notice',
    'number', 'occur', 'offer', 'office', 'officer', 'official', 'often', 'once', 'only', 'onto',
    'open', 'operation', 'opportunity', 'option', 'order', 'organization', 'other', 'others', 'outside', 'over',
    'owner', 'page', 'pain', 'painting', 'paper', 'parent', 'part', 'participant', 'particular', 'particularly',
    'partner', 'party', 'pass', 'past', 'patient', 'pattern', 'peace', 'people', 'perform', 'performance',
    'perhaps', 'period', 'person', 'personal', 'phone', 'physical', 'pick', 'picture', 'piece', 'place',
    'plan', 'plant', 'play', 'player', 'point', 'police', 'policy', 'political', 'politics', 'poor',
    'popular', 'population', 'position', 'positive', 'possible', 'power', 'practice', 'prepare', 'present', 'president',
    'pressure', 'pretty', 'prevent', 'price', 'private', 'probably', 'problem', 'process', 'produce', 'product',
    'production', 'professional', 'professor', 'program', 'project', 'property', 'protect', 'prove', 'provide', 'public',
    'pull', 'purpose', 'push', 'quality', 'question', 'quickly', 'quite', 'race', 'radio', 'raise',
    'range', 'rate', 'rather', 'reach', 'read', 'ready', 'real', 'reality', 'realize', 'really',
    'reason', 'receive', 'recent', 'recently', 'recognize', 'record', 'reduce', 'reflect', 'region', 'relate',
    'relationship', 'religious', 'remain', 'remember', 'remove', 'report', 'represent', 'republican', 'require', 'research',
    'resource', 'respond', 'response', 'responsibility', 'rest', 'result', 'return', 'reveal', 'rich', 'right',
    'rise', 'risk', 'road', 'rock', 'role', 'room', 'rule', 'safe', 'same', 'save',
    'scene', 'school', 'science', 'scientist', 'score', 'season', 'seat', 'second', 'section', 'security',
    'seek', 'seem', 'sell', 'send', 'senior', 'sense', 'series', 'serious', 'serve', 'service',
    'seven', 'several', 'shake', 'share', 'shoot', 'short', 'shot', 'should', 'shoulder', 'show',
    'side', 'sign', 'significant', 'similar', 'simple', 'simply', 'since', 'sing', 'single', 'sister',
    'site', 'situation', 'size', 'skill', 'skin', 'small', 'smile', 'social', 'society', 'soldier',
    'some', 'somebody', 'someone', 'something', 'sometimes', 'soon', 'sort', 'sound', 'source', 'south',
    'southern', 'space', 'speak', 'special', 'specific', 'speech', 'spend', 'sport', 'spring', 'staff',
    'stage', 'stand', 'standard', 'star', 'start', 'state', 'statement', 'station', 'stay', 'step',
    'still', 'stock', 'stop', 'store', 'story', 'strategy', 'street', 'strong', 'structure', 'student',
    'study', 'stuff', 'style', 'subject', 'success', 'successful', 'such', 'suddenly', 'suffer', 'suggest',
    'summer', 'support', 'sure', 'surface', 'system', 'table', 'take', 'talk', 'task', 'teach',
    'teacher', 'team', 'technology', 'television', 'tell', 'tend', 'term', 'test', 'than', 'thank',
    'that', 'their', 'them', 'themselves', 'then', 'theory', 'there', 'these', 'they', 'thing',
    'think', 'third', 'this', 'those', 'though', 'thought', 'thousand', 'threat', 'three', 'through',
    'throughout', 'throw', 'thus', 'time', 'today', 'together', 'tonight', 'total', 'tough', 'toward',
    'town', 'trade', 'traditional', 'training', 'travel', 'treat', 'treatment', 'tree', 'trial', 'trip',
    'trouble', 'true', 'truth', 'turn', 'type', 'under', 'understand', 'unit', 'until', 'upon',
    'usually', 'value', 'various', 'very', 'victim', 'view', 'violence', 'visit', 'voice', 'vote',
    'wait', 'walk', 'wall', 'want', 'watch', 'water', 'weapon', 'wear', 'week', 'weight',
    'well', 'west', 'western', 'what', 'whatever', 'when', 'where', 'whether', 'which', 'while',
    'white', 'whole', 'whom', 'whose', 'wide', 'wife', 'will', 'wind', 'window', 'wish',
    'with', 'within', 'without', 'woman', 'wonder', 'word', 'work', 'worker', 'world', 'worry',
    'would', 'write', 'writer', 'wrong', 'yard', 'yeah', 'year', 'young', 'your', 'yourself'
  ];
  
  const array = new Uint32Array(wordCount);
  crypto.getRandomValues(array);
  
  const words = [];
  for (let i = 0; i < wordCount; i++) {
    words.push(wordList[array[i] % wordList.length]);
  }
  
  return words.join(separator);
};
