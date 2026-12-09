import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const nmDir = process.env.AGP_BUILD_NODE_MODULES || path.join(here, 'node_modules');
const esbuildMain = path.join(nmDir, 'esbuild', 'lib', 'main.js');
const esbuild = await import(
  fs.existsSync(esbuildMain) ? pathToFileURL(esbuildMain).href : 'esbuild'
);

const entry = path.join(here, 'src', 'app.ts');
const template = path.join(here, 'src', 'template.html');
const outHtml = path.join(here, 'app.html');

const result = await esbuild.build({
  entryPoints: [entry],
  bundle: true,
  minify: true,
  format: 'esm',
  target: ['es2022'],
  write: false,
  nodePaths: fs.existsSync(nmDir) ? [nmDir] : [],
});

const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = fs.readFileSync(template, 'utf8').replace('/*__INLINE_JS__*/', () => js);
fs.writeFileSync(outHtml, html, 'utf8');
console.log(`Bundled ${outHtml} (${Buffer.byteLength(html, 'utf8')} bytes)`);
