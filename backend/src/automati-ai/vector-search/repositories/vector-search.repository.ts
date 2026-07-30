import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class VectorSearchRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

async searchSimilar(
  embedding: number[],
  topK: number,
): Promise<any[]> {

  try {

    console.log('Embedding length:', embedding.length);
    console.log('TopK:', topK);

    const vector = `[${embedding.join(',')}]`;

    console.log('Executing SQL...');

    const result = await this.prisma.$queryRawUnsafe<any[]>(`
      SELECT
        me.id,
        me."metadataTableId",
        me."metadataJson",
        me."embeddingModel",
        me."embeddingVersion",
        mt.*,
        me.embedding <=> '${vector}'::vector AS distance
      FROM "MetadataEmbedding" me
      INNER JOIN "MetadataTable" mt
        ON mt.id = me."metadataTableId"
      ORDER BY me.embedding <=> '${vector}'::vector
      LIMIT ${topK};
    `);

    console.log('SQL Result:', result);

    return result;

  } catch (error) {

    console.error('Repository Error:');
    console.error(error);

    throw error;
  }
}

async findEmbeddingByTableId(
  metadataTableId: string,
) {
  return this.prisma.metadataEmbedding.findFirst({
    where: {
      metadataTableId,
    },
    include: {
      metadataTable: {
        include: {
          columns: true,
        },
      },
    },
  });
}
  async count() {
    return this.prisma.metadataEmbedding.count();
  }
}