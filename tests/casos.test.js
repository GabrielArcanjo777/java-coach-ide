// A correção é conferida com o que um programa certo e um errado mostrariam, sem guardar a solução em Java aqui.
const test = require('node:test');
const assert = require('node:assert');
const { CASOS, corrigir, numeros } = require('../public/casos');

const br = n => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const linhas = entrada => entrada.trim().split('\n');
const falhas = (idioma, n, programa) => corrigir(idioma, n - 1, CASOS[idioma][n - 1].casos.map(c => programa(...linhas(c.entrada)))).map(r => r.falha);
const passa = (idioma, n, programa) => assert.deepStrictEqual(falhas(idioma, n, programa).filter(Boolean), [], `${idioma} ${n}`);
const erra = (idioma, n, quantos, programa) => assert.strictEqual(falhas(idioma, n, programa).filter(Boolean).length, quantos, `${idioma} ${n}: ${JSON.stringify(falhas(idioma, n, programa))}`);

const situacao = m => m >= 7 ? 'Aprovado' : m >= 5 ? 'Recuperação' : 'Reprovado';
const media = notas => notas.reduce((s, n) => s + Number(n), 0) / 4;
const bissexto = a => (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;
const progressivo = faixas => v => faixas.reduce((s, [de, ate, taxa]) => s + Math.max(0, Math.min(v, ate) - de) * taxa, 0);
const imposto = progressivo([[0, 24000, 0], [24000, 60000, 0.1], [60000, Infinity, 0.25]]);
const jogo = (dica = true) => (...palpites) => {
  let saida = '';
  for (const p of palpites.map(Number)) { if (p === 42) return `${saida}Parabéns, você acertou!`; saida += dica ? `O número é ${p < 42 ? 'maior' : 'menor'}\n` : 'Tente de novo\n'; }
  return saida;
};

test('são 12 exercícios em cada linguagem, como na lista da página', () => {
  assert.deepStrictEqual([CASOS.java.length, CASOS.csharp.length], [12, 12]);
  for (const { casos } of [...CASOS.java, ...CASOS.csharp]) for (const c of casos) assert.ok(c.nome && c.entrada.endsWith('\n'));
});

test('número é o mesmo com vírgula, ponto e separador de milhar', () => {
  for (const texto of ['R$ 1.080,50', '1,080.50', '1080.5', '1080,50']) assert.ok(numeros(texto).includes(1080.5), texto);
  assert.ok(numeros('1.080').includes(1080));
  assert.deepStrictEqual(numeros('Nota: -3 e 6,75.'), [-3, 6.75]);
});

test('Java: programa certo passa em todos os casos', () => {
  passa('java', 1, (nome, idade, mae, pai) => `Nome: ${nome}\nIdade: ${idade}\nMãe: ${mae}\nPai: ${pai}\nO nome ${nome.length > Math.min(mae.length, pai.length) ? 'tem mais' : 'não tem mais'} letras.`);
  passa('java', 2, (...n) => `Digite a nota 1: Digite a nota 2: Média: ${br(media(n))}\nSituação: ${situacao(media(n))}`);
  passa('java', 3, (v, moeda) => `Valor em reais: Convertido: ${br(v / (moeda === 'euro' ? 6.1 : 7.2))}`);
  passa('java', 4, (d, m, a) => `Você viveu ${Math.floor((Date.now() - new Date(a, m - 1, d)) / 86400000)} dias.`);
  passa('java', 5, v => { const d = v * (v > 1000 ? 0.1 : v >= 500 ? 0.05 : 0); return `Original: ${br(+v)} Desconto: ${br(d)} Final: ${br(v - d)}`; });
  passa('java', 6, a => `Digite um ano para saber se é bissexto ou não: ${a} ${bissexto(+a) ? 'é' : 'não é'} bissexto.`);
  passa('java', 7, v => `Imposto: ${br(imposto(+v))}\nLíquido: ${br(v - imposto(+v))}`);
  passa('java', 8, (a, b, c) => { [a, b, c] = [a, b, c].map(Number).sort((x, y) => x - y); return a + b <= c ? 'Não forma um triângulo' : a === c ? 'Equilátero' : a === b || b === c ? 'Isósceles' : 'Escaleno'; });
  passa('java', 9, (senha, ...t) => t.slice(0, t.indexOf(senha)).map(() => 'Senha incorreta. Tente de novo: ').join('') + 'Senha correta!');
  passa('java', 10, jogo());
  passa('java', 11, (i, s) => { const l = []; for (let n = +i; n <= 100; n += +s) l.push(n); return l.join(', '); });
  passa('java', 12, f => `Total de palavras: ${f.trim().split(/\s+/).length}`);
});

test('Java: os erros mais comuns são pegos', () => {
  erra('java', 1, 1, (nome, idade, mae, pai) => `${nome} ${idade} ${mae} ${pai}\nSeu nome é o maior.`);
  erra('java', 2, 1, (...n) => `Média: ${Math.trunc(media(n))} ${situacao(media(n))}`); // divisão de inteiros
  erra('java', 2, 1, (...n) => `Média: ${media(n)} ${media(n) >= 7 ? 'Aprovado' : media(n) > 5 ? 'Recuperação' : 'Reprovado'}`); // > no lugar de >=
  erra('java', 3, 1, v => `Convertido: ${br(v / 6.1)}`); // ignora a moeda
  erra('java', 4, 3, (d, m, a) => `${(new Date().getFullYear() - a) * 365} dias`);
  erra('java', 5, 1, v => { const d = v * (v >= 1000 ? 0.1 : v >= 500 ? 0.05 : 0); return `Desconto ${br(d)} final ${br(v - d)}`; });
  erra('java', 6, 1, a => a % 4 === 0 ? 'É bissexto' : 'Não é bissexto'); // esquece 1900
  erra('java', 7, 1, v => `Imposto: ${br(v * 0.2)} Líquido: ${br(v * 0.8)}`); // taxa única
  erra('java', 8, 2, (a, b, c) => a === b && b === c ? 'Equilátero' : a === b || b === c || a === c ? 'Isósceles' : 'Escaleno'); // não valida
  erra('java', 9, 1, () => 'Senha correta!');
  erra('java', 10, 2, jogo(false));
  erra('java', 11, 3, (i, s) => `${+i + +s}, ${+i + 2 * s}`);
  erra('java', 12, 1, f => `Palavras: ${f.split(' ').length}`); // espaço repetido
});

test('C#: programa certo passa em todos os casos', () => {
  const ler = d => new Date(+d.slice(6), d.slice(3, 5) - 1, +d.slice(0, 2)), hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  passa('csharp', 1, d => { const n = ler(d); let m = (hoje.getFullYear() - n.getFullYear()) * 12 + hoje.getMonth() - n.getMonth(), dias = hoje.getDate() - n.getDate(); if (dias < 0) { m--; dias += new Date(hoje.getFullYear(), hoje.getMonth(), 0).getDate(); } return `${Math.floor(m / 12)} anos, ${m % 12} meses e ${dias} dias`; });
  passa('csharp', 2, d => { const n = ler(d), p = new Date(hoje.getFullYear(), n.getMonth(), n.getDate()); if (p < hoje) p.setFullYear(p.getFullYear() + 1); return `Faltam ${Math.round((p - hoje) / 86400000)} dias`; });
  passa('csharp', 3, (a, b) => `${Math.abs(Math.round((ler(b) - ler(a)) / 86400000))} dias`);
  passa('csharp', 4, (n, i, t, e) => `Nome: ${n}\nIdade: ${i}\nTelefone: ${t}\nE-mail: ${e}`);
  passa('csharp', 5, c => `Fahrenheit: ${(c * 1.8 + 32).toFixed(2)} Kelvin: ${(+c + 273.15).toFixed(2)}`);
  passa('csharp', 6, (p, a) => { const i = p / a ** 2; return `IMC ${br(i)}: ${i < 18.5 ? 'Abaixo do peso' : i < 25 ? 'Peso normal' : i < 30 ? 'Sobrepeso' : 'Obesidade'}`; });
  passa('csharp', 7, n => `O número é ${n % 2 === 0 ? 'par' : 'ímpar'}.`);
  passa('csharp', 8, n => n < 0 || n > 10 ? 'Nota inválida' : n >= 9 ? 'Excelente' : n >= 7 ? 'Bom' : n >= 5 ? 'Regular' : 'Insuficiente');
  passa('csharp', 9, v => `Bruto ${br(+v)} Desconto ${br(imposto(v * 12) / 12)} Líquido ${br(v - imposto(v * 12) / 12)}`);
  passa('csharp', 10, n => Array.from({ length: +n + 1 }, (_, i) => n - i).join(', '));
  passa('csharp', 11, n => Array.from({ length: 10 }, (_, i) => `${n} x ${i + 1} = ${n * (i + 1)}`).join('\n'));
  passa('csharp', 12, jogo());
});

test('C#: os erros mais comuns são pegos', () => {
  erra('csharp', 3, 1, (a, b) => { const t = d => new Date(+d.slice(6), d.slice(3, 5) - 1, +d.slice(0, 2)); return `${Math.round((t(b) - t(a)) / 86400000)} dias`; });
  erra('csharp', 5, 1, c => `F ${c * 1 + 32} K ${+c + 273.15}`.replace('F 32 ', 'F 32 ').replace(/F 132/, 'F 212').replace(/F -8/, 'F -40')); // 9/5 inteiro
  erra('csharp', 7, 1, n => n % 2 === 1 ? 'ímpar' : 'par'); // resto negativo
  erra('csharp', 8, 2, n => n >= 9 ? 'Excelente' : n >= 5 ? 'Regular' : 'Insuficiente');
  erra('csharp', 10, 3, n => Array.from({ length: +n + 1 }, (_, i) => `${n - i}, `).join(''));
  erra('csharp', 11, 2, n => Array.from({ length: 9 }, (_, i) => n * (i + 1)).join('\n'));
});

test('programa que não mostra nada não passa em nenhum caso', () => {
  for (const idioma of ['java', 'csharp']) CASOS[idioma].forEach(({ casos }, i) => assert.ok(corrigir(idioma, i, casos.map(() => '')).every(r => r.falha)));
});
