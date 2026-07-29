import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSearchHistoryDto } from './dto/create-search-history.dto';

@Injectable()
export class SearchHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  async saveSearch(dto: CreateSearchHistoryDto, userId?: string) {
    return this.prisma.searchHistory.create({
      data: {
        query: dto.query,
        userId,
      },
    });
  }

  async getRecentSearches(userId: string) {
    return this.prisma.searchHistory.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    });
  }

  async deleteSearch(id: string, userId: string) {
    return this.prisma.searchHistory.deleteMany({
      where: {
        id,
        userId,
      },
    });
  }

  async clearHistory(userId: string) {
    return this.prisma.searchHistory.deleteMany({
      where: {
        userId,
      },
    });
  }
}
