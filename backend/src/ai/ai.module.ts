import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { ClipService } from './clip.service';
import { TextEmbeddingService } from './text-embedding.service';
import { MeiliSearchModule } from '../meilisearch/meilisearch.module';

@Module({
  imports: [MeiliSearchModule],
  controllers: [AiController],
  providers: [AiService, ClipService, TextEmbeddingService],
  exports: [AiService, ClipService, TextEmbeddingService],
})
export class AiModule {}
