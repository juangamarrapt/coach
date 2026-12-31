// Recibe lo que se comparte desde WhatsApp sin que el texto salga del móvil.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "POST" || u.origin !== location.origin || !u.pathname.endsWith("/compartir")) return;
  e.respondWith((async () => {
    const f = await e.request.formData(), text = [f.get("title"), f.get("text"), f.get("url")].filter(Boolean).join("\n");
    await (await caches.open("compartido")).put("texto", new Response(text));
    return Response.redirect("./?compartido=1", 303);
  })());
});
