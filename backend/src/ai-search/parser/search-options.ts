import { QueryParser } from './query-parser';
import { CATEGORY_MAP } from '../constants/keywords';

export function buildSearchOptions(query: string) {
  const parsed = QueryParser.parse(query);

  const filters: string[] = [];

  // Map category to the correct slug if needed
  let category = parsed.category;
  if (category && CATEGORY_MAP[category.toLowerCase()]) {
    category = CATEGORY_MAP[category.toLowerCase()];
  }

  if (category) {
    filters.push(`category = "${category}"`);
  }

  if (parsed.color) {
    filters.push(`colors = "${parsed.color}"`);
  }

  if (parsed.brand) {
    filters.push(`brand = "${parsed.brand}"`);
  }

  if (parsed.minPrice !== undefined) {
    filters.push(`price >= ${parsed.minPrice}`);
  }

  if (parsed.maxPrice !== undefined) {
    filters.push(`price <= ${parsed.maxPrice}`);
  }

  return {
    parsed,
    keyword: parsed.keyword,
    options: {
      filter: filters.length ? filters : undefined,
    },
  };
}
