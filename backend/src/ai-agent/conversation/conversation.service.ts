import { Injectable } from '@nestjs/common';
import {
  ConversationContext,
  ConversationMessage,
  AIResponse,
  ResponseType,
} from '../types';

@Injectable()
export class ConversationService {
  private sessions: Map<string, ConversationContext> = new Map();

  createSession(sessionId: string): ConversationContext {
    const context: ConversationContext = {
      sessionId,
      messages: [],
    };
    this.sessions.set(sessionId, context);
    return context;
  }

  getSession(sessionId: string): ConversationContext | undefined {
    return this.sessions.get(sessionId);
  }

  addMessage(
    sessionId: string,
    role: 'user' | 'assistant',
    content: string,
  ): void {
    const context = this.getSession(sessionId);
    if (!context) {
      throw new Error('Session not found');
    }

    const message: ConversationMessage = {
      role,
      content,
      timestamp: new Date(),
    };

    context.messages.push(message);
  }

  getMessages(sessionId: string): ConversationMessage[] {
    const context = this.getSession(sessionId);
    return context?.messages || [];
  }

  setCurrentAction(sessionId: string, action: any): void {
    const context = this.getSession(sessionId);
    if (context) {
      context.currentAction = action;
    }
  }

  getCurrentAction(sessionId: string): any {
    const context = this.getSession(sessionId);
    return context?.currentAction || null;
  }

  setAwaitingParameter(sessionId: string, parameter?: string): void {
    const context = this.getSession(sessionId);
    if (context) {
      context.awaitingParameter = parameter;
    }
  }

  getAwaitingParameter(sessionId: string): string | undefined {
    const context = this.getSession(sessionId);
    return context?.awaitingParameter;
  }

  clearSession(sessionId: string): void {
    this.sessions.delete(sessionId);
  }

  createQuestionResponse(question: string): AIResponse {
    return {
      type: ResponseType.QUESTION,
      message: question,
    };
  }

  createAnswerResponse(message: string, data?: any): AIResponse {
    return {
      type: ResponseType.ANSWER,
      message,
      data: data || undefined,
    };
  }

  createErrorResponse(message: string): AIResponse {
    return {
      type: ResponseType.ERROR,
      message,
    };
  }

  getConversationHistory(sessionId: string): string {
    const messages = this.getMessages(sessionId);
    return messages
      .map((msg) => `${msg.role.toUpperCase()}: ${msg.content}`)
      .join('\n');
  }
}
