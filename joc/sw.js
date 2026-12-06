/* Service worker: folosit DOAR când jocul este instalat ca aplicație de pe o adresă https
 * (de exemplu pe o tabletă Android). La prima deschidere salvează tot jocul pe dispozitiv,
 * iar de atunci jocul pornește și merge complet fără internet.
 * Când jocul e deschis direct din folder (file://) acest fișier nu este folosit deloc. */
const VERSIUNE = 'sania-fermecata-v1';

self.window = self; // texte.js scrie în window.TEXTE
importScripts('js/texte.js');

const FISIERE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/stil.css',
  'js/texte.js',
  'js/motor.js',
  'js/audio.js',
  'js/grafica.js',
  'js/grafica-decor.js',
  'js/scene-inceput.js',
  'js/scene-livrari.js',
  'js/scene-bucatarie.js',
  'js/scene-final.js',
  'js/main.js',
  'iconita/iconita.png',
  'iconita/iconita-192.png'
].concat(Object.keys(self.TEXTE).map((id) => 'audio/voce/' + id + '.mp3'));

self.addEventListener('install', (ev) => {
  ev.waitUntil(
    caches
      .open(VERSIUNE)
      .then((c) => c.addAll(FISIERE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches
      .keys()
      .then((chei) => Promise.all(chei.filter((k) => k !== VERSIUNE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function raspunde(cerere) {
  const dinCache = await caches.match(cerere, { ignoreSearch: true });
  if (!dinCache) return fetch(cerere);
  // elementele audio cer „bucăți” din fișier (Range); le servim din copia salvată
  const interval = /bytes=(\d+)-(\d*)/.exec(cerere.headers.get('range') || '');
  if (!interval) return dinCache;
  const date = await dinCache.arrayBuffer();
  const inceput = Number(interval[1]);
  const sfarsit = interval[2] ? Math.min(Number(interval[2]), date.byteLength - 1) : date.byteLength - 1;
  return new Response(date.slice(inceput, sfarsit + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': dinCache.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': 'bytes ' + inceput + '-' + sfarsit + '/' + date.byteLength,
      'Content-Length': String(sfarsit - inceput + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

self.addEventListener('fetch', (ev) => {
  if (ev.request.method !== 'GET') return;
  ev.respondWith(raspunde(ev.request));
});
