import { Injectable } from '@nestjs/common';

import { GraphRepository } from '../repositories/graph.repository';

import {
  DatabaseGraphDto,
  GraphRelationshipDto,
} from '../dto/graph.dto';

export interface GraphConnection {
  tableName: string;
  sourceColumn: string;
  targetColumn: string;
}

export interface AdjacencyGraph {
  [tableName: string]: GraphConnection[];
}

@Injectable()
export class GraphBuilderService {
  constructor(
    private readonly graphRepository: GraphRepository,
  ) {}

  /**
   * Build the complete adjacency graph.
   */
  async build(): Promise<AdjacencyGraph> {
    const graph = await this.graphRepository.buildGraph();

    return this.createAdjacencyGraph(graph);
  }

  /**
   * Build adjacency list from relationships.
   */
  private createAdjacencyGraph(
    graph: DatabaseGraphDto,
  ): AdjacencyGraph {
    const adjacency: AdjacencyGraph = {};

    for (const relation of graph.relationships) {
      if (!adjacency[relation.sourceTable]) {
        adjacency[relation.sourceTable] = [];
      }

      if (!adjacency[relation.targetTable]) {
        adjacency[relation.targetTable] = [];
      }

      this.addConnection(adjacency, relation);
    }

    return adjacency;
  }

  /**
   * Add one relationship in both directions.
   */
  private addConnection(
    graph: AdjacencyGraph,
    relation: GraphRelationshipDto,
  ): void {
    graph[relation.sourceTable].push({
      tableName: relation.targetTable,
      sourceColumn: relation.sourceColumn,
      targetColumn: relation.targetColumn,
    });

    graph[relation.targetTable].push({
      tableName: relation.sourceTable,
      sourceColumn: relation.targetColumn,
      targetColumn: relation.sourceColumn,
    });
  }

  /**
   * Build graph and return one table's neighbors.
   */
  async getNeighbors(
    tableName: string,
  ): Promise<GraphConnection[]> {
    const graph = await this.build();

    return graph[tableName] ?? [];
  }

  /**
   * Check if a table exists in the graph.
   */
  async hasTable(
    tableName: string,
  ): Promise<boolean> {
    const graph = await this.build();

    return tableName in graph;
  }

  /**
   * Return all table names.
   */
  async getTables(): Promise<string[]> {
    const graph = await this.build();

    return Object.keys(graph);
  }
}