export interface GlossaryTermDto {
  id: string;

  term: string;

  description: string;

  sqlMeaning: string;

  example?: string;

  relatedTables?: string[];

  relatedColumns?: string[];

  priority: number;
}