import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

import {
  CreateMetadataColumnDto,
  CreateMetadataRelationshipDto,
  CreateMetadataTableDto,
  MetadataSnapshotDto,
} from '../dto/metadata.dto';

@Injectable()
export class MetadataExtractorService {
  private readonly logger = new Logger(
    MetadataExtractorService.name,
  );

  /**
   * Tables that should never be included
   * in AI metadata.
   */
  private readonly ignoredTables = [
    '_prisma_migrations',
    'metadata_table',
    'metadata_column',
    'metadata_relationship',
    'metadata_embedding',
  ];

  constructor(
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Extract complete metadata snapshot
   */
  async extract(): Promise<MetadataSnapshotDto> {
    this.logger.log('Starting metadata extraction...');

    const tables = await this.extractTables();
    const columns = await this.extractColumns();
    const relationships =
      await this.extractRelationships();

    this.logger.log(
      'Metadata extraction completed.',
    );

    return {
      tables,
      columns,
      relationships,
    };
  }

  /**
   * Extract all business tables
   */
  private async extractTables(): Promise<
    CreateMetadataTableDto[]
  > {
    this.logger.log('Extracting tables...');

    const tables = await this.prisma.$queryRaw<
      Array<{
        database_name: string;
        schema_name: string;
        table_name: string;
        table_type: string;
      }>
    >`
      SELECT
          current_database() AS database_name,
          table_schema AS schema_name,
          table_name,
          table_type
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `;

    const filteredTables = tables.filter(
      (table) =>
        !this.ignoredTables.includes(
          table.table_name,
        ),
    );

    return filteredTables.map(
      (table): CreateMetadataTableDto => ({
        databaseName: table.database_name,
        schemaName: table.schema_name,
        tableName: table.table_name,
        tableType: table.table_type,
        isActive: true,
        lastSyncedAt: new Date(),
      }),
    );
  }

  /**
   * Extract all table columns
   */
  private async extractColumns(): Promise<
    CreateMetadataColumnDto[]
  > {
    this.logger.log('Extracting columns...');

    const columns = await this.prisma.$queryRaw<
      Array<{
        schema_name: string;
        table_name: string;
        column_name: string;
        data_type: string;
        ordinal_position: number;
        is_nullable: string;
        column_default: string | null;
        is_primary_key: boolean;
        is_foreign_key: boolean;
        is_unique: boolean;
      }>
    >`
      SELECT
          c.table_schema AS schema_name,
          c.table_name,
          c.column_name,
          c.data_type,
          c.ordinal_position,
          c.is_nullable,
          c.column_default,

          EXISTS (
              SELECT 1
              FROM information_schema.table_constraints tc
              JOIN information_schema.key_column_usage kcu
                ON tc.constraint_name = kcu.constraint_name
               AND tc.table_schema = kcu.table_schema
              WHERE tc.constraint_type = 'PRIMARY KEY'
                AND tc.table_schema = c.table_schema
                AND tc.table_name = c.table_name
                AND kcu.column_name = c.column_name
          ) AS is_primary_key,

          EXISTS (
              SELECT 1
              FROM information_schema.table_constraints tc
              JOIN information_schema.key_column_usage kcu
                ON tc.constraint_name = kcu.constraint_name
               AND tc.table_schema = kcu.table_schema
              WHERE tc.constraint_type = 'FOREIGN KEY'
                AND tc.table_schema = c.table_schema
                AND tc.table_name = c.table_name
                AND kcu.column_name = c.column_name
          ) AS is_foreign_key,

          EXISTS (
              SELECT 1
              FROM information_schema.table_constraints tc
              JOIN information_schema.key_column_usage kcu
                ON tc.constraint_name = kcu.constraint_name
               AND tc.table_schema = kcu.table_schema
              WHERE tc.constraint_type = 'UNIQUE'
                AND tc.table_schema = c.table_schema
                AND tc.table_name = c.table_name
                AND kcu.column_name = c.column_name
          ) AS is_unique

      FROM information_schema.columns c
      WHERE c.table_schema = 'public'
      ORDER BY
          c.table_name,
          c.ordinal_position;
    `;

    const filteredColumns = columns.filter(
      (column) =>
        !this.ignoredTables.includes(
          column.table_name,
        ),
    );

    return filteredColumns.map((column) => ({
      schemaName: column.schema_name,
      tableName: column.table_name,
      columnName: column.column_name,
      dataType: column.data_type,
      ordinalPosition: column.ordinal_position,
      isNullable:
        column.is_nullable === 'YES',
      isPrimaryKey: column.is_primary_key,
      isForeignKey: column.is_foreign_key,
      isUnique: column.is_unique,
      defaultValue:
        column.column_default ?? undefined,
      description: undefined,
      businessMeaning: undefined,
    }));
  }

  /**
   * Extract all foreign-key relationships
   */
  private async extractRelationships(): Promise<
    CreateMetadataRelationshipDto[]
  > {
    this.logger.log(
      'Extracting relationships...',
    );

    const relationships =
      await this.prisma.$queryRaw<
        Array<{
          source_schema: string;
          source_table: string;
          source_column: string;
          target_schema: string;
          target_table: string;
          target_column: string;
        }>
      >`
      SELECT
          kcu.table_schema AS source_schema,
          kcu.table_name AS source_table,
          kcu.column_name AS source_column,

          ccu.table_schema AS target_schema,
          ccu.table_name AS target_table,
          ccu.column_name AS target_column

      FROM information_schema.table_constraints tc

      JOIN information_schema.key_column_usage kcu
        ON tc.constraint_name = kcu.constraint_name
       AND tc.table_schema = kcu.table_schema

      JOIN information_schema.constraint_column_usage ccu
        ON tc.constraint_name = ccu.constraint_name
       AND tc.table_schema = ccu.table_schema

      WHERE tc.constraint_type = 'FOREIGN KEY'

      ORDER BY
          kcu.table_name,
          kcu.column_name;
    `;

    const filteredRelationships =
      relationships.filter(
        (relation) =>
          !this.ignoredTables.includes(
            relation.source_table,
          ) &&
          !this.ignoredTables.includes(
            relation.target_table,
          ),
      );

    return filteredRelationships.map(
      (relation) => ({
        sourceSchema: relation.source_schema,
        sourceTable: relation.source_table,
        sourceColumn: relation.source_column,

        targetSchema: relation.target_schema,
        targetTable: relation.target_table,
        targetColumn: relation.target_column,

        relationType: 'MANY_TO_ONE',
      }),
    );
  }
}