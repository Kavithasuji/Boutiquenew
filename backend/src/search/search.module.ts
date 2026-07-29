import { Module } from '@nestjs/common';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AISearchModule } from 'src/ai-search/ai-search.module';
import { MeiliSearchModule } from 'src/meilisearch/meilisearch.module';

@Module({
  imports: [PrismaModule, MeiliSearchModule, AISearchModule],
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}
