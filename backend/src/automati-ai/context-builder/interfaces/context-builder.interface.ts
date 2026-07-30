import { GlossarySearchResultDto } from "src/automati-ai/business-glossary/dto/glossary-search.dto";

export interface ContextBuilderResult {
  question: string;

  glossary: GlossarySearchResultDto;

  vectorSearch: any[];

  metadata: any[];

  schemaGraph: any;

  joinPath: any;

  prompt: string;
}