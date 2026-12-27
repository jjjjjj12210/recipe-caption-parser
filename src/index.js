// Zero-dependency client-side Recipe & Social Caption to Grocery List parser.
// Built for https://getapri.app/tools/recipe-to-grocery-list (MIT License).

export const UNICODE_FRACS = Object.freeze({
  '¼': 0.25,
  '½': 0.5,
  '¾': 0.75,
  '⅐': 1 / 7,
  '⅑': 1 / 9,
  '⅒': 0.1,
  '⅓': 1 / 3,
  '⅔': 2 / 3,
  '⅕': 0.2,
  '⅖': 0.4,
  '⅗': 0.6,
  '⅘': 0.8,
  '⅙': 1 / 6,
  '⅚': 5 / 6,
  '⅛': 0.125,
  '⅜': 0.375,
  '⅝': 0.625,
  '⅞': 0.875,
});

export const UNIT_MAP = Object.freeze({
  g: 'g',
  gram: 'g',
  grams: 'g',
  kg: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  mg: 'mg',
  ml: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  l: 'L',
  liter: 'L',
  liters: 'L',
  oz: 'oz',
  ounce: 'oz',
  ounces: 'oz',
  lb: 'lb',
  lbs: 'lb',
  pound: 'lb',
  pounds: 'lb',
  cup: 'cup',
  cups: 'cup',
  c: 'cup',
  tbsp: 'tbsp',
  tbs: 'tbsp',
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  tsp: 'tsp',
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  clove: 'clove',
  cloves: 'clove',
  can: 'can',
  cans: 'can',
  jar: 'jar',
  jars: 'jar',
  pinch: 'pinch',
  pinches: 'pinch',
  bunch: 'bunch',
  bunches: 'bunch',
  slice: 'slice',
  slices: 'slice',
  stalk: 'stalk',
  stalks: 'stalk',
  sprig: 'sprig',
  sprigs: 'sprig',
  package: 'pkg',
  packages: 'pkg',
  pkg: 'pkg',
  pack: 'pkg',
  packs: 'pkg',
  block: 'block',
  blocks: 'block',
  head: 'head',
  heads: 'head',
  bag: 'bag',
  bags: 'bag',
  bottle: 'bottle',
  bottles: 'bottle',
  dash: 'dash',
  dashes: 'dash',
  handful: 'handful',
  handfuls: 'handful',
});

const AISLE_RULES = [
  // Multi-word compound ingredients checked before single-word fallbacks
  // (e.g. "chicken broth" -> Pantry, not Meat; "garlic powder" -> Spices, not Produce).
  {
    aisle: 'Pantry & Canned',
    re: /\b(chicken broth|beef broth|vegetable broth|bone broth|chicken stock|beef stock|vegetable stock|tomato paste|crushed tomato|crushed tomatoes|diced tomato|diced tomatoes|canned tomato|canned tomatoes|sun-dried tomato|sun-dried tomatoes|coconut milk|peanut butter|almond butter|cashew butter|tomato sauce)\b/i,
  },
  {
    aisle: 'Oils, Sauces & Spices',
    re: /\b(garlic powder|onion powder|chili powder|curry powder|fish sauce|oyster sauce|soy sauce|chili oil|chili crisp|olive oil|sesame oil|avocado oil|rice vinegar|apple cider vinegar|red pepper flakes|chili flakes|black pepper|white pepper|lemon juice|lime juice)\b/i,
  },
  {
    aisle: 'Produce',
    re: /\b(garlic|onion|shallot|scallion|green onion|chive|tomato|tomatoes|cucumber|lemon|lime|orange|basil|parsley|cilantro|coriander|mint|dill|rosemary|thyme|sage|spinach|kale|arugula|lettuce|cabbage|broccoli|cauliflower|carrot|celery|potato|potatoes|sweet potato|mushroom|zucchini|courgette|eggplant|aubergine|avocado|bell pepper|jalapeno|jalapeño|chili|chilli|ginger|apple|banana|berry|berries|strawberry|blueberry|mango|peach|pear|corn|pea|peas|green bean|asparagus|radish|leek|beet|squash|pumpkin|fresh herb)\b/i,
  },
  {
    aisle: 'Dairy & Eggs',
    re: /\b(egg|eggs|yolk|yolks|pecorino|parmesan|parmigiano|feta|boursin|mozzarella|cheddar|ricotta|burrata|halloumi|gouda|gruyere|cream cheese|cottage cheese|mascarpone|butter|unsalted butter|milk|buttermilk|heavy cream|whipping cream|double cream|sour cream|yogurt|greek yogurt|kefir|cheese|ghee|half and half)\b/i,
  },
  {
    aisle: 'Meat & Seafood',
    re: /\b(guanciale|pancetta|bacon|chicken|beef|pork|steak|veal|lamb|turkey|duck|sausage|chorizo|prosciutto|salami|ham|ground beef|ground turkey|ground pork|mince|salmon|shrimp|prawn|prawns|tuna|cod|halibut|tilapia|trout|crab|lobster|scallop|clam|mussel|anchovy|anchovies|tofu|tempeh)\b/i,
  },
  {
    aisle: 'Bakery & Pasta',
    re: /\b(spaghetti|rigatoni|penne|fusilli|linguine|fettuccine|tagliatelle|macaroni|orzo|lasagna|pasta|noodle|noodles|ramen|udon|soba|gnocchi|rice|risotto|arborio|quinoa|couscous|bulgur|barley|oats|oatmeal|bread|sourdough|baguette|ciabatta|brioche|focaccia|tortilla|tortillas|pita|naan|bun|buns|roll|rolls|pizza dough|pastry|flour|all-purpose flour)\b/i,
  },
  {
    aisle: 'Oils, Sauces & Spices',
    re: /\b(olive oil|sesame oil|avocado oil|vegetable oil|canola oil|oil|soy sauce|tamari|fish sauce|oyster sauce|hoisin|teriyaki|worcestershire|chili oil|chili crisp|sriracha|gochujang|miso|vinegar|rice vinegar|balsamic|apple cider vinegar|mirin|mustard|dijon|mayo|mayonnaise|ketchup|hot sauce|salsa|pesto|tahini|salt|kosher salt|sea salt|black pepper|peppercorn|white pepper|paprika|smoked paprika|cumin|oregano|chili flakes|red pepper flakes|cayenne|cinnamon|nutmeg|turmeric|curry|garam masala|cardamom|cloves|coriander seed|fennel|italian seasoning|garlic powder|onion powder|msg|bouillon|extract|vanilla)\b/i,
  },
  {
    aisle: 'Pantry & Canned',
    re: /\b(broth|stock|tomato paste|crushed tomato|diced tomato|passata|marinara|coconut milk|chickpea|chickpeas|black bean|kidney bean|cannellini|beans|lentil|lentils|honey|maple syrup|sugar|brown sugar|powdered sugar|baking powder|baking soda|yeast|cornstarch|cornflour|breadcrumb|breadcrumbs|panko|walnut|walnuts|almond|almonds|peanut|peanuts|cashew|cashews|pine nut|pine nuts|pistachio|pecan|sesame seed|sesame seeds|chia|flax|chocolate|cocoa|coffee|matcha|olive|olives|caper|capers|pickle|pickles|sun-dried)\b/i,
  },
];

export const AISLE_ORDER = Object.freeze([
  'Produce',
  'Dairy & Eggs',
  'Meat & Seafood',
  'Bakery & Pasta',
  'Pantry & Canned',
  'Oils, Sauces & Spices',
  'Other',
]);

const INGREDIENTS_HEADER_RE = /^(?:ingredients|what you(?:'ll)? need)\s*:?$/i;
const STOP_HEADER_RE = /^(?:instructions|directions|method|steps|preparation|how to make|how to cook|to make|notes)\b\s*:?$/i;
const SKIP_LINE_RE = /^(?:ingredients|what you(?:'ll)? need|shopping list|grocery list|for the [a-z\s]{2,28}|sauce|garnish|topping|toppings|dressing|marinade|filling|crust|dough|glaze|batter|serving|serves?\s*\d.*|prep time.*|cook time.*|total time.*|yield.*|follow\b.*|save this\b.*|comment\b.*|link in bio.*|full recipe.*|like\s*&\s*save.*|tap the link.*)\s*:?$/i;
const BULLET_LINE_RE = /^\s*[-*•▪▫◦‣⁃–—✔✓☑☐□■·+]\s+/;
const LEADING_QTY_RE = /^(?:\d|[¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/;

const PLURAL_UNIT = {
  cup: 'cups',
  clove: 'cloves',
  can: 'cans',
  slice: 'slices',
  stalk: 'stalks',
  sprig: 'sprigs',
  head: 'heads',
  bag: 'bags',
  bottle: 'bottles',
  jar: 'jars',
  handful: 'handfuls',
  block: 'blocks',
  pinch: 'pinches',
  bunch: 'bunches',
  dash: 'dashes',
};

/**
 * Strip hashtags, @mentions, URLs, emojis, and leading bullet markers from a caption line.
 */
export function cleanLine(raw) {
  return String(raw || '')
    .replace(/#[\p{L}\p{N}_]+/gu, ' ')
    .replace(/@[\w.]+/g, ' ')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\p{Extended_Pictographic}|\uFE0F/gu, ' ')
    .replace(/^\s*[-*•▪▫◦‣⁃–—✔✓☑☐□■·+]+\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parse a leading quantity token: Unicode fractions ("1½"), mixed fractions ("1 1/2"),
 * simple fractions ("2/3"), European decimal commas ("1,5"), or ranges ("2-3" → upper bound).
 */
export function parseNumberToken(str) {
  const s = String(str || '').trim();
  if (!s) return null;

  for (const [ch, val] of Object.entries(UNICODE_FRACS)) {
    if (s.includes(ch)) {
      const parts = s.split(ch);
      const whole = parts[0].trim() ? Number(parts[0].trim()) : 0;
      if (!Number.isNaN(whole)) return whole + val;
    }
  }

  const mixed = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed && Number(mixed[3]) !== 0) {
    return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  }

  const frac = s.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac && Number(frac[2]) !== 0) {
    return Number(frac[1]) / Number(frac[2]);
  }

  // For ranges like "2-3 cloves", pick the upper bound so shoppers don't run short.
  const range = s.match(/^(\d+(?:[.,]\d+)?)\s*[-–—]\s*(\d+(?:[.,]\d+)?)$/);
  if (range) return Number(range[2].replace(',', '.'));

  const num = Number(s.replace(',', '.'));
  return Number.isFinite(num) ? num : null;
}

/**
 * Format a numeric quantity back into readable kitchen fractions (e.g. 0.5 -> "1/2", 1.25 -> "1 1/4").
 */
export function formatQty(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return '';
  if (n >= 10) return String(Math.round(n * 10) / 10).replace(/\.0$/, '');

  const whole = Math.floor(n + 1e-6);
  const rem = n - whole;
  const fracs = [
    [0, ''],
    [0.125, '1/8'],
    [0.25, '1/4'],
    [1 / 3, '1/3'],
    [0.375, '3/8'],
    [0.5, '1/2'],
    [0.625, '5/8'],
    [2 / 3, '2/3'],
    [0.75, '3/4'],
    [0.875, '7/8'],
    [1, '1'],
  ];

  let best = fracs[0];
  let bestDiff = Infinity;
  for (const f of fracs) {
    const d = Math.abs(rem - f[0]);
    if (d < bestDiff) {
      bestDiff = d;
      best = f;
    }
  }

  if (bestDiff <= 0.04) {
    if (best[0] === 1) return String(whole + 1);
    if (best[0] === 0) return String(whole || '');
    return whole > 0 ? `${whole} ${best[1]}` : best[1];
  }

  return String(Math.round(n * 100) / 100).replace(/\.?0+$/, '');
}

/**
 * Classify an ingredient name into one of 7 supermarket aisles.
 */
export function classifyAisle(name) {
  const s = String(name || '');
  for (const rule of AISLE_RULES) {
    if (rule.re.test(s)) return rule.aisle;
  }
  return 'Other';
}

/**
 * Normalize an ingredient name for duplicate merging (strips parentheticals, prep verbs, and shopping qualifiers).
 */
export function normalizeItemKey(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(
      /,\s*(finely |freshly |thinly |roughly )?(chopped|minced|diced|sliced|grated|shredded|crushed|halved|peeled|melted|softened|to taste|optional).*$/i,
      '',
    )
    .replace(/\b(fresh|large|medium|small|extra virgin|kosher|sea|unsalted|organic)\b/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/ies$/, 'y')
    .replace(/es$/, 'e')
    .replace(/s$/, '');
}

/**
 * Parse a single cleaned ingredient line into `{ qty, unit, name, raw }`.
 */
export function parseIngredientLine(line) {
  const cleaned = cleanLine(line);
  const qtyPattern =
    /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+\s*[¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]|[¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]|\d+(?:[.,]\d+)?(?:\s*[-–—]\s*\d+(?:[.,]\d+)?)?)\s*([a-zA-Z]+)?\b\.?\s*(.*)$/;
  const m = cleaned.match(qtyPattern);
  if (!m) {
    return { qty: null, unit: '', name: cleaned, raw: cleaned };
  }

  const qty = parseNumberToken(m[1]);
  const maybeUnitRaw = (m[2] || '').toLowerCase();
  const mappedUnit = UNIT_MAP[maybeUnitRaw] || '';
  let rest = m[3] || '';
  if (!mappedUnit && m[2]) {
    rest = `${m[2]} ${rest}`.trim();
  }
  rest = rest.replace(/^of\s+/i, '').trim();
  if (!rest) {
    return { qty: null, unit: '', name: cleaned, raw: cleaned };
  }

  return { qty, unit: mappedUnit, name: rest, raw: cleaned };
}

/**
 * Parse a full Instagram Reel / TikTok / blog recipe caption into a scaled,
 * deduplicated, aisle-grouped grocery list.
 */
export function parseCaptionToList(text, multiplierOrOptions = 1) {
  const multiplier =
    typeof multiplierOrOptions === 'number'
      ? multiplierOrOptions
      : Number(multiplierOrOptions?.multiplier ?? 1);
  const safeMultiplier = Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1;

  const rawLines = String(text || '').split(/\r?\n/);
  const merged = new Map();
  const order = [];

  let startIdx = 0;
  for (let i = 0; i < rawLines.length; i += 1) {
    const c = cleanLine(rawLines[i]);
    if (!c) continue;
    if (INGREDIENTS_HEADER_RE.test(c)) {
      startIdx = i + 1;
      break;
    }
    if (BULLET_LINE_RE.test(rawLines[i]) || LEADING_QTY_RE.test(c)) break;
  }

  const slice = rawLines.slice(startIdx);
  const hasStructuredItems = slice.some((raw) => {
    const c = cleanLine(raw);
    return Boolean(c) && (BULLET_LINE_RE.test(raw) || LEADING_QTY_RE.test(c));
  });

  let seenFirstContent = false;
  for (let i = 0; i < slice.length; i += 1) {
    const rawLine = slice[i];
    const hadBullet = BULLET_LINE_RE.test(rawLine);
    const cleaned = cleanLine(rawLine);
    if (!cleaned || cleaned.length < 2) continue;

    const isFirst = !seenFirstContent;
    seenFirstContent = true;

    if (STOP_HEADER_RE.test(cleaned)) break;
    if (SKIP_LINE_RE.test(cleaned)) continue;

    if (isFirst && startIdx === 0 && hasStructuredItems && !hadBullet && !LEADING_QTY_RE.test(cleaned)) {
      continue;
    }

    if (cleaned.length > 110 && !hadBullet && !LEADING_QTY_RE.test(cleaned)) continue;
    if (/[?!]$/.test(cleaned) && !hadBullet && !LEADING_QTY_RE.test(cleaned)) continue;

    const parsed = parseIngredientLine(cleaned);
    if (!parsed.name || parsed.name.length < 2) continue;

    const normKey = normalizeItemKey(parsed.name) || parsed.name.toLowerCase();
    const mergeKey = `${normKey}__${parsed.unit}`;

    if (merged.has(mergeKey)) {
      const existing = merged.get(mergeKey);
      if (existing.qty !== null && parsed.qty !== null) {
        existing.qty += parsed.qty;
        existing.count += 1;
      } else if (existing.qty === null && parsed.qty !== null) {
        existing.qty = parsed.qty;
      }
    } else {
      const item = {
        id: mergeKey,
        qty: parsed.qty,
        unit: parsed.unit,
        name: parsed.name,
        aisle: classifyAisle(parsed.name),
        count: 1,
      };
      merged.set(mergeKey, item);
      order.push(item);
    }
  }

  const groups = new Map();
  for (const aisle of AISLE_ORDER) groups.set(aisle, []);

  for (const item of order) {
    const scaledQty = item.qty !== null ? item.qty * safeMultiplier : null;
    const qtyStr = formatQty(scaledQty);
    const unitLabel = item.unit
      ? PLURAL_UNIT[item.unit] && scaledQty !== null && scaledQty > 1
        ? PLURAL_UNIT[item.unit]
        : item.unit
      : '';
    const prefix = [qtyStr, unitLabel].filter(Boolean).join(' ');
    const display = prefix ? `${prefix} ${item.name}` : item.name;
    groups.get(item.aisle).push({
      id: item.id,
      aisle: item.aisle,
      display,
      qty: scaledQty,
      unit: unitLabel,
      name: item.name,
      mergedCount: item.count,
    });
  }

  const sections = [];
  let totalItems = 0;
  for (const aisle of AISLE_ORDER) {
    const items = groups.get(aisle);
    if (items.length > 0) {
      sections.push({ aisle, items });
      totalItems += items.length;
    }
  }

  return { sections, totalItems };
}

/**
 * Format a `parseCaptionToList` result as a plain-text or Markdown grocery checklist.
 */
export function formatGroceryListText(result, options = {}) {
  const checkedIds = options.checkedIds instanceof Set ? options.checkedIds : new Set(options.checkedIds || []);
  const markdown = Boolean(options.markdown);
  const lines = [];

  for (const sec of result?.sections || []) {
    const open = sec.items.filter((it) => !checkedIds.has(it.id));
    if (!open.length) continue;
    lines.push(markdown ? `### ${sec.aisle}` : sec.aisle.toUpperCase());
    for (const it of open) {
      lines.push(markdown ? `- [ ] ${it.display}` : `[ ] ${it.display}`);
    }
    lines.push('');
  }

  return lines.join('\n').trim();
}
