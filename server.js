const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { classNameOf, packageOf, coachHint, csharpCoachHint } = require('./public/coach');

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC = path.join(__dirname, 'public');
const LOCAL_HOSTS = ['127.0.0.1', 'localhost', '[::1]'];
const JAVA_TIMEOUT_MS = 5000;
const JAVA_MEMORY = '-Xmx256m'; // sem isto a JVM pode usar 1/4 da memória do computador
// No Windows o Java usa a página de código do sistema, e "Olá" chegaria quebrado ao navegador.
const JAVA_UTF8 = ['-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', '-Dstderr.encoding=UTF-8'];

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}

function collect(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    let tooBig = false;
    req.setEncoding('utf8'); // letra acentuada pode vir dividida entre dois pedaços
    req.on('data', chunk => {
      if (data.length + chunk.length > 200_000) tooBig = true;
      if (!tooBig) data += chunk;
    });
    req.on('end', () => resolve(tooBig ? null : data));
    req.on('error', reject);
  });
}

const running = new Map(); // processo -> pasta temporária dele

// Encerra o programa e o que ele tiver aberto. No Linux e no Mac cada execução tem seu próprio grupo de processos.
function killTree(child) {
  if (!child.pid) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }).on('error', () => child.kill());
    return;
  }
  try {
    process.kill(-child.pid, 'SIGKILL');
  } catch {
    // o grupo já terminou
  }
}

function run(command, args, options, input = '', timeoutMs = 10000) {
  return new Promise(resolve => {
    const child = spawn(command, args, { ...options, windowsHide: true, detached: process.platform !== 'win32' });
    running.set(child, options.cwd);
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      killTree(child);
      // sem isto, um processo que escapou segurando a saída deixaria o pedido sem resposta
      child.stdout.destroy();
      child.stderr.destroy();
    }, timeoutMs);
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdin.on('error', () => {}); // o programa pode terminar sem ler toda a entrada
    child.stdout.on('data', b => { if (stdout.length < 80_000) stdout += b; });
    child.stderr.on('data', b => { if (stderr.length < 80_000) stderr += b; });
    child.on('error', err => {
      clearTimeout(timer);
      running.delete(child);
      resolve({ code: -1, stdout, stderr: err.message, timedOut, missing: err.code === 'ENOENT' });
    });
    child.on('close', code => {
      clearTimeout(timer);
      running.delete(child);
      if (process.platform !== 'win32') killTree(child); // filhos que continuaram em segundo plano
      resolve({ code, stdout, stderr, timedOut });
    });
    child.stdin.end(input);
  });
}

// Limpeza é melhor esforço: no Windows a pasta pode ficar presa por um
// instante após o processo fechar, e isso não deve virar erro 500.
function removeTemp(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  } catch {
    // o sistema limpa a pasta temporária depois
  }
}

// Compilador que não está instalado não é erro do aluno: diz o que falta em vez de mandar olhar a linha.
function missingTool(command, install) {
  return {
    phase: 'ambiente',
    ok: false,
    detail: `Não encontrei o comando "${command}" neste computador.`,
    hint: `Seu código não tem culpa. ${install} Depois abra outro terminal, rode npm start de novo e valide.`
  };
}

function compileTimeout(seconds) {
  return {
    phase: 'compilacao',
    ok: false,
    detail: `A compilação passou de ${seconds} segundos e foi interrompida.`,
    hint: 'Seu código não tem culpa: o computador está ocupado ou é a primeira compilação. Valide de novo.'
  };
}

async function validate(code, stdin) {
  const className = classNameOf(code);
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'java-coach-'));
  const file = `${className}.java`; // nome relativo: a mensagem do javac sai "Main.java:5", sem a pasta temporária
  fs.writeFileSync(path.join(temp, file), code, 'utf8');
  try {
    const compiled = await run('javac', [...JAVA_UTF8.map(flag => `-J${flag}`), '-encoding', 'UTF-8', '-d', temp, file], { cwd: temp });
    if (compiled.missing) return missingTool('javac', 'Instale um JDK e confira com javac -version.');
    if (compiled.timedOut) return compileTimeout(10);
    if (compiled.code !== 0) {
      const detail = compiled.stderr || compiled.stdout;
      return { phase: 'compilacao', ok: false, detail, hint: coachHint(detail) };
    }
    const executed = await run('java', [...JAVA_UTF8, JAVA_MEMORY, '-cp', temp, packageOf(code) + className], { cwd: temp }, stdin || '', JAVA_TIMEOUT_MS);
    if (executed.timedOut) {
      return { phase: 'execucao', ok: false, output: executed.stdout, detail: 'A execução ultrapassou 5 segundos.', hint: coachHint('timed out') };
    }
    if (executed.code !== 0) {
      const detail = executed.stderr || `Processo encerrado com código ${executed.code}`;
      return { phase: 'execucao', ok: false, output: executed.stdout, detail, hint: coachHint(detail) };
    }
    return {
      phase: 'concluido',
      ok: true,
      output: executed.stdout || '(O programa terminou sem imprimir nada.)',
      hint: 'Compilou e executou. Agora compare a saída com o enunciado e teste um caso de borda.'
    };
  } finally {
    removeTemp(temp);
  }
}

async function validateCsharp(code, stdin) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'csharp-coach-'));
  const project = path.join(temp, 'Coach.csproj');
  fs.writeFileSync(project, '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net8.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>disable</Nullable></PropertyGroup></Project>', 'utf8');
  fs.writeFileSync(path.join(temp, 'Program.cs'), code, 'utf8');
  try {
    const built = await run('dotnet', ['build', project, '--nologo', '--verbosity', 'quiet'], { cwd: temp }, '', 15000);
    if (built.missing) return missingTool('dotnet', 'Instale o .NET 8 SDK e confira com dotnet --version.');
    if (built.timedOut) return compileTimeout(15);
    if (built.code !== 0) {
      const detail = built.stderr || built.stdout;
      return { phase: 'compilacao', ok: false, detail, hint: csharpCoachHint(detail) };
    }
    const dll = path.join(temp, 'bin', 'Debug', 'net8.0', 'Coach.dll');
    const executed = await run('dotnet', [dll], { cwd: temp }, stdin || '', 7000);
    if (executed.timedOut) return { phase: 'execucao', ok: false, output: executed.stdout, detail: 'A execução ultrapassou 7 segundos.', hint: csharpCoachHint('timed out') };
    if (executed.code !== 0) {
      const detail = executed.stderr || `Processo encerrado com código ${executed.code}`;
      return { phase: 'execucao', ok: false, output: executed.stdout, detail, hint: csharpCoachHint(detail) };
    }
    return { phase: 'concluido', ok: true, output: executed.stdout || '(O programa terminou sem imprimir nada.)', hint: 'Compilou e executou. Agora compare a saída com o enunciado e teste um caso de borda.' };
  } finally {
    removeTemp(temp);
  }
}

function hostnameOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

// /api/validate compila e EXECUTA código. Sem esta checagem, qualquer site
// aberto no navegador poderia mandar um POST text/plain (sem preflight de
// CORS) para 127.0.0.1 e rodar código nesta máquina.
function sameOrigin(req) {
  // Um domínio de fora pode ser apontado para 127.0.0.1 (DNS rebinding) e passar por "mesma origem";
  // quem escuta só nesta máquina só responde pelos nomes dela. No Codespaces HOST é 0.0.0.0 e o nome é outro.
  if ((LOCAL_HOSTS.includes(HOST) || HOST === '::1') && !LOCAL_HOSTS.includes(hostnameOf(`http://${req.headers.host}`))) return false;
  const type = String(req.headers['content-type'] || '').split(';')[0].trim();
  if (type !== 'application/json') return false;
  const site = req.headers['sec-fetch-site'];
  if (site) return site === 'same-origin' || site === 'none';
  const origin = req.headers.origin;
  if (!origin) return true; // cliente fora do navegador (curl, testes)
  try {
    const url = new URL(origin);
    return url.host === req.headers.host || LOCAL_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
}

async function handle(req, res) {
  if (req.method === 'POST' && req.url === '/api/validate') {
    if (!sameOrigin(req)) return send(res, 403, { error: 'Origem não permitida.' });
    let payload;
    try {
      const body = await collect(req);
      if (body === null) return send(res, 400, { error: 'Código inválido ou grande demais.' });
      payload = JSON.parse(body);
    } catch {
      return send(res, 400, { error: 'O pedido não é um JSON válido.' });
    }
    try {
      if (typeof payload?.code !== 'string' || payload.code.length > 100_000) {
        return send(res, 400, { error: 'Código inválido ou grande demais.' });
      }
      const validator = payload.language === 'csharp' ? validateCsharp : validate;
      return send(res, 200, await validator(payload.code, String(payload.stdin || '')));
    } catch (err) {
      return send(res, 500, { error: err.message });
    }
  }

  let requested;
  try {
    requested = req.url === '/' ? '/index.html' : decodeURIComponent(req.url.split('?')[0]);
  } catch {
    return send(res, 400, 'Caminho inválido', 'text/plain; charset=utf-8');
  }
  const safe = path.normalize(requested).replace(/^(\.\.[/\\])+/, '');
  const file = path.join(PUBLIC, safe);
  if (!file.startsWith(PUBLIC + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    return send(res, 404, 'Não encontrado', 'text/plain; charset=utf-8');
  }
  const ext = path.extname(file);
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2' };
  send(res, 200, fs.readFileSync(file), types[ext] || 'application/octet-stream');
}

function createServer() {
  return http.createServer(handle);
}

if (require.main === module) {
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.on(signal, () => {
      for (const [child, temp] of running) {
        killTree(child);
        removeTemp(temp);
      }
      process.exit();
    });
  }
  createServer().listen(PORT, HOST, () => {
    console.log(`Code Coach IDE: http://${HOST}:${PORT}`);
  });
}

module.exports = { createServer, classNameOf, sameOrigin, JAVA_TIMEOUT_MS };

