export interface ITool {
  name: string;
  execute(action: string, parameters: Record<string, any>): Promise<any>;
}

export interface ExecutorOptions {
  timeout?: number;
  retryOnFailure?: boolean;
  maxRetries?: number;
}
