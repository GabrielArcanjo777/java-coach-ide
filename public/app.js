const code = document.querySelector('#code');
const stdin = document.querySelector('#stdin');
const run = document.querySelector('#run');
const format = document.querySelector('#format');
const detectInputs = document.querySelector('#detectInputs');
const dynamicInputs = document.querySelector('#dynamicInputs');
const lineNumbers = document.querySelector('#lineNumbers');
const autocomplete = document.querySelector('#autocomplete');
const output = document.querySelector('#output');
const hint = document.querySelector('#hint');
const status = document.querySelector('#status');
const exercise = document.querySelector('#exercise');
const mission = document.querySelector('#mission');
const statementText = document.querySelector('#statementText');
const requirementsText = document.querySelector('#requirementsText');
const question = document.querySelector('#question');
const questionLevel = document.querySelector('#questionLevel');
const reflection = document.querySelector('#reflection');
const previousQuestion = document.querySelector('#previousQuestion');
const nextQuestion = document.querySelector('#nextQuestion');
const sprintText = document.querySelector('#sprintText');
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
  ['Solicite a data de nascimento do usuário — dia, mês e ano — e calcule sua idade total em dias.', 'Use Scanner.\nConsidere os anos bissextos.\nExiba o total de dias.'],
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

let questionIndex = 0;
const savedReflections = new Map();
const reflectionKey = () => `${exercise.value}:${questionIndex}`;
const memoryKey = section => `javaCoach.exercise.${exercise.value}.${section}`;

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
  const item = exercises[Number(exercise.value)];
  mission.textContent = item.mission;
  statementText.textContent = item.statement;
  requirementsText.textContent = `O exercício espera:\n${item.requirements}`;
  question.textContent = item.questions[questionIndex];
  questionLevel.textContent = `PERGUNTA ${questionIndex + 1} DE ${item.questions.length}`;
  reflection.value = savedReflections.get(reflectionKey()) || '';
  previousQuestion.disabled = questionIndex === 0;
  const isLast = questionIndex === item.questions.length - 1;
  nextQuestion.textContent = isLast ? 'Ir para o código →' : 'Próxima →';
  sprintText.textContent = isLast ? 'Responda e implemente somente a primeira microetapa.' : 'Responda à pergunta atual antes de programar.';
  loadMemory();
}

exercises.forEach((item, index) => exercise.add(new Option(item.title, String(index))));
for (const section of Object.keys(memoryFields)) {
  memoryFields[section].addEventListener('input', () => saveMemory(section));
  memoryChecks[section].addEventListener('change', () => saveMemory(section));
}
exercise.addEventListener('change', () => { questionIndex = 0; renderExercise(); });
reflection.addEventListener('input', () => savedReflections.set(reflectionKey(), reflection.value));
previousQuestion.addEventListener('click', () => {
  savedReflections.set(reflectionKey(), reflection.value);
  questionIndex--;
  renderExercise();
});
nextQuestion.addEventListener('click', () => {
  savedReflections.set(reflectionKey(), reflection.value);
  const last = exercises[Number(exercise.value)].questions.length - 1;
  if (questionIndex < last) {
    questionIndex++;
    renderExercise();
  } else {
    code.focus();
  }
});

renderExercise();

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
let activeSnippet = null;
let errorLine = null;

function currentWord() {
  return (code.value.slice(0, code.selectionStart).match(/[A-Za-z]+$/) || [''])[0].toLowerCase();
}

function updateAutocomplete() {
  const word = currentWord();
  activeSnippet = snippets[word] ? { key: word, ...snippets[word] } : null;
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
code.addEventListener('scroll', () => { lineNumbers.scrollTop = code.scrollTop; });

code.addEventListener('keydown', event => {
  if (event.key === 'Tab') {
    event.preventDefault();
    if (applySnippet()) return;
    const start = code.selectionStart;
    code.setRangeText('    ', start, code.selectionEnd, 'end');
    updateLineNumbers();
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
  }
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') run.click();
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
  errorLine = null;
  updateLineNumbers();
  hint.textContent = 'Indentação organizada. Nenhuma instrução do programa foi alterada.';
});

updateLineNumbers();

function detectScannerInputs() {
  const lines = code.value.split('\n');
  const found = [];
  let prompt = '';
  for (const line of lines) {
    const message = line.match(/System\.out\.(?:print|println)\s*\(\s*"([^"]*)"/);
    if (message) prompt = message[1];
    const read = line.match(/\.next(Line|Int|Double|Float|Long|Boolean)\s*\(/);
    if (read) {
      const variable = (line.match(/\b([A-Za-z_$][\w$]*)\s*=\s*\w+\.next/) || [])[1];
      if (variable) found.push({ prompt: prompt || `Entrada ${found.length + 1}`, type: read[1], variable });
      prompt = '';
    }
  }
  dynamicInputs.replaceChildren();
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
    input.placeholder = item.type === 'Line' ? 'Digite um texto' : 'Digite um número';
    box.append(label, input);
    dynamicInputs.append(box);
  });
  if (!found.length) {
    dynamicInputs.textContent = 'Nenhuma leitura do Scanner foi encontrada.';
  }
  return found.length;
}

detectInputs.addEventListener('click', detectScannerInputs);

function quickChecks(source) {
  const warnings = [];
  if (/\.equals\s*\(/.test(source) === false && /(?:String\s+\w+).*\n[\s\S]*?\w+\s*==\s*"/.test(source)) warnings.push('Compare Strings com equals(), não com ==.');
  if (/\.next(?:Int|Double|Float|Long)\s*\([^)]*\);\s*\n\s*(?:\w+\.)?nextLine\s*\(/.test(source) === false && /\.next(?:Int|Double|Float|Long)\s*\(/.test(source) && /\.nextLine\s*\(/.test(source)) warnings.push('Confira se o Enter pendente foi consumido entre a leitura numérica e a próxima linha de texto.');
  return warnings;
}

run.addEventListener('click', async () => {
  run.disabled = true;
  status.textContent = 'Validando…';
  output.textContent = 'Compilando e executando sua tentativa…';
  hint.textContent = 'Respire. Vamos observar um obstáculo por vez.';
  try {
    if (!dynamicInputs.querySelector('[data-scanner-input]') && code.value.includes('Scanner')) detectScannerInputs();
    const detectedValues = [...dynamicInputs.querySelectorAll('[data-scanner-input]')].map(input => input.value);
    const simulatedInput = detectedValues.length ? `${detectedValues.join('\n')}\n` : stdin.value;
    const response = await fetch('/api/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code.value, stdin: simulatedInput })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Falha na validação');
    status.textContent = result.ok ? '✓ Executou' : `Ajuste de ${result.phase}`;
    const lineMatch = String(result.detail || '').match(/\.java:(\d+):/);
    errorLine = lineMatch ? Number(lineMatch[1]) : null;
    updateLineNumbers();
    output.textContent = [result.output, result.detail].filter(Boolean).join('\n\n') || '(sem saída)';
    const warnings = quickChecks(code.value);
    hint.textContent = [result.hint, ...warnings.map(item => `Revisão preventiva: ${item}`)].join('\n');
    status.style.color = result.ok ? 'var(--green)' : 'var(--yellow)';
  } catch (error) {
    status.textContent = 'Falha da mini-IDE';
    output.textContent = error.message;
    hint.textContent = 'Seu código foi preservado. Verifique se o servidor local continua aberto.';
    status.style.color = 'var(--red)';
  } finally {
    run.disabled = false;
  }
});
