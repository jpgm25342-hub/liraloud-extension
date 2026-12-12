import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const requireFromRoot = createRequire(path.join(REPO_ROOT, 'package.json'));

/** @type {import('esbuild')} */
const esbuild = requireFromRoot('esbuild');

const ENTRYPOINTS = [
  {
    name: 'popup',
    entry: path.join(__dirname, 'src', 'popup', 'popup.ts'),
    outfile: path.join(__dirname, 'popup', 'popup.js'),
    required: true,
  },
  {
    name: 'background',
    entry: path.join(__dirname, 'src', 'background', 'background.ts'),
    outfile: path.join(__dirname, 'background.js'),
    required: false,
  },
  {
    name: 'content-karaoke',
    entry: path.join(__dirname, 'src', 'content', 'contentKaraoke.ts'),
    outfile: path.join(__dirname, 'content-script-karaoke.js'),
    required: false,
  },
];

const MAX_LINES = 300;
const ANY_PATTERN = /:\s*any\b|\bas\s+any\b|<\s*any\s*>|\bany\s*\[\s*\]/;

function walkFiles(dir, extensions) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function validateExtensionRules() {
  const srcFiles = walkFiles(path.join(__dirname, 'src'), ['.ts', '.d.ts']);
  const popupAssets = walkFiles(path.join(__dirname, 'popup'), ['.html', '.css']);
  const violations = [];

  for (const file of [...srcFiles, ...popupAssets]) {
    const raw = fs.readFileSync(file, 'utf8');
    const lines = raw.split(/\r?\n/);
    const rel = path.relative(__dirname, file).replace(/\\/g, '/');

    if (lines.length > MAX_LINES) {
      violations.push(`${rel}: ${lines.length} líneas (límite <= ${MAX_LINES})`);
    }
    if (file.endsWith('.ts')) {
      lines.forEach((line, idx) => {
        if (ANY_PATTERN.test(line)) {
          violations.push(`${rel}:${idx + 1}: uso prohibido de 'any'`);
        }
      });
    }
  }

  if (violations.length > 0) {
    console.error('[build-extension] Violaciones detectadas:');
    for (const v of violations) console.error(`  - ${v}`);
    process.exit(1);
  }
}

async function buildExtension() {
  validateExtensionRules();
  const built = [];

  for (const target of ENTRYPOINTS) {
    if (!fs.existsSync(target.entry)) {
      if (target.required) {
        throw new Error(`Falta entrypoint obligatorio: ${target.entry}`);
      }
      continue;
    }

    await esbuild.build({
      entryPoints: [target.entry],
      outfile: target.outfile,
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: ['chrome114'],
      charset: 'utf8',
      legalComments: 'none',
      banner: {
        js: `/* LiraLoud Extension — Bundle generado desde ${path.relative(__dirname, target.entry).replace(/\\/g, '/')} */`,
      },
    });
    built.push(`${target.name} -> ${path.relative(__dirname, target.outfile).replace(/\\/g, '/')}`);
  }

  console.log(`[build-extension] OK (${built.join(', ')})`);
}

buildExtension().catch((err) => {
  console.error('[build-extension] Error:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
