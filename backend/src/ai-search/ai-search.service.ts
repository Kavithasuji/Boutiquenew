import { Injectable } from '@nestjs/common';
import { MeiliSearchService } from '../meilisearch/meilisearch.service';
import { QueryParser } from './parser/query-parser';
import { SearchHistoryService } from '../search-history/search-history.service';
@Injectable()
export class AISearchService {
  constructor(
    private readonly meili: MeiliSearchService,
    private readonly searchHistory: SearchHistoryService,
  ) {}
  async search(query: string) {
    // if (userId) {
    //   await this.searchHistory.saveSearch({ query }, userId);
    // }
    const parsed = QueryParser.parse(query);

    const filters: string[] = [];

    if (parsed.category) {
      filters.push(`category = "${parsed.category}"`);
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

    const options: any = {};

    if (filters.length > 0) {
      options.filter = filters;
    }

    try {
      const result = await this.meili.products.search(parsed.keyword, options);

      if (parsed.sort === 'cheapest') {
        result.hits.sort((a: any, b: any) => Number(a.price) - Number(b.price));
      }

      if (parsed.sort === 'expensive') {
        result.hits.sort((a: any, b: any) => Number(b.price) - Number(a.price));
      }

      return {
        originalQuery: query,
        parsedQuery: parsed,
        filters,
        total: result.estimatedTotalHits ?? result.hits.length,
        products: result.hits,
      };
    } catch (error) {
      console.error('========== MEILISEARCH ERROR ==========');
      console.error(error);
      throw error;
    }
  }
}
