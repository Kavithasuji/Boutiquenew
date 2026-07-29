import { AIIntent } from '../types';

export class JsonParser {
  parseAIIntent(text: string): AIIntent {
    const cleanedText = this.cleanJsonResponse(text);
    const parsed = JSON.parse(cleanedText);
    return this.validateAIIntent(parsed);
  }

  private cleanJsonResponse(text: string): string {
    // Remove markdown code blocks if present
    let cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '');

    // Remove any leading/trailing whitespace
    cleaned = cleaned.trim();

    // Remove any explanatory text before/after JSON
    const jsonStart = cleaned.indexOf('{');
    const jsonEnd = cleaned.lastIndexOf('}');

    if (jsonStart !== -1 && jsonEnd !== -1) {
      cleaned = cleaned.substring(jsonStart, jsonEnd + 1);
    }

    return cleaned;
  }

  private validateAIIntent(parsed: any): AIIntent {
    if (!parsed.intent) {
      throw new Error('Missing required field: intent');
    }
    if (!parsed.tool) {
      throw new Error('Missing required field: tool');
    }
    if (!parsed.action) {
      throw new Error('Missing required field: action');
    }
    if (!parsed.parameters) {
      parsed.parameters = {};
    }
    if (!parsed.missing) {
      parsed.missing = [];
    }

    return parsed as AIIntent;
  }

  parseToolResult(text: string): any {
    const cleanedText = this.cleanJsonResponse(text);
    return JSON.parse(cleanedText);
  }

  isValidJson(text: string): boolean {
    try {
      const cleaned = this.cleanJsonResponse(text);
      JSON.parse(cleaned);
      return true;
    } catch {
      return false;
    }
  }
}
