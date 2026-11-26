const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC = path.join(__dirname, 'public');
const JAVA_TIMEOUT_MS = 5000;

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}

function collect(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > 200_000) req.destroy();
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function run(command, args, options, input = '', timeoutMs = 10000) {
  return new Promise(resolve => {
    const child = spawn(command, args, { ...options, windowsHide: true });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, timeoutMs);
    child.stdout.on('data', b => { if (stdout.length < 80_000) stdout += b; });
    child.stderr.on('data', b => { if (stderr.length < 80_000) stderr += b; });
    child.on('error', err => {
      clearTimeout(timer);
      resolve({ code: -1, stdout, stderr: err.message, timedOut });
    });
    child.on('close', code => {
      clearTimeout(timer);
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

function classNameOf(code) {
  const publicMatch = code.match(/public\s+(?:final\s+)?class\s+([A-Za-z_$][\w$]*)/);
  const anyMatch = code.match(/\bclass\s+([A-Za-z_$][\w$]*)/);
  return (publicMatch || anyMatch || [])[1] || 'Main';
}

function coachHint(text) {
  const rules = [
    [/';' expected|expected.*;/i, 'Pista: procure uma instrução próxima da linha indicada que não terminou com ponto e vírgula.'],
    [/cannot find symbol/i, 'Pista: o Java não reconheceu um nome. Compare a grafia e verifique onde a variável foi declarada.'],
    [/incompatible types/i, 'Pista: uma caixa recebeu um tipo de valor diferente do tipo escrito nela.'],
    [/class .* is public, should be declared/i, 'Pista: o nome da classe pública precisa combinar exatamente com o nome do arquivo.'],
    [/reached end of file while parsing|'}' expected/i, 'Pista: conte os pares de chaves. Algum bloco foi aberto e não foi fechado.'],
    [/ArrayIndexOutOfBoundsException/i, 'Pista: compare o índice acessado com length - 1. Lembre-se de que o primeiro índice é zero.'],
    [/InputMismatchException/i, 'Pista: o Scanner recebeu texto em um método que esperava número.'],
    [/NoSuchElementException/i, 'Pista: o programa pediu mais entradas do que as fornecidas no campo “Entrada simulada”.'],
    [/NumberFormatException/i, 'Pista: o texto convertido não tem o formato numérico esperado.'],
    [/NullPointerException/i, 'Pista: uma variável de referência está sem objeto antes do uso do ponto.'],
    [/timed out/i, 'Pista: provavelmente existe um laço que nunca torna sua condição falsa ou o programa ainda espera uma entrada.']
  ];
  const hit = rules.find(([pattern]) => pattern.test(text));
  return hit ? hit[1] : 'Pista: leia a primeira mensagem de erro, vá até a linha indicada e confira somente essa microetapa antes de alterar o restante.';
}

async function validate(code, stdin) {
  const className = classNameOf(code);
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'java-coach-'));
  const file = path.join(temp, `${className}.java`);
  fs.writeFileSync(file, code, 'utf8');
  try {
    const compiled = await run('javac', ['-encoding', 'UTF-8', file], { cwd: temp });
    if (compiled.code !== 0) {
      const detail = compiled.stderr || compiled.stdout;
      return { phase: 'compilacao', ok: false, detail, hint: coachHint(detail) };
    }
    const executed = await run('java', ['-cp', temp, className], { cwd: temp }, stdin || '', JAVA_TIMEOUT_MS);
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

function csharpCoachHint(text) {
  const rules = [
    [/; expected|CS1002/i, 'Pista: procure uma instrução próxima da linha indicada que não terminou com ponto e vírgula.'],
    [/does not exist in the current context|CS0103/i, 'Pista: o C# não reconheceu um nome. Confira a grafia e onde a variável foi declarada.'],
    [/cannot implicitly convert type|CS0029/i, 'Pista: uma variável recebeu um valor de tipo incompatível. Confira se falta converter a entrada.'],
    [/FormatException/i, 'Pista: o texto digitado não possui o formato esperado para a conversão. Teste uma entrada simples.'],
    [/IndexOutOfRangeException/i, 'Pista: o índice acessado ficou fora dos limites da coleção.'],
    [/DivideByZeroException/i, 'Pista: antes da divisão, descubra qual valor pode estar chegando a zero.'],
    [/timed out/i, 'Pista: o laço pode não estar avançando para tornar sua condição falsa, ou falta uma entrada.']
  ];
  const hit = rules.find(([pattern]) => pattern.test(text));
  return hit ? hit[1] : 'Pista: comece pela primeira mensagem, vá à linha indicada e confira apenas essa microetapa.';
}

async function validateCsharp(code, stdin) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'csharp-coach-'));
  const project = path.join(temp, 'Coach.csproj');
  fs.writeFileSync(project, '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net8.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>disable</Nullable></PropertyGroup></Project>', 'utf8');
  fs.writeFileSync(path.join(temp, 'Program.cs'), code, 'utf8');
  try {
    const built = await run('dotnet', ['build', project, '--nologo', '--verbosity', 'quiet'], { cwd: temp }, '', 15000);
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

// /api/validate compila e EXECUTA código. Sem esta checagem, qualquer site
// aberto no navegador poderia mandar um POST text/plain (sem preflight de
// CORS) para 127.0.0.1 e rodar código nesta máquina.
function sameOrigin(req) {
  const type = String(req.headers['content-type'] || '').split(';')[0].trim();
  if (type !== 'application/json') return false;
  const site = req.headers['sec-fetch-site'];
  if (site) return site === 'same-origin' || site === 'none';
  const origin = req.headers.origin;
  if (!origin) return true; // cliente fora do navegador (curl, testes)
  try {
    const url = new URL(origin);
    return url.host === req.headers.host || ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
  } catch {
    return false;
  }
}

async function handle(req, res) {
  if (req.method === 'POST' && req.url === '/api/validate') {
    if (!sameOrigin(req)) return send(res, 403, { error: 'Origem não permitida.' });
    try {
      const payload = JSON.parse(await collect(req));
      if (typeof payload.code !== 'string' || payload.code.length > 100_000) {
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
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
  send(res, 200, fs.readFileSync(file), types[ext] || 'application/octet-stream');
}

function createServer() {
  return http.createServer(handle);
}

if (require.main === module) {
  createServer().listen(PORT, HOST, () => {
    console.log(`Code Coach IDE: http://${HOST}:${PORT}`);
  });
}

module.exports = { createServer, classNameOf, sameOrigin, JAVA_TIMEOUT_MS };

