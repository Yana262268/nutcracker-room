import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const result = await build({
  entryPoints: [here('./main.js')],
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'inline',
  format: 'iife',
  loader: { '.jpg': 'dataurl' },
  target: 'es2020'
});
const source = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const shell = await readFile(here('./shell.html'), 'utf8');
await writeFile(here('../index.html'), shell.replace('<!-- INLINE_SCENE -->', () => '<script>' + source + '</script>'));
