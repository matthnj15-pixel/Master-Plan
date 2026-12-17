// MP-083. Only data crosses into the build. The engine owns all activity rules.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import engine from '../src/engine.js';

function fields(value, keys) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('expected an object');
  for (const key of Object.keys(value)) if (!keys.includes(key)) throw new Error('unknown field ' + key);
  for (const key of keys) if (!Object.hasOwn(value, key)) throw new Error('missing field ' + key);
}

function register(id, type, seen) {
  if (typeof id !== 'string' || id.length > 48 || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id)) {
    throw new Error('invalid ' + type + ' id');
  }
  if (seen.has(id)) throw new Error('duplicate ' + type + ' id ' + id);
  seen.add(id);
}

function text(value, key, limit = 120) {
  if (typeof value !== 'string' || !value.trim() || value.length > limit || /[<>\x00-\x1f]/.test(value)) {
    throw new Error('invalid ' + key);
  }
}

function validateRecipe(recipe, recipeIds) {
  fields(recipe, ['id', 'title', 'description', 'components']);
  register(recipe.id, 'recipe', recipeIds);
  text(recipe.title, 'title');
  text(recipe.description, 'description', 4000);
  if (!Array.isArray(recipe.components)) throw new Error('expected components array');
  const components = recipe.components.map((part, i) => {
    fields(part, ['capability', 'label', 'quantity', 'area']);
    text(part.label, 'label');
    return { ...part, id: 'component-' + (i + 1), sharedWith: null };
  });
  const result = engine.validateProgram({
    version: 2, title: recipe.title, intent: recipe.description, components,
    conditions: { hours: 10, deliveries: 'daytime', access: true, buffer: 0, preserve: 0, affordable: false },
    assumptions: [], omissions: [],
  });
  if (!result.ok) throw new Error(recipe.id + ': ' + result.reasons.join(', '));
}

export function loadPacks(root) {
  const dir = join(root, 'packs');
  const files = readdirSync(dir).filter(name => name.endsWith('.json')).sort();
  if (!files.length) throw new Error('No packs found in ' + dir);
  const packIds = new Set(), recipeIds = new Set();
  return files.map(file => {
    try {
      const pack = JSON.parse(readFileSync(join(dir, file), 'utf8'));
      fields(pack, ['id', 'name', 'recipes']);
      register(pack.id, 'pack', packIds);
      text(pack.name, 'name');
      if (!Array.isArray(pack.recipes) || !pack.recipes.length) throw new Error('expected nonempty recipes array');
      for (const recipe of pack.recipes) validateRecipe(recipe, recipeIds);
      return pack;
    } catch (error) {
      throw new Error('packs/' + file + ': ' + error.message, { cause: error });
    }
  });
}
