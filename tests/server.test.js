const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const { createServer, classNameOf, JAVA_TIMEOUT_MS } = require('../server');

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
