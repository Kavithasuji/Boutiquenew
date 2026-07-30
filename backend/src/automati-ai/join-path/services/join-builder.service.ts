import { Injectable, NotFoundException } from '@nestjs/common';

import { GraphService } from '../../graph/services/graph.service';

import { JoinPlanDto, JoinStepDto } from '../dto/join-plan.dto';

@Injectable()
export class JoinBuilderService {
  constructor(
    private readonly graphService: GraphService,
  ) {}

  /**
   * Build SQL join plan between two tables.
   */
  async build(
    fromTable: string,
    toTable: string,
    joinType: 'INNER' | 'LEFT' = 'INNER',
  ): Promise<JoinPlanDto> {
    const path = await this.graphService.findPath(
      fromTable,
      toTable,
    );

    if (!path.found) {
      throw new NotFoundException(
        `No join path found between '${fromTable}' and '${toTable}'.`,
      );
    }

    const joins: JoinStepDto[] = [];

    const aliases = new Map<string, string>();

    aliases.set(
      fromTable,
      this.createAlias(fromTable),
    );

    for (const edge of path.edges) {
      if (!aliases.has(edge.targetTableName)) {
        aliases.set(
          edge.targetTableName,
          this.createAlias(edge.targetTableName),
        );
      }

      const sourceAlias = aliases.get(
        edge.sourceTableName,
      )!;

      const targetAlias = aliases.get(
        edge.targetTableName,
      )!;

      joins.push({
        fromTable: edge.sourceTableName,
        toTable: edge.targetTableName,
        fromColumn: edge.sourceColumn,
        toColumn: edge.targetColumn,
        relationType: edge.relationType,
        alias: targetAlias,
        sql: `${joinType} JOIN "${edge.targetTableName}" ${targetAlias} ON ${sourceAlias}.${edge.sourceColumn} = ${targetAlias}.${edge.targetColumn}`,
      });
    }

    const fromAlias = aliases.get(fromTable)!;

   const fromAndJoins = [
  `FROM "${fromTable}" ${aliases.get(fromTable)}`,
  ...joins.map(j => j.sql),
].join('\n');
  return {
  found: true,
  fromTable,
  toTable,
  joinType,
  totalJoins: joins.length,
  joins,
  fromAndJoins,
};
  }

  /**
   * Generate table alias.
   *
   * User -> u
   * Product -> p
   * ProductVariant -> pv
   * OrderItem -> oi
   */
  private createAlias(
    tableName: string,
  ): string {
    const words = tableName.match(/[A-Z][a-z]*/g);

    if (!words || words.length === 0) {
      return tableName.charAt(0).toLowerCase();
    }

    return words
      .map(word => word.charAt(0).toLowerCase())
      .join('');
  }
}