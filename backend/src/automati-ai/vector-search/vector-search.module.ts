import { Module } from '@nestjs/common';

import { PrismaModule } from 'src/prisma/prisma.module';

import { VectorSearchController } from './controllers/vector-search.controller';

import { VectorSearchRepository } from './repositories/vector-search.repository';

import { EmbeddingService } from './services/embedding.service';
import { VectorSearchService } from './services/vector-search.service';

@Module({
  imports: [PrismaModule],

  controllers: [VectorSearchController],

  providers: [
    VectorSearchRepository,
    EmbeddingService,
    VectorSearchService,
  ],

  exports: [
    EmbeddingService,
    VectorSearchService,
  ],
})
export class VectorSearchModule {}