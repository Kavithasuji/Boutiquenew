export interface Tool {
  name: string;
  description: string;
  actions: ToolAction[];
}

export interface ToolAction {
  name: string;
  description: string;
  parameters: ToolParameter[];
}

export interface ToolParameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface ToolResult {
  success: boolean;
  data?: any;
  error?: string;
}
