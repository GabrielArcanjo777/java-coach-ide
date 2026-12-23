# Java Coach IDE

Mini-IDE no navegador para praticar exercícios introdutórios de **Java** (e C#) com pistas graduais: ela compila, roda e explica o erro, mas não entrega a solução.

**[Usar no navegador](https://gabrielarcanjo777.github.io/java-coach-ide/)**: o Java compila e roda na própria página, sem instalar nada.

![Tela da IDE: cinco casos de teste, três certos e dois errados, com o que era esperado em cada um](docs/tela.png)

Projeto pessoal de estudo, para treinar lógica de programação.

## O problema

Quem está começando trava na mensagem do compilador: `cannot find symbol`, `';' expected`, `InputMismatchException`. Um site de exercícios mostra a resposta; um colega costuma resolver por você. Aqui a ideia é o meio-termo: apontar **onde olhar**, não o que escrever.

## Como funciona

```text
navegador (public/)                  server.js (Node, sem dependências)
  enunciado + editor  ──POST JSON──►  /api/validate
  entradas do Scanner                   ├─ grava em pasta temporária
                                        ├─ javac  (ou dotnet build para C#)
                                        ├─ java   (limite de 5 s e 256 MB, entrada simulada)
  saída + pista  ◄──────────────────    └─ traduz o erro em pista e apaga a pasta
  código e respostas salvos no localStorage
```

- **Corrigir** roda o programa com vários casos (nota na borda, ano 1900, palavra com espaço repetido) e mostra em qual errou, o que era esperado e o que saiu. São 24 exercícios, em `public/casos.js`. Nada de código pronto.
- As pistas são regras por padrão de mensagem (`cannot find symbol` vira "compare a grafia e verifique onde a variável foi declarada").
- O `/api/validate` só aceita pedido da própria página: ele executa código, e sem essa trava qualquer site aberto no navegador poderia rodar código na máquina. O nome no cabeçalho `Host` também é conferido, contra domínio de fora apontado para `127.0.0.1`.

## Como rodar

Requisitos: Node.js 18+ e um JDK (`java` e `javac` no PATH). Para C#, o .NET 8 SDK.

```bash
git clone https://github.com/GabrielArcanjo777/java-coach-ide.git
cd java-coach-ide
npm start      # http://127.0.0.1:4173 (não precisa de npm install)
npm test       # 37 testes; os 9 que rodam Java são pulados se não houver JDK
```

Para ver uma pista em ação, apague um ponto e vírgula do código inicial e clique em Validar.

Ou abra no GitHub Codespaces: o `.devcontainer/` já sobe o servidor e abre a porta (privada).

## Versão do site

O site não tem servidor. O `javac` e o [TeaVM](https://teavm.org), compilados para WebAssembly no pacote [`@live-codes/java-wasm`](https://github.com/live-codes/java), rodam no navegador de quem abre a página; as pistas são as mesmas (`public/coach.js`).

```bash
node scripts/montar-site.js    # monta em dist/site, que vai para a branch gh-pages
```

Diferenças para a versão instalada: só Java, sem C#; faltam alguns métodos da biblioteca (`System.exit`, por exemplo), e a pista avisa quando é esse o caso; o limite é de 15 s, contando a compilação.

## Limitações

- Código roda na própria máquina, sem sandbox: há limite de tempo e, no Java, de memória, mas o programa enxerga os arquivos do usuário. Feito para uso local, por quem escreve o código.
- Pistas cobrem os erros mais comuns de iniciante; fora deles, a pista é genérica.
- Os testes cobrem o servidor (segurança, compilação, pistas, limites, processos que sobram) e o comportamento da página com um DOM simulado. O visual é conferido à mão. A execução de C# não tem teste automático.

## Como foi feito

Programei com ajuda de IA (Claude Code), no código, nos testes e na documentação.

## O que eu aprendi

- **Servidor local também é alvo.** Um endpoint em `127.0.0.1` que executa código pode ser chamado por qualquer página aberta no navegador. Aprendi a diferença entre requisição "simples" e com preflight de CORS, e a usar `Sec-Fetch-Site`.
- **Processo filho tem que ter limite.** Laço infinito de aluno não pode travar o servidor: tempo máximo, saída limitada e pasta temporária apagada sempre.
- **Mensagem de erro é interface.** Traduzir a mensagem do compilador em uma pergunta ajuda mais do que mostrar a resposta.
- **Código testável precisa de forma.** O servidor subia ao ser importado; separar `createServer()` foi o que permitiu testar.

## Estrutura

```text
server.js         servidor HTTP, compilação/execução e pistas
public/           interface (HTML, CSS, JS) e as pistas (coach.js)
web/, scripts/    versão do site
tests/            testes com node:test
.devcontainer/    Codespaces com Java e .NET
AGENTS.md         regras para quem for mexer no código
docs/             histórico e decisões
```
