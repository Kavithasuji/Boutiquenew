import {
  Body,
  Controller,
  Get,
  Post,
} from '@nestjs/common';

import { VectorSearchService } from '../services/vector-search.service';

import { VectorSearchRequestDto } from '../dto/vector-search-request.dto';

@Controller('vector-search')
export class VectorSearchController {
  constructor(
    private readonly vectorSearchService: VectorSearchService,
  ) {}

  @Post('search')
async search(
  @Body() request: VectorSearchRequestDto,
) {
  console.log('Request Body:', request);

  return this.vectorSearchService.search({
    query: request.query,
    topK: request.topK ?? 5,
  });
}
  // @Post('search')
  // async search(
  //   @Body() request: VectorSearchRequestDto,
  // ) {
  //   return this.vectorSearchService.search({
  //     query: request.query,
  //     topK: request.topK ?? 5,
  //   });
  // }

  @Get('health')
  async health() {
    return this.vectorSearchService.health();
  }
}