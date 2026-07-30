import { Injectable, Logger } from '@nestjs/common';

import {
  MetadataSyncDto,
  MetadataSyncResponseDto,
} from '../dto/metadata.dto';

import { MetadataExtractorService } from './metadata-extractor.service';
import { MetadataRepository } from '../repositories/metadata.repository';

@Injectable()
export class MetadataService {
  private readonly logger = new Logger(MetadataService.name);

  constructor(
    private readonly extractor: MetadataExtractorService,
    private readonly repository: MetadataRepository,
  ) {}
    /**
   * Synchronize database metadata
   */
  async sync(
    _dto?: MetadataSyncDto,
  ): Promise<MetadataSyncResponseDto> {
    this.logger.log('Starting metadata synchronization...');

    /**
     * Extract metadata from PostgreSQL
     */
    const snapshot = await this.extractor.extract();

    /**
     * Save metadata
     */
    await this.repository.saveSnapshot(snapshot);

    this.logger.log('Metadata synchronization completed.');

    return {
      success: true,
      totalTables: snapshot.tables.length,
      totalColumns: snapshot.columns.length,
      totalRelationships: snapshot.relationships.length,
      message: 'Metadata synchronized successfully.',
    };
  }  async getTables() {
    return this.repository.getTables();
  }

  async getTable(tableName: string) {
    return this.repository.getTableByName(tableName);
  }

  async getColumns(tableId: string) {
    return this.repository.getColumns(tableId);
  }

  async getRelationships() {
    return this.repository.getRelationships();
  }

  /**
   * Find metadata by table names
   */
  async findByTableNames(tableNames: string[]) {
    return this.repository.findByTableNames(tableNames);
  }
}