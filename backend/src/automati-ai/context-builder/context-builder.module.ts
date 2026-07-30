import { Module } from '@nestjs/common';


import { MetadataModule } from '../metadata/metadata.module';
import { GraphModule } from '../graph/graph.module';
import { JoinPathModule } from '../join-path/join-path.module';
import { BusinessGlossaryModule } from '../business-glossary/business-glossary.module';
import { VectorSearchModule } from '../vector-search/vector-search.module';

// import { ContextBuilderController } from './controllers/context-builder.controller';
import { ContextBuilderService } from './services/context-builder.service';
import { ContextBuilderController } from './controllers/context-builder.controller';
// import { ContextBuilderController } from './ontext-builder.controller';

@Module({
  imports: [
    MetadataModule,
    GraphModule,
    JoinPathModule,
    BusinessGlossaryModule,
    VectorSearchModule,
  ],

  controllers: [
    ContextBuilderController,
  ],

  providers: [
    ContextBuilderService,
  ],

  exports: [
    ContextBuilderService,
  ],
})
export class ContextBuilderModule {}