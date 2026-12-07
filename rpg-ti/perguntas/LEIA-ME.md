# Perguntas

Esta pasta guarda só as perguntas do jogo, separadas do código. Cada arquivo é um banco:

| Arquivo | Onde aparece | Quem lê |
|---|---|---|
| `masmorra.js` | jogo principal (cartas “Desafio de …”, Júnior → Tech Lead) | `js/dados-jogo.js` → lista `Q` → `js/regras.js` |
| `ringue-botanica.js` | evento semanal: Ringue da Botânica | `EVENTOS` em `js/ringue-regras.js` |
| `ringue-geometria.js` | evento semanal: Ringue da Matemática (Geometria espacial) | `EVENTOS` em `js/ringue-regras.js` |
| `ringue-polinomios.js` | evento semanal: Ringue da Matemática (Polinômios) | `EVENTOS` em `js/ringue-regras.js` |

Os arquivos são carregados por `../index.html` antes do código que os usa.

## Jogo principal (`masmorra.js`)

Uma linha por pergunta:

```js
[nivel, "front" | "js" | "back", "Pergunta", ["CERTA", "errada", "errada", "errada"], "Explicação"],
```

- `nivel`: 0 Júnior, 1 Pleno, 2 Sênior, 3 Tech Lead.
- A alternativa certa é **sempre a primeira**; o jogo embaralha as quatro na hora e equilibra a letra certa (A, B, C e D aparecem igualmente).
- Escreva as erradas com tamanho parecido com o da certa, para o tamanho não entregar a resposta.
- São 12 perguntas por área em cada nível. Dentro de cada nível e área, da mais fácil para a mais difícil: o jogo segue essa ordem.
- Texto entre crases (`` `<p>` ``) aparece como código. Dentro das aspas, use `\"` para aspas.

## Eventos semanais (`ringue-*.js`)

Cada arquivo tem três partes:

1. `XXX_NIVEIS`: os níveis do evento, com nome, cor, tema, descrição, fonte e o resumo da matéria mostrado antes de começar.
2. `XXX_PERGUNTAS`: as perguntas, na ordem em que aparecem (da mais fácil para a mais difícil).
3. `RINGUE_XXX`: a ficha do evento (título, matéria, textos de “como responder”), que junta as duas listas.

Toda pergunta tem `l` (nível: 0 é o Nível 1), `q` (enunciado) e `s` (passos da resolução), e um destes tipos:

| Tipo | Campos | Exemplo |
|---|---|---|
| Marcar | `o: ["CERTA", "errada"...]`, `ow: [null, "por que a 1ª errada está errada", ...]` | `ow` tem um motivo para cada errada, na mesma ordem de `o` |
| Calcular e digitar | `f: ["resposta"]`, opcionais `lab: ["rótulo"]` e `set: true` | `f: ["36π"]` aceita 36π, 36pi ou 113.1 |
| Escrever um nome | `t: ["nome", "sinônimo"]` | `t: ["cápsula", "esporângio"]`; maiúsculas, acentos, artigos e plural não importam |

`^{2}` vira expoente na tela (x^{2} → x²).

## Para um evento novo

1. Copie um `ringue-*.js` e troque níveis, perguntas e a ficha (`RINGUE_NOVO`).
2. Em `../index.html`, acrescente `<script src="perguntas/ringue-novo.js"></script>` junto dos outros eventos.
3. Em `../js/ringue-regras.js`, acrescente `RINGUE_NOVO` na lista `EVENTOS` (a posição define a semana do rodízio).

## Conferir antes de publicar

```bash
npm run verificar
```

Ele aponta o arquivo, a pergunta e o problema (alternativa repetida, `ow` faltando, resposta que o leitor não entende, nível sem perguntas…). A publicação na Vercel roda a mesma verificação e não publica se houver erro.
