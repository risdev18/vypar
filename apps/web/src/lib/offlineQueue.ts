export type OfflineOpKind =
  | 'invoice'
  | 'product'
  | 'customer'
  | 'khata'
  | 'supplier'
  | 'purchase'
  | 'supplier_ledger';

export interface OfflineSyncOp {
  id: string;
  kind: OfflineOpKind;
  shopId: string;
  payload: unknown;
  retries: number;
  failed?: boolean;
  createdAt: string;
}

const QUEUE_KEY = 'vyapro_offline_sync_queue_v1';

export function getSyncQueue(): OfflineSyncOp[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as OfflineSyncOp[]) : [];
  } catch {
    return [];
  }
}

export function saveSyncQueue(queue: OfflineSyncOp[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // ignore storage quota errors
  }
}

export function enqueueSyncOp(op: Omit<OfflineSyncOp, 'retries' | 'createdAt'>): OfflineSyncOp[] {
  const existing = getSyncQueue();
  if (existing.some((x) => x.id === op.id)) return existing;
  const next: OfflineSyncOp[] = [
    ...existing,
    { ...op, retries: 0, createdAt: new Date().toISOString() },
  ];
  saveSyncQueue(next);
  return next;
}

export async function flushSyncQueue(
  executor: (op: OfflineSyncOp) => Promise<boolean>
): Promise<{ remaining: OfflineSyncOp[]; syncedCount: number; failedCount: number }> {
  const queue = getSyncQueue();
  if (queue.length === 0) return { remaining: [], syncedCount: 0, failedCount: 0 };

  const remaining: OfflineSyncOp[] = [];
  let syncedCount = 0;
  let failedCount = 0;

  for (const op of queue) {
    try {
      const ok = await executor(op);
      if (ok) {
        syncedCount += 1;
      } else {
        failedCount += 1;
        remaining.push({ ...op, retries: op.retries + 1, failed: true });
      }
    } catch {
      failedCount += 1;
      remaining.push({ ...op, retries: op.retries + 1, failed: true });
    }
  }

  saveSyncQueue(remaining);
  return { remaining, syncedCount, failedCount };
}
