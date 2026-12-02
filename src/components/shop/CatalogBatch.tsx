import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { recordFor, type Listing } from '../../utils/catalogInventory';
import type { Product } from '../../types';

export function useRecords(rows: Listing[]) {
  const [cache, setCache] = useState<Map<Listing,Product>>(() => new Map());
  const [failed, setFailed] = useState('');
  const [attempt, setAttempt] = useState(0);
  const { catalogError, catalogReady, retryCatalog } = useStore();
  const key = JSON.stringify(rows.map(p => [p.id,p.file,p.updatedAt,p.stock]));
  useEffect(() => {
    let current = true;
    const missing = rows.filter(row => !cache.has(row));
    if (missing.length) {
      setFailed('');
      const pending = missing.map(async row => [row, await recordFor(row)] as const);
      const leading = missing[0] === rows[0] && missing.length > 2 ? 2 : pending.length;
      const publish = (batch: typeof pending) => Promise.all(batch).then(entries => {
        if (current && entries.length) setCache(previous => new Map([...previous, ...entries]));
      }).catch(() => { if (current) setFailed(key); });
      const first = publish(pending.slice(0, leading));
      // Fetch together but publish the lower rows after the first cards.
      const rest = Promise.all(pending.slice(leading));
      void Promise.all([first, rest]).then(([, entries]) => {
        if (current && entries.length) setCache(previous => new Map([...previous, ...entries]));
      }).catch(() => { if (current) setFailed(key); });
    }
    return () => { current = false; };
  }, [key, attempt]);
  const products = rows.flatMap(row => row.file ? (cache.has(row) ? [cache.get(row)!] : []) : [row as Product]);
  return { products, busy: !catalogReady || products.length < rows.length, error: catalogError || failed === key,
    retry: () => { if (catalogError) retryCatalog(); else setAttempt(n => n + 1); } };
}

export function useProductPages(rows: Listing[], query: string, initialLimit = 10) {
  const [windowSize, setWindowSize] = useState({query, count:initialLimit});
  if (windowSize.query !== query) setWindowSize({query, count:initialLimit});
  const count = windowSize.query === query ? windowSize.count : initialLimit;
  const batch = useRecords(rows.slice(0,count));
  const sentinel = useRef<HTMLDivElement>(null);
  const more = count < rows.length;
  const advance = () => setWindowSize(current => current.query === query && current.count === count
    ? {query, count:count+10} : current);
  useEffect(() => {
    if (!sentinel.current || !more || batch.busy || batch.error || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); advance(); }
    }, {rootMargin:'0px 0px 200px 0px'});
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [count,query,more,batch.busy,batch.error]);
  return {...batch, sentinel, more, advance, count};
}
export function BatchStatus({batch}: {batch:ReturnType<typeof useRecords>}) {
  if (batch.error) return <button className="p-3 text-sm underline" onClick={batch.retry}>Retry loading products</button>;
  if (!batch.busy) return null;
  return <div role="status" aria-label="Loading products" className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3" aria-busy="true">
    {[0,1,2,3].map(i => <div key={i} className="aspect-square rounded-xl bg-neutral-100 motion-safe:animate-pulse" />)}
  </div>;
}
export function BatchEnd({batch, nextPage}: {batch:ReturnType<typeof useProductPages>; nextPage?: number}) {
  const controlClass = 'IntersectionObserver' in window ? 'sr-only focus:not-sr-only' : 'p-2 underline';
  return <><BatchStatus batch={batch}/>{batch.more && <div ref={batch.sentinel}>
    {nextPage ? <a href={'./shop-page-' + nextPage + '.html'} rel="next" className={controlClass}
      onClick={event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (!batch.busy) batch.advance();
      }}>Load more products</a> :
      <button className={controlClass} onClick={batch.advance} disabled={batch.busy}>Load more products</button>}
  </div>}</>;
}

