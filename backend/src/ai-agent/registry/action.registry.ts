import { Injectable } from '@nestjs/common';
import { Tool, ToolAction } from '../types';

@Injectable()
export class ActionRegistry {
  private actions: Map<string, Map<string, ToolAction>> = new Map();

  registerTool(tool: Tool): void {
    const actionMap = new Map<string, ToolAction>();

    for (const action of tool.actions) {
      actionMap.set(action.name, action);
    }

    this.actions.set(tool.name, actionMap);
  }

  getAction(toolName: string, actionName: string): ToolAction | undefined {
    const toolActions = this.actions.get(toolName);
    return toolActions?.get(actionName);
  }

  getToolActions(toolName: string): ToolAction[] {
    const toolActions = this.actions.get(toolName);
    return toolActions ? Array.from(toolActions.values()) : [];
  }

  hasAction(toolName: string, actionName: string): boolean {
    const toolActions = this.actions.get(toolName);
    return toolActions?.has(actionName) || false;
  }

  getAllTools(): Tool[] {
    const tools: Tool[] = [];

    for (const [toolName, actionMap] of this.actions.entries()) {
      tools.push({
        name: toolName,
        description: '', // You might want to add description to Tool interface
        actions: Array.from(actionMap.values()),
      });
    }

    return tools;
  }
}
