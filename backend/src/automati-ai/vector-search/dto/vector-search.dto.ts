export interface VectorSearchResultDto {
  id: string;

  tableName: string;

  columnName?: string;

  content: string;

  similarity: number;
}

export interface VectorSearchDto {
  query: string;

  totalResults: number;

  results: VectorSearchResultDto[];
}