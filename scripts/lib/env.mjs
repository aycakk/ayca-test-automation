// envValue(root, key): the key's value in <root>/.env, without quotes; empty
// when unset. Shared by scripts/lib/platform.mjs and scripts/lib/projects.mjs.
import fs from 'node:fs';
import path from 'node:path';

export const envValue = (root, key) => {
  let text = '';
  try {
    text = fs.readFileSync(path.join(root, '.env'), 'utf8');
  } catch {
    return '';
  }
  const lines = text.split('\n').filter(line => line.startsWith(`${key}=`));
  return (lines.at(-1)?.slice(key.length + 1) ?? '').trim().replace(/^(['"])(.*)\1$/, '$2');
};
