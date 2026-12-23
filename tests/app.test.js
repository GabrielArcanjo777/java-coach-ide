// Roda public/app.js com uma página de mentira: só o que o script usa, sem instalar nada.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

function element() {
  const listeners = {};
  return {
    value: '', textContent: '', style: {}, dataset: {}, options: [], children: [], selectionStart: 0, selectionEnd: 0,
    classList: { toggle() {}, remove() {} },
    setAttribute() {},
    focus() { this.focused = true; },
    scrollIntoView() { this.shown = true; },
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
    async fire(type, event = {}) { for (const fn of listeners[type] || []) await fn(event); },
    click() { return this.fire('click'); },
    add(option) { this.options.push(option); },
    append(...nodes) { this.children.push(...nodes); },
    replaceChildren(...nodes) { this.children = nodes; },
    querySelectorAll() { return this.children.flatMap(box => box.children).filter(node => node.dataset?.scannerInput); },
    querySelector() { return this.querySelectorAll()[0]; },
    setRangeText(text, start, end) {
      this.value = this.value.slice(0, start) + text + this.value.slice(end);
      this.selectionStart = this.selectionEnd = start + text.length;
    }
  };
}

function openPage(storage = new Map()) {
  const elements = {};
  const $ = selector => elements[selector] ||= element();
  $('#exercise').value = '0';
  const sent = [];
  vm.runInNewContext(source, {
    document: { querySelector: $, createElement: element },
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)) },
    Option: class { constructor(text, value) { this.text = text; this.value = value; } },
    fetch: async (_url, options) => {
      sent.push(JSON.parse(options.body));
      return { ok: true, json: async () => ({ ok: true, phase: 'concluido', output: 'x', hint: '' }) };
    }
  });
  return { $, sent, storage };
}

const key = (name, extra = {}) => ({ key: name, preventDefault() { this.prevented = true; }, ...extra });
const readsName = 'Scanner s = new Scanner(System.in);\nSystem.out.print("Nome: ");\nString nome = s.nextLine();';

test('o código digitado volta depois de recarregar a página', async () => {
  const first = openPage();
  first.$('#code').value = 'int x = 1;';
  await first.$('#code').fire('input');
  assert.strictEqual(openPage(first.storage).$('#code').value, 'int x = 1;');
});

test('Enter, Tab e Formatar também salvam o rascunho', async () => {
  const { $, storage } = openPage();
  const code = $('#code');
  code.value = 'if (a) {';
  code.selectionStart = code.selectionEnd = code.value.length;
  await code.fire('keydown', key('Enter'));
  assert.strictEqual(storage.get('codeCoach.java.draft'), 'if (a) {\n    ');
  await code.fire('keydown', key('Tab'));
  assert.strictEqual(storage.get('codeCoach.java.draft'), 'if (a) {\n        ');
  await $('#format').click();
  assert.strictEqual(storage.get('codeCoach.java.draft'), 'if (a) {\n');
});

test('Ctrl+Enter valida sem mexer no código e Shift+Tab não fica preso no editor', async () => {
  const { $, sent } = openPage();
  $('#code').value = 'class A {}';
  await $('#code').fire('keydown', key('Enter', { ctrlKey: true }));
  assert.strictEqual(sent[0].code, 'class A {}');
  const shiftTab = key('Tab', { shiftKey: true });
  await $('#code').fire('keydown', shiftTab);
  assert.ok(!shiftTab.prevented);
  assert.strictEqual($('#code').value, 'class A {}');
});

test('código que lê entrada pede os valores antes de rodar', async () => {
  const { $, sent } = openPage();
  $('#code').value = readsName;
  await $('#run').click();
  assert.strictEqual(sent.length, 0);
  const field = $('#dynamicInputs').querySelector();
  assert.ok(field.focused);
  field.value = 'Ana';
  await field.fire('input');
  await $('#run').click();
  assert.strictEqual(sent[0].stdin, 'Ana\n');
});

test('entrada manual vale no lugar dos campos detectados', async () => {
  const { $, sent } = openPage();
  $('#code').value = readsName;
  $('#stdin').value = 'Maria\n25';
  await $('#run').click();
  assert.strictEqual(sent[0].stdin, 'Maria\n25\n');
  assert.ok($('.result-card').shown, 'no celular o resultado fica abaixo da tela');
});
