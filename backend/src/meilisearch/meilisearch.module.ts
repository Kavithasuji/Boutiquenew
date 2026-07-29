import { Module } from '@nestjs/common';
import { MeiliSearchService } from './meilisearch.service';

@Module({
  providers: [MeiliSearchService],
  exports: [MeiliSearchService],
})
export class MeiliSearchModule {}
