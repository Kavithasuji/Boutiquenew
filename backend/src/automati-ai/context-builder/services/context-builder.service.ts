import { Injectable } from '@nestjs/common';

// import { ContextBuilderResult } from '../interfaces/context-builder.interface';

import { VectorSearchService } from '../../vector-search/services/vector-search.service';

import { MetadataService } from '../../metadata/services/metadata.service';

import { GraphService } from '../../graph/services/graph.service';

import { JoinPathService } from '../../join-path/services/join-path.service';

import { BusinessGlossaryService } from '../../business-glossary/services/business-glossary.service';
import { ContextBuilderResult } from '../interfaces/context-builder.interface';
import { JoinPlanDto } from 'src/automati-ai/join-path/dto/join-plan.dto';
import { GlossarySearchResultDto } from 'src/automati-ai/business-glossary/dto/glossary-search.dto';

@Injectable()
export class ContextBuilderService {

  constructor(

    private readonly vectorSearchService: VectorSearchService,

    private readonly metadataService: MetadataService,

    private readonly graphService: GraphService,

    private readonly joinPathService: JoinPathService,

    private readonly glossaryService: BusinessGlossaryService,

  ) {}

  async build(
    question: string,
  ): Promise<ContextBuilderResult> {

    /*
     * STEP 1
     * Business Glossary
     */
    const glossary =
      await this.glossaryService.search(question);

    /*
     * STEP 2
     * Vector Search
     */
    const vectorSearch =
      await this.vectorSearchService.search({
        query: question,
        topK: 5,
      });

    /*
     * STEP 3
     * Extract table names
     */
    const tableNames =
      vectorSearch.results.map(
        (table: any) => table.tableName,
      );

    /*
     * STEP 4
     * Metadata
     */
    const metadata =
      await this.metadataService.findByTableNames(
        tableNames,
      );

    /*
     * STEP 5
     * Schema Graph
     */
    const schemaGraph =
      await this.graphService.getGraph();

    /*
     * STEP 6
     * Join Path
     */
let joinPath: JoinPlanDto | null = null;
if (tableNames.length >= 2) {
  joinPath =
    await this.joinPathService.buildJoinPlan(
      tableNames[0],
      tableNames[1],
    );
}

    /*
     * STEP 7
     * Build Prompt
     */
    const prompt =
      this.buildPrompt(
        question,
        glossary,
        metadata,
        joinPath,
      );

    /*
     * STEP 8
     * Return Context
     */
    return {

      question,

      glossary,

      vectorSearch: vectorSearch.results,

      metadata,

      schemaGraph,

      joinPath,

      prompt,

    };
  }

  /**
   * Build Prompt
   */
private buildPrompt(
  question: string,
  glossary: GlossarySearchResultDto,
  metadata: any[],
  joinPath: any,
): string {

    return `

User Question:
${question}

Business Glossary:
${JSON.stringify(glossary.matches, null, 2)}
Metadata:
${JSON.stringify(metadata, null, 2)}

Join Path:
${JSON.stringify(joinPath, null, 2)}

Generate PostgreSQL SQL only.

`;

  }

}