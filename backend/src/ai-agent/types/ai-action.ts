export interface AIAction {
  tool: string;
  action: string;
  parameters: Record<string, any>;
}

export interface MissingParameter {
  field: string;
  question: string;
}

export interface AIIntent {
  intent: string;
  tool: string;
  action: string;
  parameters: Record<string, any>;
  missing: MissingParameter[];
}
