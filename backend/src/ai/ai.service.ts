import { Injectable } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { ClipService } from './clip.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { MeiliSearchService } from 'src/meilisearch/meilisearch.service';
import { CATEGORY_MAP } from '../ai-search/constants/keywords';

@Injectable()
export class AiService {
  private readonly gemini = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!,
  });

  constructor(
    private readonly clipService: ClipService,
    private readonly prisma: PrismaService,
    private readonly meili: MeiliSearchService,
  ) {}
  async chat(message: string) {
    const prompt = `
You are an AI shopping assistant.

Available tool:

searchProducts

Arguments:

category
color
brand
minPrice
maxPrice

Return ONLY JSON.

Example:

{
  "tool":"searchProducts",
  "category":"Kurti",
  "color":"Blue",
  "maxPrice":1000
}

User:

${message}
`;

    const response = await this.gemini.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
    });

    const router = JSON.parse(response.text!);

    switch (router.tool) {
      case 'searchProducts': {
        // Convert the AI filters to search options
        const searchOptions: any = {};
        const filtersArray: string[] = [];

        // Map category to the correct slug
        let category = router.category;
        if (category && CATEGORY_MAP[category.toLowerCase()]) {
          category = CATEGORY_MAP[category.toLowerCase()];
        }

        if (category) {
          filtersArray.push(`category = "${category}"`);
        }

        if (router.color) {
          filtersArray.push(`colors = "${router.color}"`);
        }

        if (router.brand) {
          filtersArray.push(`brand = "${router.brand}"`);
        }

        if (router.minPrice !== undefined) {
          filtersArray.push(`price >= ${router.minPrice}`);
        }

        if (router.maxPrice !== undefined) {
          filtersArray.push(`price <= ${router.maxPrice}`);
        }

        if (filtersArray.length > 0) {
          searchOptions.filter = filtersArray;
        }

        // Search with the AI-generated filters
        const searchResults = await this.meili.products.search(
          category || message,
          searchOptions,
        );

        return {
          tool: router.tool,
          filters: { ...router, category },
          products: searchResults.hits || [],
        };
      }

      default:
        return {
          message: response.text,
        };
    }
  }

  // async searchByImage(file: Express.Multer.File) {
  //   console.log(file);

  //   try {
  //     const embedding =
  //       await this.clipService.generateEmbeddingFromBuffer(file.buffer);

  //     return {
  //       dimensions: embedding.length,
  //     };
  //   } catch (error) {
  //     console.error('CLIP ERROR:', error);
  //     throw error;
  //   }
  // }

  async searchByImage(file: Express.Multer.File) {
    try {
      console.log('========== IMAGE SEARCH START ==========');

      console.log('1. File received');
      console.log({
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
      });

      console.log('2. Generating embedding...');
      const embedding = await this.clipService.generateEmbeddingFromBuffer(
        file.buffer,
      );

      console.log('3. Embedding generated');
      console.log('Embedding length:', embedding.length);

      const vector = `[${embedding.join(',')}]`;

      console.log('4. Vector created');
      console.log('Vector length:', vector.length);
      console.log('Vector preview:', vector.substring(0, 100) + '...');

      console.log('5. Executing pgvector query...');

      const products = await this.prisma.$queryRawUnsafe(
        `
  SELECT
      p.id,
      p.name,
      p.slug,
      p.price,
      p.description,
      pc.color,
      pc."imageUrl",
      (pc.embedding_vector <=> $1::vector) AS distance
  FROM "ProductColor" pc
  INNER JOIN "Product" p
      ON p.id = pc."productId"
  WHERE pc.embedding_vector IS NOT NULL
  ORDER BY pc.embedding_vector <=> $1::vector
  LIMIT 10;
  `,
        vector,
      );

      console.log('6. Query executed successfully');
      console.log('Products found:', products);

      console.log('========== IMAGE SEARCH END ==========');

      return products;
    } catch (error) {
      console.error('========== ERROR ==========');
      console.error(error);
      console.error('Message:', error.message);
      console.error('Stack:', error.stack);
      console.error('===========================');

      throw error;
    }
  }
}
