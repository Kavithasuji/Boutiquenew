import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from 'src/prisma/prisma.service';
import { ClipService } from 'src/ai/clip.service';

@Processor('product-embedding')
export class ProductEmbeddingProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly clipService: ClipService,
  ) {
    super();
  }

  async process(job: Job<any>): Promise<void> {
    const product = await this.prisma.product.findUnique({
      where: {
        id: job.data.productId,
      },
      include: {
        colors: true,
      },
    });

    if (!product) {
      return;
    }
    if (product.colors.length === 0) {
      return;
    }

    for (const color of product.colors) {
      if (!color.imageUrl) {
        continue;
      }

      console.log(`Generating embedding for ${color.color}...`);

      const embedding = await this.clipService.generateEmbedding(
        color.imageUrl,
      );

      console.log(`Embedding length: ${embedding.length}`);

      // Save JSON embedding
      await this.prisma.productColor.update({
        where: {
          id: color.id,
        },
        data: {
          embedding,
        },
      });

      // Save pgvector embedding
      await this.prisma.$executeRawUnsafe(
        `
    UPDATE "ProductColor"
    SET embedding_vector = $1::vector
    WHERE id = $2
    `,
        `[${embedding.join(',')}]`,
        color.id,
      );

      console.log(`✅ Embedding saved for ${product.name} - ${color.color}`);
    }
  }
}
