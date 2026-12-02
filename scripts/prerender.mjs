// Emit real, linked HTML documents so visitors and crawlers can browse without JavaScript.
import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

const template = readFileSync('dist/index.html','utf8');
const filename = readFileSync('src/generated/catalog.ts','utf8').match(/index-[a-f0-9]+\.json/)[0];
const index = JSON.parse(readFileSync(join('dist/store-data',filename),'utf8'));
const rows = index.items.filter(p => p.status === 'published').sort((a,b) => Date.parse(b.createdAt)-Date.parse(a.createdAt));
const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const itemUrl = p => 'item-' + encodeURIComponent(p.id) + '.html';
const pageUrl = page => 'shop-page-' + page + '.html';
const links = [];
const base = new URL((process.env.SITE_URL || 'https://strawbelle.com/').replace(/\/?$/, '/'));
function emit(file, title, description, content) {
  const html = template.replace('<title>STRAWBELLE</title>','<title>'+escape(title)+'</title>')
    .replaceAll('An application built with Google AI Studio.', escape(description))
    .replace('property="og:title" content="STRAWBELLE"', 'property="og:title" content="'+escape(title)+'"')
    .replace(/<div id="root">[\s\S]*?(?=\s*<\/body>)/, '<div id="root"><main class="max-w-7xl mx-auto px-4 py-6">'+content+'</main></div>')
  writeFileSync(join('dist',file),html);
  links.push(new URL(file,base).href);
}
const products = rows.map(row => JSON.parse(readFileSync('dist/store-data/records/'+row.file+'.json','utf8')));
for (const [i,p] of products.entries()) {
  emit(itemUrl(p), p.title + ' | STRAWBELLE', p.description,
    '<a href="./">Home</a><h1>'+escape(p.title)+'</h1><p>$'+escape(p.price)+'</p><p>'+escape(p.description)+'</p><img src="'+escape(p.thumbnail)+'" alt="'+escape(p.title)+'" width="320" loading="lazy"><p><a href="'+pageUrl(Math.floor(i/10)+1)+'">View collection</a></p>');
}
for (let start=0; start<products.length; start+=10) {
  const n=start/10+1;
  const items=products.slice(start,start+10).map(p=>'<li><a href="'+itemUrl(p)+'">'+escape(p.title)+'</a> $'+escape(p.price)+'</li>').join('\n');
  const prev=n>1 ? '<a rel="prev" href="'+pageUrl(n-1)+'">Previous page</a> ' : '';
  const next=start+10<products.length ? '<a rel="next" href="'+pageUrl(n+1)+'">Next page</a>' : '';
  emit(pageUrl(n),'All Creations – Page '+n+' | STRAWBELLE','Explore the Strawbelle collection, page '+n+'.',
    '<a href="./">Home</a><h1>All Creations</h1><ol start="'+(start+1)+'">'+items+'</ol><nav>'+prev+next+'</nav>');
}
const categories = ['Handbag','Women Perfume','Ladies Watch','Ladies Sunglasses','Luxury Scarves','Shoes'];
const collectionLinks = [];
for (const category of categories) {
  const matches = products.filter(p => category === 'Handbag'
    ? !/perfume|fragrance|watch|sunglasses|shoe|scarf|scarves/i.test(p.collection + ' ' + p.category)
    : p.category === category);
  const url = 'collection-' + category.toLowerCase().replaceAll(' ','-') + '.html';
  emit(url, category + ' | STRAWBELLE', category + ' at Strawbelle.',
    '<a href="./">Home</a><h1>'+escape(category)+'</h1><ul>'+matches.map(p=>'<li><a href="'+itemUrl(p)+'">'+escape(p.title)+'</a></li>').join('')+'</ul>');
  collectionLinks.push('<a href="'+url+'">'+escape(category)+'</a>');
}
const firstPage = join('dist',pageUrl(1));
writeFileSync(firstPage,readFileSync(firstPage,'utf8').replace('</main>','<nav>'+collectionLinks.join(' · ')+'</nav></main>'));
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[base.href,...links].map(url=>'<url><loc>'+escape(url)+'</loc></url>').join('')+'</urlset>');
// The original exports remain in the source tree. Their base64 copies serve no runtime requests.
for (const name of readdirSync('dist/catalog')) {
  if (/^(?:strawbelle_|perfumes_catalog_|lady_watches_catalog_).*\.json$/.test(name)) unlinkSync(join('dist/catalog',name));
}
console.log('Published HTML for '+products.length+' products and '+Math.ceil(products.length/10)+' catalog pages.');
