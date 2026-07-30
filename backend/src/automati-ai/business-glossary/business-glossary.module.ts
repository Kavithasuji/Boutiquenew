import { Module } from '@nestjs/common';


import { BusinessGlossaryController } from './controllers/business-glossary.controller';

import { BusinessGlossaryRepository } from './repositories/business-glossary.repository';

import { BusinessGlossaryService } from './services/business-glossary.service';
import { GlossaryBuilderService } from './services/glossary-builder.service';
import { GlossarySearchService } from './services/glossary-search.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
  ],

  controllers: [
    BusinessGlossaryController,
  ],

  providers: [
    BusinessGlossaryRepository,
    GlossaryBuilderService,
    GlossarySearchService,
    BusinessGlossaryService,
  ],

  exports: [
    BusinessGlossaryService,
    GlossaryBuilderService,
    GlossarySearchService,
  ],
})
export class BusinessGlossaryModule {}