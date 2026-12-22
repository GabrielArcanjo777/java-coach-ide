const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { createServer, classNameOf, JAVA_TIMEOUT_MS } = require('../server');

process.env.LC_ALL ||= 'C.UTF-8'; // sem idioma configurado no Linux, o próprio Java não abre arquivo com acento no nome

const semJdk = spawnSync('javac', ['-version']).status === 0 ? false : 'precisa de um JDK no PATH';

function listen() {
  return new Promise(resolve => {
    const server = createServer();
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function post(server, headers, body = '{"code":"class A{}"}') {
  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/validate`, { method: 'POST', headers, body });
  return response.status;
}

test('POST de outro site é recusado antes de compilar qualquer coisa', async () => {
  const server = await listen();
  try {
    // text/plain não dispara preflight de CORS: é assim que um site qualquer chegaria aqui.
    assert.strictEqual(await post(server, { 'Content-Type': 'text/plain' }), 403);
    assert.strictEqual(await post(server, { 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'cross-site' }), 403);
    assert.strictEqual(await post(server, { 'Content-Type': 'application/json', Origin: 'https://atacante.example' }), 403);
  } finally {
    server.close();
  }
});

// O fetch não deixa trocar o Host; é ele que denuncia um domínio de fora apontado para 127.0.0.1 (DNS rebinding).
function postWithHost(server, host) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json', Host: host, Origin: `http://${host}` };
    const request = http.request({ host: '127.0.0.1', port: server.address().port, path: '/api/validate', method: 'POST', headers }, response => {
      response.resume();
      resolve(response.statusCode);
    });
    request.on('error', reject);
    request.end('{"code":1}'); // 403 se a origem for recusada; 400 se passar por ela
  });
}

test('domínio de fora que aponta para 127.0.0.1 é recusado', async () => {
  const server = await listen();
  try {
    assert.strictEqual(await postWithHost(server, 'atacante.example:4173'), 403);
    assert.strictEqual(await postWithHost(server, '127.0.0.1:4173'), 400);
    assert.strictEqual(await postWithHost(server, 'localhost:4173'), 400);
  } finally {
    server.close();
  }
});

test('POST JSON inválido da própria página chega na validação', async () => {
  const server = await listen();
  try {
    // corpo com code não-string: passa pela origem e para na validação de entrada (400), sem rodar javac
    assert.strictEqual(await post(server, { 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'same-origin' }, '{"code":1}'), 400);
  } finally {
    server.close();
  }
});

test('arquivos fora de public/ não são servidos', async () => {
  const server = await listen();
  try {
    const { port } = server.address();
    const index = await fetch(`http://127.0.0.1:${port}/`);
    assert.strictEqual(index.status, 200);
    const escape = await fetch(`http://127.0.0.1:${port}/..%2fserver.js`);
    assert.strictEqual(escape.status, 404);
  } finally {
    server.close();
  }
});

test('nome da classe vem da classe pública e não aceita caminho', () => {
  assert.strictEqual(classNameOf('class Ajuda {}\npublic class Principal {}'), 'Principal');
  assert.strictEqual(classNameOf('// sem classe'), 'Main');
  assert.match(classNameOf('public class ../../x {}'), /^[A-Za-z_$][\w$]*$/);
});

test('limite de execução bate com a mensagem de 5 segundos', () => {
  assert.strictEqual(JAVA_TIMEOUT_MS, 5000);
});

test('sem classe pública, roda a classe que tem o main; comentário não conta', () => {
  assert.strictEqual(classNameOf('class Ajuda {}\nclass Principal { static void main(String[] a) {} }\nclass Outra {}'), 'Principal');
  assert.strictEqual(classNameOf('public class Média {}'), 'Média');
  assert.strictEqual(classNameOf('// a class do exercício\n/* class velha */\nclass Principal {}'), 'Principal');
});

async function validate(payload) {
  const server = await listen();
  try {
    const { port } = server.address();
    const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
    const response = await fetch(`http://127.0.0.1:${port}/api/validate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    return { status: response.status, ...await response.json() };
  } finally {
    server.close();
  }
}
const program = body => `import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    ${body}\n  }\n}`;

test('pedido que não é JSON recebe 400, não 500', async () => {
  assert.strictEqual((await validate('{errado')).status, 400);
  assert.strictEqual((await validate('null')).status, 400);
});

test('pedido grande demais recebe resposta em vez de conexão cortada', async () => {
  const result = await validate({ code: 'x'.repeat(250_000) });
  assert.strictEqual(result.status, 400);
  assert.match(result.error, /grande demais/);
});

test('compilador que estoura o tempo não vira erro do aluno', { skip: process.platform === 'win32' && 'usa um javac de mentira em sh' }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'javac-lento-'));
  fs.writeFileSync(path.join(dir, 'javac'), '#!/bin/sh\nexec /bin/sleep 30\n', { mode: 0o755 });
  const before = process.env.PATH;
  process.env.PATH = `${dir}${path.delimiter}${before}`;
  try {
    const result = await validate({ code: 'class A {}' });
    assert.strictEqual(result.ok, false);
    assert.match(result.detail, /10 segundos/);
  } finally {
    process.env.PATH = before;
    fs.rmSync(dir, { recursive: true });
  }
});

test('compilador ausente explica o que instalar, sem culpar o código', async () => {
  const before = process.env.PATH;
  process.env.PATH = '';
  try {
    for (const [language, tool] of [['java', 'javac'], ['csharp', 'dotnet']]) {
      const result = await validate({ language, code: 'class A {}' });
      assert.strictEqual(result.phase, 'ambiente');
      assert.ok(result.detail.includes(tool));
    }
  } finally {
    process.env.PATH = before;
  }
});

test('compila, lê a entrada e devolve a saída com acento', { skip: semJdk }, async () => {
  const code = program('System.out.println("Olá, " + new Scanner(System.in).nextLine());');
  const result = await validate({ code, stdin: 'João\n' });
  assert.strictEqual(result.phase, 'concluido');
  assert.strictEqual(result.output.trim(), 'Olá, João');
});

test('erro de compilação vira pista com a linha e sem o caminho da pasta temporária', { skip: semJdk }, async () => {
  const result = await validate({ code: program('int x = 1') });
  assert.strictEqual(result.phase, 'compilacao');
  assert.match(result.detail, /^Main\.java:4: error: ';' expected/m);
  assert.match(result.hint, /ponto e vírgula/);
});

test('laço infinito é interrompido', { skip: semJdk }, async () => {
  const result = await validate({ code: program('while (true) {}') });
  assert.strictEqual(result.phase, 'execucao');
  assert.match(result.detail, /5 segundos/);
});

test('classe com acento e código com package rodam', { skip: semJdk }, async () => {
  const main = 'public static void main(String[] a) { System.out.println("ok"); }';
  assert.strictEqual((await validate({ code: `public class Média { ${main} }` })).output, 'ok\n');
  assert.strictEqual((await validate({ code: `package br.com.aula;\npublic class Main { ${main} }` })).output, 'ok\n');
});

test('texto longo com acento chega inteiro na entrada e na saída', { skip: semJdk }, async () => {
  const texto = 'x' + 'é'.repeat(70_000);
  const result = await validate({ code: program('System.out.print(new Scanner(System.in).nextLine());'), stdin: `${texto}\n` });
  assert.strictEqual(result.phase, 'concluido');
  assert.doesNotMatch(result.output, /\uFFFD/);
  assert.ok(result.output.startsWith('xéé'));
});

test('programa que termina sem ler uma entrada enorme não derruba o servidor', { skip: semJdk }, async () => {
  const code = program('System.out.println("não li nada");');
  for (let i = 0; i < 3; i++) {
    assert.strictEqual((await validate({ code, stdin: 'x'.repeat(190_000) })).phase, 'concluido');
  }
});

test('memória do programa tem limite', { skip: semJdk }, async () => {
  const result = await validate({ code: program('byte[] grande = new byte[400 << 20]; System.out.println(grande.length);') });
  assert.strictEqual(result.phase, 'execucao');
  assert.match(result.detail, /OutOfMemoryError/);
});

const semPosix = semJdk || (process.platform === 'win32' && 'usa ps e sleep');
// Padrão preso ao começo da linha: outro processo pode citar o mesmo texto nos argumentos.
const findProcess = pattern => spawnSync('ps', ['-eo', 'args'], { encoding: 'utf8' }).stdout.match(pattern);
// O sistema leva um instante para tirar da lista um processo já encerrado.
async function waitFor(condition) {
  for (let i = 0; i < 200 && !condition(); i++) await new Promise(resolve => setTimeout(resolve, 50));
  return condition();
}

test('no limite de tempo nada continua rodando: nem o Java que segura o encerramento, nem processo filho', { skip: semPosix, timeout: 30_000 }, async () => {
  const hook = 'Runtime.getRuntime().addShutdownHook(new Thread(() -> { while (true) {} })); while (true) {}';
  assert.match((await validate({ code: program(hook) })).detail, /5 segundos/);
  assert.ok(await waitFor(() => !findProcess(/^\S*java .*-cp \S*java-coach-\S+ Main$/m)));
  const child = 'new ProcessBuilder("sleep", "4242.5").inheritIO().start();';
  assert.match((await validate({ code: program(`try { ${child} } catch (Exception e) {}`) })).detail, /5 segundos/);
  assert.ok(await waitFor(() => !findProcess(/^\S*sleep 4242\.5$/m)));
});

test('fechar o servidor também encerra o programa do aluno', { skip: semPosix, timeout: 30_000 }, async () => {
  const probe = await listen();
  const { port } = probe.address();
  await new Promise(resolve => probe.close(resolve));
  const server = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT: String(port) } });
  await new Promise(resolve => server.stdout.once('data', resolve));
  const code = program('while (true) {}').replace('Main', 'FechaServidor');
  const pending = fetch(`http://127.0.0.1:${port}/api/validate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) }).catch(() => {});
  const running = () => findProcess(/^\S*java .*-cp (\S+) FechaServidor$/m);
  assert.ok(await waitFor(running));
  const [, temp] = running();
  server.kill('SIGTERM');
  await pending;
  assert.ok(await waitFor(() => !running()));
  assert.ok(await waitFor(() => !fs.existsSync(temp)));
});
