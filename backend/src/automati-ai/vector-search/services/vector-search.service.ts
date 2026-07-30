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

  console.log('Embedding generated:', queryEmbedding);

  console.log('Searching database...');

  const results =
    await this.repository.searchSimilar(
      queryEmbedding,
      topK,
    );

  console.log('Search Results:', results);

  return {
    query,
    totalResults: results.length,
    results,
  };
}
  // async search(
  //   options: VectorSearchOptions,
  // ): Promise<any> {
  //   const { query, topK } = options;

  //   // Generate embedding for the user's question
  //   const queryEmbedding =
  //     await this.embeddingService.generateEmbedding(query);

  //   // Perform pgvector similarity search
  //   const results = (await this.repository.searchSimilar(
  //     queryEmbedding,
  //     topK,
  //   )) as any[];

  //   return {
  //     query,
  //     totalResults: results.length,
  //     results,
  //   };
  // }

  async health() {
    const totalEmbeddings =
      await this.repository.count();

    return {
      status: 'ok',
      totalEmbeddings,
    };
  }
}