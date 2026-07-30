export interface SearchEmbedding {
  id: string;

  tableName: string;

  columnName?: string | null;

  content: string;

  embedding: number[];
}

export interface SearchResult {
  id: string;

  tableName: string;

  columnName?: string | null;

  content: string;

  similarity: number;
}

export interface VectorSearchOptions {
  query: string;

  topK: number;
}