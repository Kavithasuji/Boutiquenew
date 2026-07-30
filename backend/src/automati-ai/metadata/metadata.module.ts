
import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { MetadataController } from './controllers/metadata.controller';
import { MetadataExtractorService } from './services/metadata-extractor.service';
import { MetadataService } from './services/metadata.service';
import { MetadataRepository } from './repositories/metadata.repository';

@Module({
  imports: [PrismaModule],
  controllers: [MetadataController],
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
export class MetadataModule {}
