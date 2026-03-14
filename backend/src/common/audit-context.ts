import { AsyncLocalStorage } from 'async_hooks';

interface AuditContextData {
  userId: string;
  statusChangeDescription?: string;
}

const asyncLocalStorage = new AsyncLocalStorage<AuditContextData>();

export function runWithAuditContext<T>(
  userId: string,
  fn: () => T,
  options?: { statusChangeDescription?: string },
): T {
  const store: AuditContextData = { userId };
  if (options?.statusChangeDescription != null) {
    store.statusChangeDescription = options.statusChangeDescription;
  }
  return asyncLocalStorage.run(store, fn);
}

export function getAuditUserId(): string | null {
  return asyncLocalStorage.getStore()?.userId ?? null;
}

export function getStatusChangeDescription(): string | null {
  return asyncLocalStorage.getStore()?.statusChangeDescription ?? null;
}
