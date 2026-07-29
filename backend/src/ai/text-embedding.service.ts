import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { pipeline } from '@xenova/transformers';

@Injectable()
export class TextEmbeddingService implements OnModuleInit {
  private readonly logger = new Logger(TextEmbeddingService.name);

  private extractor: any;

  async onModuleInit() {
    this.logger.log('Loading MiniLM embedding model...');

    this.extractor = await pipeline(
      'feature-extraction',
      'Xenova/all-MiniLM-L6-v2',
    );

    this.logger.log('MiniLM model loaded');
  }

  /**
   * Generate embedding for a piece of text.
   */
  async generateEmbedding(text: string): Promise<number[]> {
    if (!this.extractor) {
      throw new Error('MiniLM model is not loaded.');
    }

    const input = (text ?? '').trim();

    if (!input.length) {
      throw new Error('Text cannot be empty.');
    }

    const output = await this.extractor(input, {
      pooling: 'mean',
      normalize: true,
    });

    return Array.from(output.data);
  }

  /**
   * Generate embeddings for multiple texts.
   */
  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map((text) => this.generateEmbedding(text)));
  }
}
