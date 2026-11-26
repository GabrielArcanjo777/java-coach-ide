# AGENTS.md

## Contexto

Mini-IDE didática: o aluno escreve Java/C#, o servidor compila, executa e devolve uma **pista**, nunca a solução.

**Regra cardinal:** `/api/validate` executa código. Nenhuma mudança pode deixá-lo aceitar pedido de outra origem ou rodar sem limite de tempo.

## Pode

- adicionar regras de pista e exercícios
- corrigir bugs, ampliar testes, melhorar a interface

## Não pode

- remover `sameOrigin()` ou os limites de tempo/tamanho
- fazer a pista virar a resposta do exercício
- adicionar dependência sem necessidade (o servidor não tem nenhuma)

## Escala para humano quando

- a mudança toca execução de código, rede ou o `.devcontainer`

## Pronto

`npm test` verde (skill [`verificar`](.agents/skills/verificar/SKILL.md)), teste para comportamento novo e linha em `docs/historico.md`.

## Onde está cada coisa

| Preciso de | Vá para |
|---|---|
| Visão geral | `README.md` |
| O que já foi feito | `docs/historico.md` |
| Por que foi feito assim | `docs/decisoes.md` |
