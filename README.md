# Java Coach IDE

Mini-IDE no navegador para praticar exercícios introdutórios de **Java** (e C#) com pistas graduais: ela compila, roda e explica o erro, mas não entrega a solução.

![Tela da IDE: editor com a linha 8 marcada, a mensagem do javac e a pista logo abaixo](docs/tela.png)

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

- As pistas são regras por padrão de mensagem (`cannot find symbol` vira "compare a grafia e verifique onde a variável foi declarada").
- O `/api/validate` só aceita pedido da própria página: ele executa código, e sem essa trava qualquer site aberto no navegador poderia rodar código na máquina. O nome no cabeçalho `Host` também é conferido, contra domínio de fora apontado para `127.0.0.1`.

## Como rodar

Requisitos: Node.js 18+ e um JDK (`java` e `javac` no PATH). Para C#, o .NET 8 SDK.

```bash
git clone https://github.com/GabrielArcanjo777/java-coach-ide.git
cd java-coach-ide
npm start      # http://127.0.0.1:4173 (não precisa de npm install)
npm test       # 25 testes; os 9 que rodam Java são pulados se não houver JDK
```

Para ver uma pista em ação, apague um ponto e vírgula do código inicial e clique em Validar.

Ou abra no GitHub Codespaces: o `.devcontainer/` já sobe o servidor e abre a porta (privada).

## Limitações

- Código roda na própria máquina, sem sandbox: há limite de tempo e, no Java, de memória, mas o programa enxerga os arquivos do usuário. Feito para uso local, por quem escreve o código.
- Pistas cobrem os erros mais comuns de iniciante; fora deles, a pista é genérica.
- Os testes cobrem o servidor (segurança, compilação, pistas, limites, processos que sobram) e o comportamento da página com um DOM simulado. O visual é conferido à mão. A execução de C# não tem teste automático.

## O que eu aprendi

- **Servidor local também é alvo.** Um endpoint em `127.0.0.1` que executa código pode ser chamado por qualquer página aberta no navegador. Aprendi a diferença entre requisição "simples" e com preflight de CORS, e a usar `Sec-Fetch-Site`.
- **Processo filho tem que ter limite.** Laço infinito de aluno não pode travar o servidor: tempo máximo, saída limitada e pasta temporária apagada sempre.
- **Mensagem de erro é interface.** Traduzir a mensagem do compilador em uma pergunta ajuda mais do que mostrar a resposta.
- **Código testável precisa de forma.** O servidor subia ao ser importado; separar `createServer()` foi o que permitiu testar.

## Estrutura

```text
server.js         servidor HTTP, compilação/execução e pistas
public/           interface (HTML, CSS, JS)
tests/            testes com node:test
.devcontainer/    Codespaces com Java e .NET
AGENTS.md         regras para quem for mexer no código
docs/             histórico e decisões
```
