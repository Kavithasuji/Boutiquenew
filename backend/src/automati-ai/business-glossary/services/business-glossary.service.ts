import { Injectable } from '@nestjs/common';

import { GlossaryBuilderService } from './glossary-builder.service';
import { GlossarySearchService } from './glossary-search.service';

import { GlossarySearchResultDto } from '../dto/glossary-search.dto';
import { GlossaryTermDto } from '../dto/glossary.dto';

@Injectable()
export class BusinessGlossaryService {
  constructor(
    private readonly glossaryBuilder: GlossaryBuilderService,
    private readonly glossarySearch: GlossarySearchService,
  ) {}

  /**
   * Search glossary by keyword.
   */
  async search(
    query: string,
  ): Promise<GlossarySearchResultDto> {
    return this.glossarySearch.search(query);
  }

  /**
   * Find a glossary term.
   */
  async findByTerm(
    term: string,
  ): Promise<GlossaryTermDto | null> {
    return this.glossarySearch.findByTerm(term);
  }

  /**
   * Return all glossary terms.
   */
  async getAll(): Promise<GlossaryTermDto[]> {
    return this.glossarySearch.getAll();
  }

  /**
   * Build glossary context from a user question.
   */
  async buildContext(
    question: string,
  ): Promise<GlossaryTermDto[]> {
    return this.glossaryBuilder.buildContext(question);
  }

  /**
   * Build glossary context from extracted terms.
   */
  async buildFromTerms(
    terms: string[],
  ): Promise<GlossaryTermDto[]> {
    return this.glossaryBuilder.buildFromTerms(terms);
  }

  /**
   * Health check.
   */
  async health() {
    const glossary = await this.glossarySearch.getAll();

    return {
      status: 'ok',
      totalTerms: glossary.length,
    };
  }
}