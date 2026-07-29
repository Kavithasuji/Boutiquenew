import { ConversationContext } from '../types';

export class SessionStore {
  private static instance: SessionStore;
  private sessions: Map<string, ConversationContext> = new Map();

  private constructor() {}

  static getInstance(): SessionStore {
    if (!SessionStore.instance) {
      SessionStore.instance = new SessionStore();
    }
    return SessionStore.instance;
  }

  set(sessionId: string, context: ConversationContext): void {
    this.sessions.set(sessionId, context);
  }

  get(sessionId: string): ConversationContext | undefined {
    return this.sessions.get(sessionId);
  }

  has(sessionId: string): boolean {
    return this.sessions.has(sessionId);
  }

  delete(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  clear(): void {
    this.sessions.clear();
  }

  size(): number {
    return this.sessions.size;
  }
}
