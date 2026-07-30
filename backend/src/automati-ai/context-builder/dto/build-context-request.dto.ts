import { IsNotEmpty, IsString } from 'class-validator';

export class BuildContextRequestDto {
  @IsString()
  @IsNotEmpty()
  question: string;
}