import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';

import { AISearchService } from './ai-search.service';
import { MeiliSearchModule } from 'src/meilisearch/meilisearch.module';
import { SearchHistoryModule } from 'src/search-history/search-history.module';

@Module({
  imports: [PrismaModule, MeiliSearchModule, SearchHistoryModule],
  providers: [AISearchService],
  exports: [AISearchService],
})
export class AISearchModule {}
