import { GlossaryTermDto } from '../dto/glossary.dto';

export interface IBusinessGlossaryRepository {
  findAll(): Promise<GlossaryTermDto[]>;

  findByTerm(
    term: string,
  ): Promise<GlossaryTermDto | null>;
}