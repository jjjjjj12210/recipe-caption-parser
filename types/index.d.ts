export type SupermarketAisle =
  | 'Produce'
  | 'Dairy & Eggs'
  | 'Meat & Seafood'
  | 'Bakery & Pasta'
  | 'Pantry & Canned'
  | 'Oils, Sauces & Spices'
  | 'Other';

export interface ParsedIngredient {
  qty: number | null;
  unit: string;
  name: string;
  raw: string;
}

export interface GroceryItem {
  id: string;
  aisle: SupermarketAisle;
  display: string;
  qty: number | null;
  unit: string;
  name: string;
  mergedCount: number;
}

export interface GrocerySection {
  aisle: SupermarketAisle;
  items: GroceryItem[];
}

export interface GroceryListResult {
  sections: GrocerySection[];
  totalItems: number;
}

export interface ParseCaptionOptions {
  multiplier?: number;
}

export interface FormatChecklistOptions {
  checkedIds?: Iterable<string>;
  markdown?: boolean;
}

export declare const UNICODE_FRACS: Readonly<Record<string, number>>;
export declare const UNIT_MAP: Readonly<Record<string, string>>;
export declare const AISLE_ORDER: readonly SupermarketAisle[];

export declare function cleanLine(raw: string): string;
export declare function parseNumberToken(str: string): number | null;
export declare function formatQty(n: number | null | undefined): string;
export declare function classifyAisle(name: string): SupermarketAisle;
export declare function normalizeItemKey(name: string): string;
export declare function parseIngredientLine(line: string): ParsedIngredient;
export declare function parseCaptionToList(
  text: string,
  multiplierOrOptions?: number | ParseCaptionOptions,
): GroceryListResult;
export declare function formatGroceryListText(
  result: GroceryListResult,
  options?: FormatChecklistOptions,
): string;
