# Site — Bistrô e Conveniência Zilio

Site institucional de uma página (one-page), em HTML, CSS e JavaScript puros. Não usa build nem bibliotecas: basta enviar a pasta para qualquer hospedagem estática (Netlify, Vercel, GitHub Pages, Hostinger, HostGator etc.).

```
bistro-zilio/
├── index.html          ← conteúdo do site
├── css/style.css       ← visual
├── js/main.js          ← links do iFood/WhatsApp, abas do cardápio, "Aberto agora"
└── assets/img/         ← logo, fotos e favicon
```

Para ver no computador, abra o `index.html` no navegador. O mapa do Google só aparece com internet.

## O que falta preencher

Tudo o que falta aparece no site em **vermelho-tijolo, entre colchetes**.

| O quê | Onde |
|---|---|
| **Link do iFood** | `js/main.js` → `ifoodUrl` (atualiza os 4 botões do site) |
| **WhatsApp** | `js/main.js` → `whatsappNumero` (ex.: `5551999999999`) e `whatsappTexto` |
| **Logo** | salve o arquivo como `assets/img/logo.png` (quadrado, mínimo 600×600 px). Ele substitui sozinho o logo provisório. |
| **Fotos** | troque os `src="assets/img/placeholder-....svg"` no `index.html` pelas fotos reais (`fachada.jpg`, `almoco.jpg`, `cafe.jpg`, `lanches.jpg`, `sobremesas.jpg`) e apague a linha `<figcaption class="photo__tag">Imagem provisória</figcaption>` |
| **Cardápio** | `index.html`, seção `CARDÁPIO`. Copie um bloco `<li class="menu-item">` e troque nome, descrição e preço. Ao preencher, apague a classe `is-placeholder`. Os preços do Cappuccino e do Taquito também estão marcados `[PREÇO]`. |
| **Feriados** | `index.html` → `[ADICIONAR HORÁRIO DE FERIADOS]` |
| **Imagem de compartilhamento** | depois de publicar, troque o `og:image` no `<head>` pelo endereço completo de uma foto real |

## Horários

Já preenchidos: segunda a sexta, das 9h às 19h30; sábado, das 9h às 19h; domingo fechado.
Para mudar, edite a lista na seção `HORÁRIOS` do `index.html`, tanto o texto quanto os atributos `data-open` e `data-close`. O aviso "Aberto agora" usa esses atributos e o horário de Brasília.
Se mudar o horário, atualize também o bloco `openingHoursSpecification` no `<head>` (dados para o Google).

## Dicas para as fotos

- Formato JPG ou WebP, com até ~300 KB cada (dá para comprimir em squoosh.app).
- Fachada: na vertical (4:5). Almoço, café, lanches e sobremesas: na horizontal (2:1).
