// Logique pure, testée avec node --test. Aucune donnée de santé n'est manipulée ni stockée.

/** Normalise une saisie de commune : casse, accents, apostrophes, tirets et espaces. */
export function normalizeCommune(s) {
  return String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[’'`]/g, ' ').replace(/\bst\b/g, 'saint').replace(/\bste\b/g, 'sainte')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Recherche locale dans la seule liste confirmée. Jamais d'envoi, jamais de géolocalisation. */
export function coverageLookup(config, query) {
  const q = normalizeCommune(query);
  if (!q) return { status: 'empty' };
  if (q.length < 2) return { status: 'short' };
  if (config.mode !== 'verified' || !config.coverage.length) return { status: 'demo', query: String(query).trim().slice(0, 60) };
  const isCode = /^\d{5}$/.test(q);
  const hit = config.coverage.find(c => isCode ? c.postalCode === q : normalizeCommune(c.commune) === q);
  return hit ? { status: 'covered', commune: hit.commune } : { status: 'unknown', query: String(query).trim().slice(0, 60) };
}

export const COVERAGE_TEXT = {
  empty: 'Saisissez une commune ou un code postal.',
  short: 'Saisissez au moins deux caractères.',
  demo: 'Secteur d\'intervention à confirmer. Ce site de démonstration ne contient aucune liste de communes validée.',
  covered: c => `${c} fait partie du secteur desservi. Cela ne préjuge pas d'un créneau disponible.`,
  unknown: 'Contactez le cabinet pour vérifier les possibilités d\'intervention.',
};

export const wrap = (i, n) => ((i % n) + n) % n;

/** Clavier d'une liste d'onglets : flèches, Début, Fin. Renvoie le nouvel index ou null. */
export function tabKey(key, i, n, vertical = false) {
  const next = vertical ? 'ArrowDown' : 'ArrowRight', prev = vertical ? 'ArrowUp' : 'ArrowLeft';
  if (key === next || (!vertical && key === 'ArrowDown')) return wrap(i + 1, n);
  if (key === prev || (!vertical && key === 'ArrowUp')) return wrap(i - 1, n);
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return null;
}

/** Route par hash : #/soins/slug?x → { path: ['soins','slug'], query }. Un hash sans « / » est une ancre. */
export function parseRoute(hash) {
  const h = String(hash || '');
  if (h && !h.startsWith('#/')) return { anchor: h.slice(1) };
  const [p, q] = h.replace(/^#\/?/, '').split('?');
  return { path: p.split('/').filter(Boolean).map(s => decodeURIComponent(s)).filter(s => /^[\w-]{1,60}$/.test(s)), query: new URLSearchParams(q || '') };
}

/**
 * Avancement du fil : index du dernier échantillon dont le parcours restant reste sous la ligne de lecture.
 * suffixMin[i] = min(y[i..n-1]) est croissant ; recherche dichotomique du premier i tel que suffixMin[i] > line.
 */
export function suffixMin(ys) { const n = ys.length, out = new Float64Array(n); let m = Infinity; for (let i = n - 1; i >= 0; i--) { m = Math.min(m, ys[i]); out[i] = m; } return out; }
export function progressAt(sm, line) {
  let lo = 0, hi = sm.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (sm[mid] > line) hi = mid; else lo = mid + 1; }
  return sm.length > 1 ? Math.max(0, lo - 1) / (sm.length - 1) : 0;
}

/** Courbe de cœur (paramétrique classique), centrée et normalisée à une hauteur de 1. */
export function heartPoints(n = 24) {
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const t = Math.PI + (2 * Math.PI * k) / n; // part de la pointe basse et y revient
    const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([x / 34, -y / 34 + .1]);
  }
  return pts;
}

/** Mode vérifié uniquement après contrôle humain : remplir les champs ne suffit jamais. */
export function isPublishable(config) {
  return config.mode === 'verified' && !!config.verifiedAt && !!config.professionalIdentity && !!config.phone && !!config.address && !!config.legal;
}
