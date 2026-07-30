import { Injectable } from '@nestjs/common';

import { GlossaryTermDto } from '../dto/glossary.dto';

import { GlossarySearchService } from './glossary-search.service';

@Injectable()
export class GlossaryBuilderService {
  constructor(
    private readonly glossarySearch: GlossarySearchService,
  ) {}

  /**
   * Build glossary context from a natural language question.
   */
  async buildContext(
    question: string,
  ): Promise<GlossaryTermDto[]> {
    const result =
      await this.glossarySearch.search(question);

    return result.matches;
  }

  /**
   * Build glossary context from extracted terms.
   */
  async buildFromTerms(
    terms: string[],
  ): Promise<GlossaryTermDto[]> {
    const glossaryMap = new Map<
      string,
      GlossaryTermDto
    >();

    for (const term of terms) {
      const result =
        await this.glossarySearch.search(term);

      for (const match of result.matches) {
        glossaryMap.set(match.id, match);
      }
    }

    return Array.from(glossaryMap.values());
  }
}