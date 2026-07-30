import { Module } from '@nestjs/common';

import { GraphModule } from '../graph/graph.module';

import { JoinPathController } from './controllers/join-path.controller';

import { JoinBuilderService } from './services/join-builder.service';
import { JoinPathService } from './services/join-path.service';

import { JoinTemplateRepository } from './repositories/join-template.repository';

@Module({
  imports: [
    GraphModule,
  ],

  controllers: [
    JoinPathController,
  ],

  providers: [
    JoinBuilderService,
    JoinPathService,
    JoinTemplateRepository,
  ],

  exports: [
    JoinBuilderService,
    JoinPathService,
  ],
})
export class JoinPathModule {}