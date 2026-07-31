import { Injectable } from '@nestjs/common';

import { GraphRepository } from '../repositories/graph.repository';
import { GraphBuilderService } from './graph-builder.service';
import { GraphSearchService } from './graph-search.service';

import { DatabaseGraphDto } from '../dto/graph.dto';
import { GraphPathDto } from '../dto/graph-path.dto';

@Injectable()
export class GraphService {
  constructor(
    private readonly repository: GraphRepository,
    private readonly graphBuilder: GraphBuilderService,
    private readonly graphSearch: GraphSearchService,
  ) {}

  /**
   * Return the complete graph.
   */
  async getGraph(): Promise<DatabaseGraphDto> {
    return this.repository.buildGraph();
  }

  /**
   * Return only the relationships between the selected tables.
   */
  async getRelevantGraph(
    selectedTables: string[],
  ): Promise<DatabaseGraphDto> {
    const graph = await this.repository.buildGraph();

    const selected = new Set(selectedTables);

    const relationships = graph.relationships.filter(
      (relationship) =>
        selected.has(relationship.sourceTable) &&
        selected.has(relationship.targetTable),
    );

    return {
      relationships,
    };
  }

  /**
   * Build the in-memory adjacency graph.
   */
  async buildGraph() {
    return this.graphBuilder.build();
  }

  /**
   * Find the shortest join path.
   */
  async findPath(
    fromTable: string,
    toTable: string,
  ): Promise<GraphPathDto> {
    return this.graphSearch.findShortestPath(
      fromTable,
      toTable,
    );
  }

  /**
   * Return neighboring tables.
   */
  async getNeighbors(tableName: string) {
    return this.graphSearch.getNeighbors(tableName);
  }

  /**
   * Return all table names.
   */
  async getTables(): Promise<string[]> {
    return this.graphSearch.getTables();
  }

  /**
   * Check if a table exists.
   */
  async tableExists(
    tableName: string,
  ): Promise<boolean> {
    return this.repository.tableExists(tableName);
  }

  /**
   * Graph statistics.
   */
  async getStatistics() {
    const graph = await this.repository.buildGraph();

    return {
      totalRelationships: graph.relationships.length,
    };
  }

  /**
   * Health check.
   */
  async health() {
    const stats = await this.getStatistics();

    return {
      status: 'ok',
      graphLoaded: true,
      ...stats,
    };
  }
}