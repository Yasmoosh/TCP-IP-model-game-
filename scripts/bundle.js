/**
 * Simple, zero-dependency bundler for Network Chef
 * Merges all src/ modules into a single standalone app.js (classic script)
 * so it runs directly on file:/// without browser CORS restrictions!
 */

import fs from 'fs';
import path from 'path';

const files = [
  'src/types/index.js',
  'src/simulation/displayMode.js',
  'src/locales/he.js',
  'src/audio/lofi.js',
  'src/audio/tourVoiceover.js',
  'src/simulation/packet.js',
  'src/simulation/router.js',
  'src/simulation/transport.js',
  'src/renderer/dialogs.js',
  'src/simulation/faults.js',
  'src/simulation/scenarios.js',
  'src/simulation/playerController.js',
  'src/renderer/palette.js',
  'src/renderer/tilemap.js',
  'src/renderer/sprites.js',
  'src/renderer/effects.js',
  'src/ui/hud.js',
  'src/ui/packetXray.js',
  'src/ui/modals.js',
  'src/main.js'
];

let bundledCode = `/**
 * רשת-שף: TCP/IP במסעדה | Packet Bistro
 * Bundled standalone application - runs everywhere including file:///
 */
(function() {
'use strict';
`;

for (const relPath of files) {
  let content = fs.readFileSync(relPath, 'utf8');

  // Remove import statements
  content = content.replace(/^import\s+.*?;?\s*$/gm, '');
  
  // Remove export keywords (e.g. "export const", "export class", "export function", "export default")
  content = content.replace(/^export\s+(default\s+)?/gm, '');

  bundledCode += `\n// --- MODULE: ${relPath} ---\n` + content + '\n';
}

bundledCode += '\n})();\n';

fs.writeFileSync('app.js', bundledCode, 'utf8');
console.log('Successfully bundled into app.js (' + bundledCode.length + ' bytes)');
