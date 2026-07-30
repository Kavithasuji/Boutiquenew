import { Controller, Post } from '@nestjs/common';

import { EmbeddingGeneratorService } from '../services/embedding-generator.service';

@Controller('embedding-generator')
export class EmbeddingGeneratorController {
  constructor(
    private readonly embeddingGeneratorService: EmbeddingGeneratorService,
  ) {}

  @Post('generate')
  async generate() {
    return this.embeddingGeneratorService.generate();
  }
}