export const collections = {
  Handbag: {
    slug: 'handbags', heading: "Women's Handbags Collection", image: 'handbag-category',
    description: "Explore women's handbags at Strawbelle, from shoulder and crossbody bags to totes and small bags for everyday use.",
    intro: "Choose a tote when you need extra room, a crossbody bag for hands-free carry, or a small shoulder bag for days when you only need the essentials.",
  },
  'Women Perfume': {
    slug: 'women-perfume', heading: "Women's Perfume Collection", image: 'women-perfume-category',
    description: "Browse women's perfumes at Strawbelle and compare individual fragrances before choosing a scent for yourself or a gift.",
    intro: "Start with scents you already enjoy, then check the individual listing for the fragrance name and bottle details.",
  },
  'Ladies Watch': {
    slug: 'ladies-watches', heading: "Women's Watches Collection", image: 'rose-gold-crystal-studded-watch',
    description: "Explore women's watches at Strawbelle and compare dial and strap styles using the individual product photos.",
    intro: "Compare the dial shape and strap style to find a watch that suits how you dress and how often you plan to wear it.",
  },
  'Ladies Sunglasses': {
    slug: 'ladies-sunglasses', heading: "Women's Sunglasses Collection", image: 'ladies-sunglasses-category',
    description: "Browse women's sunglasses at Strawbelle and compare frame shapes and colors across the collection.",
    intro: "Consider frame width and shape alongside color. Check the individual listing for any available fit or lens details.",
  },
  'Luxury Scarves': {
    slug: 'luxury-scarves', heading: 'Scarves Collection', image: 'luxury-scarves-category',
    description: 'Explore scarves at Strawbelle and compare colors and patterns to find a piece that works with your wardrobe.',
    intro: 'Look for a color that pairs with pieces you already wear, and compare patterns in the product photos before choosing.',
  },
  Shoes: {
    slug: 'shoes', heading: "Women's Shoes Collection", image: 'shoes-category',
    description: "Browse women's shoes at Strawbelle and compare available styles for everyday outfits and occasions.",
    intro: 'Consider where you will wear the shoes, then check the individual listing for available sizes and style details.',
  },
};

export const collectionPath = category => './collections/' + collections[category].slug + '/';

export function matchesCollection(product, category) {
  return category === 'Handbag'
    ? !/perfume|fragrance|watch|sunglasses|shoe|scarf|scarves/i.test(product.collection + ' ' + product.category)
    : product.category === category;
}
