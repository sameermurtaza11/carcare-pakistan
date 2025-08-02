const CACHE_NAME = 'carcare-pakistan-v1';
const STATIC_CACHE = 'carcare-static-v1';
const DYNAMIC_CACHE = 'carcare-dynamic-v1';

// Files to cache immediately
const STATIC_FILES = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192x192.png',
  '/icon-512x512.png',
  '/static/js/bundle.js',
  '/static/css/main.css'
];

// Install event - cache static files
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('Caching static files');
        return cache.addAll(STATIC_FILES);
      })
      .catch((error) => {
        console.error('Failed to cache static files:', error);
      })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip external requests
  if (url.origin !== location.origin) {
    return;
  }

  // Cache-first strategy for static assets
  if (request.url.includes('/static/') || 
      request.url.includes('.js') || 
      request.url.includes('.css') || 
      request.url.includes('.png') || 
      request.url.includes('.jpg') || 
      request.url.includes('.svg') ||
      request.url.includes('.ico')) {
    
    event.respondWith(
      caches.match(request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          
          return fetch(request)
            .then((response) => {
              if (response.status === 200) {
                const responseClone = response.clone();
                caches.open(STATIC_CACHE)
                  .then((cache) => {
                    cache.put(request, responseClone);
                  });
              }
              return response;
            });
        })
        .catch(() => {
          // Return offline fallback for images
          if (request.url.includes('.png') || request.url.includes('.jpg')) {
            return new Response('', { status: 404 });
          }
        })
    );
    return;
  }

  // Network-first strategy for API calls and dynamic content
  if (request.url.includes('/api/') || request.url.includes('firestore')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.status === 200) {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE)
              .then((cache) => {
                cache.put(request, responseClone);
              });
          }
          return response;
        })
        .catch(() => {
          return caches.match(request)
            .then((cachedResponse) => {
              if (cachedResponse) {
                return cachedResponse;
              }
              return new Response(JSON.stringify({ 
                error: 'Offline', 
                message: 'No internet connection' 
              }), {
                status: 503,
                headers: { 'Content-Type': 'application/json' }
              });
            });
        })
    );
    return;
  }

  // Stale-while-revalidate for HTML pages
  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        const fetchPromise = fetch(request)
          .then((response) => {
            if (response.status === 200) {
              const responseClone = response.clone();
              caches.open(DYNAMIC_CACHE)
                .then((cache) => {
                  cache.put(request, responseClone);
                });
            }
            return response;
          });

        return cachedResponse || fetchPromise;
      })
      .catch(() => {
        // Return cached index.html for navigation requests
        if (request.mode === 'navigate') {
          return caches.match('/index.html');
        }
      })
  );
});

// Background sync for offline data
self.addEventListener('sync', (event) => {
  console.log('Background sync triggered:', event.tag);
  
  if (event.tag === 'fuel-entry-sync') {
    event.waitUntil(syncFuelEntries());
  } else if (event.tag === 'expense-sync') {
    event.waitUntil(syncExpenses());
  }
});

// Push notification handler
self.addEventListener('push', (event) => {
  console.log('Push notification received:', event);
  
  const options = {
    body: event.data ? event.data.text() : 'CarCare Pakistan notification',
    icon: '/icon-192x192.png',
    badge: '/icon-72x72.png',
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'view',
        title: 'View Details',
        icon: '/icon-96x96.png'
      },
      {
        action: 'dismiss',
        title: 'Dismiss',
        icon: '/icon-96x96.png'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('CarCare Pakistan', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);
  
  event.notification.close();
  
  if (event.action === 'view') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Helper functions for background sync
async function syncFuelEntries() {
  try {
    // Get offline fuel entries from IndexedDB
    const offlineEntries = await getOfflineFuelEntries();
    
    for (const entry of offlineEntries) {
      try {
        // Sync with Firebase
        await syncFuelEntryToFirebase(entry);
        // Remove from offline storage
        await removeOfflineFuelEntry(entry.id);
      } catch (error) {
        console.error('Failed to sync fuel entry:', error);
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

async function syncExpenses() {
  try {
    // Get offline expenses from IndexedDB
    const offlineExpenses = await getOfflineExpenses();
    
    for (const expense of offlineExpenses) {
      try {
        // Sync with Firebase
        await syncExpenseToFirebase(expense);
        // Remove from offline storage
        await removeOfflineExpense(expense.id);
      } catch (error) {
        console.error('Failed to sync expense:', error);
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

// Placeholder functions - will be implemented with IndexedDB integration
async function getOfflineFuelEntries() { return []; }
async function syncFuelEntryToFirebase(entry) { return true; }
async function removeOfflineFuelEntry(id) { return true; }
async function getOfflineExpenses() { return []; }
async function syncExpenseToFirebase(expense) { return true; }
async function removeOfflineExpense(id) { return true; }

