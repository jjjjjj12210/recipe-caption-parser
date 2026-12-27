# recipe-caption-parser

Zero-dependency JavaScript parser that turns messy **Instagram Reel, TikTok, and recipe blog captions** into scaled, deduplicated, supermarket-aisle-grouped grocery lists.

**[Try the live browser tool (no login, zero cookies) → getapri.app/tools/recipe-to-grocery-list](https://getapri.app/tools/recipe-to-grocery-list)**

---

## Why?

Social media recipe captions are full of hashtags, emojis, `"Comment RECIPE for the link!"` CTAs, Unicode fractions (`1½`), and repeated ingredients split between a main dish and a sauce. Turning those lines into a clean shopping list doesn't need an LLM or a backend.

- **Zero dependencies** (~300 lines of pure ESM JavaScript + TypeScript declarations)
- **Runs anywhere:** Browser, Node.js 18+, Cloudflare Workers, Deno, Bun
- **Social noise stripping:** removes `#hashtags`, `@mentions`, URLs, emojis, CTA lines, standalone Reel titles, and stops cleanly at `Directions:` / `Instructions:` / `Method:`
- **Real kitchen math:** parses 16 Unicode vulgar fractions (`¼`–`⅞`), mixed fractions (`1 1/2`), European decimal commas (`1,5`), and ranges (`2-3` → picks the upper bound so you don't run short at the store), then snaps scaled amounts back into readable fractions (`1/4`, `1/3`, `1/2`, `2/3`, `3/4`)
- **Smart deduplication:** merges `4 cloves garlic, minced` + `2 cloves garlic, minced` → `6 cloves garlic, minced` (`mergedCount: 2`) while keeping incompatible units separate
- **7 supermarket aisles:** `Produce`, `Dairy & Eggs`, `Meat & Seafood`, `Bakery & Pasta`, `Pantry & Canned`, `Oils, Sauces & Spices`, `Other`

---

## Quick Start

```js
import { parseCaptionToList, formatGroceryListText } from './src/index.js';

const caption = `🧀 Baked Feta Pasta + Garlic Bread

Ingredients:
- 1 block feta cheese (200g)
- 500g cherry tomatoes
- 1/2 cup olive oil
- 4 cloves garlic, minced
- 250g rigatoni pasta
- 1 baguette
- 2 tbsp unsalted butter
- 2 cloves garlic, minced

Comment RECIPE for more! #bakedfetapasta #easyrecipes`;

const list = parseCaptionToList(caption, { multiplier: 2 });
console.log(formatGroceryListText(list));
```

Output:

```text
PRODUCE
[ ] 1000 g cherry tomatoes
[ ] 12 cloves garlic, minced

DAIRY & EGGS
[ ] 2 blocks feta cheese (200g)
[ ] 4 tbsp unsalted butter

BAKERY & PASTA
[ ] 500 g rigatoni pasta
[ ] 2 baguette

OILS, SAUCES & SPICES
[ ] 1 cup olive oil
```

---

## API

### `parseCaptionToList(text, multiplierOrOptions?)`

Parses a raw caption or ingredient list into `{ sections, totalItems }`.

- `multiplierOrOptions`: a positive number (`0.5`, `2`, `4`) or `{ multiplier?: number }` (defaults to `1`).
- Returns:
  ```ts
  {
    sections: Array<{
      aisle: SupermarketAisle;
      items: Array<{
        id: string;
        aisle: SupermarketAisle;
        display: string;
        qty: number | null;
        unit: string;
        name: string;
        mergedCount: number;
      }>;
    }>;
    totalItems: number;
  }
  ```

### `formatGroceryListText(result, options?)`

Exports a `parseCaptionToList` result as a plain-text (`[ ] item`) or Markdown (`- [ ] item`) checklist.

- `options.checkedIds`: optional `Set<string>` or `string[]` of item `id`s to exclude (items already in your kitchen).
- `options.markdown`: set `true` for Markdown headings and checkboxes.

### Lower-level Helpers

- `parseIngredientLine(line)` → `{ qty, unit, name, raw }`
- `parseNumberToken(str)` → `number | null`
- `formatQty(n)` → `string`
- `classifyAisle(name)` → `SupermarketAisle`
- `normalizeItemKey(name)` → `string`
- `cleanLine(raw)` → `string`

---

## Run Tests

```bash
npm test
```

---

## Built by `apri.`

Extracted from the free client-side grocery list generator at **[getapri.app/tools/recipe-to-grocery-list](https://getapri.app/tools/recipe-to-grocery-list)** — part of **[apri.](https://getapri.app)** ([iOS App Store](https://apps.apple.com/app/id6809438748)), an indie app that turns saved Instagram Reels, TikToks, and web links into clean recipe cards, a places map, and watchlists.

## License

[MIT](./LICENSE)
