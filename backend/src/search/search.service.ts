import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SearchProductDto } from './dto/search-product.dto';
import { MeiliSearchService } from 'src/meilisearch/meilisearch.service';
import { AISearchService } from 'src/ai-search/ai-search.service';
import { buildSearchOptions } from 'src/ai-search/parser/search-options';

@Injectable()
export class SearchService {
  // constructor(private prisma: PrismaService) {}

  constructor(
    private readonly prisma: PrismaService,
    private readonly meili: MeiliSearchService,
    private readonly aiSearch: AISearchService,
  ) {}

  async search(keyword: string) {
    return this.aiSearch.search(keyword);
  }

  async syncProducts() {
    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
      },
      include: {
        category: true,
        colors: true,
      },
    });

    const documents = products.map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      brand: product.brand,
      price: Number(product.price),
      discountPrice: product.discountPrice
        ? Number(product.discountPrice)
        : null,
      category: product.category.slug.toLowerCase(),
      colors: product.colors.map((c) => c.color),
      image: product.colors.length > 0 ? product.colors[0].imageUrl : null,
    }));

    await this.meili.addDocuments(documents);

    return {
      message: `${documents.length} products indexed successfully.`,
    };
  }

  async configureSearch() {
    await this.meili.configureIndex();
    await this.meili.configureSynonyms();
    await this.meili.configureTypoTolerance();

    return {
      message: 'Search configuration updated successfully.',
    };
  }

  async searchProducts(dto: SearchProductDto) {
    return this.prisma.product.findMany({
      where: {
        isActive: true,

        ...(dto.category && {
          category: {
            name: {
              contains: dto.category,
              mode: 'insensitive',
            },
          },
        }),

        ...(dto.color && {
          colors: {
            some: {
              color: {
                equals: dto.color,
                mode: 'insensitive',
              },
            },
          },
        }),

        ...(dto.brand && {
          brand: {
            equals: dto.brand,
            mode: 'insensitive',
          },
        }),

        ...((dto.minPrice !== undefined || dto.maxPrice !== undefined) && {
          price: {
            ...(dto.minPrice !== undefined && {
              gte: dto.minPrice,
            }),
            ...(dto.maxPrice !== undefined && {
              lte: dto.maxPrice,
            }),
          },
        }),
      },

      include: {
        category: true,
        colors: true,
        variants: {
          include: {
            inventory: true,
          },
        },
      },
    });
  }

  async hybridSearch(query: string) {
    try {
      // Run both searches in parallel with the same parsed options
      const { keyword, options } = buildSearchOptions(query);

      const [meilisearchResults, aiSearchResults] = await Promise.all([
        this.meili.products
          .search(keyword, options)
          .catch(() => ({ hits: [] })),

        this.aiSearch.search(query).catch(() => ({ products: [] })),
      ]);

      const meilisearchProducts = meilisearchResults.hits || [];
      const aiProducts = aiSearchResults.products || [];

      // Remove duplicates based on product ID
      const seenIds = new Set<string>();
      const keywordMatches: any[] = [];
      const aiRecommendations: any[] = [];

      // Process Meilisearch results as keyword matches
      meilisearchProducts.forEach((product: any) => {
        if (!seenIds.has(product.id)) {
          seenIds.add(product.id);
          keywordMatches.push(product);
        }
      });

      // Process AI results as recommendations, excluding duplicates
      aiProducts.forEach((product: any) => {
        if (!seenIds.has(product.id)) {
          seenIds.add(product.id);
          aiRecommendations.push(product);
        }
      });

      return {
        keywordMatches,
        aiRecommendations,
        total: keywordMatches.length + aiRecommendations.length,
        query,
      };
    } catch (error) {
      console.error('Hybrid search error:', error);
      return {
        keywordMatches: [],
        aiRecommendations: [],
        total: 0,
        query,
      };
    }
  }
}
