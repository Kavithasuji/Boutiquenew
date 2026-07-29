import { Injectable } from '@nestjs/common';
import { ConversationService } from './conversation/conversation.service';
import { PlannerService } from './planner/planner.service';
import { ExecutorService } from './executor/executor.service';
import { ResponseBuilder } from './utils/response-builder';
import { ParameterValidator } from './validators/parameter.validator';
import { AIAction, AIResponse } from './types';

@Injectable()
export class AiAgentService {
  constructor(
    private readonly conversationService: ConversationService,
    private readonly plannerService: PlannerService,
    private readonly executorService: ExecutorService,
    private readonly responseBuilder: ResponseBuilder,
    private readonly parameterValidator: ParameterValidator,
  ) {}

  async processMessage(
    sessionId: string,
    message: string,
  ): Promise<AIResponse> {
    try {
      // Ensure session exists
      if (!this.conversationService.getSession(sessionId)) {
        this.conversationService.createSession(sessionId);
      }

      // Add user message to conversation
      this.conversationService.addMessage(sessionId, 'user', message);

      // Check if we're waiting for a specific parameter
      const awaitingParameter =
        this.conversationService.getAwaitingParameter(sessionId);
      if (awaitingParameter) {
        return this.handleParameterResponse(
          sessionId,
          message,
          awaitingParameter,
        );
      }

      // Plan the intent
      const conversationHistory =
        this.conversationService.getConversationHistory(sessionId);
      const intent = await this.plannerService.planIntent(
        message,
        conversationHistory,
      );

      // Check if there are missing parameters
      if (this.plannerService.hasMissingParameters(intent)) {
        const followUpQuestion =
          this.plannerService.getFollowUpQuestion(intent);

        // Store the current action and parameter we're waiting for
        this.conversationService.setCurrentAction(sessionId, intent);
        this.conversationService.setAwaitingParameter(
          sessionId,
          intent.missing[0].field,
        );

        // Add assistant message to conversation
        this.conversationService.addMessage(
          sessionId,
          'assistant',
          followUpQuestion,
        );

        return this.conversationService.createQuestionResponse(
          followUpQuestion,
        );
      }

      // Execute the action
      const action: AIAction = {
        tool: intent.tool,
        action: intent.action,
        parameters: intent.parameters,
      };

      // Validate parameters
      if (
        !this.parameterValidator.validateActionParameters(
          intent.action,
          intent.parameters,
        )
      ) {
        const errorResponse = 'Invalid parameters provided for this action.';
        this.conversationService.addMessage(
          sessionId,
          'assistant',
          errorResponse,
        );
        return this.conversationService.createErrorResponse(errorResponse);
      }

      // Execute the action
      const result = await this.executorService.execute(action);

      if (!result.success) {
        const errorResponse = this.responseBuilder.buildErrorResponse(
          result.error || 'Execution failed',
        );
        this.conversationService.addMessage(
          sessionId,
          'assistant',
          errorResponse,
        );
        return this.conversationService.createErrorResponse(errorResponse);
      }

      // Build the response
      const responseMessage = this.responseBuilder.buildResponse(
        intent.action,
        result.data,
      );

      // Add assistant message to conversation
      this.conversationService.addMessage(
        sessionId,
        'assistant',
        responseMessage,
      );

      // Clear the awaiting parameter since we completed the action
      this.conversationService.setAwaitingParameter(sessionId, undefined);

      return this.conversationService.createAnswerResponse(
        responseMessage,
        result.data,
      );
    } catch (error) {
      console.error('AI Agent error:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'An unexpected error occurred';
      const errorResponse =
        this.responseBuilder.buildErrorResponse(errorMessage);
      return this.conversationService.createErrorResponse(errorResponse);
    }
  }

  private async handleParameterResponse(
    sessionId: string,
    message: string,
    awaitingParameter: string,
  ): Promise<AIResponse> {
    // Get the current action
    const currentAction = this.conversationService.getCurrentAction(sessionId);
    if (!currentAction) {
      this.conversationService.setAwaitingParameter(sessionId, undefined);
      return this.processMessage(sessionId, message);
    }

    // Update the parameters with the user's response
    currentAction.parameters[awaitingParameter] = message.trim();
    currentAction.missing = currentAction.missing.filter(
      (m: any) => m.field !== awaitingParameter,
    );

    // Check if there are still missing parameters
    if (currentAction.missing.length > 0) {
      const nextMissing = currentAction.missing[0];
      this.conversationService.setCurrentAction(sessionId, currentAction);
      this.conversationService.setAwaitingParameter(
        sessionId,
        nextMissing.field,
      );

      this.conversationService.addMessage(
        sessionId,
        'assistant',
        nextMissing.question,
      );
      return this.conversationService.createQuestionResponse(
        nextMissing.question,
      );
    }

    // All parameters are complete, execute the action
    const action: AIAction = {
      tool: currentAction.tool,
      action: currentAction.action,
      parameters: currentAction.parameters,
    };

    // Validate parameters
    if (
      !this.parameterValidator.validateActionParameters(
        currentAction.action,
        currentAction.parameters,
      )
    ) {
      const errorResponse = 'Invalid parameters provided for this action.';
      this.conversationService.addMessage(
        sessionId,
        'assistant',
        errorResponse,
      );
      this.conversationService.setAwaitingParameter(sessionId, undefined);
      return this.conversationService.createErrorResponse(errorResponse);
    }

    // Execute the action
    const result = await this.executorService.execute(action);

    if (!result.success) {
      const errorResponse = this.responseBuilder.buildErrorResponse(
        result.error || 'Execution failed',
      );
      this.conversationService.addMessage(
        sessionId,
        'assistant',
        errorResponse,
      );
      this.conversationService.setAwaitingParameter(sessionId, undefined);
      return this.conversationService.createErrorResponse(errorResponse);
    }

    // Build the response
    const responseMessage = this.responseBuilder.buildResponse(
      currentAction.action,
      result.data,
    );

    // Add assistant message to conversation
    this.conversationService.addMessage(
      sessionId,
      'assistant',
      responseMessage,
    );

    // Clear the action and awaiting parameter
    this.conversationService.setCurrentAction(sessionId, undefined);
    this.conversationService.setAwaitingParameter(sessionId, undefined);

    return this.conversationService.createAnswerResponse(
      responseMessage,
      result.data,
    );
  }

  clearSession(sessionId: string): void {
    this.conversationService.clearSession(sessionId);
  }

  getSessionHistory(sessionId: string): any[] {
    return this.conversationService.getMessages(sessionId);
  }
}
