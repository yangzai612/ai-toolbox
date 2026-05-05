import { IsObject, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class RunToolDto {
  @IsString()
  @MinLength(1)
  @MaxLength(20000)
  input!: string;

  @IsOptional()
  @IsObject()
  params?: Record<string, string | number>;
}
