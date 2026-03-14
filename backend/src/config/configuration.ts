import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { EnvSchema, type Env } from './env.schema';

function validate(): Env {
  const instance = plainToInstance(EnvSchema, process.env, {
    enableImplicitConversion: true,
    exposeDefaultValues: true,
  });
  const errors = validateSync(instance, { whitelist: true });
  if (errors.length > 0) {
    const messages = errors
      .map((e) => `${e.property}: ${Object.values(e.constraints ?? {}).join(', ')}`)
      .join('; ');
    throw new Error(`Environment validation failed: ${messages}`);
  }
  return { ...instance } as Env;
}

export default () => validate();
