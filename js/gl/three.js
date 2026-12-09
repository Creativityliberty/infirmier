// Chargement unique de three.js : copie locale d'abord, CDN ensuite.
let THREE = null;
for (const u of ['../../vendor/three.module.min.js', 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js', 'https://unpkg.com/three@0.170.0/build/three.module.min.js']) {
  try { THREE = await import(u); break; } catch (e) { /* source suivante */ }
}
if (!THREE) throw new Error('three.js indisponible');
export default THREE;
