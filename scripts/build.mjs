import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { build } from 'esbuild';

const html = await readFile('index.html', 'utf8');
const match = html.match(/<script type="module">([\s\S]*?)<\/script>/);
if (!match) throw new Error('Could not find the viewer module script in index.html');

await mkdir('dist', { recursive: true });
await build({
  stdin: { contents: match[1], resolveDir: process.cwd(), sourcefile: 'viewer-entry.js', loader: 'js' },
  outfile: 'dist/viewer.js',
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  minify: true,
  sourcemap: false
});

const outputHtml = html
  .replace(/<script type="importmap">[\s\S]*?<\/script>\s*/,'')
  .replace(/<script type="module">[\s\S]*?<\/script>/,'<script type="module" src="./viewer.js"></script>');
await writeFile('dist/index.html', outputHtml);
await mkdir('dist/poses', { recursive: true });
await copyFile('poses/Standing.json', 'dist/poses/Standing.json');
await writeFile('dist/.nojekyll', '');
console.log('Built self-hosted viewer into dist/');
