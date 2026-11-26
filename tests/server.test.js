const test = require('node:test');
const assert = require('node:assert');
const { createServer, classNameOf, JAVA_TIMEOUT_MS } = require('../server');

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
