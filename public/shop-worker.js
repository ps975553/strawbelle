// Keep navigation live so the shop always receives current prices and inventory.
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>STRAWBELLE</title><main style="margin:15vh auto;max-width:28rem;padding:1.5rem;font:1rem/1.5 system-ui"><h1>STRAWBELLE</h1><p>Connect to the internet to open the shop.</p><a href="./">Try again</a></main></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  )));
});
