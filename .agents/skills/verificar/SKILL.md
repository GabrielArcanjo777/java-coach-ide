---
name: verificar
description: Roda os testes do servidor e um teste real de compilação. Use antes de commit ou PR, e sempre que mexer em server.js, nas regras de pista ou na execução de código.
---

# Verificar

```bash
npm test
```

Sem JDK, os 3 testes que compilam Java são pulados; os outros cobrem bloqueio de origem, arquivos estáticos, nome da classe e a página.

Se mexeu na execução, confira também com um JDK instalado:

```bash
npm start &
curl -s -X POST -H "Content-Type: application/json" -H "Sec-Fetch-Site: same-origin" \
  --data '{"code":"public class Main { public static void main(String[] a){ System.out.println(\"ok\"); } }"}' \
  http://127.0.0.1:4173/api/validate
```

Esperado: `"phase":"concluido","ok":true`.

**Pronto quando** os dois passam.
