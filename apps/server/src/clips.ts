import { clipQuery, songById, type Song } from '@arcade/vinyl';

/**
 * Extraits de Platine : le serveur cherche l'aperçu de 30 secondes que proposent publiquement
 * iTunes (puis Deezer en secours) et redirige le lecteur audio vers lui. Rien n'est stocké :
 * seule l'adresse trouvée est gardée en mémoire un moment.
 */
const TTL_OK = 6 * 3600_000;
const TTL_MISS = 10 * 60_000;
const cache = new Map<string, { url: string | null; at: number }>();
const pending = new Map<string, Promise<string | null>>();

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\(.*?\)|feat\..*$/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Ressemblance entre deux libellés (part des mots du premier retrouvés dans le second). */
function overlap(want: string, got: string): number {
  const a = norm(want).split(' ').filter((w) => w.length > 1);
  const b = new Set(norm(got).split(' '));
  if (!a.length) return 0;
  return a.filter((w) => b.has(w)).length / a.length;
}

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

interface Hit {
  url: string;
  artist: string;
  title: string;
}

function best(song: Song, hits: Hit[]): string | null {
  let top: { score: number; url: string } | null = null;
  for (const h of hits) {
    // Musiques de film : l'interprète varie (orchestres, compilations), on se fie surtout au titre.
    const score = song.film && song.q ? overlap(song.q, `${h.artist} ${h.title}`) : overlap(song.title, h.title) * 2 + overlap(song.artist, h.artist);
    if (!top || score > top.score) top = { score, url: h.url };
  }
  const min = song.film && song.q ? 0.4 : 1.2;
  return top && top.score >= min ? top.url : null;
}

async function itunes(song: Song): Promise<string | null> {
  const term = encodeURIComponent(clipQuery(song));
  const data = (await getJson(`https://itunes.apple.com/search?term=${term}&media=music&entity=song&limit=15&country=FR`)) as {
    results?: { previewUrl?: string; artistName?: string; trackName?: string }[];
  };
  const hits = (data.results ?? [])
    .filter((r) => r.previewUrl)
    .map((r) => ({ url: r.previewUrl!, artist: r.artistName ?? '', title: r.trackName ?? '' }));
  return best(song, hits);
}

async function deezer(song: Song): Promise<string | null> {
  const q = encodeURIComponent(clipQuery(song));
  const data = (await getJson(`https://api.deezer.com/search?q=${q}&limit=15`)) as {
    data?: { preview?: string; title?: string; artist?: { name?: string } }[];
  };
  const hits = (data.data ?? [])
    .filter((r) => r.preview)
    .map((r) => ({ url: r.preview!, artist: r.artist?.name ?? '', title: r.title ?? '' }));
  return best(song, hits);
}

async function lookup(song: Song): Promise<string | null> {
  for (const source of [itunes, deezer]) {
    try {
      const url = await source(song);
      if (url) return url;
    } catch {
      // source indisponible : on essaie la suivante
    }
  }
  return null;
}

/** Adresse de l'extrait d'un titre du catalogue, ou `null` (titre inconnu ou introuvable). */
export async function clipUrl(id: string): Promise<string | null> {
  const song = songById(id);
  if (!song) return null;
  const hit = cache.get(id);
  // Les liens Deezer expirent : on les garde moins longtemps.
  if (hit && Date.now() - hit.at < (hit.url ? (hit.url.includes('dzcdn') ? 3600_000 : TTL_OK) : TTL_MISS)) return hit.url;
  let p = pending.get(id);
  if (!p) {
    p = lookup(song).finally(() => pending.delete(id));
    pending.set(id, p);
  }
  const url = await p;
  if (cache.size > 2000) cache.clear();
  cache.set(id, { url, at: Date.now() });
  return url;
}
