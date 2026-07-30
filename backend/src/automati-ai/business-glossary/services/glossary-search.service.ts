import { Injectable } from '@nestjs/common';

import { GlossarySearchResultDto } from '../dto/glossary-search.dto';
import { GlossaryTermDto } from '../dto/glossary.dto';

import { BusinessGlossaryRepository } from '../repositories/business-glossary.repository';

@Injectable()
export class GlossarySearchService {
  constructor(
    private readonly repository: BusinessGlossaryRepository,
  ) {}

  /**
   * Common words that don't add business meaning.
   */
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

  /**
   * Search glossary by natural language.
   */
  async search(
    query: string,
  ): Promise<GlossarySearchResultDto> {
    const glossary = await this.repository.findAll();

    const keywords = this.extractKeywords(query);

    const scored = glossary
      .map((term) => ({
        term,
        score: this.calculateScore(term, keywords),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }

        return b.term.priority - a.term.priority;
      });

    return {
      found: scored.length > 0,
      query,
      matches: scored.map((item) => item.term),
    };
  }

  /**
   * Find a glossary term.
   */
  async findByTerm(
    term: string,
  ): Promise<GlossaryTermDto | null> {
    return this.repository.findByTerm(term);
  }

  /**
   * Return all glossary terms.
   */
  async getAll(): Promise<GlossaryTermDto[]> {
    return this.repository.findAll();
  }

  /**
   * Extract normalized keywords.
   */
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

  /**
   * Normalize a word.
   */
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

  /**
   * Score glossary relevance.
   */
  private calculateScore(
    glossary: GlossaryTermDto,
    keywords: string[],
  ): number {
    let score = 0;

    const searchable = [
      glossary.term,
      glossary.description,
      glossary.sqlMeaning,
      ...(glossary.relatedTables ?? []),
      ...(glossary.relatedColumns ?? []),
    ]
      .join(' ')
      .toLowerCase();

    for (const keyword of keywords) {
      if (searchable.includes(keyword)) {
        score += 10;
      }
    }

    score += glossary.priority;

    return score;
  }
}