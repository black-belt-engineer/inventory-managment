import { AsyncLocalStorage } from 'async_hooks';

interface AuditContextData {
  userId: string;
}

const asyncLocalStorage = new AsyncLocalStorage<AuditContextData>();

export function runWithAuditContext<T>(userId: string, fn: () => T): T {
  return asyncLocalStorage.run({ userId }, fn);
}

export function getAuditUserId(): string | null {
  return asyncLocalStorage.getStore()?.userId ?? null;
}
