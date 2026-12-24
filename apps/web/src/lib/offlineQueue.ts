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
const IDB_NAME = 'vyapro_offline_db';
const IDB_STORE = 'sync_queue';

let memoryCache: OfflineSyncOp[] | null = null;

function openQueueDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeQueueToIdb(queue: OfflineSyncOp[]): Promise<void> {
  const db = await openQueueDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.clear();
      for (const item of queue) {
        store.put(item);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

/**
 * Hydrate queue from IndexedDB on startup and migrate any legacy localStorage items
 * without ever discarding pending operations.
 */
export async function hydrateSyncQueue(): Promise<OfflineSyncOp[]> {
  const lsQueue = getSyncQueue();
  const db = await openQueueDb();
  if (!db) return lsQueue;

  const idbQueue = await new Promise<OfflineSyncOp[]>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => {
        db.close();
        resolve((req.result as OfflineSyncOp[]) || []);
      };
      req.onerror = () => {
        db.close();
        resolve([]);
      };
    } catch {
      db.close();
      resolve([]);
    }
  });

  // Merge by id (preserve both IDB and any unmigrated localStorage ops)
  const mergedMap = new Map<string, OfflineSyncOp>();
  for (const op of idbQueue) mergedMap.set(op.id, op);
  for (const op of lsQueue) {
    if (!mergedMap.has(op.id)) mergedMap.set(op.id, op);
  }
  const merged = Array.from(mergedMap.values()).sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt)
  );
  memoryCache = merged;
  saveSyncQueue(merged);
  if (lsQueue.length > 0 || merged.length !== idbQueue.length) {
    await writeQueueToIdb(merged);
  }
  return merged;
}

export function getSyncQueue(): OfflineSyncOp[] {
  if (memoryCache !== null) return memoryCache;
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    const parsed = raw ? (JSON.parse(raw) as OfflineSyncOp[]) : [];
    memoryCache = parsed;
    return parsed;
  } catch {
    return [];
  }
}

export function saveSyncQueue(queue: OfflineSyncOp[]): void {
  memoryCache = queue;
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // ignore storage quota errors; IndexedDB still holds the durable copy
  }
  void writeQueueToIdb(queue);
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
  const queue = await hydrateSyncQueue();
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
  await writeQueueToIdb(remaining);
  return { remaining, syncedCount, failedCount };
}
