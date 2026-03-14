import { IsEnum, IsNumber, IsString, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export enum NodeEnv {
  DEVELOPMENT = 'development',
  PRODUCTION = 'production',
  TEST = 'test',
}

export class EnvSchema {
  @IsEnum(NodeEnv)
  @Transform(({ value }) => value ?? 'development')
  NODE_ENV: string = 'development';

  @IsNumber()
  @Transform(({ value }) => (value != null ? Number(value) : 3000))
  PORT: number = 3000;

  @IsString()
  @MinLength(1, { message: 'DATABASE_URL is required' })
  DATABASE_URL!: string;

  @IsString()
  @MinLength(1, { message: 'JWT_SECRET is required' })
  JWT_SECRET!: string;

  @IsString()
  @Transform(({ value }) => value ?? '7d')
  JWT_EXPIRES_IN: string = '7d';
}

export type Env = {
  NODE_ENV: string;
  PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
};
