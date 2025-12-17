// LOGIK SYSTEMS Service Worker v2
const CACHE_NAME = 'logik-systems-v2';
const OFFLINE_URL = '/offline.html';
const DB_NAME = 'logik-systems-offline';
const SYNC_QUEUE_STORE = 'syncQueue';

// Assets to cache immediately on install
const PRECACHE_ASSETS = [
  '/',
  '/offline.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

// Install event - cache essential assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('LOGIK SYSTEMS: Caching essential assets');
        return cache.addAll(PRECACHE_ASSETS);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((cacheName) => caches.delete(cacheName))
        );
      })
      .then(() => self.clients.claim())
  );
});

// Fetch event - network first, fallback to cache
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // Skip API requests (always fetch from network)
  if (event.request.url.includes('/api/')) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Clone the response before caching
        const responseClone = response.clone();
        
        // Cache successful responses
        if (response.status === 200) {
          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseClone);
            });
        }
        
        return response;
      })
      .catch(() => {
        // Network failed, try cache
        return caches.match(event.request)
          .then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            
            // If it's a navigation request, show offline page
            if (event.request.mode === 'navigate') {
              return caches.match(OFFLINE_URL);
            }
            
            return new Response('Offline', {
              status: 503,
              statusText: 'Service Unavailable'
            });
          });
      })
  );
});

// ============================================
// BACKGROUND SYNC
// ============================================

// Register sync tags
const SYNC_TAGS = {
  COMPLIANCE_DATA: 'sync-compliance-data',
  AI_SYSTEMS: 'sync-ai-systems',
  ALERTS: 'sync-alerts',
  ALL: 'sync-all-data'
};

// Background sync event handler
self.addEventListener('sync', (event) => {
  console.log('LOGIK SYSTEMS: Background sync triggered:', event.tag);
  
  switch (event.tag) {
    case SYNC_TAGS.COMPLIANCE_DATA:
      event.waitUntil(syncComplianceData());
      break;
    case SYNC_TAGS.AI_SYSTEMS:
      event.waitUntil(syncAISystems());
      break;
    case SYNC_TAGS.ALERTS:
      event.waitUntil(syncAlerts());
      break;
    case SYNC_TAGS.ALL:
      event.waitUntil(syncAllData());
      break;
    default:
      console.log('LOGIK SYSTEMS: Unknown sync tag:', event.tag);
  }
});

// Open IndexedDB
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

// Get all items from sync queue
async function getSyncQueue() {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(SYNC_QUEUE_STORE, 'readonly');
      const store = transaction.objectStore(SYNC_QUEUE_STORE);
      const request = store.getAll();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || []);
    });
  } catch (error) {
    console.error('LOGIK SYSTEMS: Error getting sync queue:', error);
    return [];
  }
}

// Remove item from sync queue
async function removeFromSyncQueue(id) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(SYNC_QUEUE_STORE, 'readwrite');
      const store = transaction.objectStore(SYNC_QUEUE_STORE);
      const request = store.delete(id);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch (error) {
    console.error('LOGIK SYSTEMS: Error removing from sync queue:', error);
  }
}

// Sync compliance data
async function syncComplianceData() {
  console.log('LOGIK SYSTEMS: Syncing compliance data...');
  
  const queue = await getSyncQueue();
  const complianceItems = queue.filter(item => item.store === 'complianceChecks');
  
  for (const item of complianceItems) {
    try {
      const response = await fetch('/api/trpc/complianceChecks.sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: item.action, data: item.data })
      });
      
      if (response.ok) {
        await removeFromSyncQueue(item.id);
        console.log('LOGIK SYSTEMS: Synced compliance item:', item.id);
      }
    } catch (error) {
      console.error('LOGIK SYSTEMS: Failed to sync compliance item:', error);
    }
  }
  
  // Notify clients of sync completion
  notifyClients({ type: 'SYNC_COMPLETE', store: 'complianceChecks' });
}

// Sync AI systems
async function syncAISystems() {
  console.log('LOGIK SYSTEMS: Syncing AI systems...');
  
  const queue = await getSyncQueue();
  const aiSystemItems = queue.filter(item => item.store === 'aiSystems');
  
  for (const item of aiSystemItems) {
    try {
      const response = await fetch('/api/trpc/aiSystems.sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: item.action, data: item.data })
      });
      
      if (response.ok) {
        await removeFromSyncQueue(item.id);
        console.log('LOGIK SYSTEMS: Synced AI system item:', item.id);
      }
    } catch (error) {
      console.error('LOGIK SYSTEMS: Failed to sync AI system item:', error);
    }
  }
  
  notifyClients({ type: 'SYNC_COMPLETE', store: 'aiSystems' });
}

// Sync alerts
async function syncAlerts() {
  console.log('LOGIK SYSTEMS: Syncing alerts...');
  
  const queue = await getSyncQueue();
  const alertItems = queue.filter(item => item.store === 'alerts');
  
  for (const item of alertItems) {
    try {
      const response = await fetch('/api/trpc/alerts.sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: item.action, data: item.data })
      });
      
      if (response.ok) {
        await removeFromSyncQueue(item.id);
        console.log('LOGIK SYSTEMS: Synced alert item:', item.id);
      }
    } catch (error) {
      console.error('LOGIK SYSTEMS: Failed to sync alert item:', error);
    }
  }
  
  notifyClients({ type: 'SYNC_COMPLETE', store: 'alerts' });
}

// Sync all data
async function syncAllData() {
  console.log('LOGIK SYSTEMS: Syncing all data...');
  
  await syncComplianceData();
  await syncAISystems();
  await syncAlerts();
  
  notifyClients({ type: 'SYNC_COMPLETE', store: 'all' });
}

// Notify all clients
async function notifyClients(message) {
  const allClients = await clients.matchAll({ includeUncontrolled: true });
  for (const client of allClients) {
    client.postMessage(message);
  }
}

// ============================================
// PUSH NOTIFICATIONS
// ============================================

self.addEventListener('push', (event) => {
  if (!event.data) return;

  let data;
  try {
    data = event.data.json();
  } catch (e) {
    data = { title: 'LOGIK SYSTEMS', body: event.data.text() };
  }
  
  const options = {
    body: data.body || 'Neue Benachrichtigung',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [100, 50, 100],
    tag: data.type || 'default',
    renotify: true,
    data: {
      url: data.url || '/',
      type: data.type
    },
    actions: [
      { action: 'open', title: 'Öffnen' },
      { action: 'dismiss', title: 'Schließen' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'LOGIK SYSTEMS', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') return;

  const urlToOpen = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((windowClients) => {
        // Check if there's already a window open
        for (const client of windowClients) {
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            client.navigate(urlToOpen);
            return client.focus();
          }
        }
        // Open new window if none exists
        return clients.openWindow(urlToOpen);
      })
  );
});

// ============================================
// MESSAGE HANDLER
// ============================================

self.addEventListener('message', (event) => {
  const { type, payload } = event.data || {};
  
  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
      
    case 'TRIGGER_SYNC':
      // Manually trigger background sync
      if (payload?.tag) {
        self.registration.sync.register(payload.tag)
          .then(() => console.log('LOGIK SYSTEMS: Sync registered:', payload.tag))
          .catch((err) => console.error('LOGIK SYSTEMS: Sync registration failed:', err));
      }
      break;
      
    case 'GET_SYNC_STATUS':
      // Return sync queue status
      getSyncQueue().then((queue) => {
        event.source.postMessage({
          type: 'SYNC_STATUS',
          pendingCount: queue.length,
          items: queue.map(item => ({ id: item.id, store: item.store, action: item.action }))
        });
      });
      break;
      
    default:
      console.log('LOGIK SYSTEMS: Unknown message type:', type);
  }
});

// ============================================
// PERIODIC SYNC (if supported)
// ============================================

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'sync-compliance-periodic') {
    event.waitUntil(syncAllData());
  }
});

console.log('LOGIK SYSTEMS: Service Worker v2 loaded');
