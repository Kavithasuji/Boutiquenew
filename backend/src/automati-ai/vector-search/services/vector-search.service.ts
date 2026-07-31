import { Injectable } from '@nestjs/common';

import { VectorSearchRepository } from '../repositories/vector-search.repository';
import { EmbeddingService } from './embedding.service';

import { VectorSearchOptions } from '../interfaces/vector-search.interface';

@Injectable()
export class VectorSearchService {
  constructor(
    private readonly repository: VectorSearchRepository,
    private readonly embeddingService: EmbeddingService,
  ) {}

  async search(
    options: VectorSearchOptions,
  ): Promise<any> {
    console.log('Options:', options);

    const { query, topK } = options;

    console.log('Generating embedding...');

    const queryEmbedding =
      await this.embeddingService.generateEmbedding(query);

    console.log('Embedding generated.');

    console.log('Searching database...');

    const results =
      await this.repository.searchSimilar(
        queryEmbedding,
        topK,
      );

    console.log('Raw Search Results:', results);

    // Return only the table names
    const tableNames = results.map(
      (result: any) => result.tableName,
    );

    console.log('Relevant Tables:', tableNames);

    return {
      query,
      totalResults: tableNames.length,
      results: tableNames,
    };
  }

  async health() {
    const totalEmbeddings =
      await this.repository.count();

    return {
      status: 'ok',
      totalEmbeddings,
    };
  }
}