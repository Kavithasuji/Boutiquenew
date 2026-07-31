import { Injectable } from '@nestjs/common';

import { JoinBuilderService } from './join-builder.service';

import { JoinPlanDto } from '../dto/join-plan.dto';

@Injectable()
export class JoinPathService {
  constructor(
    private readonly joinBuilder: JoinBuilderService,
  ) {}

  /**
   * Build a SQL join plan between two tables.
   */
  async buildJoinPlan(
    fromTable: string,
    toTable: string,
    joinType: 'INNER' | 'LEFT' = 'INNER',
  ): Promise<JoinPlanDto> {
    return this.joinBuilder.build(
      fromTable,
      toTable,
      joinType,
    );
  }
  async buildJoinPlanForTables(
    tables: string[],
): Promise<JoinPlanDto> {

    return this.joinBuilder.buildForTables(
        tables,
    );
}

  /**
   * Build an INNER JOIN plan.
   */
  async buildInnerJoin(
    fromTable: string,
    toTable: string,
  ): Promise<JoinPlanDto> {
    return this.joinBuilder.build(
      fromTable,
      toTable,
      'INNER',
    );
  }

  /**
   * Build a LEFT JOIN plan.
   */
  async buildLeftJoin(
    fromTable: string,
    toTable: string,
  ): Promise<JoinPlanDto> {
    return this.joinBuilder.build(
      fromTable,
      toTable,
      'LEFT',
    );
  }

  /**
   * Health check.
   */
  async health() {
    return {
      status: 'ok',
      service: 'JoinPathService',
    };
  }
}