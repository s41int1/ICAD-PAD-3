import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'www');

// Clean previous www/ bundle
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const FILES_TO_COPY = [
  'index.html',
  'cad-styles.css',
  'cad-app.js',
  'cad-referencias.js',
  'cad-expediente.js',
  'cad-native-ipad.js',
  'cad3d.js',
  'cad3d-rhino.js',
  'manifest.json',
  'sw.js'
];

const DIRS_TO_COPY = [
  'fonts',
  'plantillas'
];

for (const file of FILES_TO_COPY) {
  const src = path.join(root, file);
  if (!fs.existsSync(src)) {
    console.warn(`[prepare-ios-web] Advertencia: no existe ${file}`);
    continue;
  }
  fs.copyFileSync(src, path.join(outDir, file));
}

for (const dir of DIRS_TO_COPY) {
  const src = path.join(root, dir);
  if (!fs.existsSync(src)) {
    console.warn(`[prepare-ios-web] Advertencia: no existe carpeta ${dir}/`);
    continue;
  }
  fs.cpSync(src, path.join(outDir, dir), { recursive: true });
}

// Inside native Capacitor WKWebView (capacitor://sobrecota.local), all assets including
// plantillas/ and fonts/ are bundled natively on disk inside the .ipa — disable Service Worker
// registration cleanly so WebKit never logs SW scheme errors and mark native standalone class.
const indexPath = path.join(outDir, 'index.html');
if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, 'utf8');
  html = html.replace(
    /if\s*\(\s*'serviceWorker'\s+in\s+navigator\s*\)/g,
    "if (false && 'serviceWorker' in navigator)"
  );
  html = html.replace(
    '</head>',
    `<script>window.__SOBRECOTA_NATIVE_IPAD__ = true; document.addEventListener('DOMContentLoaded', function(){ document.body.classList.add('ios-standalone', 'is-standalone'); });</script>\n</head>`
  );
  fs.writeFileSync(indexPath, html, 'utf8');
}

const tplCount = fs.existsSync(path.join(outDir, 'plantillas'))
  ? fs.readdirSync(path.join(outDir, 'plantillas')).length
  : 0;
const fontCount = fs.existsSync(path.join(outDir, 'fonts'))
  ? fs.readdirSync(path.join(outDir, 'fonts')).length
  : 0;

console.log(`[prepare-ios-web] Bundle www/ listo: ${FILES_TO_COPY.length} archivos base, ${tplCount} plantillas MINVU, ${fontCount} fuentes.`);
