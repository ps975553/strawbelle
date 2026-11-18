import type { Product, ProductColor } from '../types';

const asNumber = (value: unknown, fallback = 0): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const asText = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';

const asTextList = (value: unknown): string[] => {
  const values = Array.isArray(value) ? value : value == null ? [] : [value];
  return values.map(asText).filter(Boolean);
};

const asColors = (value: unknown): ProductColor[] => {
  const values = Array.isArray(value) ? value : value == null ? [] : [value];
  return values.flatMap((entry): ProductColor[] => {
    if (!entry || typeof entry !== 'object') return [];
    const color = entry as Record<string, unknown>;
    const name = asText(color.name);
    if (!name) return [];
    return [{
      name,
      hex: asText(color.hex) || '#C6A56B',
      ...(typeof color.image === 'string' ? { image: color.image } : {}),
    }];
  });
};

const createdAtFrom = (item: Record<string, unknown>, id: string): string => {
  if (typeof item.createdAt === 'string' && item.createdAt.trim()) return item.createdAt;
  const timestamp = /^sb-(\d{13})-/.exec(id)?.[1];
  if (timestamp) {
    const date = new Date(Number(timestamp));
    if (!Number.isNaN(date.getTime())) return date.toISOString();
  }
  return '2026-11-18T00:00:00.000Z';
};

export const mapShoesCatalog = (catalog: unknown): Product[] => {
  if (!Array.isArray(catalog)) return [];

  return catalog.flatMap((entry, index): Product[] => {
    if (!entry || typeof entry !== 'object') return [];

    const item = entry as Record<string, unknown>;
    const title = asText(item.title);
    const thumbnail = typeof item.thumbnail === 'string' ? item.thumbnail : '';
    if (!title || !thumbnail) return [];

    const id = asText(item.id) || `shoes-${index + 1}`;
    const slug = asText(item.slug) || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const galleryImages = asTextList(item.galleryImages);
    const createdAt = createdAtFrom(item, id);
    const details = ([
      ['Shoe Style', item.shoeStyle],
      ['Available Sizes', asTextList(item.availableSizes).join(', ')],
      ['Heel Height', item.heelHeight],
      ['Insole & Sole', item.insoleSole],
      ['Origin', item.origin],
      ['Gender', item.gender],
    ] as [string, unknown][]).flatMap(([label, value]) => {
      const text = asText(value);
      return text ? [`${label}: ${text}`] : [];
    });
    const colors = asColors(item.availableColors);

    return [{
      id,
      title,
      slug,
      sku: asText(item.sku) || `SB-SHOES-${id.toUpperCase()}`,
      collection: asText(item.collection) || 'Shoes',
      category: 'Shoes',
      price: asNumber(item.price),
      oldPrice: typeof item.oldPrice === 'number' ? item.oldPrice : undefined,
      discountPercentage: typeof item.discount === 'number' ? item.discount : undefined,
      // Retain the catalog's original image data without resizing or re-encoding.
      thumbnail,
      galleryImages: galleryImages.length ? galleryImages : [thumbnail],
      colors: colors.length ? colors : [{ name: 'Standard', hex: '#C6A56B' }],
      description: asText(item.description),
      details,
      material: asText(item.material) || 'Shoes',
      lining: 'N/A',
      hardware: 'N/A',
      dimensions: { widthCm: 0, heightCm: 0, depthCm: 0, strapDropCm: 0 },
      weightGrams: asNumber(item.weightGrams),
      stock: asNumber(item.stock),
      rating: asNumber(item.rating),
      reviewsCount: asNumber(item.reviewCount),
      featured: item.featured === true,
      bestSeller: item.bestSeller === true,
      isNewArrival: item.isNewArrival === true,
      status: item.status === 'draft' ? 'draft' : 'published',
      createdAt,
      updatedAt: asText(item.updatedAt) || createdAt,
      reviews: [],
    }];
  });
};
