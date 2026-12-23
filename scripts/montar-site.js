// Monta a versão do site em dist/site: a pasta public/, web/ e o compilador Java para o navegador.
//
// Uso: node scripts/montar-site.js
// Para publicar, o conteúdo de dist/site vai para a raiz da branch gh-pages.
const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ENGINE = '@live-codes/java-wasm@0.1.0';
const INTEGRITY = 'sha512-9eTN3tTKz368xMgHSeT7PcaXxw8APmi3yLq2QYdAI8QDdc2dK0a8gkk9F6bMK7Cv+T/hNmJnrcp5Hi362/iPqw==';
const ROOT = path.join(__dirname, '..');
const OUTPUT = path.join(ROOT, 'dist', 'site');

// connect-src 'self': o código que a pessoa escreve não consegue mandar nada para fora.
const POLICY = "default-src 'self'; script-src 'self' blob: 'unsafe-eval'; style-src 'self' 'unsafe-inline'; worker-src blob:; base-uri 'none'; form-action 'none'";

function page(html) {
  return html
    .replace('<meta charset="utf-8">', `$&\n  <meta http-equiv="Content-Security-Policy" content="${POLICY}">`)
    .replace(/(<p class="subtitle">.*<\/p>)/, '$1\n    <p class="subtitle">O Java compila e roda no seu navegador. <a href="https://github.com/GabrielArcanjo777/java-coach-ide">Código no GitHub</a></p>')
    .replace('<script src="app.js">', ['coach.js', 'java/java-wasm.iife.js', 'java-no-navegador.js'].map(src => `<script src="${src}"></script>\n  `).join('') + '$&');
}

function downloadEngine(target) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'java-wasm-'));
  try {
    const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const file = execFileSync(npm, ['pack', ENGINE, '--silent'], { cwd: temp, encoding: 'utf8', shell: process.platform === 'win32' }).trim();
    const digest = crypto.createHash('sha512').update(fs.readFileSync(path.join(temp, file))).digest('base64');
    if (`sha512-${digest}` !== INTEGRITY) throw new Error(`${ENGINE} não é o pacote esperado.`);
    execFileSync('tar', ['-xzf', file], { cwd: temp });
    fs.cpSync(path.join(temp, 'package', 'dist'), target, { recursive: true, filter: name => !name.endsWith('.d.ts') });
    for (const notice of ['LICENSE', 'THIRD-PARTY-NOTICES.md']) fs.copyFileSync(path.join(temp, 'package', notice), path.join(target, notice));
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

function build() {
  fs.rmSync(OUTPUT, { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, 'public'), OUTPUT, { recursive: true });
  fs.cpSync(path.join(ROOT, 'web'), OUTPUT, { recursive: true });
  fs.writeFileSync(path.join(OUTPUT, 'index.html'), page(fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8')));
  fs.writeFileSync(path.join(OUTPUT, '.nojekyll'), '');
  downloadEngine(path.join(OUTPUT, 'java'));
}

if (require.main === module) {
  build();
  console.log(`Site em ${path.relative(ROOT, OUTPUT)}`);
}

module.exports = { page };
