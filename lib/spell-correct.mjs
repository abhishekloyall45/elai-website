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