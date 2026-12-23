// Pistas e leitura do código do aluno. Usado pelo server.js e, na versão do site, pelo navegador.
const withoutComments = source => source.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, ' ');

// Nome do arquivo e da classe a executar: a pública; sem ela, a que contém o main.
function classNameOf(source) {
  const code = withoutComments(source); // "class" em comentário não conta
  const publicMatch = code.match(/public\s+(?:final\s+)?class\s+([\p{L}_$][\p{L}\p{M}\p{N}_$]*)/u);
  if (publicMatch) return publicMatch[1];
  const beforeMain = code.split(/\bstatic\s+void\s+main\b/);
  const names = [...(beforeMain.length > 1 ? beforeMain[0] : code).matchAll(/\bclass\s+([\p{L}_$][\p{L}\p{M}\p{N}_$]*)/gu)].map(match => match[1]);
  return (beforeMain.length > 1 ? names.at(-1) : names[0]) || 'Main';
}

// Código copiado de outra IDE costuma começar com "package": a classe então se chama pacote.Classe.
function packageOf(source) {
  const match = withoutComments(source).match(/^\s*package\s+([\p{L}\p{M}\p{N}_$.]+)\s*;/u);
  return match ? `${match[1]}.` : '';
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

if (typeof module !== 'undefined') module.exports = { classNameOf, packageOf, coachHint, csharpCoachHint };
