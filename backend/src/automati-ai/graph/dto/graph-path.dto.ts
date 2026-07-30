export interface GraphPathNodeDto {
  /**
   * MetadataTable.id
   */
  tableId: string;

  /**
   * Table name
   * Example: Customer
   */
  tableName: string;
}

export interface GraphPathEdgeDto {
  /**
   * Source table
   */
  sourceTableId: string;

  sourceTableName: string;

  /**
   * Target table
   */
  targetTableId: string;

  targetTableName: string;

  /**
   * Join columns
   */
  sourceColumn: string;

  targetColumn: string;

  /**
   * Example:
   * MANY_TO_ONE
   * ONE_TO_ONE
   * ONE_TO_MANY
   */
  relationType: string;
}

export interface GraphPathDto {
  /**
   * Requested start table
   */
  fromTable: string;

  /**
   * Requested destination table
   */
  toTable: string;

  /**
   * Was a valid path found?
   */
  found: boolean;

  /**
   * Number of tables in the path
   */
  distance: number;

  /**
   * Ordered tables from source to destination
   *
   * Example:
   * Customer
   * Order
   * OrderItem
   * Product
   */
  nodes: GraphPathNodeDto[];

  /**
   * Ordered joins
   */
  edges: GraphPathEdgeDto[];
}