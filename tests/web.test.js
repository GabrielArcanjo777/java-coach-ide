// Roda web/java-no-navegador.js com um compilador de mentira: o que importa aqui é o que chega ao aluno.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const coach = require('../public/coach');
const { page } = require('../scripts/montar-site');

const source = fs.readFileSync(path.join(__dirname, '..', 'web', 'java-no-navegador.js'), 'utf8');

function site(answer) {
  const seen = { started: 0, destroyed: 0, runs: [] };
  const context = {
    ...coach,
    setTimeout: (fn, ms) => setTimeout(fn, ms / 100),
    clearTimeout,
    JavaWasm: {
      createRuntime: async () => {
        seen.started++;
        return {
          run: (code, options) => { seen.runs.push({ code, ...options }); return answer(code); },
          destroy: () => { seen.destroyed++; }
        };
      }
    }
  };
  vm.runInNewContext(source, context);
  return { seen, validate: (code, extra = {}) => context.validateInBrowser({ language: 'java', code, stdin: '', ...extra }) };
}
const failed = (error, extra = {}) => ({ ok: false, stdout: '', stderr: error, error, ...extra });

test('pacote e classe pública com acento não mudam a linha nem a coluna', async () => {
  const { seen, validate } = site(async () => ({ ok: true, stdout: 'x\n', stderr: '', runMs: 1 }));
  const code = 'package a.b;\npublic class Média { public static void main(String[] a) { } }';
  const result = await validate(code, { stdin: 'Ana\n' });
  assert.strictEqual(result.phase, 'concluido');
  const [{ code: sent, input, mainClass }] = seen.runs;
  assert.ok(sent.startsWith(`${' '.repeat(12)}\n       class Média {`));
  assert.ok(sent.includes('Média.main(args)'));
  assert.deepStrictEqual([input, mainClass], ['Ana\n', 'CoachLauncher']);
});

test('erro de compilação mostra a linha do código e a pista', async () => {
  const { validate } = site(async () => failed("Main.java:2: ';' expected"));
  const result = await validate('class A {\n  int x = 1\n}');
  assert.strictEqual(result.phase, 'compilacao');
  assert.strictEqual(result.detail, "Main.java:2: ';' expected\n  int x = 1");
  assert.match(result.hint, /ponto e vírgula/);
});

test('erro na execução chega com o nome que o Java daria', async () => {
  const cases = [
    ['array element access out of bounds', /ArrayIndexOutOfBoundsException/, /length - 1/],
    ['dereferencing a null pointer', /NullPointerException/, /sem objeto/],
    ['COACH_ERRO java.util.InputMismatchException: abc', /^Exception in thread "main" java\.util\.InputMismatchException: abc$/, /esperava número/]
  ];
  for (const [stderr, detail, hint] of cases) {
    const { validate } = site(async () => ({ ok: stderr.startsWith('COACH'), stdout: 'antes\n', stderr, error: stderr, runMs: 1 }));
    const result = await validate('class A { }');
    assert.strictEqual(result.phase, 'execucao');
    assert.strictEqual(result.output, 'antes\n');
    assert.match(result.detail, detail);
    assert.match(result.hint, hint);
  }
});

test('laço infinito e compilador travado reiniciam o compilador', async () => {
  const loop = site(() => new Promise(() => {}));
  assert.match((await loop.validate('class A { }')).detail, /15 segundos/);
  assert.deepStrictEqual([loop.seen.started, loop.seen.destroyed], [2, 1]);

  const stuck = site(async () => failed('Error\n    at https://x/compiler.wasm:wasm-function[12]:0x1'));
  const result = await stuck.validate('class A { }');
  assert.ok(!result.detail.includes('wasm'));
  assert.deepStrictEqual([stuck.seen.started, stuck.seen.destroyed], [2, 1]);
});

test('a página do site carrega o compilador antes do app e não deixa o código falar com fora', () => {
  const html = page(fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8'));
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(match => match[1]);
  assert.deepStrictEqual(scripts, ['casos.js', 'coach.js', 'java/java-wasm.iife.js', 'java-no-navegador.js', 'app.js']);
  assert.match(html, /default-src 'self'/);
  assert.ok(!/https?:/.test(html.match(/Content-Security-Policy" content="([^"]+)"/)[1]));
});
