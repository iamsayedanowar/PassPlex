import { CHAR_SETS, getSecureRandomInt } from './crypto';

/**
 * Curated high-entropy EFF Diceware-style wordlist for passphrase generation mode
 */
export const WORD_LIST = [
  'abacus', 'ability', 'absent', 'absorb', 'abstract', 'academy', 'accent', 'acid', 'acorn', 'acoustic',
  'acquire', 'action', 'actor', 'adapter', 'adequate', 'admire', 'adopt', 'advance', 'affair', 'afford',
  'agency', 'agile', 'airline', 'airport', 'alarm', 'alchemy', 'alert', 'algebra', 'alias', 'alien',
  'alpha', 'alpine', 'alter', 'aluminum', 'ambient', 'amplify', 'anchor', 'ancient', 'android', 'angel',
  'antenna', 'antique', 'anvil', 'aperture', 'apollo', 'apparel', 'apple', 'arcade', 'arch', 'arctic',
  'arena', 'armor', 'aroma', 'arrow', 'artist', 'aspect', 'asset', 'aster', 'astral', 'atlas',
  'atomic', 'aurora', 'author', 'auto', 'autumn', 'avatar', 'avenue', 'aviation', 'avocado', 'axiom',
  'azure', 'badger', 'balance', 'bamboo', 'banner', 'baron', 'barrier', 'beacon', 'beam', 'beast',
  'beetle', 'beloved', 'bench', 'binary', 'biome', 'birch', 'bison', 'blade', 'blast', 'blaze',
  'bliss', 'blossom', 'boulder', 'bounty', 'brace', 'brave', 'breeze', 'bridge', 'bright', 'brisk',
  'bronze', 'brook', 'buffer', 'bundle', 'burst', 'cabin', 'cable', 'cactus', 'cadet', 'calm',
  'camera', 'canyon', 'canvas', 'capital', 'captain', 'carbon', 'cardinal', 'cargo', 'cascade',
  'castle', 'catalyst', 'cedar', 'celestial', 'central', 'century', 'ceramic', 'chakra', 'chalet', 'champion',
  'channel', 'chapter', 'charcoal', 'chariot', 'charter', 'chasm', 'chemistry', 'cherry', 'cipher', 'circuit',
  'citadel', 'citizen', 'citrus', 'clarity', 'classic', 'clay', 'cliff', 'climate', 'clover', 'cluster',
  'cobalt', 'comet', 'compact', 'compass', 'complex', 'conduit', 'conquer', 'console', 'constant', 'copper',
  'coral', 'core', 'cosmos', 'cove', 'crater', 'crystal', 'current', 'custom', 'cyber', 'cyclone',
  'dancer', 'daring', 'database', 'dawn', 'daylight', 'dazzle', 'decide', 'decoder', 'delight', 'delta',
  'density', 'depot', 'desert', 'destiny', 'detail', 'device', 'diamond', 'digital', 'diplomat', 'discover',
  'display', 'distance', 'diver', 'dividend', 'dolphin', 'domain', 'domino', 'dragon', 'drift', 'dynamic',
  'eagle', 'early', 'earth', 'echo', 'eclipse', 'ecology', 'economy', 'electric', 'element', 'elite',
  'ember', 'emerald', 'empire', 'energy', 'engine', 'enigma', 'entropy', 'epic', 'epoch', 'equator',
  'equity', 'essence', 'eternal', 'ether', 'eureka', 'evolve', 'example', 'exotic', 'explore', 'express',
  'fabric', 'falcon', 'fathom', 'feather', 'fertile', 'fiber', 'field', 'fiesta', 'figure', 'filter',
  'finder', 'firefly', 'fission', 'fjord', 'flame', 'flash', 'fleet', 'flight', 'flint', 'flock',
  'floral', 'fluent', 'fluid', 'focus', 'foliage', 'forest', 'forge', 'format', 'formula', 'fortress',
  'fossil', 'foster', 'founder', 'fractal', 'fragile', 'freedom', 'frequent', 'frost', 'fuel', 'future',
  'galaxy', 'galley', 'garden', 'garnet', 'gateway', 'gecko', 'gemstone', 'genesis', 'gentle', 'glacier',
  'glade', 'glance', 'glide', 'glimmer', 'glimpse', 'global', 'glow', 'gold', 'golden', 'gospel',
  'grace', 'gradient', 'grain', 'granite', 'graph', 'gravity', 'grove', 'guardian', 'guidance', 'habitat',
  'harbor', 'harmony', 'harvest', 'haven', 'hawk', 'hazel', 'headline', 'heal', 'heart', 'helium',
  'helmet', 'herald', 'heroic', 'hexagon', 'highway', 'historic', 'horizon', 'host', 'hound', 'humble',
  'hunter', 'hybrid', 'hydrogen', 'hyper', 'icicle', 'iconic', 'ideal', 'igneous', 'iguana', 'illumin',
  'impact', 'impulse', 'index', 'indigo', 'infinite', 'infrared', 'ingress', 'initial', 'inland', 'insight',
  'inspire', 'intact', 'integral', 'intel', 'interact', 'ion', 'island', 'ivory', 'jackal', 'jade',
  'jaguar', 'jasper', 'javelin', 'journey', 'jovial', 'jubilee', 'jungle', 'jupiter', 'justice', 'kaleido',
  'karma', 'kayak', 'keystone', 'kinetic', 'kingdom', 'kiosk', 'knight', 'krypton', 'laboratory', 'labyrinth',
  'ladder', 'lagoon', 'lambda', 'lantern', 'laser', 'latitude', 'lava', 'leader', 'legacy', 'legend',
  'lemon', 'leopard', 'level', 'liberty', 'lichen', 'light', 'lilac', 'linear', 'lion', 'liquid',
  'logic', 'lotus', 'lunar', 'lynx', 'magenta', 'magic', 'magnet', 'magnolia', 'mahogany', 'majestic',
  'mantle', 'maple', 'marble', 'marine', 'mariner', 'market', 'mars', 'marvel', 'matrix', 'meadow',
  'melody', 'memory', 'mentor', 'mercury', 'meridian', 'meteor', 'metric', 'micro', 'mineral', 'mirror',
  'missile', 'mist', 'mnemonic', 'modern', 'module', 'molecule', 'monarch', 'monolith', 'monsoon', 'moon',
  'mosaic', 'motion', 'mountain', 'mystic', 'nebula', 'nectar', 'neon', 'network', 'neutral', 'nexus',
  'nimble', 'nitrogen', 'noble', 'nomad', 'north', 'nova', 'oasis', 'ocean', 'octagon', 'octave',
  'olive', 'olympic', 'omega', 'onyx', 'opal', 'open', 'opera', 'orbit', 'orchid', 'origin',
  'orion', 'osmosis', 'oxygen', 'pacific', 'palace', 'palette', 'panther', 'paradox', 'parallel', 'parity',
  'particle', 'passage', 'passport', 'pathway', 'patrol', 'peak', 'pearl', 'pebble', 'pendulum', 'penguin',
  'phantom', 'phoenix', 'photon', 'pinnacle', 'pioneer', 'pixel', 'planet', 'plasma', 'platinum', 'plenty',
  'polar', 'portal', 'prairie', 'prism', 'prodigy', 'pulsar', 'pulse', 'pyramid', 'quantum', 'quartz',
  'quasar', 'quench', 'quest', 'radar', 'radiant', 'radius', 'rainbow', 'ranger', 'raptor', 'realm',
  'refine', 'reflect', 'regal', 'relic', 'remote', 'resolve', 'resonance', 'rhombus', 'rhythm', 'ridge',
  'ripple', 'river', 'rocket', 'rover', 'ruby', 'rustic', 'safari', 'sage', 'sailor', 'salient',
  'samurai', 'sapphire', 'satellite', 'saturn', 'scale', 'scarlet', 'scenic', 'schema', 'scout', 'sculptor',
  'sector', 'sensor', 'sequoia', 'serene', 'shadow', 'shield', 'signal', 'silicon', 'silver', 'simplex',
  'siren', 'skylight', 'solar', 'solstice', 'sonar', 'sonic', 'source', 'spark', 'spectrum', 'sphere',
  'sphinx', 'spiral', 'spirit', 'splash', 'spring', 'spruce', 'stable', 'starlight', 'stellar', 'stream',
  'subtle', 'summit', 'sunburst', 'super', 'surge', 'symbol', 'symmetry', 'synchron', 'synergy', 'syntax',
  'tactile', 'talisman', 'target', 'temple', 'temporal', 'tensile', 'terrace', 'thermal', 'thunder', 'timber',
  'titan', 'topaz', 'torus', 'trail', 'trident', 'trinity', 'tsunami', 'tundra', 'turbo', 'twilight',
  'ultra', 'umbra', 'uniform', 'unique', 'unity', 'universe', 'uranium', 'urgent', 'valiant', 'valley',
  'vector', 'velocity', 'venture', 'verdant', 'veritas', 'vessel', 'vibrant', 'viking', 'vineyard', 'vintage',
  'violet', 'viper', 'virtual', 'vision', 'vital', 'vortex', 'voyage', 'vulcan', 'walnut', 'warden',
  'warp', 'wave', 'wealth', 'weaver', 'whisper', 'wilderness', 'wind', 'wisdom', 'wonder', 'zenith',
  'zephyr', 'zero', 'zigzag', 'zodiac',
];

export interface PassphraseOptions {
  wordsCount: number;
  separator: string;
  capitalize: boolean;
  includeNumber: boolean;
}

export const RANDOM_NUM_SYMBOL_SEPARATOR = 'random-number-symbol';

export function generatePassphrase(options: PassphraseOptions): string {
  const { wordsCount, separator, capitalize, includeNumber } = options;
  const selectedWords: string[] = [];

  for (let i = 0; i < wordsCount; i++) {
    const idx = getSecureRandomInt(WORD_LIST.length);
    let word = WORD_LIST[idx];
    if (capitalize) {
      word = word.charAt(0).toUpperCase() + word.slice(1);
    }
    selectedWords.push(word);
  }

  let result = '';
  if (separator === RANDOM_NUM_SYMBOL_SEPARATOR) {
    const getNumSymbol = () => {
      const num = CHAR_SETS.numbers[getSecureRandomInt(CHAR_SETS.numbers.length)];
      const sym = CHAR_SETS.symbols[getSecureRandomInt(CHAR_SETS.symbols.length)];
      return `${num}${sym}`;
    };

    result = selectedWords.length > 0
      ? selectedWords.reduce((acc, word, idx) => {
          if (idx === 0) return word;
          return `${acc}${getNumSymbol()}${word}`;
        }, '')
      : '';

    if (includeNumber) {
      const randomNum = getSecureRandomInt(900) + 100; // 3 digits
      result += `${getNumSymbol()}${randomNum}`;
    }
  } else {
    result = selectedWords.join(separator);
    if (includeNumber) {
      const randomNum = getSecureRandomInt(900) + 100; // 3 digits
      result += `${separator}${randomNum}`;
    }
  }

  return result;
}
