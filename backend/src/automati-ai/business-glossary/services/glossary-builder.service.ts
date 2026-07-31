import { Injectable } from '@nestjs/common';

import { GlossarySearchService } from './glossary-search.service';

@Injectable()
export class GlossaryBuilderService {
  constructor(
    private readonly glossarySearch: GlossarySearchService,
  ) {}

  /**
   * Build table list from a natural language question.
   */
  async buildContext(
    question: string,
  ): Promise<string[]> {
    const result =
      await this.glossarySearch.search(question);

    return result.tables;
  }

  /**
   * Build unique table list from extracted terms.
   */
  async buildFromTerms(
    terms: string[],
  ): Promise<string[]> {
    const tableSet = new Set<string>();

    for (const term of terms) {
      const result =
        await this.glossarySearch.search(term);

      result.tables.forEach((table) =>
        tableSet.add(table),
      );
    }

    return Array.from(tableSet);
  }
}