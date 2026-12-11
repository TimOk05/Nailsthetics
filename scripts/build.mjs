import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(project, 'dist');
if (path.relative(project, output) !== 'dist') throw new Error('Invalid build output');

await rm(output, { recursive: true, force: true });
await mkdir(output);
for (const item of ['index.html', 'styles.css', 'app.js', 'gloss.js', 'assets']) {
  await cp(path.join(project, item), path.join(output, item), { recursive: true });
}
