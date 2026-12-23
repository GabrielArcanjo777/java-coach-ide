const code = document.querySelector('#code');
const stdin = document.querySelector('#stdin');
const run = document.querySelector('#run');
const grade = document.querySelector('#grade');
const cases = document.querySelector('#cases');
const format = document.querySelector('#format');
const detectInputs = document.querySelector('#detectInputs');
const dynamicInputs = document.querySelector('#dynamicInputs');
const lineNumbers = document.querySelector('#lineNumbers');
const autocomplete = document.querySelector('#autocomplete');
const output = document.querySelector('#output');
const hint = document.querySelector('#hint');
const status = document.querySelector('#status');
const exercise = document.querySelector('#exercise');
const javaTab = document.querySelector('#javaTab');
const csharpTab = document.querySelector('#csharpTab');
const fileName = document.querySelector('#fileName');
const inputApi = document.querySelector('#inputApi');
const outputApi = document.querySelector('#outputApi');
const mission = document.querySelector('#mission');
const statementText = document.querySelector('#statementText');
const requirementsText = document.querySelector('#requirementsText');
const question = document.querySelector('#question');
const questionLevel = document.querySelector('#questionLevel');
const reflection = document.querySelector('#reflection');
const previousQuestion = document.querySelector('#previousQuestion');
const nextQuestion = document.querySelector('#nextQuestion');
const memoryFields = {
  inputs: document.querySelector('#memoryInputs'),
  process: document.querySelector('#memoryProcess'),
  output: document.querySelector('#memoryOutput')
};
const memoryChecks = {
  inputs: document.querySelector('#checkInputs'),
  process: document.querySelector('#checkProcess'),
  output: document.querySelector('#checkOutput')
};

const exerciseDetails = [
  ['Crie um programa em Java que solicite ao usuário seu nome completo, idade, nome da mãe e nome do pai. O programa deve exibir as informações de forma organizada e verificar se o nome do usuário tem mais letras que o nome da mãe ou do pai.', 'Use Scanner para todas as entradas.\nCompare os tamanhos das Strings.\nExiba as informações de forma organizada.'],
  ['Solicite quatro notas bimestrais. Calcule a média e informe se o usuário foi aprovado (média maior ou igual a 7), está em recuperação (média entre 5 e 6,9) ou foi reprovado (média menor que 5).', 'Use Scanner.\nCalcule a média aritmética.\nVerifique corretamente as três condições.'],
  ['Peça um valor em reais e uma moeda de destino: dólar, euro ou libra. Converta o valor usando taxas de câmbio predefinidas no código.', 'Use Scanner.\nDefina as taxas no código.\nMostre o resultado com duas casas decimais.'],
  ['Solicite a data de nascimento do usuário (dia, mês e ano) e calcule sua idade total em dias.', 'Use Scanner.\nConsidere os anos bissextos.\nExiba o total de dias.'],
  ['Solicite o valor de uma compra. Acima de R$ 1.000, aplique 10% de desconto; entre R$ 500 e R$ 1.000, aplique 5%; abaixo de R$ 500, não aplique desconto.', 'Use estruturas condicionais.\nMostre valor original, desconto e valor final.'],
  ['Peça um ano ao usuário e verifique se ele é bissexto.', 'Use estruturas condicionais.\nAplique corretamente as regras de ano bissexto.\nMostre uma mensagem clara.'],
  ['Solicite o salário bruto anual e calcule o imposto de renda usando faixas e alíquotas progressivas definidas no código.', 'Use estruturas condicionais.\nCalcule o imposto progressivamente.\nMostre imposto e salário líquido.'],
  ['Solicite os comprimentos dos três lados de um triângulo. Verifique se eles formam um triângulo válido e classifique-o como equilátero, isósceles ou escaleno.', 'Valide o triângulo antes da classificação.\nUse estruturas condicionais.\nMostre a classificação correta.'],
  ['Solicite o cadastro de uma senha e depois peça a senha novamente até que ela seja digitada corretamente.', 'Use um laço de repetição.\nCompare Strings corretamente.\nMostre uma mensagem de sucesso.'],
  ['Gere aleatoriamente um número entre 1 e 100. Peça palpites até o usuário acertar, informando se cada palpite é maior ou menor que o número secreto.', 'Use Random.\nUse um laço de repetição.\nMostre dicas após cada palpite.'],
  ['Solicite um valor inicial e um incremento. Mostre uma sequência que começa no valor inicial e aumenta pelo incremento até ultrapassar 100.', 'Use um laço de repetição.\nMostre os números separados por vírgulas.'],
  ['Solicite uma frase e conte quantas palavras ela possui, utilizando split() para separar as palavras.', 'Use um laço para percorrer o resultado.\nUse split().\nMostre o total de palavras.']
];

const exercises = [
  ['1. Cadastro de usuário', 'Receber dados pessoais, organizá-los e comparar os tamanhos dos nomes.', ['Quais são exatamente as quatro entradas?', 'Que tipo Java representa cada entrada? Alguma pode conter espaços?', 'Qual método de String informa a quantidade de caracteres?', 'Quais comparações descobrem se o nome do usuário é maior que o da mãe ou o do pai?']],
  ['2. Média de notas', 'Ler quatro notas, calcular uma média e classificá-la.', ['Quais valores entram e qual novo valor deve ser calculado?', 'Qual é a fórmula da média de quatro números?', 'Quais são as três faixas de resultado?', 'Em qual ordem testar as faixas para evitar sobreposição?']],
  ['3. Conversor de moedas', 'Converter reais usando uma moeda escolhida e taxas fixas.', ['Quais são as duas entradas?', 'Onde as três taxas ficarão armazenadas?', 'Que estrutura combina com opções exatas como dólar, euro e libra?', 'Como imprimir exatamente duas casas decimais?']],
  ['4. Idade em dias', 'Calcular dias vividos considerando datas e anos bissextos.', ['Quais partes da data precisam ser recebidas?', 'Por que não basta multiplicar a idade por 365?', 'Como identificar se um ano é bissexto?', 'Quais microcálculos podem ser testados separadamente?']],
  ['5. Descontos progressivos', 'Aplicar uma porcentagem conforme a faixa da compra.', ['Qual é a entrada e quais três valores aparecem na saída?', 'Quais são as três faixas?', 'Qual faixa deve ser testada primeiro?', 'Depois da porcentagem, quais dois cálculos ainda faltam?']],
  ['6. Ano bissexto', 'Validar um ano usando divisibilidade e condições combinadas.', ['Qual operador informa o resto de uma divisão?', 'Como testar divisibilidade por 4?', 'O que muda para anos divisíveis por 100 e 400?', 'Como unir as regras usando E, OU e parênteses?']],
  ['7. Imposto de renda', 'Calcular imposto progressivo por faixas.', ['Qual é a entrada e quais valores finais devem aparecer?', 'Progressivo significa aplicar uma alíquota ao salário inteiro?', 'Como dividir a renda em pedaços de cada faixa?', 'Que valores simples testariam cada faixa isoladamente?']],
  ['8. Classificação de triângulos', 'Validar os lados e depois classificar o triângulo.', ['Quais são as três entradas?', 'Qual regra determina se os lados formam um triângulo?', 'O que caracteriza equilátero, isósceles e escaleno?', 'Por que validar antes de classificar?']],
  ['9. Validador de senha', 'Repetir a solicitação até a senha estar correta.', ['Quais são as duas fases do programa?', 'Você sabe quantas tentativas acontecerão?', 'Qual laço combina com tentativas desconhecidas?', 'Como comparar o conteúdo de Strings corretamente?']],
  ['10. Jogo de adivinhação', 'Sortear um número e repetir palpites com dicas.', ['Qual valor é criado pelo programa e qual vem do usuário?', 'Qual condição mantém o laço ativo?', 'Quais são os três resultados da comparação?', 'Em que momento o novo palpite deve ser lido?']],
  ['11. Sequência personalizada', 'Gerar uma sequência até ultrapassar 100.', ['Quais são as duas entradas?', 'Qual variável muda durante o laço?', 'Que condição respeita o limite?', 'O que acontece se o incremento for zero ou negativo?']],
  ['12. Contagem de palavras', 'Separar uma frase e percorrer suas palavras.', ['Qual entrada pode conter espaços?', 'O que split() devolve?', 'Como descobrir quantos elementos foram produzidos?', 'Que casos especiais surgem com frase vazia ou vários espaços?']]
].map(([title, mission, questions], index) => ({ title, mission, questions, statement: exerciseDetails[index][0], requirements: exerciseDetails[index][1] }));

const csharpExercises = [
  ['1. Cálculo de idade precisa', 'Calcular uma idade em anos, meses e dias.', 'Solicite a data de nascimento do usuário e calcule sua idade exata em anos, meses e dias.', 'Use DateTime.\nConsidere anos bissextos.\nFormate anos, meses e dias corretamente.', ['Qual é a única entrada?', 'Qual tipo representa uma data em C#?', 'Que problema aparece se o aniversário ainda não ocorreu neste ano?', 'Como anos, meses e dias podem ser ajustados sem tratar todo mês como tendo 30 dias?']],
  ['2. Dias até o próximo aniversário', 'Descobrir quantos dias faltam para a próxima ocorrência do aniversário.', 'Peça a data de nascimento e informe quantos dias faltam para o próximo aniversário.', 'Use DateTime para calcular a diferença.\nExiba o resultado em dias.', ['Qual parte da data de nascimento continua importante?', 'Como criar a data do aniversário no ano atual?', 'Quando é necessário usar o ano seguinte?', 'Como obter dias a partir da diferença entre duas datas?']],
  ['3. Diferença entre duas datas', 'Medir o intervalo entre duas datas em diferentes unidades.', 'Solicite duas datas e calcule a diferença em dias, meses e anos entre elas.', 'Use DateTime e TimeSpan.\nExiba o intervalo de forma clara e formatada.', ['Quais são as duas entradas?', 'O que TimeSpan calcula diretamente?', 'Por que dividir o total de dias por 30 ou 365 não é sempre preciso?', 'Como garantir uma diferença positiva se as datas vierem invertidas?']],
  ['4. Formulário de cadastro', 'Receber e exibir dados pessoais organizadamente.', 'Solicite nome, idade, telefone e e-mail e exiba os dados cadastrados de forma organizada.', 'Use Console.ReadLine() para as entradas.\nExiba os dados com rótulos claros.', ['Quais são exatamente as quatro entradas?', 'Quais valores devem permanecer como texto?', 'A idade precisa ser convertida para número neste exercício?', 'Como organizar cada informação em uma linha de saída?']],
  ['5. Conversor de temperatura', 'Converter Celsius para Fahrenheit e Kelvin.', 'Peça uma temperatura em graus Celsius e converta-a para Fahrenheit e Kelvin.', 'Use F = C * 9/5 + 32 e K = C + 273.15.\nExiba duas casas decimais.', ['Qual é a entrada e quais são as duas saídas?', 'Qual tipo aceita casas decimais?', 'O que pode acontecer se 9/5 for tratado como divisão inteira?', 'Como formatar um número com duas casas decimais?']],
  ['6. Cálculo de IMC', 'Calcular o IMC e identificar sua faixa.', 'Solicite peso e altura, calcule o IMC e classifique-o em faixas de peso.', 'Use IMC = peso / (altura * altura).\nUse condições para classificar o resultado.', ['Quais são as duas entradas?', 'Qual é a ordem das operações na fórmula?', 'Quais limites de classificação serão definidos no código?', 'Em qual ordem testar as faixas evita buracos ou sobreposição?']],
  ['7. Número par ou ímpar', 'Classificar um inteiro pela sua paridade.', 'Solicite um número inteiro e determine se ele é par ou ímpar.', 'Use uma estrutura condicional.\nExiba uma mensagem clara.', ['Qual é a entrada?', 'Qual operador devolve o resto da divisão?', 'Qual resto indica que um número é par?', 'Quais dois resultados devem aparecer na saída?']],
  ['8. Classificação de nota', 'Classificar uma nota entre 0 e 10.', 'Peça uma nota de 0 a 10 e classifique-a como Insuficiente, Regular, Bom ou Excelente.', 'Use estruturas condicionais.\nValide a faixa de 0 a 10.', ['Qual é a entrada?', 'Quais limites você adotará para as quatro classificações?', 'Como detectar uma nota inválida?', 'É mais simples testar os limites do maior para o menor ou ao contrário?']],
  ['9. Salário líquido', 'Aplicar faixas de imposto e apresentar os valores.', 'Solicite o salário bruto e calcule o salário líquido após os descontos de impostos.', 'Defina as faixas no código.\nMostre salário bruto, desconto e salário líquido.', ['Qual é a entrada e quais são as três saídas?', 'Quais faixas e alíquotas serão usadas?', 'O desconto será simples ou progressivo?', 'Qual cálculo produz o salário líquido depois do imposto?']],
  ['10. Contagem regressiva', 'Repetir uma contagem até chegar a zero.', 'Solicite um número e exiba uma contagem regressiva até 0, separada por vírgulas.', 'Use um laço de repetição.\nInclua o zero.', ['Qual é a entrada?', 'Qual variável muda em cada repetição?', 'Qual condição mantém a contagem ativa?', 'Como evitar uma vírgula sobrando depois do zero?']],
  ['11. Tabuada interativa', 'Gerar dez multiplicações a partir de um número.', 'Solicite um número e exiba sua tabuada de 1 a 10.', 'Use um laço de repetição.\nMostre operação e resultado em cada linha.', ['Qual é a entrada?', 'Qual contador percorre de 1 a 10?', 'Qual cálculo se repete?', 'Que formato deixa cada operação fácil de conferir?']],
  ['12. Jogo de adivinhação', 'Repetir palpites com dicas até o acerto.', 'Gere um número aleatório de 1 a 100 e permita palpites, informando se cada um é maior ou menor até acertar.', 'Use Random.\nUse um laço de repetição.\nDê feedback após cada palpite.', ['Qual valor é criado pelo programa e qual vem do usuário?', 'Como Random pode gerar valores de 1 até 100 inclusive?', 'Qual condição mantém o laço ativo?', 'Quais são os três resultados possíveis de cada comparação?']]
].map(([title, mission, statement, requirements, questions]) => ({ title, mission, statement, requirements, questions }));

const exerciseSets = { java: exercises, csharp: csharpExercises };
const starters = {
  java: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Escreva somente a próxima microetapa.\n        \n    }\n}',
  csharp: 'using System;\n\nclass Program\n{\n    static void Main()\n    {\n        // Escreva somente a próxima microetapa.\n        \n    }\n}'
};
let language = 'java';

let questionIndex = 0;
const reflectionKey = () => `${language}:${exercise.value}:${questionIndex}`;
const memoryKey = section => `codeCoach.${language}.exercise.${exercise.value}.${section}`;
const answerKey = () => `codeCoach.answer.${reflectionKey()}`;
const inputValuesKey = () => `codeCoach.${language}.exercise.${exercise.value}.simulatedInputs`;

function saveMemory(section) {
  localStorage.setItem(memoryKey(section), JSON.stringify({
    text: memoryFields[section].value,
    checked: memoryChecks[section].checked
  }));
}

function loadMemory() {
  for (const section of Object.keys(memoryFields)) {
    try {
      const saved = JSON.parse(localStorage.getItem(memoryKey(section)) || '{}');
      memoryFields[section].value = saved.text || '';
      memoryChecks[section].checked = Boolean(saved.checked);
    } catch {
      memoryFields[section].value = '';
      memoryChecks[section].checked = false;
    }
  }
}

function renderExercise() {
  const item = exerciseSets[language][Number(exercise.value)];
  mission.textContent = item.mission;
  statementText.textContent = item.statement;
  requirementsText.textContent = `O exercício espera:\n${item.requirements}`;
  question.textContent = item.questions[questionIndex];
  questionLevel.textContent = `Pergunta ${questionIndex + 1} de ${item.questions.length}`;
  reflection.value = localStorage.getItem(answerKey()) || '';
  previousQuestion.disabled = questionIndex === 0;
  const isLast = questionIndex === item.questions.length - 1;
  nextQuestion.textContent = isLast ? 'Ir para o código' : 'Próxima';
  loadMemory();
}

const solvedKey = index => `codeCoach.${language}.exercise.${index}.feito`;
const solved = index => localStorage.getItem(solvedKey(index)) === '1';

function populateExercises() {
  exercise.replaceChildren();
  exerciseSets[language].forEach((item, index) => exercise.add(new Option(solved(index) ? `${item.title} (feito)` : item.title, String(index))));
}
populateExercises();
const initialSelectedExercise = localStorage.getItem('codeCoach.java.selectedExercise');
if (initialSelectedExercise && exercise.options[Number(initialSelectedExercise)]) exercise.value = initialSelectedExercise;
for (const section of Object.keys(memoryFields)) {
  memoryFields[section].addEventListener('input', () => saveMemory(section));
  memoryChecks[section].addEventListener('change', () => saveMemory(section));
}
exercise.addEventListener('change', () => { questionIndex = 0; dynamicInputs.replaceChildren(); clearCases(); renderExercise(); });
exercise.addEventListener('change', () => localStorage.setItem(`codeCoach.${language}.selectedExercise`, exercise.value));
reflection.addEventListener('input', () => localStorage.setItem(answerKey(), reflection.value));
previousQuestion.addEventListener('click', () => {
  localStorage.setItem(answerKey(), reflection.value);
  questionIndex--;
  renderExercise();
});
nextQuestion.addEventListener('click', () => {
  localStorage.setItem(answerKey(), reflection.value);
  const last = exerciseSets[language][Number(exercise.value)].questions.length - 1;
  if (questionIndex < last) {
    questionIndex++;
    renderExercise();
  } else {
    code.focus();
  }
});

const draftKey = () => `codeCoach.${language}.draft`;
const saveDraft = () => localStorage.setItem(draftKey(), code.value);
const loadDraft = () => { code.value = localStorage.getItem(draftKey()) || starters[language]; };

function setStatus(text, color = 'yellow') {
  status.textContent = text;
  status.style.color = `var(--${color})`;
}

function switchLanguage(nextLanguage) {
  if (nextLanguage === language) return;
  saveDraft();
  language = nextLanguage;
  questionIndex = 0;
  javaTab.setAttribute('aria-pressed', String(language === 'java'));
  csharpTab.setAttribute('aria-pressed', String(language === 'csharp'));
  fileName.textContent = language === 'java' ? 'Main.java' : 'Program.cs';
  code.setAttribute('aria-label', language === 'java' ? 'Código Java' : 'Código C#');
  inputApi.textContent = language === 'java' ? 'Scanner' : 'Console.ReadLine()';
  outputApi.textContent = language === 'java' ? 'System.out' : 'Console.WriteLine()';
  loadDraft();
  errorLine = null;
  dynamicInputs.replaceChildren();
  clearCases();
  output.textContent = 'Escreva o código e clique em Corrigir.';
  setStatus('');
  populateExercises();
  const selected = localStorage.getItem(`codeCoach.${language}.selectedExercise`);
  if (selected && exercise.options[Number(selected)]) exercise.value = selected;
  renderExercise();
  updateLineNumbers();
}
javaTab.addEventListener('click', () => switchLanguage('java'));
csharpTab.addEventListener('click', () => switchLanguage('csharp'));

renderExercise();
loadDraft();

const snippets = {
  sout: { code: 'System.out.println();', back: 2 },
  souf: { code: 'System.out.printf();', back: 2 },
  psvm: { code: 'public static void main(String[] args) {\n    \n}', back: 2 },
  scanner: { code: 'Scanner scanner = new Scanner(System.in);', back: 0 },
  nextline: { code: 'scanner.nextLine();', back: 2 },
  nextint: { code: 'scanner.nextInt();', back: 2 },
  if: { code: 'if (condicao) {\n    \n}', back: 2 },
  fori: { code: 'for (int i = 0; i < limite; i++) {\n    \n}', back: 2 },
  while: { code: 'while (condicao) {\n    \n}', back: 2 }
};
const csharpSnippets = {
  cw: { code: 'Console.WriteLine();', back: 2 },
  cr: { code: 'Console.ReadLine();', back: 2 },
  main: { code: 'static void Main()\n{\n    \n}', back: 2 },
  if: { code: 'if (condicao)\n{\n    \n}', back: 2 },
  fori: { code: 'for (int i = 0; i < limite; i++)\n{\n    \n}', back: 2 },
  while: { code: 'while (condicao)\n{\n    \n}', back: 2 },
  datetime: { code: 'DateTime data = DateTime.Parse(Console.ReadLine());', back: 0 }
};
let activeSnippet = null;
let errorLine = null;

function currentWord() {
  return (code.value.slice(0, code.selectionStart).match(/[A-Za-z]+$/) || [''])[0].toLowerCase();
}

function updateAutocomplete() {
  const word = currentWord();
  const available = language === 'java' ? snippets : csharpSnippets;
  activeSnippet = available[word] ? { key: word, ...available[word] } : null;
  autocomplete.hidden = !activeSnippet;
  if (activeSnippet) autocomplete.innerHTML = `<strong>${word}</strong> → ${activeSnippet.code.split('\n')[0].replaceAll('<','&lt;')} &nbsp; <kbd>Tab</kbd>`;
}

function applySnippet() {
  if (!activeSnippet) return false;
  const end = code.selectionStart;
  const start = end - activeSnippet.key.length;
  const lineStart = code.value.lastIndexOf('\n', start - 1) + 1;
  const indent = (code.value.slice(lineStart, start).match(/^\s*/) || [''])[0];
  const expanded = activeSnippet.code.replaceAll('\n', `\n${indent}`);
  code.setRangeText(expanded, start, code.selectionEnd, 'end');
  if (activeSnippet.back) code.selectionStart = code.selectionEnd = code.selectionStart - activeSnippet.back;
  activeSnippet = null;
  autocomplete.hidden = true;
  updateLineNumbers();
  saveDraft();
  return true;
}

function updateLineNumbers() {
  const count = code.value.split('\n').length;
  lineNumbers.replaceChildren(...Array.from({ length: count }, (_, index) => {
    const number = document.createElement('div');
    number.className = `line-number${errorLine === index + 1 ? ' error' : ''}`;
    number.textContent = index + 1;
    return number;
  }));
  lineNumbers.scrollTop = code.scrollTop;
}

code.addEventListener('input', () => { errorLine = null; updateLineNumbers(); updateAutocomplete(); });
code.addEventListener('input', saveDraft);
code.addEventListener('scroll', () => { lineNumbers.scrollTop = code.scrollTop; });

code.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    run.click();
    return;
  }
  if (event.key === 'Tab' && !event.shiftKey) { // Shift+Tab continua saindo do editor
    event.preventDefault();
    if (applySnippet()) return;
    const start = code.selectionStart;
    code.setRangeText('    ', start, code.selectionEnd, 'end');
    updateLineNumbers();
    saveDraft();
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    const start = code.selectionStart;
    const before = code.value.slice(0, start);
    const after = code.value.slice(code.selectionEnd);
    const currentLine = before.split('\n').pop();
    const base = (currentLine.match(/^\s*/) || [''])[0];
    const extra = currentLine.trimEnd().endsWith('{') ? '    ' : '';
    if (after.startsWith('}')) {
      code.setRangeText(`\n${base}${extra}\n${base}`, start, code.selectionEnd, 'end');
      code.selectionStart = code.selectionEnd = start + 1 + base.length + extra.length;
    } else {
      code.setRangeText(`\n${base}${extra}`, start, code.selectionEnd, 'end');
    }
    updateLineNumbers();
    saveDraft();
  }
});

function formatJava(source) {
  let level = 0;
  return source.split('\n').map(raw => {
    const text = raw.trim();
    if (!text) return '';
    if (/^[}\]]/.test(text)) level = Math.max(0, level - 1);
    const line = `${'    '.repeat(level)}${text}`;
    const opens = (text.match(/\{/g) || []).length;
    const closes = (text.match(/\}/g) || []).length;
    level = Math.max(0, level + opens - closes + (/^}/.test(text) ? 1 : 0));
    return line;
  }).join('\n');
}

format.addEventListener('click', () => {
  code.value = formatJava(code.value);
  saveDraft();
  errorLine = null;
  updateLineNumbers();
  hint.textContent = 'Indentação organizada. Nenhuma instrução do programa foi alterada.';
});

updateLineNumbers();

function detectProgramInputs() {
  const lines = code.value.split('\n');
  const found = [];
  let prompt = '';
  for (const line of lines) {
    const message = language === 'java'
      ? line.match(/System\.out\.(?:print|println)\s*\(\s*"([^"]*)"/)
      : line.match(/Console\.Write(?:Line)?\s*\(\s*"([^"]*)"/);
    if (message) prompt = message[1];
    const read = language === 'java' ? line.match(/\.next(Line|Int|Double|Float|Long|Boolean)\s*\(/) : line.match(/Console\.ReadLine\s*\(/);
    if (read) {
      const variable = language === 'java'
        ? (line.match(/\b([A-Za-z_$][\w$]*)\s*=\s*\w+\.next/) || [])[1]
        : (line.match(/\b([A-Za-z_][\w]*)\s*=.*Console\.ReadLine/) || [])[1];
      found.push({ prompt: prompt || `Entrada ${found.length + 1}`, type: language === 'java' ? read[1] : 'ReadLine', variable: variable || `entrada${found.length + 1}` });
      prompt = '';
    }
  }
  dynamicInputs.replaceChildren();
  let savedInputValues = [];
  try { savedInputValues = JSON.parse(localStorage.getItem(inputValuesKey()) || '[]'); } catch { savedInputValues = []; }
  found.forEach((item, index) => {
    const box = document.createElement('div');
    box.className = 'dynamic-input';
    const label = document.createElement('label');
    label.textContent = item.prompt;
    const type = document.createElement('span');
    type.className = 'input-type';
    type.textContent = item.variable ? `${item.variable} · ${item.type}` : item.type;
    label.append(type);
    const input = document.createElement('input');
    input.dataset.scannerInput = 'true';
    input.placeholder = item.type === 'Line' || item.type === 'ReadLine' ? 'Digite a resposta' : 'Digite um número';
    input.value = savedInputValues[index] || '';
    input.addEventListener('input', () => {
      const values = [...dynamicInputs.querySelectorAll('[data-scanner-input]')].map(field => field.value);
      localStorage.setItem(inputValuesKey(), JSON.stringify(values));
    });
    box.append(label, input);
    dynamicInputs.append(box);
  });
  if (!found.length) {
    dynamicInputs.textContent = language === 'java' ? 'Nenhuma leitura do Scanner foi encontrada.' : 'Nenhuma leitura com Console.ReadLine() foi encontrada.';
  }
  return found.length;
}

detectInputs.addEventListener('click', detectProgramInputs);

function quickChecks(source) {
  const warnings = [];
  if (language === 'csharp') {
    if (/\b9\s*\/\s*5\b/.test(source)) warnings.push('Em C#, 9/5 pode virar divisão inteira. Pense em usar pelo menos um número decimal.');
    if (/Console\.ReadLine\(\)/.test(source) && !/(?:Parse|TryParse|Convert\.)/.test(source)) warnings.push('Confira quais entradas precisam ser convertidas de texto para número ou data.');
    return warnings;
  }
  if (/\.equals\s*\(/.test(source) === false && /(?:String\s+\w+).*\n[\s\S]*?\w+\s*==\s*"/.test(source)) warnings.push('Compare Strings com equals(), não com ==.');
  if (/\.next(?:Int|Double|Float|Long)\s*\([^)]*\);\s*\n\s*(?:\w+\.)?nextLine\s*\(/.test(source) === false && /\.next(?:Int|Double|Float|Long)\s*\(/.test(source) && /\.nextLine\s*\(/.test(source)) warnings.push('Confira se o Enter pendente foi consumido entre a leitura numérica e a próxima linha de texto.');
  return warnings;
}

// Monta a entrada do programa. Devolve null quando os campos acabaram de aparecer e ainda estão vazios:
// rodar assim daria um erro de entrada que não é culpa do código.
function programInput() {
  if (stdin.value) return stdin.value.endsWith('\n') ? stdin.value : `${stdin.value}\n`;
  const readsInput = language === 'java' ? code.value.includes('Scanner') : code.value.includes('Console.ReadLine');
  if (!readsInput) return '';
  const before = dynamicInputs.querySelectorAll('[data-scanner-input]').length;
  const total = detectProgramInputs(); // de novo a cada validação: o código pode ter ganhado leituras
  if (!total) return '';
  const values = [...dynamicInputs.querySelectorAll('[data-scanner-input]')].map(input => input.value);
  if (total !== before && !values.some(Boolean)) return null;
  return `${values.join('\n')}\n`;
}

async function validateOnServer(attempt) {
  const response = await fetch('/api/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(attempt)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Falha na validação');
  return result;
}

// No site não há servidor: web/java-no-navegador.js compila e roda aqui mesmo.
const validateCode = globalThis.validateInBrowser || validateOnServer;

const phaseNames = { compilacao: 'Erro de compilação', execucao: 'Erro na execução', ambiente: 'Falta instalar' };

function clearCases() {
  cases.hidden = true;
  cases.replaceChildren();
  output.hidden = false;
}

/** O erro do programa aparece do mesmo jeito em Validar e em Corrigir: texto, pista e a linha marcada. */
function showResult(result) {
  const lineMatch = String(result.detail || '').match(language === 'java' ? /\.java:(\d+):/ : /Program\.cs\((\d+),/);
  errorLine = lineMatch ? Number(lineMatch[1]) : null;
  updateLineNumbers();
  output.textContent = [result.output, result.detail].filter(Boolean).join('\n\n') || '(sem saída)';
  output.classList.toggle('compiler', result.phase === 'compilacao');
  const warnings = quickChecks(code.value);
  hint.textContent = [result.hint, ...warnings.map(item => `Revisão preventiva: ${item}`)].join('\n');
}

function showFailure(error) {
  setStatus('Não deu para validar', 'red');
  const inBrowser = validateCode !== validateOnServer;
  output.hidden = false;
  output.textContent = !inBrowser && error instanceof TypeError ? 'O servidor local não respondeu.' : error.message;
  hint.textContent = inBrowser
    ? 'Seu código está salvo. Confira a conexão e valide de novo.'
    : 'Seu código está salvo. Confira se o npm start continua aberto no terminal e valide de novo.';
}

/** Trava os botões enquanto o programa roda e leva a pessoa até o resultado. */
async function busy(message, task) {
  run.disabled = grade.disabled = true;
  setStatus(message);
  output.classList.remove('compiler');
  hint.textContent = '';
  try {
    await task();
  } catch (error) {
    showFailure(error);
  } finally {
    run.disabled = grade.disabled = false;
    document.querySelector('.result-card').scrollIntoView({ block: 'nearest' });
  }
}

const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text });

function showCase(item, { nome, entrada, saida, falha }) {
  item.className = falha ? 'falhou' : 'passou';
  if (!falha) return;
  const details = document.createElement('details');
  const typed = entrada.trim().split('\n');
  const shown = typed.length > 12 ? `${typed.slice(0, 6).join('\n')}\n...` : typed.join('\n');
  details.append(element('summary', '', 'Ver o que foi digitado e o que saiu'), element('pre', '', `Digitado:\n${shown}\n\nSaiu:\n${saida.trim() || '(nada)'}`));
  item.append(element('p', 'motivo', falha), details);
}

grade.addEventListener('click', () => busy('Corrigindo…', async () => {
  const selected = Number(exercise.value);
  const tests = Casos.CASOS[language][selected].casos;
  const items = tests.map(({ nome }) => { const item = document.createElement('li'); item.append(element('p', '', nome[0].toUpperCase() + nome.slice(1))); return item; });
  cases.replaceChildren(...items);
  cases.hidden = false;
  output.hidden = true;
  errorLine = null;
  updateLineNumbers();
  const outputs = [];
  for (const [index, { entrada, nome }] of tests.entries()) {
    setStatus(`Caso ${index + 1} de ${tests.length}…`);
    const result = await validateCode({ language, code: code.value, stdin: entrada });
    if (!result.ok) {
      const before = Casos.corrigir(language, selected, outputs);
      before.forEach((done, i) => showCase(items[i], done));
      showResult(result);
      output.hidden = false;
      if (result.phase === 'execucao') items[index].className = 'falhou'; else clearCases();
      setStatus(result.phase === 'execucao' ? `O programa parou no caso ${index + 1}` : phaseNames[result.phase], 'yellow');
      return;
    }
    outputs.push(result.output === '(O programa terminou sem imprimir nada.)' ? '' : result.output);
  }
  const results = Casos.corrigir(language, selected, outputs);
  results.forEach((done, i) => showCase(items[i], done));
  const right = results.filter(({ falha }) => !falha).length;
  if (right === tests.length) {
    localStorage.setItem(solvedKey(selected), '1');
    exercise.options[selected].text = `${exerciseSets[language][selected].title} (feito)`;
    setStatus(`${right} de ${tests.length} certos`, 'green');
    hint.textContent = selected + 1 < exercise.options.length ? 'Exercício resolvido. Pode ir para o próximo.' : 'Exercício resolvido, e era o último da lista.';
  } else {
    setStatus(`${right} de ${tests.length} certos`, 'yellow');
    hint.textContent = 'Comece pelo primeiro caso com ✕: faça a conta no papel com aquela entrada e compare com o que saiu.';
  }
}));

run.addEventListener('click', async () => {
  const simulatedInput = programInput();
  clearCases();
  if (simulatedInput === null) {
    setStatus('Faltam as entradas');
    output.textContent = 'Seu código lê dados do usuário. Preencha os campos em "Entrada" e valide de novo.';
    hint.textContent = 'Para testar com a entrada vazia, é só validar de novo.';
    dynamicInputs.querySelector('[data-scanner-input]').focus();
    return;
  }
  output.textContent = 'Compilando e executando sua tentativa…';
  await busy('Validando…', async () => {
    const result = await validateCode({ language, code: code.value, stdin: simulatedInput });
    setStatus(result.ok ? 'Compilou e executou' : phaseNames[result.phase], result.ok ? 'green' : 'yellow');
    showResult(result);
  });
});
