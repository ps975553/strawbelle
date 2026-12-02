// Run at build time. The browser never imports the supplier catalogs.
import { readFileSync, mkdirSync, mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { INITIAL_PRODUCTS } from '../src/data/initialData';
import { mapHandbagCatalog } from '../src/utils/handbagCatalog';
import { mapLadyWatchCatalog, mapWomenPerfumeCatalog, mapLadiesSunglassesCatalog, mapLuxuryScarvesCatalog } from '../src/utils/perfumeCatalog';
import { mapShoesCatalog } from '../src/utils/shoesCatalog';

const catalogs = [
  ['strawbelle_handbags_catalog_2026-11-09', mapHandbagCatalog],
  ['strawbelle_handbags_catalog_2026-11-11', mapHandbagCatalog],
  ['strawbelle_handbags_catalog_2026-11-30', mapHandbagCatalog],
  ['perfumes_catalog_all_2026-11-07', mapWomenPerfumeCatalog],
  ['lady_watches_catalog_all_2026-11-07', mapLadyWatchCatalog],
  ['strawbelle_ladies_sunglasses_all_2026-11-07', mapLadiesSunglassesCatalog],
  ['strawbelle_luxury_scarves_all_2026-11-07', mapLuxuryScarvesCatalog],
  ['strawbelle_womens_shoes_catalog_23_items', mapShoesCatalog],
] as const;
const ordered = [...INITIAL_PRODUCTS];
for (const [name, map] of catalogs) {
  ordered.push(...map(JSON.parse(readFileSync('public/catalog/' + name + '.json', 'utf8').replace(/^\uFEFF/, ''))));
}
const products = new Map();
for (const product of ordered) if (!products.has(product.id)) products.set(product.id, product);
const dir = mkdtempSync(join(tmpdir(), 'strawbelle-'));
const file = join(dir, 'products.json');
try {
  writeFileSync(file, JSON.stringify([...products.values()]));
  const processResult = spawnSync(process.env.CATALOG_PYTHON || 'python', ['scripts/prepare_images.py', file], { stdio: 'inherit' });
  if (processResult.error || processResult.status !== 0) throw processResult.error || Error('Catalog preparation failed');
} finally { unlinkSync(file); rmdirSync(dir); }
