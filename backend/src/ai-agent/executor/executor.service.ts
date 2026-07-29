import { Injectable, NotFoundException } from '@nestjs/common';
import { AIAction, ToolResult } from '../types';
import { ToolRegistry } from '../registry/tool.registry';

@Injectable()
export class ExecutorService {
  constructor(private readonly toolRegistry: ToolRegistry) {}

  async execute(action: AIAction): Promise<ToolResult> {
    try {
      const tool = this.toolRegistry.getTool(action.tool);

      if (!tool) {
        throw new NotFoundException(`Tool '${action.tool}' not found`);
      }

      const result = await tool.execute(action.action, action.parameters);

      return {
        success: true,
        data: result || undefined,
      };
    } catch (error) {
      console.error('Executor error:', error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }
}
