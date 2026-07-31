export interface GraphRelationshipDto {
  sourceTable: string;
  targetTable: string;
  sourceColumn: string;
  targetColumn: string;
}

export interface DatabaseGraphDto {
  relationships: GraphRelationshipDto[];
}