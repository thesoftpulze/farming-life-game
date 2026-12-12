// Tiny translation helper. Write every player-visible string as t('English text') or
// t('Sell {0} {1}', n, name). Tables live in src/lang/<code>.js as { 'English text': 'translation' }.
// Missing keys fall back to English.
let table = {};
export let lang = 'en';
export const LANGS = [{ code: 'en', name: 'English' }, { code: 'bn', name: 'বাংলা' }, { code: 'es', name: 'Español' }];

export function t(s, ...args) {
  let r = table[s] || s;
  if (args.length) r = r.replace(/\{(\d+)\}/g, (m, i) => (args[i] !== undefined ? args[i] : m));
  return r;
}

export async function setLang(code) {
  lang = LANGS.some(l => l.code === code) ? code : 'en';
  table = {};
  if (lang !== 'en') {
    try { table = (await import(`./lang/${lang}.js`)).default || {}; } catch (e) { console.warn('lang', lang, e); }
  }
  document.documentElement.lang = lang;
  return lang;
}

export function guessLang() {
  const n = (navigator.language || 'en').toLowerCase();
  return n.startsWith('bn') ? 'bn' : n.startsWith('es') ? 'es' : 'en';
}
