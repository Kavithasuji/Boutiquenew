import {
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';

import { BusinessGlossaryService } from '../services/business-glossary.service';

@Controller('business-glossary')
export class BusinessGlossaryController {
  constructor(
    private readonly businessGlossaryService: BusinessGlossaryService,
  ) {}

  /**
   * Get all glossary terms.
   */
  @Get()
  async getAll() {
    return this.businessGlossaryService.getAll();
  }

  /**
   * Search glossary.
   * Example:
   * /business-glossary/search?query=customer
   */
  @Get('search')
  async search(
    @Query('query') query: string,
  ) {
    return this.businessGlossaryService.search(query);
  }

  /**
   * Find a glossary term.
   * Example:
   * /business-glossary/term/customer
   */
  @Get('term/:term')
  async findByTerm(
    @Param('term') term: string,
  ) {
    return this.businessGlossaryService.findByTerm(term);
  }

  /**
   * Build glossary context from a question.
   * Example:
   * /business-glossary/context?question=show all customers
   */
  @Get('context')
  async buildContext(
    @Query('question') question: string,
  ) {
    return this.businessGlossaryService.buildContext(question);
  }

  /**
   * Health endpoint.
   */
  @Get('health')
  async health() {
    return this.businessGlossaryService.health();
  }
}