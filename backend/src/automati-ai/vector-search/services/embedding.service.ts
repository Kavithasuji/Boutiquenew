import { Injectable, OnModuleInit } from '@nestjs/common';
import { pipeline } from '@xenova/transformers';

@Injectable()
export class EmbeddingService implements OnModuleInit {

  private extractor: any;

  async onModuleInit() {

    console.log('Loading embedding model...');

    this.extractor = await pipeline(
      'feature-extraction',
      'Xenova/all-MiniLM-L6-v2',
    );

    console.log('Embedding model loaded.');
  }

  async generateEmbedding(
    text: string,
  ): Promise<number[]> {

    const output = await this.extractor(
      text,
      {
        pooling: 'mean',
        normalize: true,
      },
    );
    return Array.from(output.data);
  }
}