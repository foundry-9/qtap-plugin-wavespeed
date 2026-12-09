import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { builtinModules } from 'node:module';
import {
  HOST_PROVIDED_MODULES,
  stampManifest,
  stampPackageJson,
} from '@quilltap/plugin-sdk';

// Quilltap lends the SDK and zod to every plugin it loads, so they stay out of
// the bundle. Everything else (the wavespeed client) is bundled in.
await build({
  entryPoints: ['index.ts'],
  outfile: 'dist/index.js',
  bundle: true,
  platform: 'node',
  format: 'cjs',
  external: [
    ...HOST_PROVIDED_MODULES,
    'zod/*',
    ...builtinModules,
    ...builtinModules.map((m) => 'node:' + m),
  ],
});

// Quilltap refuses a plugin whose manifest lacks the contract stamp.
for (const [file, stamp] of [
  ['manifest.json', stampManifest],
  ['package.json', stampPackageJson],
]) {
  const stamped = stamp(JSON.parse(readFileSync(file, 'utf8')));
  writeFileSync(file, JSON.stringify(stamped, null, 2) + '\n');
}
