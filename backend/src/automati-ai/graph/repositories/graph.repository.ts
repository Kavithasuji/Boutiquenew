import { Injectable } from '@nestjs/common';

// import { PrismaService } from '../../prisma/prisma.service';

import { DatabaseGraphDto } from '../dto/graph.dto';
import { IGraphRepository } from '../interfaces/graph.interface';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class GraphRepository implements IGraphRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Load the complete database graph from metadata.
   */
  async buildGraph(): Promise<DatabaseGraphDto> {
    const [tables, relationships] = await Promise.all([
      this.prisma.metadataTable.findMany({
        where: {
          isActive: true,
        },
        orderBy: {
          tableName: 'asc',
        },
      }),

      this.prisma.metadataRelationship.findMany({
        include: {
          sourceTable: true,
          targetTable: true,
        },
      }),
    ]);

    return {
      nodes: tables.map((table) => ({
        tableId: table.id,
        tableName: table.tableName,
      })),

      edges: relationships.map((relation) => ({
        sourceTableId: relation.sourceTableId,
        sourceTableName: relation.sourceTable.tableName,

        targetTableId: relation.targetTableId,
        targetTableName: relation.targetTable.tableName,

        sourceColumn: relation.sourceColumn,
        targetColumn: relation.targetColumn,

        relationType: relation.relationType,
      })),
    };
  }

  /**
   * Return all tables directly connected to the given table.
   */
  async getNeighbors(tableName: string): Promise<string[]> {
    const table = await this.prisma.metadataTable.findFirst({
      where: {
        tableName,
        isActive: true,
      },
    });

    if (!table) {
      return [];
    }

    const relations = await this.prisma.metadataRelationship.findMany({
      where: {
        OR: [
          {
            sourceTableId: table.id,
          },
          {
            targetTableId: table.id,
          },
        ],
      },

      include: {
        sourceTable: true,
        targetTable: true,
      },
    });

    const neighbors = new Set<string>();

    for (const relation of relations) {
      if (relation.sourceTableId === table.id) {
        neighbors.add(relation.targetTable.tableName);
      }

      if (relation.targetTableId === table.id) {
        neighbors.add(relation.sourceTable.tableName);
      }
    }

    return [...neighbors];
  }

  /**
   * Check whether a metadata table exists.
   */
  async tableExists(tableName: string): Promise<boolean> {
    const count = await this.prisma.metadataTable.count({
      where: {
        tableName,
        isActive: true,
      },
    });

    return count > 0;
  }

  /**
   * Placeholder.
   *
   * Path searching belongs in GraphSearchService
   * (Breadth-First Search), not inside the repository.
   */
  async findPath(): Promise<any> {
    throw new Error(
      'findPath() is implemented in GraphSearchService.',
    );
  }
}