import { ResponseType } from '../types';

export class ChatResponseDto {
  type: ResponseType;
  message: string;
  data?: any;
  timestamp: Date;
}
