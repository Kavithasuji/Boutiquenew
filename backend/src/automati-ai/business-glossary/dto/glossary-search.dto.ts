import { GlossaryTermDto } from './glossary.dto';

export interface GlossarySearchResultDto {
  found: boolean;

  query: string;

  matches: GlossaryTermDto[];
}