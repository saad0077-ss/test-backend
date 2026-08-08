import { IsOptional, IsString, IsArray } from 'class-validator';

export class OnboardingDto {
  @IsString()
  @IsOptional()
  username?: string;

  @IsString()
  @IsOptional()
  displayName?: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  avatar?: string;

  @IsString()
  @IsOptional()
  profilePicturePath?: string;

  @IsArray()
  @IsOptional()
  games?: any[];
}
