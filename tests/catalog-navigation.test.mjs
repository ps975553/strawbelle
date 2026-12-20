// Run with node --import tsx --test tests/catalog-navigation.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useShopNavigation } from '../src/utils/useShopNavigation.ts';

// Exercise the real hook with URL/history stubs, without running layout effects.
function open(path, base = './') {
  const location = new URL(path, 'https://strawbelle.com');
  const loads = [];
  location.assign = href => loads.push(href);
  const history = {
    state: null,
    replaceState(state, _, url) {
      this.state = state;
      if (url) location.href = new URL(url, location).href;
    },
    pushState(state, title, url) { this.replaceState(state, title, url); },
  };
  Object.assign(globalThis, { location, history, window: { scrollY: 0 },
    document: { baseURI: new URL(base, location).href } });
  let nav;
  function Probe() { nav = useShopNavigation(); return null; }
  renderToStaticMarkup(createElement(Probe));
  return { nav, loads, location };
}

test('View All opens the catalog document and preserves tracking', () => {
  const { nav, loads } = open('/?utm_source=test');
  nav.setSelectedCategoryFilter(null);
  nav.setActiveView('shop');
  assert.deepEqual(loads, ['https://strawbelle.com/shop-page-1.html?utm_source=test']);
});

test('changing sort on page 25 resets to the page 1 document', () => {
  const { nav, loads } = open('/shop-page-25.html');
  assert.equal(nav.shopPage, 25);
  nav.setSortBy('price-asc');
  assert.deepEqual(loads, ['https://strawbelle.com/shop-page-1.html#shop?sort=price-asc']);
  const reopened = open(loads[0]).nav;
  assert.equal(reopened.shopPage, 1);
  assert.equal(reopened.sortBy, 'price-asc');
});

test('sorting within a collection stays in place and clearing it returns to the catalog', () => {
  const { nav, loads, location } = open('/collections/handbags/?utm_source=test', '../../');
  nav.setSortBy('rating');
  assert.equal(loads.length, 0);
  assert.equal(location.pathname, '/collections/handbags/');
  nav.setSelectedCategoryFilter(null);
  assert.deepEqual(loads, ['https://strawbelle.com/shop-page-1.html?utm_source=test#shop?sort=rating']);
});

test('legacy shop links still read their filters and page', () => {
  const { nav } = open('/#shop?page=3&sort=discount');
  assert.equal(nav.shopPage, 3);
  assert.equal(nav.sortBy, 'discount');
});

test('clearing a collection loads the clean catalog URL under a project prefix', () => {
  const { nav, loads } = open('/store/collections/ladies-watches/', '../../');
  nav.setSelectedCategoryFilter(null);
  assert.deepEqual(loads, ['https://strawbelle.com/store/shop-page-1.html']);
});

test('product and collection navigation keep query parameters', () => {
  const { nav, loads } = open('/shop-page-2.html?utm_medium=referral');
  nav.setSelectedCategoryFilter('Handbag');
  assert.deepEqual(loads, ['https://strawbelle.com/collections/handbags/?utm_medium=referral']);
  const collection = open(loads[0], '../../');
  collection.nav.openProduct('sb-1787213920542-6-63gxve', true);
  assert.deepEqual(collection.loads, ['https://strawbelle.com/item-sb-1787213920542-6-63gxve.html?utm_medium=referral']);
  assert.equal(open(collection.loads[0]).nav.selectedProductId, 'sb-1787213920542-6-63gxve');
});

test('page one sort changes do not reload the document', () => {
  const { nav, loads, location } = open('/shop-page-1.html?utm_source=test');
  nav.setSortBy('rating');
  assert.equal(loads.length, 0);
  assert.equal(location.href, 'https://strawbelle.com/shop-page-1.html?utm_source=test#shop?sort=rating');
});
