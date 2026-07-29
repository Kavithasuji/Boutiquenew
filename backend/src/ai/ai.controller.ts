// import { Body, Controller, Post } from '@nestjs/common';
// import { AiService } from './ai.service';

// @Controller('ai')
// export class AiController {
//   constructor(private readonly aiService: AiService) {}

//   @Post('chat')
//   chat(@Body('message') message: string) {
//     return this.aiService.chat(message);
//     // http://localhost:3000/ai/chat
//     //     {
//     //   "message": "Show me blue kurtis under 1000"
//     // }
//   }
// }
import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AiService } from './ai.service';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  async chat(@Body('message') message: string) {
    try {
      return await this.aiService.chat(message);
    } catch (error) {
      console.error('AI chat error:', error);
      throw error;
    }
  }

  @Post('search-image')
  @UseInterceptors(FileInterceptor('image'))
  async searchImage(@UploadedFile() file: Express.Multer.File) {
    return this.aiService.searchByImage(file);
  }
}
