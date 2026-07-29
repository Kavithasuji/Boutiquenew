import { Injectable, OnModuleInit } from '@nestjs/common';
import { pipeline } from '@xenova/transformers';
import { randomUUID } from 'crypto';
import path from 'path';
import * as fs from 'fs/promises';

console.log('Import successful!');
@Injectable()
export class ClipService implements OnModuleInit {
  private extractor: any;

  async onModuleInit() {
    console.log('Loading CLIP model...');

    this.extractor = await pipeline(
      'image-feature-extraction',
      'Xenova/clip-vit-base-patch32',
    );

    console.log('✅ CLIP model loaded');
  }

  async generateEmbedding(imageUrl: string): Promise<number[]> {
    if (!this.extractor) {
      throw new Error('CLIP model is not loaded yet');
    }

    const output = await this.extractor(imageUrl, {
      pooling: 'mean',
      normalize: true,
    });

    return Array.from(output.data);
  }

  async generateEmbeddingFromBuffer(buffer: Buffer): Promise<number[]> {
    const tempDir = path.join(process.cwd(), 'temp');

    await fs.mkdir(tempDir, { recursive: true });

    const tempFile = path.join(tempDir, `${randomUUID()}.jpg`);

    try {
      await fs.writeFile(tempFile, buffer);

      const output = await this.extractor(tempFile, {
        pooling: 'mean',
        normalize: true,
      });

      return Array.from(output.data);
    } finally {
      await fs.unlink(tempFile).catch(() => {});
    }
  }
}
