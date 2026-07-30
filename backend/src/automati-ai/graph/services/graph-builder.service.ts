import { Injectable } from '@nestjs/common';

import { GraphRepository } from '../repositories/graph.repository';

import {
  DatabaseGraphDto,
  GraphEdgeDto,
} from '../dto/graph.dto';

export interface GraphConnection {
  tableName: string;
  sourceColumn: string;
  targetColumn: string;
  relationType: string;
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
   * Build adjacency list from metadata graph.
   */
  private createAdjacencyGraph(
    graph: DatabaseGraphDto,
  ): AdjacencyGraph {
    const adjacency: AdjacencyGraph = {};

    /**
     * Create empty node list
     */
    for (const node of graph.nodes) {
      adjacency[node.tableName] = [];
    }

    /**
     * Add relationships
     */
    for (const edge of graph.edges) {
      this.addConnection(adjacency, edge);
    }

    return adjacency;
  }

  /**
   * Add one relationship in both directions.
   *
   * Customer <------ Order
   *
   * becomes
   *
   * Customer -> Order
   * Order -> Customer
   */
  private addConnection(
    graph: AdjacencyGraph,
    edge: GraphEdgeDto,
  ): void {
    /**
     * Source → Target
     */
    graph[edge.sourceTableName].push({
      tableName: edge.targetTableName,
      sourceColumn: edge.sourceColumn,
      targetColumn: edge.targetColumn,
      relationType: edge.relationType,
    });

    /**
     * Target → Source
     */
    graph[edge.targetTableName].push({
      tableName: edge.sourceTableName,
      sourceColumn: edge.targetColumn,
      targetColumn: edge.sourceColumn,
      relationType: edge.relationType,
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