import { Injectable } from '@nestjs/common';
import { ToolAction } from '../types';

@Injectable()
export class ParameterValidator {
  validateParameters(
    action: ToolAction,
    providedParameters: Record<string, any>,
  ): { valid: boolean; missing: string[]; invalid: string[] } {
    const missing: string[] = [];
    const invalid: string[] = [];

    for (const param of action.parameters) {
      const value = providedParameters[param.name];

      // Check required parameters
      if (
        param.required &&
        (value === undefined || value === null || value === '')
      ) {
        missing.push(param.name);
        continue;
      }

      // Type validation
      if (value !== undefined && value !== null) {
        if (!this.validateType(value, param.type)) {
          invalid.push(`${param.name} (expected ${param.type})`);
        }
      }
    }

    return {
      valid: missing.length === 0 && invalid.length === 0,
      missing,
      invalid,
    };
  }

  private validateType(value: any, expectedType: string): boolean {
    switch (expectedType.toLowerCase()) {
      case 'string':
        return typeof value === 'string';
      case 'number':
        return typeof value === 'number' && !isNaN(value);
      case 'boolean':
        return typeof value === 'boolean';
      case 'array':
        return Array.isArray(value);
      case 'object':
        return typeof value === 'object' && !Array.isArray(value);
      default:
        return true;
    }
  }

  validateActionParameters(
    actionName: string,
    parameters: Record<string, any>,
  ): boolean {
    switch (actionName) {
      case 'countProducts':
        return this.validateCountProductsParams(parameters);
      case 'listProducts':
        return true; // No parameters required
      case 'searchProducts':
        return this.validateSearchProductsParams(parameters);
      case 'updatePrice':
        return this.validateUpdatePriceParams(parameters);
      case 'deleteProducts':
        return this.validateDeleteProductsParams(parameters);
      case 'featuredProducts':
        return true; // No parameters required
      case 'inactiveProducts':
        return true; // No parameters required
      case 'productsWithoutImages':
        return true; // No parameters required
      case 'productsWithoutDescription':
        return true; // No parameters required
      default:
        return false;
    }
  }

  private validateCountProductsParams(params: Record<string, any>): boolean {
    if (
      params.scope &&
      params.scope !== 'ALL' &&
      typeof params.scope !== 'string'
    ) {
      return false;
    }
    return true;
  }

  private validateSearchProductsParams(params: Record<string, any>): boolean {
    return !!(
      params.keyword &&
      typeof params.keyword === 'string' &&
      params.keyword.trim().length > 0
    );
  }

  private validateUpdatePriceParams(params: Record<string, any>): boolean {
    if (
      !params.type ||
      (params.type !== 'percentage' && params.type !== 'fixed')
    ) {
      return false;
    }
    if (params.value === undefined || typeof params.value !== 'number') {
      return false;
    }
    if (params.category && typeof params.category !== 'string') {
      return false;
    }
    return true;
  }

  private validateDeleteProductsParams(params: Record<string, any>): boolean {
    return !!(
      params.id &&
      typeof params.id === 'string' &&
      params.id.trim().length > 0
    );
  }
}
