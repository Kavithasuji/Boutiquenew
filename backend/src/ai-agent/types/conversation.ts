export enum ResponseType {
  ANSWER = 'ANSWER',
  QUESTION = 'QUESTION',
  ERROR = 'ERROR',
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ConversationContext {
  sessionId: string;
  messages: ConversationMessage[];
  currentAction?: any;
  awaitingParameter?: string;
}

export interface AIResponse {
  type: ResponseType;
  message: string;
  data?: any;
}
