import {
  MetadataColumn,
  MetadataRelationship,
  MetadataTable,
} from '@prisma/client';
import { MetadataSnapshotDto } from '../dto/metadata.dto';

export interface IMetadataRepository {
  /**
   * Remove all existing metadata
   */
  clearMetadata(): Promise<void>;

  /**
   * Save a complete metadata snapshot
   */
  saveSnapshot(snapshot: MetadataSnapshotDto): Promise<void>;

  /**
   * Get all metadata tables
   */
  getTables(): Promise<MetadataTable[]>;

  /**
   * Get metadata for a specific table
   */
  getTableByName(tableName: string): Promise<MetadataTable | null>;

  /**
   * Get columns for a table
   */
  getColumns(tableId: string): Promise<MetadataColumn[]>;

  /**
   * Get all relationships
   */
  getRelationships(): Promise<MetadataRelationship[]>;
}