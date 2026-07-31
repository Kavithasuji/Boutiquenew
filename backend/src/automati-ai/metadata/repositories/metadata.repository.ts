import { Injectable, Logger } from '@nestjs/common';
import {
  MetadataColumn,
  MetadataRelationship,
  MetadataTable,
} from '@prisma/client';

import { PrismaService } from 'src/prisma/prisma.service';

import { MetadataSnapshotDto } from '../dto/metadata.dto';
import { IMetadataRepository } from '../interfaces/metadata.interface';

@Injectable()
export class MetadataRepository implements IMetadataRepository {
  private readonly logger = new Logger(MetadataRepository.name);

  constructor(
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Remove all existing metadata.
   * Delete children first to satisfy foreign-key constraints.
   */
  async clearMetadata(): Promise<void> {
    this.logger.log('Clearing existing metadata...');

    await this.prisma.$transaction([
      this.prisma.metadataRelationship.deleteMany(),
      this.prisma.metadataColumn.deleteMany(),
      this.prisma.metadataEmbedding.deleteMany(),
      this.prisma.metadataTable.deleteMany(),
    ]);

    this.logger.log('Metadata cleared successfully.');
  }
    /**
   * Save a complete metadata snapshot.
   */
  async saveSnapshot(
    snapshot: MetadataSnapshotDto,
  ): Promise<void> {
    this.logger.log('Saving metadata snapshot...');

    await this.prisma.$transaction(async (tx) => {
      /**
       * Clear existing metadata
       */
      await tx.metadataRelationship.deleteMany();
      await tx.metadataColumn.deleteMany();
      await tx.metadataEmbedding.deleteMany();
      await tx.metadataTable.deleteMany();

      /**
       * Map:
       * schema.table -> metadataTableId
       */
      const tableMap = new Map<string, string>();

      /**
       * Save tables
       */
      for (const table of snapshot.tables) {
        const createdTable = await tx.metadataTable.create({
          data: {
            databaseName: table.databaseName,
            schemaName: table.schemaName,
            tableName: table.tableName,
            description: table.description,
            businessDescription: table.businessDescription,
            module: table.module,
            rowCount: table.rowCount,
            tableType: table.tableType,
            isActive: table.isActive ?? true,
            lastSyncedAt: new Date(),
          },
        });

        tableMap.set(
          `${table.schemaName}.${table.tableName}`,
          createdTable.id,
        );
      }

      /**
       * Save columns
       */
      for (const column of snapshot.columns) {
        const tableId = tableMap.get(
          `${column.schemaName}.${column.tableName}`,
        );

        if (!tableId) {
          this.logger.warn(
            `Table not found for column ${column.tableName}.${column.columnName}`,
          );
          continue;
        }

        await tx.metadataColumn.create({
          data: {
            tableId,
            columnName: column.columnName,
            dataType: column.dataType,
            ordinalPosition: column.ordinalPosition,
            isNullable: column.isNullable,
            isPrimaryKey: column.isPrimaryKey,
            isForeignKey: column.isForeignKey,
            isUnique: column.isUnique,
            defaultValue: column.defaultValue,
            description: column.description,
            businessMeaning: column.businessMeaning,
          },
        });
      }

      /**
       * Save relationships
       */
      for (const relation of snapshot.relationships) {
        const sourceTableId = tableMap.get(
          `${relation.sourceSchema}.${relation.sourceTable}`,
        );

        const targetTableId = tableMap.get(
          `${relation.targetSchema}.${relation.targetTable}`,
        );

        if (!sourceTableId || !targetTableId) {
          this.logger.warn(
            `Relationship skipped: ${relation.sourceTable} -> ${relation.targetTable}`,
          );
          continue;
        }

        await tx.metadataRelationship.create({
          data: {
            sourceTableId,
            sourceColumn: relation.sourceColumn,
            targetTableId,
            targetColumn: relation.targetColumn,
            relationType: relation.relationType,
          },
        });
      }
    });

    this.logger.log('Metadata snapshot saved successfully.');
  }
    /**
   * Get all metadata tables
   */
  async getTables(): Promise<MetadataTable[]> {
    return this.prisma.metadataTable.findMany({
      orderBy: {
        tableName: 'asc',
      },
    });
  }

  /**
   * Get metadata table by name
   */
  async getTableByName(
    tableName: string,
  ): Promise<MetadataTable | null> {
    return this.prisma.metadataTable.findFirst({
      where: {
        tableName,
      },
    });
  }

  /**
   * Get all columns for a table
   */
  async getColumns(
    tableId: string,
  ): Promise<MetadataColumn[]> {
    return this.prisma.metadataColumn.findMany({
      where: {
        tableId,
      },
      orderBy: {
        ordinalPosition: 'asc',
      },
    });
  }

  /**
   * Get all table relationships
   */
  async getRelationships(): Promise<MetadataRelationship[]> {
    return this.prisma.metadataRelationship.findMany({
      include: {
        sourceTable: true,
        targetTable: true,
      },
    });
  }

  /**
   * Find metadata by table names
   */
/**
 * Find metadata by table names
 */
async findByTableNames(tableNames: string[]) {
  const tables = await this.prisma.metadataTable.findMany({
    where: {
      tableName: {
        in: tableNames,
      },
    },
    include: {
      columns: {
        orderBy: {
          ordinalPosition: 'asc',
        },
      },
    },
  });

  return tables.map((table) => ({
    tableName: table.tableName,
    description: table.description,
    columns: table.columns.map(
      (column) => column.columnName,
    ),
  }));
}
}