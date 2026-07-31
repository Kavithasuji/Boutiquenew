import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { GraphService } from '../../graph/services/graph.service';

import {
  JoinPlanDto,
  JoinStepDto,
} from '../dto/join-plan.dto';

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
  if (!aliases.has(edge.targetTable)) {
    aliases.set(
      edge.targetTable,
      this.createAlias(edge.targetTable),
    );
  }

  if (!aliases.has(edge.sourceTable)) {
    aliases.set(
      edge.sourceTable,
      this.createAlias(edge.sourceTable),
    );
  }

  const sourceAlias = aliases.get(
    edge.sourceTable,
  )!;

  const targetAlias = aliases.get(
    edge.targetTable,
  )!;

  joins.push({
    fromTable: edge.sourceTable,
    toTable: edge.targetTable,
    fromColumn: edge.sourceColumn,
    toColumn: edge.targetColumn,
    alias: targetAlias,
    sql: `${joinType} JOIN "${edge.targetTable}" ${targetAlias} ON ${sourceAlias}.${edge.sourceColumn} = ${targetAlias}.${edge.targetColumn}`,
  });
}
    const fromAndJoins = [
      `FROM "${fromTable}" ${aliases.get(fromTable)}`,
      ...joins.map((j) => j.sql),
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
async buildForTables(
  tables: string[],
  joinType: 'INNER' | 'LEFT' = 'INNER',
): Promise<JoinPlanDto> {
  if (tables.length === 0) {
    throw new NotFoundException('No tables provided.');
  }

  if (tables.length === 1) {
    const alias = this.createAlias(tables[0]);

    return {
      found: true,
      fromTable: tables[0],
      toTable: tables[0],
      joinType,
      totalJoins: 0,
      joins: [],
      fromAndJoins: `FROM "${tables[0]}" ${alias}`,
    };
  }

  const rootTable = tables[0];

  const aliases = new Map<string, string>();
  aliases.set(rootTable, this.createAlias(rootTable));

  const joins: JoinStepDto[] = [];
  const addedJoins = new Set<string>();

  for (let i = 1; i < tables.length; i++) {
    const targetTable = tables[i];

    const path = await this.graphService.findPath(
      rootTable,
      targetTable,
    );

    if (!path.found) {
      continue;
    }

    for (const edge of path.edges) {
      const key = `${edge.sourceTable}->${edge.targetTable}`;

      if (addedJoins.has(key)) {
        continue;
      }

      addedJoins.add(key);

      if (!aliases.has(edge.sourceTable)) {
        aliases.set(
          edge.sourceTable,
          this.createAlias(edge.sourceTable),
        );
      }

      if (!aliases.has(edge.targetTable)) {
        aliases.set(
          edge.targetTable,
          this.createAlias(edge.targetTable),
        );
      }

      const sourceAlias = aliases.get(edge.sourceTable)!;
      const targetAlias = aliases.get(edge.targetTable)!;

      joins.push({
        fromTable: edge.sourceTable,
        toTable: edge.targetTable,
        fromColumn: edge.sourceColumn,
        toColumn: edge.targetColumn,
        alias: targetAlias,
        sql: `${joinType} JOIN "${edge.targetTable}" ${targetAlias} ON ${sourceAlias}.${edge.sourceColumn} = ${targetAlias}.${edge.targetColumn}`,
      });
    }
  }

  const fromAndJoins = [
    `FROM "${rootTable}" ${aliases.get(rootTable)}`,
    ...joins.map((j) => j.sql),
  ].join('\n');

  return {
    found: true,
    fromTable: rootTable,
    toTable: tables[tables.length - 1],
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
      .map((word) => word.charAt(0).toLowerCase())
      .join('');
  }
}