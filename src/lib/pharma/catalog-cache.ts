'use client';

/**
 * IndexedDB cache for the medicine catalog.
 *
 * PERF OPTIMIZATION: The 23,586-medicine catalog (~10MB) was previously
 * statically imported into the client JS bundle, causing a massive initial
 * download. Now it's fetched ONCE from /medicines-catalog.json (static file
 * in /public), cached in IndexedDB, and subsequent page loads read from
 * IndexedDB (instant, no network).
 *
 * Cache invalidation: version-based. Bump CATALOG_VERSION in store.ts to
 * force a re-fetch (e.g., when the catalog is updated).
 */

const DB_NAME = 'pharmaos_cache';
const DB_VERSION = 1;
const STORE_NAME = 'medicines';
const CACHE_KEY = 'catalog';
const META_KEY = 'catalog_meta';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not available'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

interface CacheMeta {
  version: string;
  cachedAt: number;
  count: number;
}

export async function getCachedCatalog(version: string): Promise<any[] | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_NAME], 'readonly');
      const metaReq = tx.objectStore(STORE_NAME).get(META_KEY);
      metaReq.onsuccess = () => {
        const meta = metaReq.result as CacheMeta | undefined;
        if (!meta || meta.version !== version) {
          resolve(null); // Cache miss or version mismatch
          return;
        }
        const dataReq = tx.objectStore(STORE_NAME).get(CACHE_KEY);
        dataReq.onsuccess = () => {
          resolve(dataReq.result || null);
        };
        dataReq.onerror = () => reject(dataReq.error);
      };
      metaReq.onerror = () => reject(metaReq.error);
    });
  } catch {
    return null;
  }
}

export async function setCachedCatalog(medicines: any[], version: string): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_NAME], 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(medicines, CACHE_KEY);
      store.put({ version, cachedAt: Date.now(), count: medicines.length } as CacheMeta, META_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // IndexedDB write failed — non-fatal, will re-fetch next time
  }
}

export async function clearCatalogCache(): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_NAME], 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-fatal
  }
}

/**
 * Fetches the medicine catalog from the static JSON file in /public.
 * This avoids loading 10MB into Node.js server memory (which causes OOM
 * in memory-constrained environments). The static file is served directly
 * by Next.js/CDN without any server-side processing.
 */
export async function fetchCatalogFromServer(): Promise<any[]> {
  const res = await fetch('/medicines-catalog.json');
  if (!res.ok) throw new Error(`Failed to fetch catalog: ${res.status}`);
  return res.json();
}
