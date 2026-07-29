export interface PlannerOptions {
  includeHistory?: boolean;
  maxHistoryLength?: number;
}

export interface PlannerResult {
  intent: string;
  tool: string;
  action: string;
  parameters: Record<string, any>;
  missing: any[];
}
