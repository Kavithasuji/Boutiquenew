// src/ai-search/parser/query-parser.ts

import {
  BRANDS,
  CATEGORIES,
  CATEGORY_MAP,
  COLORS,
  FABRICS,
  GENDERS,
  OCCASIONS,
  QUERY_SYNONYMS,
  SIZES,
} from '../constants/keywords';

import { ParsedQuery } from '../dto/parsed-query.dto';

export class QueryParser {
  static parse(query: string): ParsedQuery {
    const parsed: ParsedQuery = {
      keyword: '',
    };

    if (!query || query.trim() === '') {
      return parsed;
    }

    let text = query.toLowerCase().trim();

    // -----------------------------
    // Apply category mapping first
    // -----------------------------
    Object.entries(CATEGORY_MAP).forEach(([key, value]) => {
      const regex = new RegExp(`\\b${key}\\b`, 'gi');
      text = text.replace(regex, value);
    });

    // -----------------------------
    // Apply synonyms
    // -----------------------------
    Object.entries(QUERY_SYNONYMS).forEach(([key, value]) => {
      const regex = new RegExp(`\\b${key}\\b`, 'gi');
      text = text.replace(regex, value);
    });

    // -----------------------------
    // Price Parsing
    // -----------------------------

    let match = text.match(/under\s+(\d+)/);
    if (match) {
      parsed.maxPrice = Number(match[1]);
      text = text.replace(match[0], '');
    }

    match = text.match(/below\s+(\d+)/);
    if (match) {
      parsed.maxPrice = Number(match[1]);
      text = text.replace(match[0], '');
    }

    match = text.match(/less than\s+(\d+)/);
    if (match) {
      parsed.maxPrice = Number(match[1]);
      text = text.replace(match[0], '');
    }

    match = text.match(/above\s+(\d+)/);
    if (match) {
      parsed.minPrice = Number(match[1]);
      text = text.replace(match[0], '');
    }

    match = text.match(/over\s+(\d+)/);
    if (match) {
      parsed.minPrice = Number(match[1]);
      text = text.replace(match[0], '');
    }

    match = text.match(/greater than\s+(\d+)/);
    if (match) {
      parsed.minPrice = Number(match[1]);
      text = text.replace(match[0], '');
    }

    match = text.match(/between\s+(\d+)\s+and\s+(\d+)/);

    if (match) {
      parsed.minPrice = Number(match[1]);
      parsed.maxPrice = Number(match[2]);
      text = text.replace(match[0], '');
    }

    // -----------------------------
    // Tokenize
    // -----------------------------

    const tokens = text
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean);

    const keywordTokens: string[] = [];

    for (const token of tokens) {
      // Check if token is a valid category (after mapping)
      if (CATEGORIES.includes(token)) {
        parsed.category = token;
        keywordTokens.push(token);
        continue;
      }

      if (COLORS.includes(token)) {
        parsed.color = token;
        continue;
      }

      if (FABRICS.includes(token)) {
        parsed.fabric = token;
        keywordTokens.push(token);
        continue;
      }

      if (BRANDS.includes(token)) {
        parsed.brand = token;
        keywordTokens.push(token);
        continue;
      }

      if (OCCASIONS.includes(token)) {
        parsed.occasion = token;
        continue;
      }

      if (GENDERS.includes(token)) {
        parsed.gender = token;
        continue;
      }

      if (SIZES.includes(token)) {
        parsed.size = token.toUpperCase();
        continue;
      }

      keywordTokens.push(token);
    }

    parsed.keyword = keywordTokens.join(' ').trim();

    return parsed;
  }
}
