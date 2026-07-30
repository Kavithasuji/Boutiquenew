import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class EmbeddingGeneratorRepository {

  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async deleteAll() {
    await this.prisma.metadataEmbedding.deleteMany();
  }

  async saveEmbedding(
    metadataTableId: string,
    embedding: number[],
  ) {

    const vector = `[${embedding.join(',')}]`;

    await this.prisma.$executeRawUnsafe(`
      INSERT INTO "MetadataEmbedding"
      (
        id,
        "metadataTableId",
        embedding,
        "embeddingModel",
        "createdAt"
      )
      VALUES
      (
        gen_random_uuid(),
        '${metadataTableId}',
        '${vector}'::vector,
        'MiniLM',
        NOW()
      )
    `);
  }
}