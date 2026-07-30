import {
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';

import { GraphService } from '../services/graph.service';

@Controller('graph')
export class GraphController {
  constructor(
    private readonly graphService: GraphService,
  ) {}

  /**
   * GET /graph
   *
   * Returns the complete database graph.
   */
  @Get()
  async getGraph() {
    return this.graphService.getGraph();
  }

  /**
   * GET /graph/build
   *
   * Returns the in-memory adjacency graph.
   */
  @Get('build')
  async buildGraph() {
    return this.graphService.buildGraph();
  }

  /**
   * GET /graph/tables
   *
   * Returns all table names.
   */
  @Get('tables')
  async getTables() {
    return this.graphService.getTables();
  }

  /**
   * GET /graph/neighbors/:table
   *
   * Returns directly related tables.
   */
  @Get('neighbors/:table')
  async getNeighbors(
    @Param('table') table: string,
  ) {
    return this.graphService.getNeighbors(table);
  }

  /**
   * GET /graph/path?from=Customer&to=Product
   *
   * Returns the shortest join path.
   */
  @Get('path')
  async findPath(
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.graphService.findPath(
      from,
      to,
    );
  }

  /**
   * GET /graph/statistics
   *
   * Returns graph statistics.
   */
  @Get('statistics')
  async getStatistics() {
    return this.graphService.getStatistics();
  }

  /**
   * GET /graph/health
   *
   * Module health check.
   */
  @Get('health')
  async health() {
    return this.graphService.health();
  }
}