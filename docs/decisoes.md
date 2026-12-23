# Decisões

## D-001 — Pista em vez de resposta

**Por quê:** o objetivo é aprender a ler o erro. A pista aponta a linha e a pergunta certa; a solução continua com o aluno.

## D-002 — Servidor sem dependências

**Por quê:** `http`, `child_process` e `fs` do Node bastam. Instala em qualquer lugar, inclusive no Codespaces, sem `npm install`.

## D-003 — Compilar de verdade, não simular

**Por quê:** a mensagem que o aluno vai ver no trabalho e na prova é a do `javac`. Simular o compilador ensinaria outra coisa.

## D-004 — Endpoint que executa código só aceita a própria página

**Por quê:** servidor em `127.0.0.1` não é privado; uma página qualquer consegue mandar POST `text/plain` para ele sem preflight. Como o endpoint roda código, isso seria execução remota.

**Consequência:** exige `application/json` e `Sec-Fetch-Site: same-origin` (funciona também no Codespaces, onde a origem não é `localhost`); sem esse cabeçalho, exige `Origin` local. Escutando só nesta máquina, o `Host` também precisa ser `127.0.0.1` ou `localhost`: num DNS rebinding a origem parece a mesma, e só o nome entrega.

## D-005 — No site, o Java roda no navegador de quem visita

**Por quê:** publicar o `server.js` deixaria qualquer pessoa executar código num servidor. Com o `javac` em WebAssembly, o código de cada um roda na própria máquina, dentro da proteção do navegador, e a hospedagem é grátis.

**Consequência:** a biblioteca do Java é menor. A política da página (`connect-src 'self'`) impede que o programa escrito ali mande dados para fora. O compilador é baixado com versão e hash fixos na hora de montar o site.

## D-006 — A letra e as cores vêm do nome do projeto

**Por quê:** o fundo quase preto com verde-água e tudo em cartão arredondado era o visual padrão de qualquer ferramenta.

**Consequência:** coach é técnico de time. O título usa a **Camisa**, letra de camisa de time desenhada por `scripts/gerar_fonte.py`; o amarelo é o do cartão do juiz e só aparece na linha com erro e na pista. O texto usa Barlow.

## D-007 — A correção confere o que o programa mostra, não como ele foi escrito

**Por quê:** existe mais de um jeito certo de resolver. Comparar com um código pronto reprovaria quem pensou diferente, e guardar a solução aqui estragaria o exercício.

**Consequência:** cada caso roda como um pedido normal a `/api/validate`, sem mudar o servidor nem os limites dele. A conferência procura o número e a palavra na saída e ignora as perguntas do programa. Onde o enunciado deixa a escolha com o aluno (taxas de câmbio, faixas de imposto), ela confere a relação entre os valores.
