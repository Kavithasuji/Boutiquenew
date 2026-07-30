import { JoinPlanDto } from '../dto/join-plan.dto';

export interface IJoinBuilder {
  build(
    fromTable: string,
    toTable: string,
    joinType?: string,
  ): Promise<JoinPlanDto>;
}