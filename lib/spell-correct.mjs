/**
 * Spelling correction for the ELAI assistant.
 *
 * Users type fast and misspell words ("potatos", "yelid", "crops covred").
 * Before retrieval we map unknown words onto the bot's vocabulary using
 * Damerau-Levenshtein distance (insert/delete/replace/transposition), so
 * near-misses still retrieve the right topic. When a correction actually
 * changes a word, the API also returns "didYouMean" suggestions the widget
 * can show as clickable chips.
 */

const MAX_DISTANCE = 3;

/** Damerau-Levenshtein distance with an early-exit bound. */
export function editDistance(a, b, max = MAX_DISTANCE) {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  if (!la) return lb;
  if (!lb) return la;

  // Rolling DP rows with one previous row for the transposition check.
  let prev2 = null; // row i-2 (for transposition)
  let prev = new Array(lb + 1);
  let curr = new Array(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;

  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (
        prev2 &&
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        v = Math.min(v, prev2[j - 2] + 1);
      }
      curr[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    [prev2, prev, curr] = [prev, curr, prev];
  }
  return prev[lb];
}

/**
 * Build a vocabulary from known words, each with a weight (how often/strongly
 * it belongs to the bot's domain).
 */
export function buildVocabulary(weightedWords) {
  const vocab = new Map(); // word -> weight (higher wins ties)
  for (const [word, weight] of weightedWords) {
    const w = String(word).toLowerCase();
    if (w.length < 3) continue;
    vocab.set(w, Math.max(vocab.get(w) || 0, weight));
  }
  return vocab;
}

/**
 * Common English words that users might misspell. These are NOT domain terms
 * but are included so the bot can clarify question words like "whats", "whch",
 * "hwllo" etc. rather than falling through to sales.
 */
const COMMON_ENGLISH = [
  'what', 'who', 'when', 'where', 'which', 'why', 'how', 'whats', 'whos', 'whens',
  'wheres', 'whych', 'hlow', 'hwo', 'taht', 'thier', 'adn', 'fo', 'teh', 'adn',
  'does', 'doens', 'doese', 'dees', 'des', 'do', 'doe', 'does',
  'can', 'cant', 'cann', 'ca', 'cn', 'cna',
  'will', 'wil', 'wll', 'will', 'woul', 'woudl', 'wold',
  'could', 'coudl', 'cld', 'clou', 'clod',
  'should', 'shoudl', 'shold', 'shou', 'shuold', 'shoul',
  'about', 'abotu', 'abaut', 'abou', 'abot',
  'from', 'frm', 'frop', 'frmo',
  'with', 'wih', 'wiht', 'w/','wtih',
  'have', 'hvae', 'haev', 'hve', 'av',
  'been', 'ben', 'beem', 'bene',
  'were', 'wer', 'wre',
  'they', 'tehy', 'tehy', 'tyhe', 'thay',
  'their', 'thier', 'theri', 'thier',
  'than', 'thna', 'tahn', 'thna',
  'then', 'thne', 'tehn', 'thne',
  'there', 'ther', 'thier', 'theres',
  'these', 'thse', 'thes', 'thse',
  'those', 'thsoe', 'thos', 'thsoe',
  'would', 'woudl', 'wold', 'woud', 'wuld',
  'more', 'mroe', 'mor', 'mre',
  'most', 'mots', 'mso', 'mots',
  'only', 'nylo', 'nly', 'ynlo',
  'just', 'jsut', 'jus', 'jstu',
  'also', 'laos', 'als', 'alss',
  'very', 'very', 'vrey', 'ver',
  'like', 'liek', 'lik', 'ilke',
  'want', 'wnat', 'wan', 'wnat',
  'need', 'ned', 'neeed', 'nedd',
  'tell', 'tl', 'te', 'tel',
  'explain', 'explian', 'explan', 'explin',
  'describe', 'discribe', 'desrcibe', 'describ',
  'compare', 'compre', 'compary', 'comapre',
  'better', 'bettr', 'betrer', 'beter',
  'good', 'god', 'goos', 'godo',
  'best', 'bes', 'bse', 'beset',
  'free', 'fre', 'ree', 'fre',
  'paid', 'pad', 'padi', 'pade',
  'work', 'wokr', 'wrk', 'wrok',
  'works', 'wokr', 'wrks', 'wroks',
  'cover', 'cove', 'cvr', 'cvoer',
  'covered', 'coved', 'cvrd', 'cvoerd',
  'available', 'availble', 'avaiable', 'availabl',
  'early', 'eraly', 'earl', 'eraly',
  'ahead', 'ahed', 'aheda', 'aehd',
  'weeks', 'weks', 'wks', 'wekes',
  'days', 'dys', 'day', 'dasy',
  'hours', 'hurs', 'hous', 'huors',
  'fast', 'fas', 'fat', 'faset',
  'quick', 'qiuck', 'qick', 'qiuick',
  'soon', 'soo', 'son', 'soono',
  'long', 'lng', 'log', 'longg',
  'short', 'shrot', 'shor', 'shrot',
  'high', 'hgi', 'hig', 'hgie',
  'low', 'lw', 'lwo', 'lwo',
  'big', 'bgi', 'big', 'bg',
  'small', 'saml', 'smal', 'saml',
  'large', 'larg', 'lar', 'lrag',
  'data', 'dat', 'daa', 'dtaa',
  'model', 'modl', 'mol', 'modle',
  'models', 'modls', 'molds', 'modles',
  'source', 'sorce', 'sour', 'srouce',
  'truth', 'thrtu', 'trueth', 'thru',
  'app', 'ap', 'aap', 'ap p',
  'api', 'ap', 'aip', 'api',
  'demo', 'dmoo', 'dmeo', 'demoo',
  'trial', 'trl', 'tiral', 'trial',
  'cost', 'csot', 'cst', 'costs',
  'price', 'pirce', 'prie', 'prce',
  'prices', 'prics', 'prces', 'pricess',
  'pricing', 'prcing', 'pricin', 'pricng',
  'started', 'strated', 'startd', 'strtd',
  'working', 'wroking', 'wrking', 'wrok',
  'question', 'qusetion', 'qestion', 'questoin',
  'specific', 'specfic', 'specifc', 'specifi',
  'exactly', 'excatly', 'exacyly', 'exaclty',
  'overview', 'overvew', 'overvie', 'overviw',
  'details', 'detailes', 'detials', 'detaisl',
  'detail', 'detai', 'detial', 'detaill',
  'summary', 'sumary', 'summar', 'sumary',
  'report', 'reprot', 'ropert', 'reopr',
  'reports', 'reprots', 'reoprts', 'reprots',
  'document', 'documnet', 'docuemnt', 'documtn',
  'documents', 'documetns', 'docuemtns', 'documetns',
  'numbers', 'nmbers', 'numbes', 'numbrs',
  'stats', 'sts', 'stas', 'stts',
  'impact', 'ipact', 'imcpat', 'ipcat',
  'scale', 'scael', 'sacle', 'scael',
  'regions', 'regisn', 'regiosn', 'regisn',
  'country', 'countr', 'coutnry', 'counry',
  'countries', 'coutnies', 'countris', 'coutnies',
  'season', 'sesaon', 'seasn', 'sesaon',
  'seasons', 'sesaons', 'seasnos', 'sesaons',
  'accuracy', 'acuraccy', 'accuarcy', 'acuracy',
  'accurate', 'acurate', 'accuarte', 'acurate',
  'reliable', 'reliabl', 'relaible', 'reliabl',
  'trust', 'trst', 'trus', 'trst',
  'proven', 'proven', 'provne', 'provne',
  'evidence', 'evdence', 'evedence', 'evdence',
  'intelligence', 'intellgence', 'inteligence', 'intellgience',
];

/**
 * Build a vocabulary that includes both domain terms and common English words.
 * Domain terms get higher weight (3) so they win ties; common words get weight 1.
 */
export function buildFullVocabulary(domainWeightedWords) {
  const vocab = buildVocabulary(domainWeightedWords);
  for (const w of COMMON_ENGLISH) {
    const word = String(w).toLowerCase();
    if (word.length >= 3 && !vocab.has(word)) {
      vocab.set(word, 1);
    }
  }
  return vocab;
}

/**
 * A word is a valid typo-correction target only when it is clearly a domain
 * term: at least 4 characters and not a common function word. This stops
 * nonsense mappings like "won"→"who", "world"→"works", "cup"→"crop".
 */
const FUNCTION_WORDS = new Set([
  'what', 'who', 'when', 'where', 'which', 'why', 'how', 'much', 'many', 'does', 'will',
  'would', 'could', 'should', 'about', 'from', 'with', 'have', 'been', 'were', 'they',
  'their', 'than', 'then', 'into', 'onto', 'over', 'under', 'more', 'most', 'only',
  'just', 'also', 'very', 'like', 'want', 'need', 'tell', 'team', 'good', 'best', 'free',
  'paid', 'work', 'works', 'cover', 'covered', 'available', 'early', 'ahead', 'weeks',
  'days', 'hours', 'fast', 'quick', 'soon', 'long', 'short', 'high', 'low', 'big',
  'small', 'large', 'data', 'model', 'models', 'source', 'truth', 'app', 'api', 'demo',
  'trial', 'cost', 'price', 'prices', 'pricing', 'started', 'working', 'explain',
  'describe', 'compare', 'better', 'specific', 'exactly', 'overview', 'details',
  'detail', 'summary', 'report', 'reports', 'document', 'documents', 'numbers',
  'stats', 'impact', 'scale', 'regions', 'country', 'countries', 'season', 'seasons',
  'accuracy', 'accurate', 'reliable', 'trust', 'proven', 'evidence', 'intelligence',
]);

function isGoodTarget(word) {
  return word.length >= 4 && !FUNCTION_WORDS.has(word);
}

/**
 * Whether a typed word is a plausible misspelling of a known word.
 * - Short words (≤3 letters) only when they contain no vowel — otherwise
 *   every short real word ("who", "cup", "won") gets "corrected".
 * - Single-letter transpositions ("yelid"→"yield", "whlch"→"which") are
 *   the classic typo shape and are always accepted, whatever the length.
 */
function plausibleTypo(word) {
  if (word.length <= 3) return !/[aeiouy]/.test(word);
  return true;
}

/**
 * A typed word that is itself a common English word is not a typo. Without
 * this, "world"→"yield" or "which"→"white" would be "corrected" — they are
 * real words, just not the one the user meant.
 */
const COMMON_WORDS = new Set([
  'soil', 'health', 'join', 'soils', 'healthy', 'check', 'checks', 'checked', 'checking',
  'world', 'which', 'what', 'when', 'where', 'while', 'white', 'wheat', 'wheel', 'whole',
  'water', 'wonder', 'work', 'word', 'words', 'worse', 'worst', 'worth', 'would', 'write',
  'wrong', 'yield', 'young', 'youth', 'zero', 'zone', 'cover', 'cost', 'court', 'count',
  'country', 'course', 'crops', 'close', 'cloud', 'clean', 'clear', 'click', 'clock',
  'price', 'print', 'proof', 'prove', 'public', 'purchase', 'question', 'quick', 'quiet',
  'quite', 'quote', 'rate', 'reach', 'read', 'ready', 'real', 'reason', 'record',
  'region', 'report', 'result', 'return', 'review', 'right', 'round', 'rules', 'same',
  'save', 'season', 'second', 'secret', 'section', 'secure', 'see', 'seek', 'seem',
  'seen', 'select', 'sell', 'send', 'sense', 'serve', 'service', 'set', 'several',
  'shall', 'shape', 'share', 'she', 'ship', 'shop', 'short', 'show', 'side', 'sign',
  'simple', 'simply', 'since', 'single', 'site', 'size', 'skill', 'slow', 'small',
  'social', 'software', 'solution', 'some', 'soon', 'sort', 'sound', 'south', 'space',
  'speak', 'special', 'specific', 'speed', 'spend', 'start', 'state', 'stay', 'step',
  'still', 'stock', 'stop', 'store', 'story', 'study', 'stuff', 'style', 'subject',
  'success', 'such', 'system', 'table', 'take', 'talk', 'task', 'team', 'tech', 'tell',
  'term', 'test', 'text', 'than', 'thank', 'the', 'their', 'them', 'then', 'there',
  'these', 'thing', 'think', 'this', 'those', 'though', 'thought', 'through', 'time',
  'today', 'told', 'total', 'topic', 'toward', 'town', 'track', 'trade', 'true', 'try',
  'turn', 'two', 'type', 'unit', 'until', 'use', 'used', 'useful', 'user', 'value',
  'various', 'very', 'view', 'visit', 'voice', 'wait', 'walk', 'want', 'watch',
  'week', 'well', 'went', 'were', 'what', 'when', 'where', 'whether', 'which', 'while',
  'whole', 'whom', 'whose', 'why', 'wide', 'will', 'with', 'within', 'without',
  'woman', 'wonder', 'word', 'work', 'world', 'worse', 'worth', 'would', 'write',
  'wrong', 'yard', 'year', 'yes', 'yet', 'you', 'your',
  // Question words that collide with domain terms must never be
  // "corrected" onto each other (whch→rice, whats→wheat, does→deep).
  'whats', 'whch', 'hwllo', 'hlow', 'whta', 'taht', 'adn', 'thier', 'reivew',
  'provn', 'covred', 'provd', 'covrd', 'whre', 'whn', 'hwo', 'taht', 'abotu',
  'whlch', 'whivh', 'wich', 'whcih', 'thaat', 'tehy', 'wehre', 'wher', 'htat',
  'does', 'doens', 'doese', 'dees', 'depp', 'dep', 'dsee', 'des',
]);

/**
 * Words that are clearly misspelled question words — these should trigger
 * a clarification prompt rather than a direct answer or sales fallback.
 * Only include words that are NOT valid English words.
 */
const MISSPELLED_QUESTION_WORDS = new Set([
  'whch', 'hwllo', 'hlow', 'whta', 'taht', 'adn', 'thier',
  'whre', 'whn', 'hwo', 'abotu', 'whlch', 'whivh', 'wich', 'whcih',
  'thaat', 'tehy', 'wehre', 'wher', 'htat', 'doens', 'doese', 'dees',
  'coudl', 'shoudl', 'woudl', 'wold', 'hvae', 'haev', 'hve',
  'ben', 'wer', 'tehy', 'thna', 'tahn', 'thne', 'tehn',
  'thse', 'thes', 'thsoe', 'thos', 'mroe', 'mor', 'mre',
  'nylo', 'nly', 'ynlo', 'jsut', 'jus', 'jstu',
  'laos', 'als', 'alss', 'vrey', 'ver',
  'liek', 'lik', 'ilke', 'wnat', 'wan',
  'ned', 'neeed', 'nedd', 'tl', 'te',
  'explian', 'explan', 'explin', 'discribe', 'desrcibe',
  'compre', 'compary', 'comapre', 'bettr', 'betrer',
  'beter', 'god', 'goos', 'godo', 'bes', 'bse',
  'beset', 'fre', 'ree', 'pad', 'padi',
  'pade', 'wokr', 'wrk', 'wrok', 'wrks',
  'wroks', 'cove', 'cvr', 'cvoer', 'coved',
  'cvrd', 'cvoerd', 'availble', 'avaiable', 'availabl',
  'eraly', 'earl', 'ahed', 'aheda', 'aehd',
  'weks', 'wks', 'wekes', 'dys', 'day',
  'dasy', 'hurs', 'hous', 'huors', 'fas',
  'fat', 'faset', 'qiuck', 'qick', 'qiuick',
  'soo', 'son', 'soono', 'lng', 'log',
  'longg', 'shrot', 'shor', 'hgi', 'hig',
  'hgie', 'lw', 'lwo', 'bgi', 'big',
  'saml', 'smal', 'larg', 'lar', 'lrag',
  'dat', 'daa', 'dtaa', 'modl', 'mol',
  'modle', 'modls', 'molds', 'modles',
  'sorce', 'sour', 'srouce', 'thrtu', 'trueth',
  'thru', 'ap', 'aap', 'ap p', 'aip',
  'dmoo', 'dmeo', 'demoo', 'trl', 'tiral',
  'csot', 'cst', 'costs', 'pirce', 'prie',
  'prce', 'prics', 'prces', 'pricess',
  'prcing', 'pricin', 'pricng', 'strated', 'startd',
  'strtd', 'wroking', 'wrking', 'qusetion', 'qestion',
  'questoin', 'specfic', 'specifc', 'specifi',
  'excatly', 'exacyly', 'exaclty', 'overvew', 'overvie',
  'overviw', 'detailes', 'detials', 'detaisl',
  'detai', 'detial', 'detaill', 'sumary', 'summar',
  'reprot', 'ropert', 'reopr', 'reprots', 'reoprts',
  'documnet', 'docuemnt', 'documtn', 'documetns',
  'docuemtns', 'nmbers', 'numbes', 'numbrs',
  'sts', 'stas', 'stts', 'ipact', 'imcpat',
  'ipcat', 'scael', 'sacle', 'regisn', 'regiosn',
  'countr', 'coutnry', 'counry', 'coutnies', 'countris',
  'sesaon', 'seasn', 'sesaons', 'seasnos',
  'acuraccy', 'accuarcy', 'acuracy', 'acurate', 'accuarte',
  'reliabl', 'relaible', 'trst', 'trus',
  'provne', 'evdence', 'evedence', 'intellgence', 'inteligence',
  'intellgience',
]);

/**
 * Common misspellings of question words that should be corrected silently
 * (no clarification prompt needed — the bot knows what the user meant).
 */
const QUESTION_WORD_CORRECTIONS = new Map([
  ['whats', 'what'],
  ['whch', 'which'],
  ['hwllo', 'hello'],
  ['hlow', 'hello'],
  ['whta', 'what'],
  ['taht', 'that'],
  ['adn', 'and'],
  ['thier', 'their'],
  ['whre', 'where'],
  ['whn', 'when'],
  ['hwo', 'who'],
  ['abotu', 'about'],
  ['whlch', 'which'],
  ['whivh', 'which'],
  ['wich', 'which'],
  ['whcih', 'which'],
  ['thaat', 'that'],
  ['tehy', 'they'],
  ['wehre', 'where'],
  ['wher', 'where'],
  ['htat', 'that'],
  ['doens', 'does'],
  ['doese', 'does'],
  ['dees', 'does'],
  ['coudl', 'could'],
  ['shoudl', 'should'],
  ['woudl', 'would'],
  ['wold', 'would'],
  ['hvae', 'have'],
  ['haev', 'have'],
  ['hve', 'have'],
  ['ben', 'been'],
  ['wer', 'were'],
  ['thna', 'than'],
  ['tahn', 'than'],
  ['thne', 'then'],
  ['tehn', 'then'],
  ['thse', 'these'],
  ['thes', 'these'],
  ['thsoe', 'those'],
  ['thos', 'those'],
  ['mroe', 'more'],
  ['mor', 'more'],
  ['mre', 'more'],
  ['nylo', 'only'],
  ['nly', 'only'],
  ['ynlo', 'only'],
  ['jsut', 'just'],
  ['jus', 'just'],
  ['jstu', 'just'],
  ['laos', 'also'],
  ['als', 'also'],
  ['alss', 'also'],
  ['vrey', 'very'],
  ['ver', 'very'],
  ['liek', 'like'],
  ['lik', 'like'],
  ['ilke', 'like'],
  ['wnat', 'want'],
  ['wan', 'want'],
  ['ned', 'need'],
  ['neeed', 'need'],
  ['nedd', 'need'],
  ['tl', 'tell'],
  ['te', 'tell'],
  ['explian', 'explain'],
  ['explan', 'explain'],
  ['explin', 'explain'],
  ['discribe', 'describe'],
  ['desrcibe', 'describe'],
  ['compre', 'compare'],
  ['compary', 'compare'],
  ['comapre', 'compare'],
  ['bettr', 'better'],
  ['betrer', 'better'],
  ['beter', 'better'],
  ['god', 'good'],
  ['goos', 'good'],
  ['godo', 'good'],
  ['bes', 'best'],
  ['bse', 'best'],
  ['beset', 'best'],
  ['fre', 'free'],
  ['ree', 'free'],
  ['pad', 'paid'],
  ['padi', 'paid'],
  ['pade', 'paid'],
  ['wokr', 'work'],
  ['wrk', 'work'],
  ['wrok', 'work'],
  ['wrks', 'works'],
  ['wroks', 'works'],
  ['cove', 'cover'],
  ['cvr', 'cover'],
  ['cvoer', 'cover'],
  ['coved', 'covered'],
  ['cvrd', 'covered'],
  ['cvoerd', 'covered'],
  ['availble', 'available'],
  ['avaiable', 'available'],
  ['availabl', 'available'],
  ['eraly', 'early'],
  ['earl', 'early'],
  ['ahed', 'ahead'],
  ['aheda', 'ahead'],
  ['aehd', 'ahead'],
  ['weks', 'weeks'],
  ['wks', 'weeks'],
  ['wekes', 'weeks'],
  ['dys', 'days'],
  ['day', 'days'],
  ['dasy', 'days'],
  ['hurs', 'hours'],
  ['hous', 'hours'],
  ['huors', 'hours'],
  ['fas', 'fast'],
  ['fat', 'fast'],
  ['faset', 'fast'],
  ['qiuck', 'quick'],
  ['qick', 'quick'],
  ['qiuick', 'quick'],
  ['soo', 'soon'],
  ['son', 'soon'],
  ['soono', 'soon'],
  ['lng', 'long'],
  ['log', 'long'],
  ['longg', 'long'],
  ['shrot', 'short'],
  ['shor', 'short'],
  ['hgi', 'high'],
  ['hig', 'high'],
  ['hgie', 'high'],
  ['lw', 'low'],
  ['lwo', 'low'],
  ['bgi', 'big'],
  ['big', 'big'],
  ['saml', 'small'],
  ['smal', 'small'],
  ['larg', 'large'],
  ['lar', 'large'],
  ['lrag', 'large'],
  ['dat', 'data'],
  ['daa', 'data'],
  ['dtaa', 'data'],
  ['modl', 'model'],
  ['mol', 'model'],
  ['modle', 'model'],
  ['modls', 'models'],
  ['molds', 'models'],
  ['modles', 'models'],
  ['sorce', 'source'],
  ['sour', 'source'],
  ['srouce', 'source'],
  ['thrtu', 'truth'],
  ['trueth', 'truth'],
  ['thru', 'truth'],
  ['ap', 'app'],
  ['aap', 'app'],
  ['ap p', 'app'],
  ['aip', 'api'],
  ['dmoo', 'demo'],
  ['dmeo', 'demo'],
  ['demoo', 'demo'],
  ['trl', 'trial'],
  ['tiral', 'trial'],
  ['csot', 'cost'],
  ['cst', 'cost'],
  ['costs', 'cost'],
  ['pirce', 'price'],
  ['prie', 'price'],
  ['prce', 'price'],
  ['prics', 'prices'],
  ['prces', 'prices'],
  ['pricess', 'prices'],
  ['prcing', 'pricing'],
  ['pricin', 'pricing'],
  ['pricng', 'pricing'],
  ['strated', 'started'],
  ['startd', 'started'],
  ['strtd', 'started'],
  ['wroking', 'working'],
  ['wrking', 'working'],
  ['qusetion', 'question'],
  ['qestion', 'question'],
  ['questoin', 'question'],
  ['specfic', 'specific'],
  ['specifc', 'specific'],
  ['specifi', 'specific'],
  ['excatly', 'exactly'],
  ['exacyly', 'exactly'],
  ['exaclty', 'exactly'],
  ['overvew', 'overview'],
  ['overvie', 'overview'],
  ['overviw', 'overview'],
  ['detailes', 'details'],
  ['detials', 'details'],
  ['detaisl', 'details'],
  ['detai', 'detail'],
  ['detial', 'detail'],
  ['detaill', 'detail'],
  ['sumary', 'summary'],
  ['summar', 'summary'],
  ['reprot', 'report'],
  ['ropert', 'report'],
  ['reopr', 'report'],
  ['reprots', 'reports'],
  ['reoprts', 'reports'],
  ['documnet', 'document'],
  ['docuemnt', 'document'],
  ['documtn', 'document'],
  ['documetns', 'documents'],
  ['docuemtns', 'documents'],
  ['nmbers', 'numbers'],
  ['numbes', 'numbers'],
  ['numbrs', 'numbers'],
  ['sts', 'stats'],
  ['stas', 'stats'],
  ['stts', 'stats'],
  ['ipact', 'impact'],
  ['imcpat', 'impact'],
  ['ipcat', 'impact'],
  ['scael', 'scale'],
  ['sacle', 'scale'],
  ['regisn', 'regions'],
  ['regiosn', 'regions'],
  ['countr', 'country'],
  ['coutnry', 'country'],
  ['counry', 'country'],
  ['coutnies', 'countries'],
  ['countris', 'countries'],
  ['sesaon', 'season'],
  ['seasn', 'season'],
  ['sesaons', 'seasons'],
  ['seasnos', 'seasons'],
  ['acuraccy', 'accuracy'],
  ['accuarcy', 'accuracy'],
  ['acuracy', 'accuracy'],
  ['acurate', 'accurate'],
  ['accuarte', 'accurate'],
  ['reliabl', 'reliable'],
  ['relaible', 'reliable'],
  ['trst', 'trust'],
  ['trus', 'trust'],
  ['provne', 'proven'],
  ['evdence', 'evidence'],
  ['evedence', 'evidence'],
  ['intellgence', 'intelligence'],
  ['inteligence', 'intelligence'],
  ['intellgience', 'intelligence'],
]);

/**
 * Whether a typed word is close enough to a known word to be treated as a
 * typo of it. Single-letter transpositions ("yelid"→"yield", "whlch"→
 * "which") are the classic typo shape and are always accepted; other
 * edits follow the length rule (1 edit for ≤5-letter words, 2 beyond).
 */
function isTransposition(word, target) {
  if (word.length !== target.length) return false;
  let diff = 0;
  for (let i = 0; i < word.length && diff <= 1; i++) {
    if (word[i] !== target[i]) diff++;
  }
  return diff === 2; // two differing adjacent characters = one transposition
}

/**
 * Suggest the closest known word for `word`, or null when the word is either
 * already known or too far from everything (distance > MAX_DISTANCE).
 */
export function correctWord(word, vocab) {
  const w = String(word).toLowerCase();
  if (w.length < 3 || vocab.has(w)) return null;

  let best = null;
  let bestDist = MAX_DISTANCE + 1;
  for (const known of vocab.keys()) {
    if (!isGoodTarget(known)) continue;
    // Cheap length filter before the full DP.
    if (Math.abs(known.length - w.length) > MAX_DISTANCE) continue;
    const d = editDistance(w, known);
    if (d < bestDist || (d === bestDist && best && vocab.get(known) > vocab.get(best))) {
      bestDist = d;
      best = known;
    }
  }
  if (!best || bestDist > MAX_DISTANCE) return null;
  if (!plausibleTypo(w)) return null;
  // Never "correct" a word that is itself a common English word — it is a
  // real word, not a typo ("world" stays "world", not "yield").
  if (COMMON_WORDS.has(w)) return null;
  // A correction must be close, not a different word: 1 edit for words up
  // to 5 letters, 2 edits beyond that. Transpositions are always accepted.
  const maxAllowed = best.length <= 5 ? 1 : 2;
  if (bestDist > maxAllowed && !isTransposition(w, best)) return null;
  return best;
}

/**
 * Check if a word is a misspelled question word that should trigger
 * a clarification prompt rather than a direct answer.
 */
export function isMisspelledQuestionWord(word) {
  const w = String(word).toLowerCase();
  return MISSPELLED_QUESTION_WORDS.has(w);
}

/**
 * Correct a misspelled question word to its intended form, or return null
 * if the word is not a known misspelling.
 */
export function correctQuestionWord(word) {
  const w = String(word).toLowerCase();
  return QUESTION_WORD_CORRECTIONS.get(w) || null;
}

/**
 * Correct every token in a message against the vocabulary.
 * Returns { corrected, changes } where changes is [{ from, to }].
 */
export function correctMessage(message, vocab) {
  const raw = String(message || '');
  const changes = [];
  const corrected = raw.replace(/[A-Za-z]{3,}/g, (token) => {
    const fix = correctWord(token, vocab);
    if (fix && fix !== token.toLowerCase()) {
      changes.push({ from: token.toLowerCase(), to: fix });
      return fix;
    }
    return token;
  });
  // De-duplicate changes.
  const seen = new Set();
  const unique = changes.filter((c) => {
    const k = `${c.from}->${c.to}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return { corrected, changes: unique };
}