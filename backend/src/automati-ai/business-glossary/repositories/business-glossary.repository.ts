import { Injectable } from '@nestjs/common';

import { PrismaService } from 'src/prisma/prisma.service';

import { GlossaryTermDto } from '../dto/glossary.dto';
import { IBusinessGlossaryRepository } from '../interfaces/glossary.interface';

@Injectable()
export class BusinessGlossaryRepository
  implements IBusinessGlossaryRepository
{
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Get all glossary terms ordered by priority.
   */
  async findAll(): Promise<GlossaryTermDto[]> {
    const glossary =
      await this.prisma.businessGlossary.findMany({
        orderBy: {
          priority: 'desc',
        },
      });

    return glossary.map((item) => ({
      id: item.id,
      term: item.term,
      description: item.description,
      sqlMeaning: item.sqlMeaning,
      example: item.example ?? undefined,
      relatedTables:
        (item.relatedTables as string[]) ?? [],
      relatedColumns:
        (item.relatedColumns as string[]) ?? [],
      priority: item.priority,
    }));
  }

  /**
   * Find a glossary term by its name.
   */
  async findByTerm(
    term: string,
  ): Promise<GlossaryTermDto | null> {
    const glossary =
      await this.prisma.businessGlossary.findFirst({
        where: {
          term: {
            equals: term,
            mode: 'insensitive',
          },
        },
      });

    if (!glossary) {
      return null;
    }

    return {
      id: glossary.id,
      term: glossary.term,
      description: glossary.description,
      sqlMeaning: glossary.sqlMeaning,
      example: glossary.example ?? undefined,
      relatedTables:
        (glossary.relatedTables as string[]) ?? [],
      relatedColumns:
        (glossary.relatedColumns as string[]) ?? [],
      priority: glossary.priority,
    };
  }
}