import { Injectable } from '@nestjs/common';

import { GlossarySearchResultDto } from '../dto/glossary-search.dto';
import { GlossaryTermDto } from '../dto/glossary.dto';

import { BusinessGlossaryRepository } from '../repositories/business-glossary.repository';

@Injectable()
export class GlossarySearchService {
  constructor(
    private readonly repository: BusinessGlossaryRepository,
  ) {}

  private readonly stopWords = new Set([
    'show',
    'list',
    'find',
    'get',
    'give',
    'display',
    'fetch',
    'all',
    'the',
    'a',
    'an',
    'of',
    'for',
    'to',
    'by',
    'with',
    'from',
    'is',
    'are',
    'was',
    'were',
    'has',
    'have',
    'had',
    'who',
    'what',
    'which',
    'where',
    'when',
    'and',
    'or',
    'in',
    'on',
    'at',
  ]);

  async search(
    query: string,
  ): Promise<GlossarySearchResultDto> {
    const glossary = await this.repository.findAll();

    const normalizedQuery = query.toLowerCase();
    const keywords = this.extractKeywords(query);

  const scored = glossary
  .map((term) => ({
    term,
    score: this.calculateScore(
      term,
      normalizedQuery,
      keywords,
    ),
  }))
  .sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }

    return b.term.priority - a.term.priority;
  });

const highestScore =
  scored.length > 0 ? scored[0].score : 0;

const relevant = scored.filter(
  (item) => item.score >= highestScore -20,
);

  const tables = [
  ...new Set(
    relevant.flatMap(
      (item) => item.term.relatedTables ?? [],
    ),
  ),
];

    return {
      found: tables.length > 0,
      query,
      tables,
    };
  }

  async findByTerm(
    term: string,
  ): Promise<GlossaryTermDto | null> {
    return this.repository.findByTerm(term);
  }

  async getAll(): Promise<GlossaryTermDto[]> {
    return this.repository.findAll();
  }

  private extractKeywords(
    text: string,
  ): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .map((word) => this.normalizeWord(word))
      .filter(
        (word) =>
          word.length > 1 &&
          !this.stopWords.has(word),
      );
  }

  private normalizeWord(
    word: string,
  ): string {
    if (word.endsWith('ies')) {
      return word.slice(0, -3) + 'y';
    }

    if (
      word.endsWith('es') &&
      word.length > 3
    ) {
      return word.slice(0, -2);
    }

    if (
      word.endsWith('s') &&
      word.length > 3
    ) {
      return word.slice(0, -1);
    }

    if (
      word.endsWith('ed') &&
      word.length > 4
    ) {
      return word.slice(0, -2);
    }

    return word;
  }

  private calculateScore(
    glossary: GlossaryTermDto,
    query: string,
    keywords: string[],
  ): number {
    let score = 0;

    const term = glossary.term.toLowerCase();

    if (query.includes(term)) {
      score += 100;
    }

    if (
      glossary.description
        ?.toLowerCase()
        .includes(query)
    ) {
      score += 40;
    }

    if (
      glossary.sqlMeaning
        ?.toLowerCase()
        .includes(query)
    ) {
      score += 30;
    }

    for (const keyword of keywords) {
      if (term === keyword) {
        score += 40;
      } else if (term.includes(keyword)) {
        score += 20;
      }

      if (
        glossary.relatedTables?.some(
          (table) =>
            table.toLowerCase() === keyword,
        )
      ) {
        score += 20;
      }

      if (
        glossary.relatedColumns?.some(
          (column) =>
            column.toLowerCase() === keyword,
        )
      ) {
        score += 10;
      }
    }

    score += glossary.priority;

    return score;
  }
}