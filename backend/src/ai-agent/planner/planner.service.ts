import { Injectable } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { AIIntent } from '../types';
import { PLANNER_SYSTEM_PROMPT } from '../prompts/system.prompt';
import { JsonParser } from '../utils/json-parser';

@Injectable()
export class PlannerService {
  private readonly gemini: GoogleGenAI;
  private readonly jsonParser: JsonParser;

  constructor() {
    this.gemini = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY!,
    });
    this.jsonParser = new JsonParser();
  }

  async planIntent(
    message: string,
    conversationHistory?: string,
  ): Promise<AIIntent> {
    const prompt = this.buildPrompt(message, conversationHistory);

    try {
      const response = await this.gemini.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
      });

      const parsedIntent = this.jsonParser.parseAIIntent(response.text!);
      return this.validateIntent(parsedIntent);
    } catch (error) {
      console.error('Planner error:', error);
      throw new Error('Failed to parse intent from AI response');
    }
  }

  private buildPrompt(message: string, conversationHistory?: string): string {
    let prompt = PLANNER_SYSTEM_PROMPT;

    if (conversationHistory) {
      prompt += `\n\nCONVERSATION HISTORY:\n${conversationHistory}\n`;
    }

    prompt += `\n\nUSER MESSAGE:\n${message}\n\nReturn ONLY valid JSON.`;
    return prompt;
  }

  private validateIntent(intent: AIIntent): AIIntent {
    if (!intent.intent || !intent.tool || !intent.action) {
      throw new Error('Invalid intent: missing required fields');
    }

    if (!intent.parameters) {
      intent.parameters = {};
    }

    if (!intent.missing) {
      intent.missing = [];
    }

    return intent;
  }

  hasMissingParameters(intent: AIIntent): boolean {
    return intent.missing && intent.missing.length > 0;
  }

  getFollowUpQuestion(intent: AIIntent): string {
    if (!this.hasMissingParameters(intent)) {
      throw new Error('No missing parameters to ask about');
    }

    const missing = intent.missing[0];
    return missing.question;
  }
}
