import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { MeiliSearchService } from 'src/meilisearch/meilisearch.service';

@Injectable()
export class RecommendationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly MeiliSearchService: MeiliSearchService,
  ) {}

  async getUserRecommendationData(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    console.table(user);

    const searchHistory = await this.prisma.searchHistory.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const purchaseHistory = await this.prisma.order.findMany({
      where: {
        userId,
        orderStatus: 'DELIVERED',
      },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: {
                    category: true,
                  },
                },
                color: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const cartItems = await this.prisma.cart.findMany({
      where: {
        userId,
      },
      include: {
        variant: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
            color: true,
          },
        },
      },
    });

    const profile = this.buildUserProfile(
      user,
      searchHistory,
      purchaseHistory,
      cartItems,
    );

    console.log(JSON.stringify(profile, null, 2));
    try {
      const apiKey = this.configService.get<string>('GEMINI_API_KEY');

      console.log('API Key Loaded:', apiKey ? 'YES ' : 'NO ');

      const ai = new GoogleGenAI({
        apiKey,
      });

      const prompt = `
You are an AI shopping recommendation assistant.

Our ecommerce store ONLY sells:

- Sarees
- Kurtis
- Sandals
- Lipsticks
- Bags

Analyze the following customer profile.

Return ONLY VALID JSON.

Customer Profile:

${JSON.stringify(profile, null, 2)}

Expected JSON:

{
  "preferredCategories": [],
  "preferredColors": [],
  "preferredBrands": [],
  "budget": 0,
  "recommendedCategories": [],
  "reason": ""
}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
      });

      console.dir(response, { depth: null });

      const text = response.text;

      console.log(text);

      if (!text) {
        throw new Error('Gemini returned an empty response.');
      }

      const cleanedText = text
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();

      console.log(cleanedText);

      let aiRecommendation;

      try {
        aiRecommendation = JSON.parse(cleanedText);
      } catch (error) {
        console.error('\nJSON Parse Error');
        console.error(error);
        throw new Error('Gemini did not return valid JSON.');
      }

      const recommendedProducts =
        await this.MeiliSearchService.searchRecommendations(aiRecommendation);

      return {
        profile,
        aiRecommendation,
        recommendedProducts,
      };
    } catch (error) {
      console.error('\n========== GEMINI ERROR ==========');
      console.error(error);
    }
  }
  private buildUserProfile(
    user: any,
    searchHistory: any[],
    purchaseHistory: any[],
    cartItems: any[],
  ) {
    const categories = new Set<string>();
    const colors = new Set<string>();
    const brands = new Set<string>();
    const recentSearches = new Set<string>();
    const cartCategories = new Set<string>();

    let totalPrice = 0;
    let totalProducts = 0;

    searchHistory.forEach((search) => {
      recentSearches.add(search.query);
    });

    purchaseHistory.forEach((order) => {
      order.items.forEach((item) => {
        const product = item.variant.product;

        categories.add(product.category.name);

        colors.add(item.variant.color.color);

        if (product.brand) {
          brands.add(product.brand);
        }

        totalPrice += Number(item.price);
        totalProducts++;
      });
    });

    cartItems.forEach((cart) => {
      const product = cart.variant.product;

      cartCategories.add(product.category.name);

      colors.add(cart.variant.color.color);

      if (product.brand) {
        brands.add(product.brand);
      }
    });

    return {
      user,

      favoriteCategories: [...categories],

      favoriteColors: [...colors],

      brands: [...brands],

      averageBudget:
        totalProducts > 0 ? Math.round(totalPrice / totalProducts) : 0,

      recentSearches: [...recentSearches],

      cartCategories: [...cartCategories],
    };
  }

  async getOutfitRecommendation(productId: string) {
    // 1. Get product with category
    const product = await this.prisma.product.findUnique({
      where: {
        id: productId,
      },
      include: {
        category: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    const outfitMap: Record<string, string[]> = {
      Kurtis: ['Sandals', 'Bags', 'Lipsticks'],
      Sarees: ['Sandals', 'Bags', 'Lipsticks'],
      Sandals: ['Kurtis', 'Sarees', 'Bags'],
      Bags: ['Kurtis', 'Sarees', 'Lipsticks'],
      Lipsticks: ['Kurtis', 'Sarees', 'Bags'],
    };

    const recommendedCategories = outfitMap[product.category.name] ?? [];

    if (recommendedCategories.length === 0) {
      return {
        baseProduct: {
          id: product.id,
          name: product.name,
          category: product.category.name,
        },
        recommendedProducts: [],
      };
    }

    const recommendedProducts =
      await this.MeiliSearchService.searchOutfitProducts(
        recommendedCategories,
        product.id,
      );

    return {
      baseProduct: {
        id: product.id,
        name: product.name,
        category: product.category.name,
      },
      recommendedProducts,
    };
  }
}
