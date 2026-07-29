import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';

import { ProductEmbeddingProcessor } from './product-embedding.processor';
import { AiModule } from 'src/ai/ai.module';
import { PrismaModule } from '../prisma/prisma.module';
@Module({
  imports: [
    BullModule.registerQueue({
      name: 'product-embedding',
    }),
    PrismaModule,
    AiModule,
  ],
  providers: [ProductEmbeddingProcessor],
  exports: [BullModule],
})
export class ProductEmbeddingModule {}
