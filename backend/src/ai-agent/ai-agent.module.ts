import { Module, OnModuleInit } from '@nestjs/common';
import { AiAgentController } from './ai-agent.controller';
import { AiAgentService } from './ai-agent.service';
import { ConversationService } from './conversation/conversation.service';
import { PlannerService } from './planner/planner.service';
import { ExecutorService } from './executor/executor.service';
import { ToolRegistry } from './registry/tool.registry';
import { ActionRegistry } from './registry/action.registry';
import { ResponseBuilder } from './utils/response-builder';
import { ParameterValidator } from './validators/parameter.validator';
import { PermissionValidator } from './validators/permission.validator';
import { ProductTool } from '../ai-tools/product.tool';
import { ProductsModule } from '../products/products.module';

@Module({
  imports: [ProductsModule],
  controllers: [AiAgentController],
  providers: [
    AiAgentService,
    ConversationService,
    PlannerService,
    ExecutorService,
    ToolRegistry,
    ActionRegistry,
    ResponseBuilder,
    ParameterValidator,
    PermissionValidator,
    ProductTool,
  ],
  exports: [
    AiAgentService,
    ConversationService,
    PlannerService,
    ExecutorService,
    ToolRegistry,
  ],
})
export class AiAgentModule implements OnModuleInit {
  constructor(
    private readonly toolRegistry: ToolRegistry,
    private readonly productTool: ProductTool,
  ) {}

  onModuleInit() {
    // Register the Product Tool
    this.toolRegistry.registerTool(this.productTool);
  }
}
