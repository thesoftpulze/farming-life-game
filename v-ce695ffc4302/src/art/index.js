// Art registry. Each art file exports `models` (id -> b => void) and optionally `rigs` (id -> rig def).
// Conventions: 1 unit = 1 metre, base sits on y = 0, front faces +Z (toward the camera), centred on x/z.
import * as sample from './sample.js';

const files = [sample];
for (const name of ['characters', 'animals', 'crops', 'items', 'buildings', 'nature', 'extra', 'village', 'river']) {
  try { files.push(await import(`./${name}.js`)); } catch (e) { if (!String(e).includes('Failed to fetch') && !String(e).includes('Cannot find')) console.warn('art', name, e); }
}
export const MODELS = Object.assign({}, ...files.map(f => f.models || {}));
export const RIGS = Object.assign({}, ...files.map(f => f.rigs || {}));
export const MODEL_META = Object.assign({}, ...files.map(f => f.meta || {}));
