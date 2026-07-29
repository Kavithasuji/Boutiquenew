import { Injectable } from '@nestjs/common';

@Injectable()
export class ResponseBuilder {
  buildResponse(action: string, data: any): string {
    switch (action) {
      case 'countProducts':
        return this.buildCountProductsResponse(data);
      case 'listProducts':
        return this.buildListProductsResponse(data);
      case 'searchProducts':
        return this.buildSearchProductsResponse(data);
      case 'updatePrice':
        return this.buildUpdatePriceResponse(data);
      case 'deleteProducts':
        return this.buildDeleteProductsResponse(data);
      case 'featuredProducts':
        return this.buildFeaturedProductsResponse(data);
      case 'inactiveProducts':
        return this.buildInactiveProductsResponse(data);
      case 'productsWithoutImages':
        return this.buildProductsWithoutImagesResponse(data);
      case 'productsWithoutDescription':
        return this.buildProductsWithoutDescriptionResponse(data);
      default:
        return 'Action completed successfully.';
    }
  }

  private buildCountProductsResponse(data: any): string {
    if (data.scope === 'ALL') {
      return `You currently have ${data.count} products.`;
    } else {
      return `You currently have ${data.count} products in the ${data.scope} category.`;
    }
  }

  private buildListProductsResponse(data: any): string {
    if (!data || data.length === 0) {
      return 'No products found.';
    }

    const count = data.length;
    const productNames = data
      .slice(0, 5)
      .map((p: any) => p.name)
      .join(', ');
    const more = count > 5 ? ` and ${count - 5} more` : '';

    return `Found ${count} products: ${productNames}${more}.`;
  }

  private buildSearchProductsResponse(data: any): string {
    if (!data || data.length === 0) {
      return 'No products found matching your search.';
    }

    const count = data.length;
    const productNames = data
      .slice(0, 5)
      .map((p: any) => p.name)
      .join(', ');
    const more = count > 5 ? ` and ${count - 5} more` : '';

    return `Found ${count} products matching your search: ${productNames}${more}.`;
  }

  private buildUpdatePriceResponse(data: any): string {
    if (data.category) {
      if (data.type === 'percentage') {
        return `Successfully updated prices for ${data.updatedCount} products in the ${data.category} category by ${data.value}%.`;
      } else {
        return `Successfully updated prices for ${data.updatedCount} products in the ${data.category} category by ₹${data.value}.`;
      }
    } else {
      if (data.type === 'percentage') {
        return `Successfully updated prices for ${data.updatedCount} products by ${data.value}%.`;
      } else {
        return `Successfully updated prices for ${data.updatedCount} products by ₹${data.value}.`;
      }
    }
  }

  private buildDeleteProductsResponse(data: any): string {
    return `Product "${data.name}" has been deleted successfully.`;
  }

  private buildFeaturedProductsResponse(data: any): string {
    if (!data || data.length === 0) {
      return 'No featured products found.';
    }

    const count = data.length;
    const productNames = data
      .slice(0, 5)
      .map((p: any) => p.name)
      .join(', ');
    const more = count > 5 ? ` and ${count - 5} more` : '';

    return `Found ${count} featured products: ${productNames}${more}.`;
  }

  private buildInactiveProductsResponse(data: any): string {
    if (!data || data.length === 0) {
      return 'No inactive products found.';
    }

    const count = data.length;
    const productNames = data
      .slice(0, 5)
      .map((p: any) => p.name)
      .join(', ');
    const more = count > 5 ? ` and ${count - 5} more` : '';

    return `Found ${count} inactive products: ${productNames}${more}.`;
  }

  private buildProductsWithoutImagesResponse(data: any): string {
    if (!data || data.length === 0) {
      return 'All products have images.';
    }

    const count = data.length;
    const productNames = data
      .slice(0, 5)
      .map((p: any) => p.name)
      .join(', ');
    const more = count > 5 ? ` and ${count - 5} more` : '';

    return `Found ${count} products without images: ${productNames}${more}.`;
  }

  private buildProductsWithoutDescriptionResponse(data: any): string {
    if (!data || data.length === 0) {
      return 'All products have descriptions.';
    }

    const count = data.length;
    const productNames = data
      .slice(0, 5)
      .map((p: any) => p.name)
      .join(', ');
    const more = count > 5 ? ` and ${count - 5} more` : '';

    return `Found ${count} products without descriptions: ${productNames}${more}.`;
  }

  buildErrorResponse(error: string): string {
    return `Sorry, I encountered an error: ${error}`;
  }

  buildQuestionResponse(question: string): string {
    return question;
  }
}
