import { IsOptional, IsString, IsArray, IsObject } from 'class-validator';

export class CreateTeamDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  flagEmoji?: string;

  @IsString()
  @IsOptional()
  regionOrIso?: string;

  @IsArray()
  @IsOptional()
  games?: any[];

  @IsString()
  @IsOptional()
  logoType?: string;

  @IsObject()
  @IsOptional()
  socialLinks?: Record<string, any>;

  [key: string]: any;
}

export class UpdateTeamDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  flagEmoji?: string;

  @IsString()
  @IsOptional()
  regionOrIso?: string;

  @IsArray()
  @IsOptional()
  games?: any[];

  @IsString()
  @IsOptional()
  logoType?: string;

  @IsObject()
  @IsOptional()
  socialLinks?: Record<string, any>;

  [key: string]: any;
}
