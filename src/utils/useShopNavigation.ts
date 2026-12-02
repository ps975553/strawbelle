import { useLayoutEffect, useRef, useState } from 'react';
import type { HandbagCategory } from '../types';
import { collections, collectionPath } from './collections.mjs';

type Page = 'home' | 'shop' | 'product-detail' | 'about' | 'contact' | 'privacy-policy' | 'return-policy';
const sorts = ['newest', 'price-asc', 'price-desc', 'rating', 'discount'] as const;
type Sort = typeof sorts[number];
type Route = {
  page: Page;
  product: string | null;
  category: HandbagCategory | null;
  sort: Sort;
  shopPage: number;
};
const defaults: Route = { page: 'home', product: null, category: null, sort: 'newest', shopPage: 1 };

function parseRoute(hash: string): Route {
  if (hash.startsWith('#product-')) {
    try {
      const product = decodeURIComponent(hash.slice(9));
      if (product) return { ...defaults, page: 'product-detail', product };
    } catch { /* Unreadable links open the home page. */ }
  }
  const [page, query] = hash.slice(1).split('?');
  if (page === 'shop') {
    const params = new URLSearchParams(query);
    const sort = params.get('sort') as Sort;
    return { ...defaults, page, category: params.get('category') as HandbagCategory | null,
      shopPage: Math.max(1, parseInt(params.get('page') || '1', 10) || 1),
      sort: sorts.includes(sort) ? sort : defaults.sort };
  }
  if (page === 'contact' || page === 'about' || page === 'privacy-policy' || page === 'return-policy') {
    return { ...defaults, page };
  }
  return defaults;
}

function routeHash(route: Route) {
  if (route.page === 'home') return '';
  if (route.page === 'product-detail') return '#product-' + encodeURIComponent(route.product!);
  const params = new URLSearchParams();
  if (route.shopPage > 1) params.set('page', String(route.shopPage));
  if (route.category) params.set('category', route.category);
  if (route.sort !== defaults.sort) params.set('sort', route.sort);
  return '#' + route.page + (params.size ? '?' + params : '');
}

function newEntryKey() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
}

function readEntry() {
  const file = location.pathname.split('/').pop() || '';
  const page = /^shop-page-(\d+)\.html$/.exec(file);
  const category = /^collection-([a-z-]+)\.html$/.exec(file);
  const nestedSlug = /\/collections\/([a-z-]+)(?:\/index\.html|\/)?$/.exec(location.pathname)?.[1];
  const categoryName = Object.entries(collections).find(([, value]) => value.slug === nestedSlug)?.[0]
    ?? category?.[1].split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
  const item = /^item-(.+)\.html$/.exec(file);
  const hash = location.hash || (item ? '#product-' + item[1] : categoryName ? '#shop?category=' + encodeURIComponent(categoryName) : page ? '#shop?page=' + page[1] : '');
  const saved = history.state?.strawbelle;
  const match = saved?.hash === hash;
  return { route: parseRoute(hash), hash, key: match ? saved.key as string : newEntryKey(),
    y: match ? Number(saved.y) || 0 : 0 };
}

export function useShopNavigation() {
  const [entry, setEntry] = useState(readEntry);
  const current = useRef(entry);
  const positions = useRef(new Map<string, number>());
  const restoring = useRef(false);

  function savePosition() {
    if (restoring.current) return;
    const { key, hash } = current.current;
    positions.current.set(key, window.scrollY);
    history.replaceState({ ...history.state, strawbelle: { key, hash, y: window.scrollY } }, '');
  }

  useLayoutEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    function restore() {
      const next = readEntry();
      if (next.key === current.current.key && next.hash === current.current.hash) return;
      next.y = positions.current.get(next.key) ?? next.y;
      current.current = next;
      restoring.current = true;
      setEntry(next);
    }
    function remember() {
      if (!restoring.current) positions.current.set(current.current.key, window.scrollY);
    }
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    window.addEventListener('scroll', remember, { passive: true });
    window.addEventListener('pagehide', savePosition);
    return () => {
      history.scrollRestoration = previous;
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
      window.removeEventListener('scroll', remember);
      window.removeEventListener('pagehide', savePosition);
    };
  }, []);

  useLayoutEffect(() => {
    const { key, hash, y } = current.current;
    history.replaceState({ ...history.state, strawbelle: { key, hash, y } }, '');
    restoring.current = true;
    const observer = new ResizeObserver(move);
    function stop() { restoring.current = false; observer.disconnect(); }
    function move() {
      window.scrollTo({ top: y, behavior: 'instant' });
      if (Math.abs(window.scrollY - y) < 2) stop();
    }
    observer.observe(document.body);
    move();
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    return () => {
      stop();
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
  }, [entry.key]);

  function navigate(route: Route, replace = false) {
    const hash = routeHash(route);
    if (hash === current.current.hash) return;
    savePosition();
    const key = replace ? current.current.key : newEntryKey();
    const y = replace ? window.scrollY : 0;
    const next = { route, key, hash, y };
    const shopRoot = new URL('./', document.baseURI);
    const collection = route.page === 'shop' && route.category && Object.hasOwn(collections, route.category)
      ? new URL(collectionPath(route.category), shopRoot)
      : null;
    if (collection && collection.pathname !== location.pathname) {
      collection.search = location.search;
      if (route.sort !== defaults.sort) collection.hash = hash;
      location.assign(collection.href);
      return;
    }
    const isCatalogPage = /\/shop-page-\d+\.html$/.test(location.pathname);
    if (!collection && location.pathname !== shopRoot.pathname && (route.page !== 'shop' || !isCatalogPage)) {
      const destination = route.page === 'shop' ? new URL('shop-page-1.html', shopRoot) : shopRoot;
      destination.search = location.search;
      destination.hash = hash;
      location.assign(destination.href);
      return;
    }
    const path = collection?.pathname ?? (route.page === 'shop' ? location.pathname : shopRoot.pathname);
    const url = path + location.search + hash;
    const state = { ...history.state, strawbelle: { key, hash, y } };
    if (replace) history.replaceState(state, '', url);
    else history.pushState(state, '', url);
    current.current = next;
    setEntry(next);
  }
  function editShop(changes: Partial<Pick<Route, 'category' | 'sort'>>) {
    const inShop = current.current.route.page === 'shop';
    navigate({ ...(inShop ? current.current.route : defaults), page: 'shop', shopPage: 1, ...changes }, inShop);
  }
  return {
    shopPage: entry.route.shopPage, entryKey: entry.key, activeView: entry.route.page, selectedProductId: entry.route.product, selectedCategoryFilter: entry.route.category,
    sortBy: entry.route.sort,
    setSortBy: (sort: Sort) => editShop({ sort }),
    setSelectedCategoryFilter: (category: HandbagCategory | null) => editShop({ category }),
    setActiveView: (page: Page) => {
      if (current.current.route.page !== page && page !== 'product-detail') navigate({ ...defaults, page });
    },
    openProduct: (product: string, hasStaticPage: boolean) => {
      if (!hasStaticPage) {
        navigate({ ...defaults, page: 'product-detail', product });
        return;
      }
      if (current.current.route.product === product) return;
      savePosition();
      const url = new URL('item-' + encodeURIComponent(product) + '.html', document.baseURI);
      url.search = location.search;
      location.assign(url.href);
    },
    goBack: () => history.back(),
  };
}
