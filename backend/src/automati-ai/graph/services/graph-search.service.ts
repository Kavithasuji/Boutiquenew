import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  GraphBuilderService,
  AdjacencyGraph,
  GraphConnection,
} from './graph-builder.service';

import { GraphPathDto } from '../dto/graph-path.dto';

@Injectable()
export class GraphSearchService {
  constructor(
    private readonly graphBuilder: GraphBuilderService,
  ) {}

  /**
   * Find the shortest path between two tables.
   */
  async findShortestPath(
    fromTable: string,
    toTable: string,
  ): Promise<GraphPathDto> {
    const graph = await this.graphBuilder.build();

    if (!(fromTable in graph)) {
      throw new NotFoundException(
        `Table '${fromTable}' does not exist.`,
      );
    }

    if (!(toTable in graph)) {
      throw new NotFoundException(
        `Table '${toTable}' does not exist.`,
      );
    }

    if (fromTable === toTable) {
      return {
        fromTable,
        toTable,
        found: true,
        distance: 1,
        nodes: [
          {
            tableId: '',
            tableName: fromTable,
          },
        ],
        edges: [],
      };
    }

    return this.bfs(graph, fromTable, toTable);
  }

  /**
   * Breadth-First Search
   */
  private bfs(
    graph: AdjacencyGraph,
    start: string,
    goal: string,
  ): GraphPathDto {
    const queue: string[] = [];

    const visited = new Set<string>();

    const parent = new Map<
      string,
      {
        previous: string;
        edge: GraphConnection;
      }
    >();

    queue.push(start);

    visited.add(start);

    while (queue.length > 0) {
      const current = queue.shift()!;

      if (current === goal) {
        break;
      }

      for (const neighbor of graph[current]) {
        if (visited.has(neighbor.tableName)) {
          continue;
        }

        visited.add(neighbor.tableName);

        parent.set(neighbor.tableName, {
          previous: current,
          edge: neighbor,
        });

        queue.push(neighbor.tableName);
      }
    }

    if (!visited.has(goal)) {
      return {
        fromTable: start,
        toTable: goal,
        found: false,
        distance: 0,
        nodes: [],
        edges: [],
      };
    }

    const nodes: any[] = [];

    const edges: any[] = [];

    let current = goal;

    while (current !== start) {
      const info = parent.get(current)!;

      nodes.unshift({
        tableId: '',
        tableName: current,
      });

      edges.unshift({
        sourceTableId: '',
        sourceTableName: info.previous,

        targetTableId: '',
        targetTableName: current,

        sourceColumn: info.edge.sourceColumn,
        targetColumn: info.edge.targetColumn,

        relationType: info.edge.relationType,
      });

      current = info.previous;
    }

    nodes.unshift({
      tableId: '',
      tableName: start,
    });

    return {
      fromTable: start,
      toTable: goal,
      found: true,
      distance: nodes.length,
      nodes,
      edges,
    };
  }

  /**
   * Return neighboring tables.
   */
  async getNeighbors(
    tableName: string,
  ): Promise<GraphConnection[]> {
    return this.graphBuilder.getNeighbors(tableName);
  }

  /**
   * Return every table in the graph.
   */
  async getTables(): Promise<string[]> {
    return this.graphBuilder.getTables();
  }
}