import {
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';

import { MetadataService } from '../services/metadata.service';
import { MetadataSyncDto } from '../dto/metadata.dto';

@Controller('automati-ai/metadata')
export class MetadataController {
  constructor(
    private readonly metadataService: MetadataService,
  ) {}

  /**
   * Synchronize metadata from PostgreSQL
   *
   * POST /automati-ai/metadata/sync
   */
  @Post('sync')
  async sync(@Body() dto: MetadataSyncDto) {
    return this.metadataService.sync(dto);
  }

  /**
   * Get all metadata tables
   *
   * GET /automati-ai/metadata/tables
   */
  @Get('tables')
  async getTables() {
    return this.metadataService.getTables();
  }

  /**
   * Get metadata for a single table
   *
   * GET /automati-ai/metadata/table/:tableName
   */
  @Get('table/:tableName')
  async getTable(
    @Param('tableName') tableName: string,
  ) {
    return this.metadataService.getTable(tableName);
  }

  /**
   * Get all columns for a table
   *
   * GET /automati-ai/metadata/table/:tableId/columns
   */
  @Get('table/:tableId/columns')
  async getColumns(
    @Param('tableId') tableId: string,
  ) {
    return this.metadataService.getColumns(tableId);
  }

  /**
   * Get all table relationships
   *
   * GET /automati-ai/metadata/relationships
   */
  @Get('relationships')
  async getRelationships() {
    return this.metadataService.getRelationships();
  }
}