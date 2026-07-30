export interface JoinStepDto {
  fromTable: string;

  toTable: string;

  fromColumn: string;

  toColumn: string;

  relationType: string;

  alias: string;

  sql: string;
}
export interface JoinPlanDto {
  found: boolean;

  fromTable: string;
  toTable: string;

  joinType: string;

  totalJoins: number;

  joins: JoinStepDto[];

  fromAndJoins: string;
}