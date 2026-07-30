import { Injectable } from '@nestjs/common';

@Injectable()
export class JoinTemplateRepository {
  /**
   * Future:
   * Return a saved join template.
   */
  async findTemplate(
    _fromTable: string,
    _toTable: string,
  ) {
    return null;
  }

  /**
   * Future:
   * Save a generated join template.
   */
  async saveTemplate(
    _template: unknown,
  ) {
    return;
  }

  /**
   * Future:
   * Return all templates.
   */
  async findAll() {
    return [];
  }
}