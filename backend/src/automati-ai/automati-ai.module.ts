import { Module } from '@nestjs/common';

import { PrismaModule } from 'src/prisma/prisma.module';

import { MetadataController } from './metadata/controllers/metadata.controller';
import { MetadataExtractorService } from './metadata/services/metadata-extractor.service';
import { MetadataService } from './metadata/services/metadata.service';
import { MetadataRepository } from './metadata/repositories/metadata.repository';

@Module({
  imports: [
    PrismaModule,
  ],

  controllers: [
    MetadataController,
  ],

  providers: [
    MetadataService,
    MetadataExtractorService,
    MetadataRepository,
  ],

  exports: [
    MetadataService,
    MetadataRepository,
  ],
})
export class AutomatiAiModule {}