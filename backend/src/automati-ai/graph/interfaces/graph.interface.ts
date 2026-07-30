import { DatabaseGraphDto } from '../dto/graph.dto';
import { GraphPathDto } from '../dto/graph-path.dto';

export interface IGraphRepository {
  /**
   * Build the complete database graph
   * from metadata tables and relationships.
   */
  buildGraph(): Promise<DatabaseGraphDto>;

  /**
   * Find the shortest path between two tables.
   *
   * Example:
   * Customer -> Product
   */
  findPath(
    fromTable: string,
    toTable: string,
  ): Promise<GraphPathDto>;

  /**
   * Return all neighboring tables
   * directly connected to the given table.
   *
   * Example:
   * Order
   * ->
   * Customer
   * OrderItem
   */
  getNeighbors(tableName: string): Promise<string[]>;

  /**
   * Check if a table exists
   * in the metadata catalog.
   */
  tableExists(tableName: string): Promise<boolean>;
}