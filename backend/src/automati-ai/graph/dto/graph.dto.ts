export interface GraphNodeDto {
  tableId: string;
  tableName: string;
}

export interface GraphEdgeDto {
  sourceTableId: string;
  sourceTableName: string;

  targetTableId: string;
  targetTableName: string;

  sourceColumn: string;
  targetColumn: string;

  relationType: string;
}

export interface DatabaseGraphDto {
  nodes: GraphNodeDto[];
  edges: GraphEdgeDto[];
}