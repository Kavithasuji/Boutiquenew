import { Injectable } from '@nestjs/common';

import { VectorSearchService } from '../../vector-search/services/vector-search.service';
import { MetadataService } from '../../metadata/services/metadata.service';
import { GraphService } from '../../graph/services/graph.service';
import { JoinPathService } from '../../join-path/services/join-path.service';
import { BusinessGlossaryService } from '../../business-glossary/services/business-glossary.service';

import { ContextBuilderResult } from '../interfaces/context-builder.interface';
import { JoinPlanDto } from '../../join-path/dto/join-plan.dto';
import { GlossarySearchResultDto } from '../../business-glossary/dto/glossary-search.dto';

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
    console.log('===== CONTEXT BUILDER START =====');

    /**
     * STEP 1
     * Business Glossary
     */
    console.log('STEP 1 - Business Glossary');

    const glossary =
      await this.glossaryService.search(question);

    console.log('Glossary:', glossary.tables);

    /**
     * STEP 2
     * Vector Search
     */
    console.log('STEP 2 - Vector Search');

    const vectorSearch =
      await this.vectorSearchService.search({
        query: question,
        topK: 5,
      });

    console.log('Vector:', vectorSearch.results);

    /**
     * STEP 3
     * Merge Tables
     */
    console.log('STEP 3 - Merge Tables');

    const tableNames = [
      ...new Set([
        ...glossary.tables,
        ...vectorSearch.results,
      ]),
    ];

    console.log('Merged:', tableNames);

    /**
     * STEP 4
     * Metadata
     */
    console.log('STEP 4 - Metadata');

    const metadata =
      await this.metadataService.findByTableNames(
        tableNames,
      );

    console.log('Metadata Loaded');

    /**
     * STEP 5
     * Schema Graph
     */
    console.log('STEP 5 - Schema Graph');

    const schemaGraph =
      await this.graphService.getRelevantGraph(
        tableNames,
      );

    console.log(
      'Relationships:',
      schemaGraph.relationships,
    );

    /**
     * STEP 6
     * Join Path
     */
    // console.log('STEP 6 - Join Path');

    // let joinPath: JoinPlanDto | null = null;

    // if (tableNames.length >= 2) {
    //   joinPath =
        // await this.joinPathService.buildJoinPlan(
    //       tableNames[0],
    //       tableNames[1],
        
    //     );
    // }
let joinPath: JoinPlanDto | null = null;

if (tableNames.length > 1) {
  joinPath =
    await this.joinPathService.buildJoinPlanForTables(
      tableNames,
    );
}
    console.log('Join Path:', joinPath);

    /**
     * STEP 7
     * Prompt
     */
    console.log('STEP 7 - Prompt');

    const prompt = this.buildPrompt(
      question,
      glossary,
      metadata,
      schemaGraph,
      joinPath,
    );

    console.log('Prompt Built');

    /**
     * STEP 8
     * Response
     */
    console.log('===== CONTEXT BUILDER END =====');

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
  schemaGraph: any,
  joinPath: JoinPlanDto | null,
): string {
  const businessTables = glossary.tables
    .map((table) => `- ${table}`)
    .join('\n');

  const tableContext = metadata
    .map(
      (table) => `
Table: ${table.tableName}
Description: ${table.description}
Columns:
${table.columns.join(', ')}
`,
    )
    .join('\n');

  const relationshipContext =
    schemaGraph.relationships.length > 0
      ? schemaGraph.relationships
          .map(
            (relation) =>
              `${relation.sourceTable}.${relation.sourceColumn} -> ${relation.targetTable}.${relation.targetColumn}`,
          )
          .join('\n')
      : 'No relationships found.';

  const joinContext = joinPath
    ? joinPath.fromAndJoins
    : 'No joins required.';
return `
You are an expert PostgreSQL SQL generator.

Generate ONLY a valid PostgreSQL SELECT query.

Rules:
1. Generate SELECT statements only. Never generate INSERT, UPDATE, DELETE, ALTER, DROP, TRUNCATE, CREATE, MERGE, GRANT, REVOKE, or any other non-SELECT SQL.
2. Use ONLY the tables and columns provided below. Never invent or guess tables, columns, or relationships.
3. Every JOIN must use the provided relationships or JOIN clause. Never create your own joins or foreign keys.
4. Use the minimum number of JOINs required to answer the question. Do not join unrelated tables.
5. Quote camelCase identifiers using double quotes exactly as provided (e.g. p."categoryId", pv."productId").
6. Use consistent table aliases.
7. Before returning SQL, verify:
   - Every table exists.
   - Every column exists.
   - Every JOIN matches a provided relationship.
8. If the question cannot be answered using the provided schema, return:
   SELECT 'Unable to answer with the available schema.' AS message;
9. Return ONLY the SQL query. No explanation, markdown, or code fences.

User Question:
${question}

Relevant Business Tables:
${businessTables}

Available Tables:
${tableContext}

Relationships:
${relationshipContext}

Available JOIN clause:
${joinContext}
`.trim();}
//   return `
// You are an expert PostgreSQL SQL generator.

// Generate only valid PostgreSQL SQL.

// Rules:

// 1. Use ONLY the tables provided in the "Available Tables" section.

// 2. Use ONLY the columns listed for each table.
//    - Never invent column names.
//    - Never guess column names.
//    - Before writing SQL, verify that every referenced column exists in the provided metadata.

// 3. Use ONLY the relationships provided in the "Relationships" section.
//    - Never create your own joins.
//    - Never assume foreign keys.
//    - Every JOIN must match one of the provided relationships.

// 4. Before generating each JOIN:
//    - Verify the source table.
//    - Verify the target table.
//    - Verify the source column.
//    - Verify the target column.



// 5. Use the provided JOIN clause whenever it satisfies the user's request.
//    - Do not rewrite valid joins.
//    - Do not change join columns.
//    - Do not reverse join conditions unless logically equivalent.

// 6. Always use proper PostgreSQL syntax.

// 7. Generate the minimum number of JOINs required to answer the question.

// 8. Never join unrelated tables.

// 9. Never reference a table unless it is required to answer the user's question.

// 10. If the requested information cannot be produced using the provided schema, do not invent a solution.

// 11. Always use table aliases consistently.

// 12. Before returning the SQL, validate:
//    - Every table exists.
//    - Every column exists.
//    - Every JOIN follows a valid relationship.
//    - Every alias is defined before it is used.

// 13. Return ONLY the SQL query.
// Identifier Rules

// - PostgreSQL converts unquoted identifiers to lowercase.
// - If a table or column contains uppercase letters (camelCase), ALWAYS wrap it in double quotes.
// - Use the exact column name as provided in the metadata.
// - Never change the capitalization of table or column names.

// Examples:

// Correct:
// p."categoryId"
// pv."productId"
// o."createdAt"

// Incorrect:
// p.categoryId
// pv.productId
// o.createdAt
// Do not explain it.
// Do not use markdown.
// Do not wrap it in sql tag

// User Question:
// ${question}

// Relevant Business Tables:
// ${businessTables}

// Available Tables:
// ${tableContext}

// Relationships:
// ${relationshipContext}

// Available JOIN clause:
// ${joinContext}

// Generate PostgreSQL SQL only.
// `.trim();
// }
}