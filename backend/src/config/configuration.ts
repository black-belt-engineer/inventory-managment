import { envSchema, type Env } from './env.schema';

function validate(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Environment validation failed: ${issues}`);
  }
  return parsed.data;
}

export default () => validate();
