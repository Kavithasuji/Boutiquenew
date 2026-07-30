import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';

import { JoinPathService } from '../services/join-path.service';

@Controller('join-path')
export class JoinPathController {
  constructor(
    private readonly joinPathService: JoinPathService,
  ) {}

  /**
   * Build a join plan.
   *
   * Example:
   * GET /join-path?from=User&to=Product
   */
  @Get()
  async buildJoinPlan(
    @Query('from') fromTable: string,
    @Query('to') toTable: string,
    @Query('joinType') joinType?: 'INNER' | 'LEFT',
  ) {
    return this.joinPathService.buildJoinPlan(
      fromTable,
      toTable,
      joinType ?? 'INNER',
    );
  }

  /**
   * Build an INNER JOIN plan.
   *
   * Example:
   * GET /join-path/inner?from=User&to=Product
   */
  @Get('inner')
  async buildInnerJoin(
    @Query('from') fromTable: string,
    @Query('to') toTable: string,
  ) {
    return this.joinPathService.buildInnerJoin(
      fromTable,
      toTable,
    );
  }

  /**
   * Build a LEFT JOIN plan.
   *
   * Example:
   * GET /join-path/left?from=User&to=Product
   */
  @Get('left')
  async buildLeftJoin(
    @Query('from') fromTable: string,
    @Query('to') toTable: string,
  ) {
    return this.joinPathService.buildLeftJoin(
      fromTable,
      toTable,
    );
  }

  /**
   * Health Check.
   */
  @Get('health')
  async health() {
    return this.joinPathService.health();
  }
}