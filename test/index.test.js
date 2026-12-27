import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseCaptionToList,
  parseIngredientLine,
  parseNumberToken,
  formatQty,
  classifyAisle,
  normalizeItemKey,
  cleanLine,
  formatGroceryListText,
} from '../src/index.js';

test('cleanLine strips hashtags, mentions, URLs, emojis, and bullets', () => {
  assert.equal(
    cleanLine('• 🧄 2 cloves garlic, minced #garlic @chef https://example.com/recipe'),
    '2 cloves garlic, minced',
  );
});

test('parseNumberToken parses unicode fractions, mixed fractions, commas, and ranges', () => {
  assert.equal(parseNumberToken('½'), 0.5);
  assert.equal(parseNumberToken('1½'), 1.5);
  assert.equal(parseNumberToken('1 3/4'), 1.75);
  assert.equal(parseNumberToken('2/3'), 2 / 3);
  assert.equal(parseNumberToken('1,5'), 1.5);
  assert.equal(parseNumberToken('2-3'), 3);
  assert.equal(parseNumberToken('1,5–2,5'), 2.5);
  assert.equal(parseNumberToken(''), null);
});

test('formatQty converts floats back to readable kitchen fractions', () => {
  assert.equal(formatQty(0.25), '1/4');
  assert.equal(formatQty(1 / 3), '1/3');
  assert.equal(formatQty(1.5), '1 1/2');
  assert.equal(formatQty(2.6667), '2 2/3');
  assert.equal(formatQty(400), '400');
  assert.equal(formatQty(null), '');
});

test('classifyAisle maps common and compound ingredients across 7 supermarket aisles', () => {
  assert.equal(classifyAisle('cherry tomatoes'), 'Produce');
  assert.equal(classifyAisle('Pecorino Romano cheese'), 'Dairy & Eggs');
  assert.equal(classifyAisle('guanciale'), 'Meat & Seafood');
  assert.equal(classifyAisle('rigatoni pasta'), 'Bakery & Pasta');
  assert.equal(classifyAisle('chicken broth'), 'Pantry & Canned');
  assert.equal(classifyAisle('tomato paste'), 'Pantry & Canned');
  assert.equal(classifyAisle('garlic powder'), 'Oils, Sauces & Spices');
  assert.equal(classifyAisle('fish sauce'), 'Oils, Sauces & Spices');
  assert.equal(classifyAisle('extra virgin olive oil'), 'Oils, Sauces & Spices');
  assert.equal(classifyAisle('mystery garnish'), 'Other');
});

test('normalizeItemKey strips prep modifiers and qualifiers for deduplication', () => {
  assert.equal(normalizeItemKey('fresh garlic, finely minced'), 'garlic');
  assert.equal(normalizeItemKey('large cherry tomatoes (halved)'), 'cherry tomatoe');
  assert.equal(normalizeItemKey('unsalted butter, softened'), 'butter');
});

test('parseIngredientLine extracts qty, canonical unit, and ingredient name', () => {
  assert.deepEqual(parseIngredientLine('- 2 tablespoons soy sauce'), {
    qty: 2,
    unit: 'tbsp',
    name: 'soy sauce',
    raw: '2 tablespoons soy sauce',
  });
  assert.deepEqual(parseIngredientLine('1½ cups of flour'), {
    qty: 1.5,
    unit: 'cup',
    name: 'flour',
    raw: '1½ cups of flour',
  });
  assert.deepEqual(parseIngredientLine('salt to taste'), {
    qty: null,
    unit: '',
    name: 'salt to taste',
    raw: 'salt to taste',
  });
});

test('parseCaptionToList parses a messy Instagram Reel caption and stops at Directions', () => {
  const caption = `🍝 Classic Spaghetti Carbonara (save this for dinner!)

Ingredients:
- 400g spaghetti
- 150g guanciale or pancetta, diced
- 4 large egg yolks
- 100g Pecorino Romano cheese, finely grated
- 1 tsp freshly cracked black pepper
- 1 tbsp kosher salt (for pasta water)

Directions:
1. Boil salted water and cook spaghetti until al dente.
#carbonara #pastareels #italianfood`;

  const res = parseCaptionToList(caption);
  assert.equal(res.totalItems, 6);
  const allDisplays = res.sections.flatMap((s) => s.items.map((i) => i.display));
  assert.ok(allDisplays.includes('400 g spaghetti'));
  assert.ok(allDisplays.includes('150 g guanciale or pancetta, diced'));
  assert.ok(!allDisplays.some((d) => /boil salted water/i.test(d)));
});

test('parseCaptionToList skips standalone Reel titles and CTA lines without an Ingredients header', () => {
  const caption = `🥒 Viral Crunchy Cucumber Salad

• 1 large English cucumber, thinly sliced
• 2 tbsp soy sauce
• 1 tbsp rice vinegar
• 2 cloves garlic, minced
• 1/2 tsp sugar

Comment RECIPE for more! #cucumbersalad #tiktokrecipes`;

  const res = parseCaptionToList(caption);
  assert.equal(res.totalItems, 5);
  const allDisplays = res.sections.flatMap((s) => s.items.map((i) => i.display));
  assert.ok(!allDisplays.some((d) => /Viral Crunchy/i.test(d)));
  assert.ok(!allDisplays.some((d) => /Comment RECIPE/i.test(d)));
});

test('parseCaptionToList deduplicates repeated ingredients and scales servings cleanly', () => {
  const caption = `🧀 Baked Feta Pasta + Garlic Bread

Ingredients:
- 1 block feta cheese (200g)
- 500g cherry tomatoes
- 1/2 cup olive oil
- 4 cloves garlic, minced
- 250g rigatoni pasta
- 2 cloves garlic, minced`;

  const single = parseCaptionToList(caption, 1);
  assert.equal(single.totalItems, 5);
  const produce = single.sections.find((s) => s.aisle === 'Produce');
  const garlic = produce?.items.find((i) => /garlic/i.test(i.name));
  assert.ok(garlic);
  assert.equal(garlic.qty, 6);
  assert.equal(garlic.mergedCount, 2);
  assert.equal(garlic.display, '6 cloves garlic, minced');

  const doubled = parseCaptionToList(caption, { multiplier: 2 });
  const doubledGarlic = doubled.sections
    .find((s) => s.aisle === 'Produce')
    ?.items.find((i) => /garlic/i.test(i.name));
  assert.equal(doubledGarlic?.display, '12 cloves garlic, minced');

  const doubledOil = doubled.sections
    .find((s) => s.aisle === 'Oils, Sauces & Spices')
    ?.items.find((i) => /olive oil/i.test(i.name));
  assert.equal(doubledOil?.display, '1 cup olive oil');
});

test('formatGroceryListText exports plain-text and Markdown checklists excluding checked items', () => {
  const res = parseCaptionToList('- 2 cloves garlic\n- 400g spaghetti\n- 1 tbsp olive oil');
  const garlicId = res.sections.find((s) => s.aisle === 'Produce')?.items[0]?.id;

  const plain = formatGroceryListText(res, { checkedIds: [garlicId] });
  assert.ok(!plain.includes('PRODUCE'));
  assert.ok(plain.includes('BAKERY & PASTA\n[ ] 400 g spaghetti'));

  const md = formatGroceryListText(res, { markdown: true });
  assert.ok(md.includes('### Produce\n- [ ] 2 cloves garlic'));
});

test('parseCaptionToList handles empty input safely', () => {
  assert.deepEqual(parseCaptionToList(''), { sections: [], totalItems: 0 });
  assert.deepEqual(parseCaptionToList(null), { sections: [], totalItems: 0 });
});
