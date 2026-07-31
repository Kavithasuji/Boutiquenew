export interface GraphPathNodeDto {
  tableName: string;
}

export interface GraphPathEdgeDto {
  sourceTable: string;
  targetTable: string;
  sourceColumn: string;
  targetColumn: string;
}
export interface GraphPathDto {
  fromTable: string;
  toTable: string;
  found: boolean;
  distance: number;
  nodes: GraphPathNodeDto[];
  edges: GraphPathEdgeDto[];
}