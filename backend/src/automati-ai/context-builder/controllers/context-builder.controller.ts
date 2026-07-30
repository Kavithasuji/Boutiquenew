import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';
import { ContextBuilderService } from '../services/context-builder.service';
import { BuildContextRequestDto } from '../dto/build-context-request.dto';
// import { ContextBuilderService } from './services/context-builder.service';
// import { BuildContextRequestDto } from './dto/build-context-request.dto';

// import { ContextBuilderService } from '../services/context-builder.service';

// import { BuildContextRequestDto } from '../dto/build-context-request.dto';

@Controller('context-builder')
export class ContextBuilderController {
  constructor(
    private readonly contextBuilderService: ContextBuilderService,
  ) {}

  @Post('build')
  async build(
    @Body() request: BuildContextRequestDto,
  ) {
    return this.contextBuilderService.build(
      request.question,
    );
  }
}