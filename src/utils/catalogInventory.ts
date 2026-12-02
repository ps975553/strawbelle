import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Product } from '../types';
import { catalogIndexUrl } from '../generated/catalog';
import { idbGet, idbSet, safeSetItem } from './storage';

export type Listing = Pick<Product, 'id' | 'category' | 'collection' | 'price' | 'rating' |
  'discountPercentage' | 'bestSeller' | 'isNewArrival' | 'createdAt' | 'status' | 'stock' | 'updatedAt'> & {file?: string};
interface Index { items: Listing[]; search: string }
type Changes = Record<string, Product | null>;
const requests = new Map<string, Promise<unknown>>();
export function readJson<T>(url: string): Promise<T> {
  if (!requests.has(url)) {
    requests.set(url, fetch(url, { cache: 'force-cache' }).then(response => {
      if (!response.ok) throw Error('Could not load ' + url);
      return response.json();
    }).catch(error => { requests.delete(url); throw error; }));
  }
  return requests.get(url) as Promise<T>;
}

export function recordFor(row: Listing): Promise<Product> {
  return row.file ? readJson<Product>('./store-data/records/' + row.file + '.json') : Promise.resolve(row as Product);
}
export function useCatalogInventory() {
  const [manifest, setManifest] = useState<Index | null>(null);
  const [changes, setChanges] = useState<Changes>({});
  const latestChanges = useRef<Changes>({});
  const [catalogError, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retryCatalog = useCallback(() => setAttempt(value => value + 1), []);
  useEffect(() => {
    let live = true;
    setError(false);
    Promise.all([readJson<Index>(catalogIndexUrl), idbGet<Changes>('catalog-changes')]).then(([index, saved]) => {
      if (!live) return;
      setManifest(index);
      if (saved) {
        latestChanges.current = { ...saved, ...latestChanges.current };
        setChanges(latestChanges.current);
      }
    }).catch(() => { if (live) setError(true); });
    return () => { live = false; };
  }, [attempt]);

  // Older versions persisted the whole supplier catalog as one IndexedDB value.
  // Migrate personal additions and edits once, after initial rendering.
  useEffect(() => {
    if (!manifest) return;
    let live = true;
    const timer = window.setTimeout(async () => {
      if (await idbGet<boolean>('catalog-migrated')) return;
      const old = await idbGet<Product[]>('products');
      if (!live) return;
      if (Array.isArray(old) && old.length) {
        const base = new Map<string,Listing>(manifest.items.map(p => [p.id, p]));
        const personal: Changes = {};
        for (const p of old) {
          if (!p?.id || !p.title) continue;
          const row = base.get(p.id);
          if (!row || (p.updatedAt && p.updatedAt !== row.updatedAt) || (p.stock != null && p.stock !== row.stock)) personal[p.id] = p;
        }
        if (Object.keys(personal).length) {
          latestChanges.current = { ...personal, ...latestChanges.current };
          setChanges(latestChanges.current);
          // A full quota or interrupted write must allow migration to run again.
          if (!await idbSet('catalog-changes', latestChanges.current)) return;
        }
      }
      safeSetItem('catalog-migrated', true);
    }, 2500);
    return () => { live = false; clearTimeout(timer); };
  }, [manifest]);

  const catalog = useMemo(() => {
    if (!manifest) return [];
    const baseIds = new Set(manifest.items.map(p => p.id));
    const additions = Object.values<Product | null>(changes).filter((p): p is Product => !!p && !baseIds.has(p.id));
    return [...additions, ...manifest.items.flatMap(p => p.id in changes ? (changes[p.id] ? [changes[p.id]!] : []) : [p])];
  }, [manifest, changes]);
  const saveChanges = (edits: Changes, replace = false) => {
    const next = replace ? edits : { ...latestChanges.current, ...edits };
    latestChanges.current = next;
    setChanges(next);
    safeSetItem('catalog-changes', next);
  };
  const setAllProducts = (items: Product[]) => {
    const edits: Changes = Object.fromEntries((manifest?.items || []).map(p => [p.id, null]));
    items.forEach(p => { edits[p.id] = p; });
    saveChanges(edits, true);
  };
  return { catalog, catalogReady: !!manifest, catalogError, retryCatalog, searchFile: manifest?.search,
    saveChanges, setAllProducts };
}

