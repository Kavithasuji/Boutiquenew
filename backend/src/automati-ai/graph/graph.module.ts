import { Module } from '@nestjs/common';
import { GraphController } from './controllers/graph.controller';

import { GraphRepository } from './repositories/graph.repository';

import { GraphBuilderService } from './services/graph-builder.service';
import { GraphSearchService } from './services/graph-search.service';
import { GraphService } from './services/graph.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
  ],

  controllers: [
    GraphController,
  ],

  providers: [
    GraphRepository,
    GraphBuilderService,
    GraphSearchService,
    GraphService,
  ],

  exports: [
    GraphService,
    GraphBuilderService,
    GraphSearchService,
  ],
})
export class GraphModule {}