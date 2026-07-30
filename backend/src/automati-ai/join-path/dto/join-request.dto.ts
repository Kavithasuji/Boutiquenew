export class JoinRequestDto {
  fromTable: string;

  toTable: string;

  joinType?: 'INNER' | 'LEFT';
}