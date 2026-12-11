// Génère src/ui/images.ts : table statique des images (React Native exige des require() littéraux).
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
const root = new URL('../assets/img/', import.meta.url).pathname;
const files = [];
(function walk(d) { for (const f of readdirSync(d).sort()) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : /\.(png|jpe?g|webp)$/i.test(f) && files.push(relative(root, p)); } })(root);
const body = files.map((f) => `  '${f}': require('../../assets/img/${f}'),`).join('\n');
writeFileSync(new URL('../src/ui/images.ts', import.meta.url), `// Fichier généré par scripts/gen-images.mjs — ne pas modifier à la main.\n/* eslint-disable */\nexport const IMAGES: Record<string, number> = {\n${body}\n};\n`);
console.log(files.length, 'images');
