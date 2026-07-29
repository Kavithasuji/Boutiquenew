export interface ConversationState {
  sessionId: string;
  step: 'PLANNING' | 'EXECUTING' | 'COMPLETED';
  accumulatedParameters: Record<string, any>;
}
