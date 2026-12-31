// Abre la app aunque no haya internet, y recibe lo que se comparte desde WhatsApp sin que el texto salga del móvil.
const SHELL = "app-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (u.origin !== location.origin) return;
  if (e.request.method === "POST" && u.pathname.endsWith("/compartir")) return e.respondWith((async () => {
    const f = await e.request.formData(), text = [f.get("title"), f.get("text"), f.get("url")].filter(Boolean).join("\n");
    await (await caches.open("compartido")).put("texto", new Response(text));
    return Response.redirect("./?compartido=1", 303);
  })());
  if (e.request.mode !== "navigate" || !/\/agenda\/(index\.html)?$/.test(u.pathname)) return;
  e.respondWith((async () => {   // siempre la última versión; si no hay red, la guardada
    const c = await caches.open(SHELL);
    try { const r = await fetch(u.pathname, { cache: "no-cache", signal: AbortSignal.timeout(6000) }); if (r.ok) await c.put("app", r.clone()); return r; } catch { return (await c.match("app")) || Response.error(); }
  })());
});
