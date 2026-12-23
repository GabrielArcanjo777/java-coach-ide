// Casos de teste de cada exercício. A correção roda o programa do aluno com cada entrada e confere
// o que ele mostrou: o número certo, a palavra certa, a repetição que tinha que acontecer.
// A falha diz com qual entrada aconteceu e o que era esperado, nunca como escrever o código.
(() => {
  const simples = texto => String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  // "1.080,00", "1,080.00", "1080.0" e "R$ 1080" são o mesmo número. "1.080" sozinho vale 1080 e 1,08.
  function numeros(texto) {
    return [...String(texto).matchAll(/-?\d+(?:[.,]\d+)*/g)].flatMap(([bruto]) => {
      const partes = bruto.split(/[.,]/), decimal = parseFloat(`${partes.slice(0, -1).join('')}.${partes.at(-1)}`);
      if (partes.length === 1) return [Number(bruto)];
      const milhar = Number(partes.join(''));
      return partes.length === 2 && partes[1].length === 3 ? [decimal, milhar] : [new Set(bruto.replace(/\d|-/g, '')).size === 1 && partes.length > 2 ? milhar : decimal];
    });
  }
  const tem = (texto, valor, folga = 0.011) => numeros(texto).some(n => Math.abs(n - valor) <= folga);

  // As perguntas que o programa faz ("Digite a nota") saem iguais em todos os casos: ficam fora da conferência.
  function semPerguntas(saidas) {
    if (saidas.length < 2 || new Set(saidas).size === 1) return saidas;
    let igual = 0;
    while (saidas.every(s => igual < s.length && s[igual] === saidas[0][igual])) igual++;
    const corte = saidas[0].slice(0, igual).search(/\S*$/);
    return saidas.map(s => s.slice(corte));
  }

  const caso = (entrada, nome, falha) => ({ entrada: [].concat(entrada).join('\n') + '\n', nome, falha });
  /** Exercício em que cada caso se confere sozinho. */
  const cada = (...casos) => ({ casos, conferir: saidas => semPerguntas(saidas).map((s, i) => casos[i].falha(s)) });
  /** Exercício em que a conferência compara um caso com o outro. */
  const juntos = (casos, conferir) => ({ casos, conferir: saidas => conferir(semPerguntas(saidas), saidas) });

  const palavra = (certa, erradas, esperado) => s => {
    const texto = simples(s);
    return certa.test(texto) && !erradas.some(e => e.test(texto)) ? null : esperado;
  };
  const valores = (lista, esperado) => s => lista.every(v => tem(s, v)) ? null : esperado;
  const ambos = (...regras) => s => regras.map(r => r(s)).find(Boolean) ?? null;

  const hoje = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
  const DIA = 86_400_000;
  const mostrar = s => s.trim() ? null : 'O programa terminou sem mostrar nada.';

  // ---------------------------------------------------------------- os dois idiomas
  const adivinhar = juntos([
    caso(Array.from({ length: 100 }, (_, i) => i + 1), 'palpites de 1 até 100'),
    caso(Array.from({ length: 100 }, (_, i) => 100 - i), 'palpites de 100 até 1')
  ], (_, saidas) => saidas.map((s, i) => {
    const texto = simples(s);
    if (!/acert|parabens|correto|venceu|descobriu/.test(texto)) return 'Um dos palpites era o certo, mas o programa não avisou o acerto.';
    return /maior|menor|alto|baixo|acima|abaixo/.test(texto) ? null : `Depois de cada palpite errado tinha que aparecer uma dica (${i ? 'maior' : 'menor'} que o número secreto).`;
  }));

  const liquido = brutos => juntos(brutos.map(b => caso(b, `salário de ${b.toLocaleString('pt-BR')}`)), saidas => {
    const taxas = saidas.map((s, i) => {
      const n = numeros(s).filter(v => v >= 0 && v <= brutos[i]);
      const par = n.flatMap(a => n.map(b => [a, b])).find(([a, b]) => a <= b && Math.abs(a + b - brutos[i]) <= 0.02 && b < brutos[i]) ?? (n.filter(v => v === 0).length && tem(s, brutos[i]) ? [0, brutos[i]] : null);
      return par && par[0] / brutos[i];
    });
    return taxas.map((taxa, i) => {
      if (taxa === null) return `Esperava o imposto e o salário líquido somando ${brutos[i].toLocaleString('pt-BR')}.`;
      if (i > 0 && taxas[0] !== null && taxa <= taxas[0]) return 'Quem ganha bem mais tem que pagar uma parte maior. A sua conta deu a mesma parte para os dois salários.';
      return null;
    });
  });

  // ---------------------------------------------------------------------------- Java
  const pessoa = (nome, idade, mae, pai) => [nome, idade, mae, pai];
  const cadastro = [pessoa('Maximiliano Albuquerque', 25, 'Ana Lima', 'Rui Lima'), pessoa('Ana Lima', 31, 'Maximiliana Albuquerque', 'Sebastiao Albuquerque')];
  const bissexto = palavra(/bissexto/, [/\bnao\b/], 'Esse ano é bissexto.'), comum = palavra(/\bnao\b|\bcomum\b/, [], 'Esse ano não é bissexto.');
  const triangulo = (certa, frase) => palavra(certa, [/equilatero/, /isosceles/, /escaleno/].filter(t => String(t) !== String(certa)), frase);
  const dias = (d, m, a) => caso([d, m, a], `nascimento em ${d}/${m}/${a}`, s => {
    const vividos = Math.round((hoje() - Date.UTC(a, m - 1, d)) / DIA);
    return tem(s, vividos, 1) ? null : `Esperava ${vividos.toLocaleString('pt-BR')} dias. Confira os anos bissextos no caminho.`;
  });
  const desconto = (valor, abate, final) => caso(valor, `compra de R$ ${valor.toLocaleString('pt-BR')}`, valores(abate ? [abate, final] : [final], abate ? `Esperava desconto de ${abate} e total de ${final}.` : `Abaixo de 500 não tem desconto: o total continua ${final}.`));
  const sequencia = (inicio, soma, lista) => caso([inicio, soma], `começa em ${inicio}, soma ${soma}`, s => {
    const n = numeros(s), i = n.findIndex((_, k) => lista.every((v, j) => n[k + j] === v));
    return i >= 0 ? null : `Esperava a sequência ${lista.join(', ')}.`;
  });

  const java = [
    juntos(cadastro.map((p, i) => caso(p, i ? 'nome mais curto que o dos pais' : 'nome mais longo que o dos pais')), (_, saidas) => {
      const sobra = saidas.map((s, i) => cadastro[i].reduce((t, dado) => t.split(simples(dado)).join(''), simples(s)));
      return saidas.map((s, i) => {
        const falta = cadastro[i].filter(dado => !simples(s).includes(simples(dado)));
        if (falta.length) return `Faltou mostrar: ${falta.join(', ')}.`;
        return i && sobra[0] === sobra[1] ? 'A comparação deu a mesma mensagem para um nome mais longo e para um mais curto que o dos pais.' : null;
      });
    }),
    cada(
      caso([7, 7, 7, 7], 'notas 7, 7, 7 e 7', ambos(valores([7], 'A média é 7.'), palavra(/aprovad/, [/reprovad/, /recupera/], 'Média 7 já aprova.'))),
      caso([5, 6, 7, 6], 'notas 5, 6, 7 e 6', ambos(valores([6], 'A média é 6.'), palavra(/recupera/, [/aprovad/, /reprovad/], 'Média 6 é recuperação.'))),
      caso([6, 7, 7, 7], 'notas 6, 7, 7 e 7', ambos(valores([6.75], 'A média é 6,75. Conta com inteiros perde a parte quebrada.'), palavra(/recupera/, [/aprovad/, /reprovad/], 'Média 6,75 ainda é recuperação.'))),
      caso([5, 5, 5, 5], 'notas 5, 5, 5 e 5', palavra(/recupera/, [/aprovad/, /reprovad/], 'Média 5 é recuperação, não reprovação.')),
      caso([2, 3, 4, 3], 'notas 2, 3, 4 e 3', ambos(valores([3], 'A média é 3.'), palavra(/reprovad/, [/aprovad/, /recupera/], 'Média 3 reprova.')))
    ),
    juntos([caso([100, 'euro'], '100 reais em euro'), caso([200, 'euro'], '200 reais em euro'), caso([100, 'libra'], '100 reais em libra')], saidas => {
      const n = saidas.map(s => numeros(s).filter(v => v > 0 && v !== 100 && v !== 200));
      const dobro = n[0].some(a => n[1].some(b => Math.abs(b - 2 * a) <= 0.03));
      return [n[0].length ? null : 'Não apareceu o valor convertido.', dobro ? null : '200 reais tinham que dar o dobro de 100 reais.',
        n[2].length && !n[2].every(v => n[0].includes(v)) ? null : 'Libra e euro deram o mesmo valor. Cada moeda tem a sua taxa.'];
    }),
    cada(dias(15, 8, 1995), dias(29, 2, 2000), dias(1, 1, 2010)),
    cada(desconto(1200, 120, 1080), desconto(1000, 50, 950), desconto(500, 25, 475), desconto(300, 0, 300)),
    cada(caso(2024, 'ano 2024', bissexto), caso(2023, 'ano 2023', comum), caso(1900, 'ano 1900', comum), caso(2000, 'ano 2000', bissexto)),
    liquido([20_000, 200_000]),
    cada(
      caso([3, 3, 3], 'lados 3, 3 e 3', triangulo(/equilatero/, 'Três lados iguais: equilátero.')),
      caso([5, 5, 3], 'lados 5, 5 e 3', triangulo(/isosceles/, 'Dois lados iguais: isósceles.')),
      caso([3, 5, 5], 'lados 3, 5 e 5', triangulo(/isosceles/, 'Os lados iguais podem vir em qualquer ordem: isósceles.')),
      caso([3, 4, 5], 'lados 3, 4 e 5', triangulo(/escaleno/, 'Três lados diferentes: escaleno.')),
      caso([1, 2, 8], 'lados 1, 2 e 8', palavra(/\bnao\b|invalid|impossivel/, [/equilatero/, /isosceles/, /escaleno/], 'Com esses lados o triângulo não fecha.')),
      caso([1, 2, 3], 'lados 1, 2 e 3', palavra(/\bnao\b|invalid|impossivel/, [/equilatero/, /isosceles/, /escaleno/], 'Quando dois lados somam exatamente o terceiro, o triângulo não fecha.'))
    ),
    juntos([caso(['gato', 'gato'], 'acerta de primeira'), caso(['gato', 'cao', 'rato', 'gato'], 'erra duas vezes e acerta')], (_, saidas) => {
      const certo = s => /sucesso|corret|liberad|bem.?vind|acert|valida/.test(simples(s).replace(/incorret\w*|invalid\w*/g, ''));
      return [certo(saidas[0]) ? null : 'A senha estava certa, mas não apareceu a mensagem de sucesso.',
        !certo(saidas[1]) ? 'Depois de duas senhas erradas veio a certa, e o programa não avisou o sucesso.' : saidas[1].length > saidas[0].length ? null : 'A senha errada foi aceita sem pedir de novo.'];
    }),
    adivinhar,
    cada(sequencia(90, 5, [90, 95, 100]), sequencia(80, 7, [80, 87, 94]), sequencia(10, 30, [10, 40, 70, 100])),
    cada(
      caso('o rato roeu a roupa', '"o rato roeu a roupa"', valores([5], 'Essa frase tem 5 palavras.')),
      caso('oi', '"oi"', valores([1], 'Essa frase tem 1 palavra.')),
      caso('dois   espacos  seguidos', 'palavras com vários espaços no meio', valores([3], 'São 3 palavras: espaço repetido não conta como palavra.'))
    )
  ];

  // ------------------------------------------------------------------------------ C#
  // Dia igual ao mês: a data vale tanto em português quanto em inglês.
  const doisDigitos = n => String(n).padStart(2, '0');
  const data = (n, ano) => `${doisDigitos(n)}/${doisDigitos(n)}/${ano}`;
  const idade = (n, ano) => caso(data(n, ano), `nascimento em ${data(n, ano)}`, s => {
    const agora = new Date();
    let anos = agora.getFullYear() - ano, meses = agora.getMonth() + 1 - n, d = agora.getDate() - n;
    if (d < 0) { meses--; d += new Date(agora.getFullYear(), agora.getMonth(), 0).getDate(); }
    if (meses < 0) { anos--; meses += 12; }
    return [anos, meses].every(v => tem(s, v, 0)) && tem(s, d, 1) ? null : `Esperava ${anos} anos, ${meses} meses e ${d} dias.`;
  });
  const aniversario = n => caso(data(n, 2000), `nascimento em ${data(n, 2000)}`, s => {
    const ano = new Date().getFullYear(), proximo = [ano, ano + 1].map(a => Date.UTC(a, n - 1, n)).find(t => t >= hoje());
    const faltam = Math.round((proximo - hoje()) / DIA);
    return tem(s, faltam, 1) ? null : `Esperava ${faltam} dias.`;
  });
  const temperatura = (c, f, k) => caso(c, `${c} °C`, valores([f, k], `Esperava ${f} °F e ${k} K.`));
  const FAIXAS_IMC = [/abaixo|magreza/, /normal|ideal|adequad|saudavel/, /sobrepeso|acima/, /obes/];
  const imc = (peso, valor, faixa, nome) => caso([peso, 2], `peso ${peso}, altura 2`, ambos(valores([valor], `O IMC é ${valor}.`), palavra(FAIXAS_IMC[faixa], [], `IMC ${valor} é ${nome}.`)));
  const NOTAS = [/insuficiente/, /regular/, /\bbom\b/, /excelente/];
  const formulario = ['Ana Lima', 31, '21999990000', 'ana@exemplo.com'];

  const csharp = [
    cada(idade(10, 2000), idade(5, 1990), idade(12, 1999)),
    cada(aniversario(10), aniversario(3), aniversario(12)),
    cada(
      caso([data(1, 2020), data(1, 2021)], 'de 01/01/2020 a 01/01/2021', valores([366], 'São 366 dias: 2020 foi bissexto.')),
      caso([data(1, 2023), data(2, 2023)], 'de 01/01/2023 a 02/02/2023', valores([32], 'São 32 dias.')),
      caso([data(2, 2023), data(1, 2023)], 'as mesmas datas, invertidas', s => numeros(s).some(n => n === 32) ? null : 'Com as datas trocadas continuam sendo 32 dias, sem sinal negativo.')
    ),
    cada(caso(formulario, 'um cadastro completo', s => {
      const falta = formulario.filter(dado => !simples(s).includes(simples(dado)));
      return falta.length ? `Faltou mostrar: ${falta.join(', ')}.` : null;
    })),
    cada(temperatura(0, 32, 273.15), temperatura(100, 212, 373.15), temperatura(37, 98.6, 310.15), temperatura(-40, -40, 233.15)),
    cada(imc(60, 15, 0, 'abaixo do peso'), imc(88, 22, 1, 'peso normal'), imc(108, 27, 2, 'sobrepeso'), imc(160, 40, 3, 'obesidade')),
    cada(...[[4, 'par'], [7, 'ímpar'], [0, 'par'], [-3, 'ímpar']].map(([n, tipo]) => caso(n, `número ${n}`, tipo === 'par' ? palavra(/\bpar\b/, [/\bimpar\b/], `${n} é par.`) : palavra(/\bimpar\b/, [/\bpar\b/], `${n} é ímpar.`)))),
    cada(
      caso(10, 'nota 10', palavra(NOTAS[3], NOTAS.slice(0, 3), 'Nota 10 é Excelente.')),
      caso(0, 'nota 0', palavra(NOTAS[0], NOTAS.slice(1), 'Nota 0 é Insuficiente.')),
      caso(11, 'nota 11', palavra(/\S/, NOTAS, 'Nota 11 não existe: o programa tinha que avisar em vez de classificar.')),
      caso(-1, 'nota -1', palavra(/\S/, NOTAS, 'Nota negativa não existe: o programa tinha que avisar em vez de classificar.'))
    ),
    liquido([2000, 20_000]),
    cada(...[[5, '5, 4, 3, 2, 1, 0'], [1, '1, 0'], [12, '12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0']].map(([n, lista]) => caso(n, `a partir de ${n}`, s => {
      const texto = s.replace(/\s/g, ''), certo = lista.replace(/\s/g, '');
      if (!texto.includes(certo)) return `Esperava ${lista}.`;
      return texto.includes(`${certo},`) ? 'Sobrou uma vírgula depois do zero.' : null;
    }))),
    cada(...[7, 12].map(n => caso(n, `tabuada do ${n}`, s => {
      const falta = Array.from({ length: 10 }, (_, i) => n * (i + 1)).filter(v => !tem(s, v, 0));
      return falta.length ? `Faltou o resultado ${falta.join(', ')}.` : null;
    }))),
    adivinhar
  ];

  const CASOS = { java, csharp };

  /** Um resultado por caso que rodou: { nome, entrada, saida, falha }. `falha` nula quer dizer que passou. */
  function corrigir(idioma, exercicio, saidas) {
    const { casos, conferir } = CASOS[idioma][exercicio], falhas = conferir(saidas);
    return saidas.map((saida, i) => ({ nome: casos[i].nome, entrada: casos[i].entrada, saida, falha: mostrar(saida) ?? falhas[i] }));
  }

  const api = { CASOS, corrigir, numeros };
  if (typeof module !== 'undefined') module.exports = api; else globalThis.Casos = api;
})();
