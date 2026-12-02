// Emit real, linked HTML documents so visitors and crawlers can browse without JavaScript.
import { readFileSync, writeFileSync, readdirSync, unlinkSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { collections, collectionPath, matchesCollection } from '../src/utils/collections.mjs';

const base = new URL(process.env.SITE_URL || 'https://strawbelle.com/');
if (/[?#]/.test(base.href)) throw new Error('SITE_URL must be a clean URL without a query or fragment.');
if (!base.pathname.endsWith('/')) base.pathname += '/';

const template = readFileSync('dist/index.html','utf8');
const filename = readFileSync('src/generated/catalog.ts','utf8').match(/index-[a-f0-9]+\.json/)[0];
const index = JSON.parse(readFileSync(join('dist/store-data',filename),'utf8'));
const activeRecords = new Set(index.items.map(row => row.file + '.json'));
for (const file of readdirSync('dist/store-data/records')) {
  if (!activeRecords.has(file)) unlinkSync(join('dist/store-data/records', file));
}
for (const file of readdirSync('dist/store-data')) {
  if (/^(?:index|search)-[a-f0-9]+\.json$/.test(file) && file !== filename && file !== index.search) {
    unlinkSync(join('dist/store-data', file));
  }
}
const rows = index.items.filter(p => p.status === 'published').sort((a,b) => Date.parse(b.createdAt)-Date.parse(a.createdAt));
const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const itemUrl = p => 'item-' + encodeURIComponent(p.id) + '.html';
const pageUrl = page => 'shop-page-' + page + '.html';
const links = [];
function pageHead(file, title, description, schema, image) {
  const url = new URL(file,base).href;
  const metaImage = new URL(image || 'icons/strawbelle-180.png',base).href;
  const tags = [
    '<link rel="preload" as="fetch" crossorigin="anonymous" href="./store-data/'+escape(filename)+'">',
    '<link rel="canonical" href="'+escape(url)+'">',
    '<meta property="og:url" content="'+escape(url)+'">',
    '<meta property="og:image" content="'+escape(metaImage)+'">',
    '<meta property="og:site_name" content="Strawbelle">',
    '<meta name="twitter:title" content="'+escape(title)+'">',
    '<meta name="twitter:description" content="'+escape(description)+'">',
    '<meta name="twitter:image" content="'+escape(metaImage)+'">',
  ];
  if (schema) tags.push('<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>');
  return template.replace(/<title>[^<]*<\/title>/,()=>'<title>'+escape(title)+'</title>')
    .replace(/(property="og:title" content=")[^"]*/,(_,attr)=>attr+escape(title))
    .replace(/((?:name="description"|property="og:description") content=")[^"]*/g,(_,attr)=>attr+escape(description))
    .replace('</head>',()=>tags.join('\n')+'\n</head>');
}
const store = new URL('#store',base).href;
const collectionLinks = Object.keys(collections)
  .map(category => '<a href="'+collectionPath(category)+'">'+escape(category)+'</a>');
writeFileSync('dist/index.html',pageHead('', 'Strawbelle | Handbags and Fashion Accessories',
  'Explore the Strawbelle catalog of handbags and fashion accessories. Browse collections, product photos and details.',
  {'@context':'https://schema.org','@graph':[
    {'@type':'OnlineStore','@id':store,name:'Strawbelle',url:base.href,logo:new URL('icons/strawbelle-180.png',base).href},
    {'@type':'WebSite',name:'Strawbelle',url:base.href,inLanguage:'en',publisher:{'@id':store}}
  ]}).replace('</noscript>', '<nav aria-label="Shop by category">'+collectionLinks.join(' ')+'</nav></noscript>'));
writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+new URL('sitemap.xml',base).href+'\n');
function emit(file, title, description, content, image) {
  const html = pageHead(file,title,description,null,image)
    .replace(/<div id="root">[\s\S]*?(?=\s*<\/body>)/, '<div id="root"><main class="max-w-7xl mx-auto px-4 py-6">'+content+'</main></div>')
  writeFileSync(join('dist',file),html);
  links.push(new URL(file,base).href);
}
const products = rows.map(row => JSON.parse(readFileSync('dist/store-data/records/'+row.file+'.json','utf8')));
const titleCounts = new Map();
for (const product of products) titleCounts.set(product.title, (titleCounts.get(product.title) || 0) + 1);
for (const [i,p] of products.entries()) {
  const listingTitle = titleCounts.get(p.title) > 1 ? p.title + ' (' + (p.sku || p.id) + ')' : p.title;
  const description = 'View photos and shopping details for ' + listingTitle + ' at Strawbelle.';
  emit(itemUrl(p), listingTitle + ' | STRAWBELLE', description,
    '<a href="./">Home</a><h1>'+escape(p.title)+'</h1><p>$'+escape(p.price)+'</p><img src="'+escape(p.thumbnail)+'" alt="'+escape(p.title)+'" width="320"><p><a href="'+pageUrl(Math.floor(i/10)+1)+'">View collection</a></p>',p.thumbnail);
}
for (let start=0; start<products.length; start+=10) {
  const n=start/10+1;
  const items=products.slice(start,start+10).map(p=>'<li><a href="'+itemUrl(p)+'">'+escape(p.title)+'</a> $'+escape(p.price)+'</li>').join('\n');
  const prev=n>1 ? '<a rel="prev" href="'+pageUrl(n-1)+'">Previous page</a> ' : '';
  const next=start+10<products.length ? '<a rel="next" href="'+pageUrl(n+1)+'">Next page</a>' : '';
  emit(pageUrl(n),'All Creations – Page '+n+' | STRAWBELLE','Explore the Strawbelle collection, page '+n+'.',
    '<a href="./">Home</a><h1>All Creations</h1><ol start="'+(start+1)+'">'+items+'</ol><nav>'+prev+next+'</nav>');
}
for (const [category, collection] of Object.entries(collections)) {
  const matches = products.filter(product => matchesCollection(product, category));
  const path = collectionPath(category).slice(2);
  const canonical = new URL(path, base).href;
  const listId = canonical + '#products';
  const schema = {'@context':'https://schema.org','@graph':[
    {'@type':'CollectionPage',name:collection.heading,description:collection.description,url:canonical,mainEntity:{'@id':listId}},
    {'@type':'BreadcrumbList',itemListElement:[base.href,canonical].map((item,index) => ({
      '@type':'ListItem',position:index+1,name:index ? collection.heading : 'Home',item,
    }))},
    {'@type':'ItemList','@id':listId,itemListElement:matches.map((product,index) => ({
      '@type':'ListItem',position:index+1,url:new URL(itemUrl(product),base).href,
    }))},
  ]};
  const html = pageHead(path, collection.heading + ' | Strawbelle', collection.description, schema,
    'store-data/media/'+collection.image+'.webp')
    .replace(/<div id="root">[\s\S]*?(?=\s*<\/body>)/,
      '<div id="root"><main><a href="./">Home</a><h1>'+escape(collection.heading)+'</h1><p>'+escape(collection.intro)
      +'</p><ul>'+matches.map(product=>'<li><a href="'+itemUrl(product)+'">'+escape(product.title)+'</a></li>').join('')
      +'</ul><nav aria-label="Shop by category">'+collectionLinks.join(' ')+'</nav></main></div>');
  mkdirSync(join('dist',path), {recursive:true});
  const nestedHtml = html.replace('<head>', '<head><base href="../../">');
  writeFileSync(join('dist',path,'index.html'),nestedHtml);
  // Retain existing bookmarks and consolidate the old URL into the new canonical.
  writeFileSync(join('dist','collection-'+category.toLowerCase().replaceAll(' ','-')+'.html'),html);
  links.push(canonical);
}
const firstPage = join('dist',pageUrl(1));
writeFileSync(firstPage,readFileSync(firstPage,'utf8').replace('</main>','<nav>'+collectionLinks.join(' · ')+'</nav></main>'));
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[base.href,...links].map(url=>'<url><loc>'+escape(url)+'</loc></url>').join('')+'</urlset>');
// The original exports remain in the source tree. Their base64 copies serve no runtime requests.
for (const name of readdirSync('dist/catalog')) {
  if (/^(?:strawbelle_|perfumes_catalog_|lady_watches_catalog_).*\.json$/.test(name)) unlinkSync(join('dist/catalog',name));
}
console.log('Published HTML for '+products.length+' products and '+Math.ceil(products.length/10)+' catalog pages.');

// Each static document is shared by its clean and query-tagged request URLs.
for (const url of [base.href, ...links]) {
  const path = decodeURIComponent(url.slice(base.href.length));
  const file = !path || path.endsWith('/') ? path + 'index.html' : path;
  const html = readFileSync(join('dist',file),'utf8');
  const headingMarkup = html.replace(/<!--[\s\S]*?-->|<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const headings = [...headingMarkup.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/gi)];
  const headingText = headings[0]?.[1].replace(/<[^>]*>|&(?:nbsp|#0*160|#x0*a0);/gi, '').trim();
  if (headings.length !== 1 || (headingMarkup.match(/<h1\b/gi) || []).length !== 1 || !headingText) {
    throw new Error('Expected one non-empty H1 in '+file);
  }
  const canonicals = [...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi)];
  if (canonicals.length !== 1 ||
      canonicals[0][0] !== '<link rel="canonical" href="'+escape(url)+'">' ||
      html.includes('An application built with Google AI Studio.')) {
    throw new Error('Invalid search metadata for '+file);
  }
}
console.log('Verified canonical URLs and H1 headings for '+(links.length+1)+' documents.');
