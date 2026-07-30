import { Module } from '@nestjs/common';

import { PrismaModule } from 'src/prisma/prisma.module';

// import { VectorSearchModule } from '../vector-search/vector-search.module';

import { EmbeddingGeneratorController } from './controllers/embedding-generator.controller';

import { EmbeddingGeneratorService } from './services/embedding-generator.service';

import { EmbeddingGeneratorRepository } from './repositories/embedding-generator.repository';
import { VectorSearchModule } from 'src/automati-ai/vector-search/vector-search.module';

@Module({
  imports: [
    PrismaModule,
    VectorSearchModule,
  ],

  controllers: [
    EmbeddingGeneratorController,
  ],

  providers: [
    EmbeddingGeneratorService,
    EmbeddingGeneratorRepository,
  ],

  exports: [
    EmbeddingGeneratorService,
  ],
})
export class EmbeddingGeneratorModule {}