// Faz no navegador o que o server.js faz na máquina: compila com o javac, roda e devolve a pista.
// O javac e o TeaVM vêm do pacote @live-codes/java-wasm, baixado por scripts/montar-site.js.
(() => {
  const RUN_LIMIT_MS = 15_000; // compilar para WebAssembly leva de 1 a 3 s; o resto é do programa
  const CODE = 'https://github.com/GabrielArcanjo777/java-coach-ide';
  let engine;

  function startEngine() {
    engine ||= JavaWasm.createRuntime({ baseUrl: 'java/' }).catch(error => {
      engine = null;
      throw new Error(`O compilador Java não carregou (${error.message}).`);
    });
    return engine;
  }

  // O compilador chama o arquivo de Main.java e não aceita pacote. Troca por espaços para não mudar linha nem coluna.
  function adapt(source) {
    return source
      .replace(/^(\s*)(package\s+[^;]+;)/u, (_, start, line) => start + ' '.repeat(line.length))
      .replace(/public(\s+(?:final\s+)?class\s)/gu, '      $1');
  }

  // Sem isto o erro chega só com o texto, e a pista depende do nome da exceção.
  const launcher = className => `
class CoachLauncher {
    public static void main(String[] args) {
        try { ${className}.main(args); }
        catch (Throwable error) { System.err.println("COACH_ERRO " + error.getClass().getName() + ": " + error.getMessage()); }
    }
}`;

  // Erros que o WebAssembly levanta sozinho, com o nome que o Java daria.
  const WASM_ERRORS = [
    [/array element access out of bounds/i, 'java.lang.ArrayIndexOutOfBoundsException'],
    [/null (?:pointer|reference)|illegal cast/i, 'java.lang.NullPointerException'],
    [/call stack/i, 'java.lang.StackOverflowError']
  ];

  function runtimeError({ ok, stderr }) {
    const caught = stderr.match(/^COACH_ERRO (.*)/m);
    if (caught) return `Exception in thread "main" ${caught[1]}`;
    if (ok) return null;
    const known = WASM_ERRORS.find(([pattern]) => pattern.test(stderr));
    return known ? `Exception in thread "main" ${known[1]}` : stderr;
  }

  // Como o javac no terminal: a linha do código aparece embaixo da mensagem.
  function withSourceLines(message, source) {
    const lines = source.split('\n');
    return message.replace(/^Main\.java:(\d+): .*/gm, (error, number) => {
      const line = lines[Math.min(number, lines.length) - 1];
      return line?.trim() ? `${error}\n${line}` : error;
    });
  }

  function restart(java) {
    java.destroy();
    engine = null;
    startEngine().catch(() => {});
  }

  function compileError(java, message, code) {
    if (/wasm-function|\bat .*blob:/.test(message)) {
      restart(java); // o próprio compilador parou, e depois disso ele erra tudo
      if (/divide by zero/.test(message)) { // 1 / 0 escrito no código: o javac de verdade deixa para dar erro ao rodar
        const detail = 'Exception in thread "main" java.lang.ArithmeticException: / by zero';
        return { ok: false, phase: 'execucao', detail, hint: coachHint(detail) };
      }
      return {
        ok: false,
        phase: 'ambiente',
        detail: 'O compilador do site não conseguiu ler este código.',
        hint: `Confira as chaves e os parênteses. Se estiver tudo certo, rode na versão instalada: ${CODE}`
      };
    }
    if (/symbol: +method main\(/.test(message)) {
      const detail = `error: no main method found in class ${classNameOf(code)}`;
      return { ok: false, phase: 'execucao', detail, hint: 'Pista: o programa começa pelo método public static void main(String[] args). Confira se ele existe.' };
    }
    const detail = withSourceLines(message, code);
    const missingInSite = /location: (?:class|interface) java\./.test(message);
    return {
      ok: false,
      phase: 'compilacao',
      detail,
      hint: missingInSite ? `${coachHint(detail)}\nO site não tem todos os métodos do Java. Se o nome estiver certo, rode na versão instalada: ${CODE}` : coachHint(detail)
    };
  }

  globalThis.validateInBrowser = async ({ language, code, stdin }) => {
    if (language === 'csharp') {
      return {
        ok: false,
        phase: 'ambiente',
        detail: 'Aqui no site só o Java roda.',
        hint: `Os exercícios de C# funcionam na versão instalada: ${CODE}`
      };
    }
    const java = await startEngine();
    let timer;
    const timeout = new Promise(resolve => { timer = setTimeout(resolve, RUN_LIMIT_MS); });
    const result = await Promise.race([
      java.run(adapt(code) + launcher(classNameOf(code)), { input: stdin, mainClass: 'CoachLauncher' }),
      timeout
    ]);
    clearTimeout(timer);
    if (!result) {
      restart(java); // um laço infinito só para matando o compilador junto
      return { ok: false, phase: 'execucao', detail: 'A execução passou de 15 segundos e foi interrompida.', hint: coachHint('timed out') };
    }
    if (!result.ok && result.runMs === undefined) return compileError(java, result.error, code);
    const detail = runtimeError(result);
    if (detail) return { ok: false, phase: 'execucao', output: result.stdout, detail, hint: coachHint(detail) };
    return {
      ok: true,
      phase: 'concluido',
      output: result.stdout || '(O programa terminou sem imprimir nada.)',
      hint: 'Compilou e executou. Agora compare a saída com o enunciado e teste um caso de borda.'
    };
  };

  startEngine().catch(() => {}); // adianta o download; se falhar, o aviso aparece ao validar
})();
