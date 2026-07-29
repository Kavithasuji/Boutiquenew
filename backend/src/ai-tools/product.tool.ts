import { Injectable } from '@nestjs/common';
import { ProductsService } from '../products/products.service';
import { ITool } from '../ai-agent/executor/executor.types';

@Injectable()
export class ProductTool implements ITool {
  name = 'Product';

  constructor(private readonly productsService: ProductsService) {}

  async execute(action: string, parameters: Record<string, any>): Promise<any> {
    switch (action) {
      case 'countProducts':
        return this.countProducts(parameters);
      case 'listProducts':
        return this.listProducts();
      case 'searchProducts':
        return this.searchProducts(parameters);
      case 'updatePrice':
        return this.updatePrice(parameters);
      case 'deleteProducts':
        return this.deleteProducts(parameters);
      case 'featuredProducts':
        return this.featuredProducts();
      case 'inactiveProducts':
        return this.inactiveProducts();
      case 'productsWithoutImages':
        return this.productsWithoutImages();
      case 'productsWithoutDescription':
        return this.productsWithoutDescription();
      default:
        throw new Error(`Unknown action: ${action}`);
    }
  }

  private async countProducts(parameters: Record<string, any>): Promise<any> {
    const { scope } = parameters;

    if (scope === 'ALL' || !scope) {
      const allProducts = await this.productsService.findAll();
      return {
        count: allProducts.length,
        scope: 'ALL',
      };
    } else {
      // Count products by category
      const allProducts = await this.productsService.findAll();
      const categoryProducts = allProducts.filter(
        (p: any) =>
          p.category && p.category.name.toLowerCase() === scope.toLowerCase(),
      );
      return {
        count: categoryProducts.length,
        scope: scope,
      };
    }
  }

  private async listProducts(): Promise<any> {
    const products = await this.productsService.findAll();
    return products;
  }

  private async searchProducts(parameters: Record<string, any>): Promise<any> {
    const { keyword } = parameters;
    const allProducts = await this.productsService.findAll();

    const searchLower = keyword.toLowerCase();
    const filtered = allProducts.filter(
      (p: any) =>
        p.name.toLowerCase().includes(searchLower) ||
        (p.description && p.description.toLowerCase().includes(searchLower)) ||
        (p.brand && p.brand.toLowerCase().includes(searchLower)) ||
        (p.category && p.category.name.toLowerCase().includes(searchLower)),
    );

    return filtered;
  }

  private async updatePrice(parameters: Record<string, any>): Promise<any> {
    const { category, type, value } = parameters;

    // This is a simplified implementation - in production you'd want to add
    // proper update methods to the ProductService
    const allProducts = await this.productsService.findAll();

    let productsToUpdate = allProducts;
    if (category) {
      productsToUpdate = allProducts.filter(
        (p: any) =>
          p.category &&
          p.category.name.toLowerCase() === category.toLowerCase(),
      );
    }

    // For now, we'll return what would be updated
    // In production, you'd implement actual price updates in ProductService
    return {
      updatedCount: productsToUpdate.length,
      category: category || 'all',
      type,
      value,
      message:
        'Price update simulation - implement actual update in ProductService',
    };
  }

  private async deleteProducts(parameters: Record<string, any>): Promise<any> {
    const { id } = parameters;

    const product = await this.productsService.findOne(id);
    await this.productsService.remove(id);

    return {
      id,
      name: product.name,
    };
  }

  private async featuredProducts(): Promise<any> {
    const allProducts = await this.productsService.findAll();
    const featured = allProducts.filter((p: any) => p.isFeatured);
    return featured;
  }

  private async inactiveProducts(): Promise<any> {
    const allProducts = await this.productsService.findAll();
    const inactive = allProducts.filter((p: any) => !p.isActive);
    return inactive;
  }

  private async productsWithoutImages(): Promise<any> {
    const allProducts = await this.productsService.findAll();
    const withoutImages = allProducts.filter(
      (p: any) => !p.colors || p.colors.length === 0,
    );
    return withoutImages;
  }

  private async productsWithoutDescription(): Promise<any> {
    const allProducts = await this.productsService.findAll();
    const withoutDescription = allProducts.filter(
      (p: any) => !p.description || p.description.trim() === '',
    );
    return withoutDescription;
  }
}
