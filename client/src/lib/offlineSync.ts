/**
 * Offline Data Synchronization Service
 * Stores compliance data locally and syncs when online
 */

// IndexedDB database name and version
const DB_NAME = 'logik-systems-offline';
const DB_VERSION = 1;

// Store names
const STORES = {
  AI_SYSTEMS: 'aiSystems',
  COMPLIANCE_CHECKS: 'complianceChecks',
  ALERTS: 'alerts',
  SYNC_QUEUE: 'syncQueue',
} as const;

// Sync action types
type SyncAction = 'create' | 'update' | 'delete';

export interface SyncQueueItem {
  id: string;
  store: string;
  action: SyncAction;
  data: unknown;
  timestamp: number;
  retries: number;
}

// Open IndexedDB connection
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Create object stores
      if (!db.objectStoreNames.contains(STORES.AI_SYSTEMS)) {
        db.createObjectStore(STORES.AI_SYSTEMS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.COMPLIANCE_CHECKS)) {
        db.createObjectStore(STORES.COMPLIANCE_CHECKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.ALERTS)) {
        db.createObjectStore(STORES.ALERTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.SYNC_QUEUE)) {
        const syncStore = db.createObjectStore(STORES.SYNC_QUEUE, { keyPath: 'id' });
        syncStore.createIndex('timestamp', 'timestamp');
      }
    };
  });
}

// Generic store operations
async function getFromStore<T>(storeName: string, key: IDBValidKey): Promise<T | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(key);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result as T | undefined);
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result as T[]);
  });
}

async function putInStore<T>(storeName: string, data: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(data);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

async function deleteFromStore(storeName: string, key: IDBValidKey): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(key);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

async function clearStore(storeName: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

// AI Systems offline storage
export const offlineAISystems = {
  async get(id: number) {
    return getFromStore(STORES.AI_SYSTEMS, id);
  },

  async getAll() {
    return getAllFromStore(STORES.AI_SYSTEMS);
  },

  async save(system: unknown) {
    await putInStore(STORES.AI_SYSTEMS, system);
  },

  async saveAll(systems: unknown[]) {
    for (const system of systems) {
      await putInStore(STORES.AI_SYSTEMS, system);
    }
  },

  async delete(id: number) {
    await deleteFromStore(STORES.AI_SYSTEMS, id);
  },

  async clear() {
    await clearStore(STORES.AI_SYSTEMS);
  },
};

// Compliance checks offline storage
export const offlineComplianceChecks = {
  async get(id: number) {
    return getFromStore(STORES.COMPLIANCE_CHECKS, id);
  },

  async getAll() {
    return getAllFromStore(STORES.COMPLIANCE_CHECKS);
  },

  async save(check: unknown) {
    await putInStore(STORES.COMPLIANCE_CHECKS, check);
  },

  async saveAll(checks: unknown[]) {
    for (const check of checks) {
      await putInStore(STORES.COMPLIANCE_CHECKS, check);
    }
  },

  async clear() {
    await clearStore(STORES.COMPLIANCE_CHECKS);
  },
};

// Alerts offline storage
export const offlineAlerts = {
  async get(id: number) {
    return getFromStore(STORES.ALERTS, id);
  },

  async getAll() {
    return getAllFromStore(STORES.ALERTS);
  },

  async save(alert: unknown) {
    await putInStore(STORES.ALERTS, alert);
  },

  async saveAll(alerts: unknown[]) {
    for (const alert of alerts) {
      await putInStore(STORES.ALERTS, alert);
    }
  },

  async clear() {
    await clearStore(STORES.ALERTS);
  },
};

// Sync queue management
export const syncQueue = {
  async add(store: string, action: SyncAction, data: unknown): Promise<void> {
    const item: SyncQueueItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      store,
      action,
      data,
      timestamp: Date.now(),
      retries: 0,
    };
    await putInStore(STORES.SYNC_QUEUE, item);
  },

  async getAll(): Promise<SyncQueueItem[]> {
    return getAllFromStore<SyncQueueItem>(STORES.SYNC_QUEUE);
  },

  async remove(id: string): Promise<void> {
    await deleteFromStore(STORES.SYNC_QUEUE, id);
  },

  async updateRetries(id: string, retries: number): Promise<void> {
    const item = await getFromStore<SyncQueueItem>(STORES.SYNC_QUEUE, id);
    if (item) {
      item.retries = retries;
      await putInStore(STORES.SYNC_QUEUE, item);
    }
  },

  async clear(): Promise<void> {
    await clearStore(STORES.SYNC_QUEUE);
  },
};

// Check if online
export function isOnline(): boolean {
  return navigator.onLine;
}

// Sync status
interface SyncStatus {
  isOnline: boolean;
  pendingChanges: number;
  lastSync: number | null;
}

export async function getSyncStatus(): Promise<SyncStatus> {
  const queue = await syncQueue.getAll();
  const lastSyncStr = localStorage.getItem('lastSync');
  
  return {
    isOnline: isOnline(),
    pendingChanges: queue.length,
    lastSync: lastSyncStr ? parseInt(lastSyncStr, 10) : null,
  };
}

// Update last sync timestamp
export function updateLastSync(): void {
  localStorage.setItem('lastSync', Date.now().toString());
}

// Event listeners for online/offline status
type StatusCallback = (isOnline: boolean) => void;
const statusCallbacks: StatusCallback[] = [];

export function onStatusChange(callback: StatusCallback): () => void {
  statusCallbacks.push(callback);
  
  return () => {
    const index = statusCallbacks.indexOf(callback);
    if (index > -1) {
      statusCallbacks.splice(index, 1);
    }
  };
}

// Initialize event listeners
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    statusCallbacks.forEach(cb => cb(true));
  });

  window.addEventListener('offline', () => {
    statusCallbacks.forEach(cb => cb(false));
  });
}

// Sync data with server
export async function syncWithServer(
  syncFn: (item: SyncQueueItem) => Promise<boolean>
): Promise<{ synced: number; failed: number }> {
  if (!isOnline()) {
    return { synced: 0, failed: 0 };
  }

  const queue = await syncQueue.getAll();
  let synced = 0;
  let failed = 0;

  for (const item of queue) {
    try {
      const success = await syncFn(item);
      if (success) {
        await syncQueue.remove(item.id);
        synced++;
      } else {
        await syncQueue.updateRetries(item.id, item.retries + 1);
        failed++;
      }
    } catch (error) {
      console.error('Sync error:', error);
      await syncQueue.updateRetries(item.id, item.retries + 1);
      failed++;
    }
  }

  if (synced > 0) {
    updateLastSync();
  }

  return { synced, failed };
}

// Clear all offline data
export async function clearAllOfflineData(): Promise<void> {
  await offlineAISystems.clear();
  await offlineComplianceChecks.clear();
  await offlineAlerts.clear();
  await syncQueue.clear();
  localStorage.removeItem('lastSync');
}

// ============================================
// BACKGROUND SYNC HELPERS
// ============================================

// Register for background sync
export async function registerBackgroundSync(tag: string): Promise<boolean> {
  if (!('serviceWorker' in navigator) || !('sync' in ServiceWorkerRegistration.prototype)) {
    console.warn('Background sync not supported');
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    // @ts-expect-error - sync is not in the TypeScript types
    await registration.sync.register(tag);
    console.log('Background sync registered:', tag);
    return true;
  } catch (error) {
    console.error('Failed to register background sync:', error);
    return false;
  }
}

// Trigger sync via service worker message
export async function triggerSync(tag: string): Promise<void> {
  if (!('serviceWorker' in navigator)) return;

  const registration = await navigator.serviceWorker.ready;
  if (registration.active) {
    registration.active.postMessage({ type: 'TRIGGER_SYNC', payload: { tag } });
  }
}

// Get sync status from service worker
export async function getSyncStatusFromSW(): Promise<{ pendingCount: number; items: unknown[] }> {
  return new Promise((resolve) => {
    if (!('serviceWorker' in navigator)) {
      resolve({ pendingCount: 0, items: [] });
      return;
    }

    const messageHandler = (event: MessageEvent) => {
      if (event.data?.type === 'SYNC_STATUS') {
        navigator.serviceWorker.removeEventListener('message', messageHandler);
        resolve(event.data);
      }
    };

    navigator.serviceWorker.addEventListener('message', messageHandler);

    navigator.serviceWorker.ready.then((registration) => {
      if (registration.active) {
        registration.active.postMessage({ type: 'GET_SYNC_STATUS' });
      }
    });

    // Timeout after 3 seconds
    setTimeout(() => {
      navigator.serviceWorker.removeEventListener('message', messageHandler);
      resolve({ pendingCount: 0, items: [] });
    }, 3000);
  });
}

// Listen for sync completion
export function onSyncComplete(callback: (store: string) => void): () => void {
  if (!('serviceWorker' in navigator)) return () => {};

  const handler = (event: MessageEvent) => {
    if (event.data?.type === 'SYNC_COMPLETE') {
      callback(event.data.store);
    }
  };

  navigator.serviceWorker.addEventListener('message', handler);

  return () => {
    navigator.serviceWorker.removeEventListener('message', handler);
  };
}

// Sync tags constants
export const SYNC_TAGS = {
  COMPLIANCE_DATA: 'sync-compliance-data',
  AI_SYSTEMS: 'sync-ai-systems',
  ALERTS: 'sync-alerts',
  ALL: 'sync-all-data',
} as const;
