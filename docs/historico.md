# Histórico

Tirado do `git log`.

- **27/ago/2026** — `6c05d21`, `53b880d`, `753ce2d` documentação, servidor e interface.
- **27/ago/2026** — `593720b`, `ea2ae2f` ambiente de Codespaces com Java e .NET.
- **27/ago/2026** — `7a6a76e`…`4b58d02` área separada de exercícios em C#.
- **27/ago/2026** — `064c3e0` respostas e progresso salvos por exercício.
- **27/ago/2026** — `090f42d`, `ab40139` servidor sobe sozinho ao abrir o Codespace.
- **25/nov/2026** — `/api/validate` deixa de aceitar pedido de outro site (executava código vindo de qualquer página aberta); limite de execução Java alinhado com a mensagem (5 s); servidor testável e 5 testes; CI; README, `AGENTS.md` e `docs/`.
- **22/dez/2026**: código digitado volta depois de recarregar a página; a IDE pede as entradas antes de rodar e respeita a entrada manual; acento certo na saída do Java; aviso claro quando falta JDK ou .NET; sem classe pública, roda a que tem o `main`; JSON inválido recebe 400; tela revisada em 375 e 1280 px (rótulos, foco, contraste, toque de 44 px); 16 testes.
- **22/dez/2026** (auditoria): servidor não cai quando o programa termina sem ler toda a entrada; no limite de tempo morre também o que o programa abriu, e fechar o servidor não deixa Java rodando; Java limitado a 256 MB; domínio de fora apontado para `127.0.0.1` é recusado; classe com acento e código com `package` rodam; texto longo com acento chega inteiro; compilação demorada e pedido grande demais dão mensagem certa; `npm test` não depende mais do shell expandir `*`; 25 testes.
- **22/dez/2026**: versão do site, com o Java compilando e rodando no navegador; pistas em `public/coach.js`, usadas pelos dois; 30 testes.
- **22/dez/2026**: fonte própria (Camisa) e visual novo.
- **22/dez/2026**: menos texto na tela, a pista entra como cartão e a página rola até o resultado.
- **23/dez/2026**: botão Corrigir, com casos de teste para os 24 exercícios (12 de Java e 12 de C#); exercício resolvido fica marcado na lista; 37 testes.
