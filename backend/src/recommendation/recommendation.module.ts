import { Module } from '@nestjs/common';
import { RecommendationController } from './recommendation.controller';
import { RecommendationService } from './recommendation.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { MeiliSearchService } from 'src/meilisearch/meilisearch.service';

@Module({
  controllers: [RecommendationController],
  providers: [RecommendationService, PrismaService, MeiliSearchService],
})
export class RecommendationModule {}
