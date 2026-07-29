import { Controller, Post, Body, Delete, Param, Get } from '@nestjs/common';
import { AiAgentService } from './ai-agent.service';
import { ChatRequestDto } from './dto/chat-request.dto';
import { ChatResponseDto } from './dto/chat-response.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('AI Agent')
@Controller('ai-agent')
export class AiAgentController {
  constructor(private readonly aiAgentService: AiAgentService) {}

  @Post('chat')
  @ApiOperation({ summary: 'Process a chat message through the AI agent' })
  @ApiResponse({
    status: 200,
    description: 'Message processed successfully',
    type: ChatResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async chat(@Body() chatRequestDto: ChatRequestDto): Promise<ChatResponseDto> {
    const response = await this.aiAgentService.processMessage(
      chatRequestDto.sessionId,
      chatRequestDto.message,
    );

    return {
      type: response.type,
      message: response.message,
      data: response.data || undefined,
      timestamp: new Date(),
    };
  }

  @Delete('session/:sessionId')
  @ApiOperation({ summary: 'Clear a conversation session' })
  @ApiResponse({ status: 200, description: 'Session cleared successfully' })
  clearSession(@Param('sessionId') sessionId: string): { message: string } {
    this.aiAgentService.clearSession(sessionId);
    return { message: 'Session cleared successfully' };
  }

  @Get('session/:sessionId/history')
  @ApiOperation({ summary: 'Get conversation history for a session' })
  @ApiResponse({
    status: 200,
    description: 'Conversation history retrieved successfully',
  })
  getSessionHistory(@Param('sessionId') sessionId: string): any[] {
    return this.aiAgentService.getSessionHistory(sessionId);
  }
}
