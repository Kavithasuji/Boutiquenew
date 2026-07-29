import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { RecommendationService } from './recommendation.service';
import { JwtCustomerGuard } from '../customer-auth/guards/jwt-customer.guard';
import { MeiliSearchService } from 'src/meilisearch/meilisearch.service';

@Controller('recommendation')
export class RecommendationController {
  constructor(
    private readonly recommendationService: RecommendationService,
    private MeiliSearchService: MeiliSearchService,
  ) {}

  @UseGuards(JwtCustomerGuard)
  @Get()
  async getRecommendations(@Req() req: any) {
    return this.recommendationService.getUserRecommendationData(req.user.id);
  }

  @Get(':userId')
  async getUserData(@Param('userId') userId: string) {
    return this.recommendationService.getUserRecommendationData(userId);
  }

  @Get('outfit/:productId')
  getOutfitRecommendation(@Param('productId') productId: string) {
    return this.recommendationService.getOutfitRecommendation(productId);
  }
}
