import { Injectable } from '@nestjs/common';
import { Meilisearch } from 'meilisearch';
@Injectable()
export class MeiliSearchService {
  client: Meilisearch;

  constructor() {
    this.client = new Meilisearch({
      host: 'http://127.0.0.1:7700',
      apiKey: 'MASTER_KEY',
    });
  }

  get products() {
    return this.client.index('products');
  }

  async addDocuments(documents: any[]) {
    return this.products.addDocuments(documents);
  }

  async search(query: string) {
    const result = await this.products.search(query);

    return result.hits;
  }

  async searchRecommendations(aiRecommendation: any) {
    // First: personalized search
    const categories = [
      ...new Set([
        ...(aiRecommendation.recommendedCategories || []),
        ...(aiRecommendation.preferredCategories || []),
      ]),
    ];

    const filter = `(${categories
      .map((c: string) => `category = "${c}"`)
      .join(' OR ')}) AND price <= ${aiRecommendation.budget}`;

    const personalized = await this.products.search('', {
      filter,
      limit: 10,
    });

    const products = personalized.hits;

    // If we already have 10, return them
    if (products.length >= 10) {
      return products;
    }

    // Otherwise, fetch more products without category restriction
    const fallback = await this.products.search('', {
      filter: `price <= ${aiRecommendation.budget}`,
      limit: 20,
    });

    // Remove duplicates
    const existingIds = new Set(products.map((p: any) => p.id));

    for (const product of fallback.hits) {
      if (!existingIds.has(product.id)) {
        products.push(product);
        existingIds.add(product.id);
      }

      if (products.length === 10) {
        break;
      }
    }

    return products;
  }

  async searchOutfitProducts(categories: string[], currentProductId: string) {
    const filter = categories
      .map((category) => `category = "${category}"`)
      .join(' OR ');

    const result = await this.products.search('', {
      filter,
      limit: 6,
    });

    return result.hits.filter(
      (product: any) => product.id !== currentProductId,
    );
  }

  async configureIndex() {
    await this.products.updateSearchableAttributes([
      'name',
      'description',
      'brand',
      'category',
      'colors',
    ]);

    await this.products.updateFilterableAttributes([
      'category',
      'brand',
      'colors',
      'price',
    ]);
  }

  async configureSynonyms() {
    await this.products.updateSynonyms({
      // Fabrics
      slk: ['silk'],
      cotn: ['cotton'],
      cottn: ['cotton'],
      linnen: ['linen'],
      georget: ['georgette'],
      chiffonn: ['chiffon'],

      // Ethnic Wear
      kurtha: ['kurti'],
      kurta: ['kurti'],
      kurtis: ['kurti'],
      sare: ['saree'],
      sari: ['saree'],
      lehnga: ['lehenga'],
      salwar: ['salwar suit'],
      churidar: ['salwar suit'],
      anarkali: ['anarkali suit'],

      // Western Wear
      tshirt: ['t-shirt'],
      tee: ['t-shirt'],
      tshirts: ['t-shirt'],
      jeanspant: ['jeans'],
      trousers: ['pants'],
      pant: ['pants'],
      hoodie: ['hooded sweatshirt'],

      // Footwear
      heel: ['heels'],
      heels: ['sandals'],
      slipper: ['slides'],
      flipflop: ['flip-flops'],
      sneaker: ['shoes'],
      trainers: ['shoes'],

      // Bags
      purse: ['handbag'],
      handbag: ['bag'],
      tote: ['tote bag'],
      backpack: ['bag'],
      clutch: ['handbag'],

      // Jewellery
      earring: ['earrings'],
      earing: ['earrings'],
      necklace: ['chain'],
      bangle: ['bracelet'],

      // Beauty
      lipcolour: ['lipstick'],
      'lip color': ['lipstick'],
      lipcolours: ['lipsticks'],
      kajol: ['kajal'],
      nailpaint: ['nail polish'],
      perfume: ['fragrance'],

      // Colors
      grey: ['gray'],
      maroon: ['burgundy'],
      pinkish: ['pink'],
      blu: ['blue'],
      blk: ['black'],
      wht: ['white'],
    });
  }
  async configureTypoTolerance() {
    await this.products.updateTypoTolerance({
      enabled: true,
    });
  }
}
