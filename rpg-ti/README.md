# Masmorra do Deploy

RPG de cartas sobre programação para a web: Front-end, JavaScript e Back-end, em quatro níveis (Júnior, Pleno, Sênior e Tech Lead).

## Baixar

Os instaladores ficam nas [Releases do repositório](https://github.com/Bento123xd/Bentools/releases):

- **Linux** (Debian, Ubuntu, Mint, 64 bits): `masmorra-do-deploy_<versão>_amd64.deb`

  ```bash
  sudo apt install ./masmorra-do-deploy_1.5.1_amd64.deb
  ```

- **Windows 10 e 11** (64 bits): `Masmorra-do-Deploy-Setup-<versão>.exe`. O instalador não tem assinatura digital; se o SmartScreen avisar, clique em “Mais informações” e “Executar assim mesmo”.

A versão web fica hospedada na Vercel e usa a mesma conta do app.

### Atualização automática

A partir da versão 1.3.0, o app instalado procura versões novas nas Releases ao abrir e a cada 6 horas (só com internet). Quando sai uma, aparece um aviso no canto da tela e uma notificação do sistema. Ao clicar em **Atualizar agora**:

1. o instalador da sua plataforma é baixado e conferido (tamanho e SHA-256 publicados pelo GitHub);
2. no **Windows**, ele roda em modo silencioso (`/S /ABRIR`), instala por cima e reabre o jogo;
3. no **Linux**, o `pkexec` abre a janela de senha do sistema, o `apt` instala o `.deb` e o jogo reabre.

Contas e recordes são mantidos. Só entram na conta releases com tag `rpg-ti-vX.Y.Z` que já tenham o instalador anexado (o workflow anexa depois que os testes passam). Quem tem uma versão anterior à 1.3.0 precisa instalar a 1.3.0 manualmente uma vez.

## Contas e login

- É preciso criar uma conta (usuário e senha) para jogar. Cada conta guarda recorde, partidas, vitórias e as últimas 20 partidas, e a tela inicial mostra o ranking geral.
- As contas ficam **na nuvem (Supabase)**: o mesmo usuário entra em qualquer navegador, na versão web hospedada na Vercel e no app para computador. O nome de usuário não diferencia maiúsculas de minúsculas.
- O login usa o Supabase Auth. O jogo transforma o nome de usuário num e-mail interno (`j<hash do nome>@jogadores.masmorra-do-deploy.vercel.app`) que nunca recebe mensagens (o projeto tem a confirmação de e-mail desligada), e o jogador só vê usuário e senha. A senha é guardada pelo Supabase com bcrypt.
- O banco fica em `supabase/migrations/`. As tabelas (`perfis`, `partidas`, `evento_recordes`) têm RLS ligado e nenhum acesso direto: o jogo só chama funções do banco (`meu_perfil`, `salvar_partida`, `ranking_geral`, `salvar_evento`, `meus_recordes_evento`, `ranking_evento`), que validam os valores e só gravam na conta de quem está logado.
- “Manter conectado” lembra a sessão naquele navegador ou computador. Sem essa opção, é preciso entrar de novo ao reabrir o jogo.
- O jogo precisa de internet para entrar na conta e salvar resultados.

## Como jogar

- Escolha uma classe: ela define o seu **caminho**. As classes são Guarda das Tags (Front-end), Arcanista do Script (JavaScript) e Sentinela do Servidor (Back-end). As cartas são desafios (“Desafio de Front-end”, “Desafio de JavaScript”, “Desafio de Back-end”), e no seu caminho 60% deles são da sua área: as áreas saem de um saco com 3 fichas da sua classe e 1 de cada outra área, reabastecido a cada 5 cartas. A classe também dá +1 de dano nos desafios da sua área.
- A carta mostra só a área e o dano. A pergunta aparece quando você joga a carta.
- A posição da resposta certa é sorteada de um “saco” de letras: a cada quatro perguntas ela cai uma vez em A, B, C e D. As alternativas erradas são escritas com tamanho parecido com o da certa, para que o tamanho não entregue a resposta.
- Cada capítulo tem um chefe com uma área fraca (dano ×2). A cada nível o chefe tem mais vida, as perguntas ficam mais difíceis e o tempo por pergunta diminui (sem limite no Júnior, 45 s no Pleno, 35 s no Sênior e 30 s no Tech Lead). No Tech Lead, cada erro custa 2 de uptime.
- Dentro de cada nível, as perguntas de cada área seguem a ordem do banco, da mais fácil para a mais difícil (o jogo sorteia entre as duas próximas ainda não vistas).
- Nenhuma pergunta se repete na mesma jornada.
- Entre os chefes há a **Loja do Plantão**, onde você gasta o XP ganho. Gastar não reduz a pontuação final.
  - Recuperação: Café (+1 uptime) e Restart Completo (uptime cheio).
  - Cartas de suporte: Stack Overflow (corta 2 alternativas), Pato de Borracha (troca a pergunta por outra da mesma área) e Rollback (anula o próximo erro).
  - Carta de ataque: Hotfix em Produção. É uma carta só, que causa dano direto sem pergunta e pode ser usada uma vez por chefe. A compra custa 100 XP (2 de dano); as melhorias custam 200 XP (4 de dano) e 300 XP (6 de dano, nível máximo).
  - Melhorias: Certificações (+1 de dano por área) e Servidor Redundante (+1 de uptime máximo).
- No fim, a tela de resultado mostra o acerto por área e revisa as perguntas que você errou.

## Evento semanal: o Ringue (Matemática e Botânica)

O Ringue é um **evento semanal**: toda segunda-feira, às 00:00 de Brasília, começa um evento com outra matéria. As matérias seguem a ordem de `EVENTOS` em `index.html`, em rodízio a partir de `EV_INICIO` (segunda, 30/11/2026):

| Semana | Ringue | Matéria | Níveis | Perguntas |
|---|---|---|---|---|
| 1ª, 4ª, 7ª… (começa em 30/11/2026) | Ringue da Botânica | Grupos de plantas | Nível 1: briófitas e pteridófitas (31); Nível 2: gimnospermas e angiospermas (29) | 60 |
| 2ª, 5ª, 8ª… | Ringue da Matemática | Geometria espacial (lista de 100 questões + extras) | posição; perpendicularismo e distâncias; poliedros; corpos redondos | 106 |
| 3ª, 6ª, 9ª… | Ringue da Matemática | Polinômios (Listas 1, 2 e 3) | conceitos; divisão; raízes e equações; relações de Girard | 117 |

Para incluir uma matéria nova, crie os arrays de níveis e perguntas no mesmo formato e acrescente uma entrada em `EVENTOS`.

- Os recordes (pontos, nocaute e maior sequência por nível) valem para a semana e ficam na conta, na nuvem.
- **Ranking da semana:** soma do melhor resultado de cada jogador em cada nível. O ranking recomeça junto com o evento. O banco só aceita recordes da semana atual (com 2 horas de tolerância depois da virada).
- Antes de cada nível aparece um resumo da matéria. Toda pergunta, certa ou errada, mostra a resposta dada, a certa e a resolução passo a passo. Nas de marcar, o jogo explica por que cada alternativa errada está errada. No fim do nível há uma revisão completa.
- Não há limite de tempo. O alvo é um boneco de palha pendurado como saco de pancadas, com 1000 de vida. Cada acerto é um soco de boxe.
- O golpe nº k da sequência vale `força ^ expoente`, com força `1 + 0.1·(k − 1)` e expoente `1.001 · 1.1^(k − 1)`: o expoente começa em 1.001 e a cada acerto seguido soma 1/10 dele mesmo. Errar volta ao golpe 1. Com 20 acertos seguidos o boneco cai (dano acumulado 1358). Para ajustar a curva, mude `MAT_FORCA_PASSO`, `MAT_EXP_INICIAL` e `MAT_EXP_SOMA`.
- Pontos por acerto: `10 × golpe × nível + dano causado`. O nocaute dá bônus de 250 × nível. Depois do nocaute dá para continuar respondendo as perguntas que faltam (sem dano, só pontos).
- Respostas digitadas usam ponto como separador decimal (a vírgula também é aceita). O leitor entende frações (`3/4`), raízes (`6√3`), complexos (`3-i`), π (`36π`), unidades no fim (`5 cm³`) e um `x =` no começo.
- As perguntas ficam em `BOT_RAW`, `GEO_RAW` e `POL_RAW`, no formato `{ l, q, s: [passos], o: [...], ow: [...] }` (marcar), `{ l, q, s, f: [...], lab?, set? }` (digitar um número) ou `{ l, q, s, t: [...] }` (escrever um nome). Nas de escrever, a comparação ignora maiúsculas, acentos, artigos (o, a, os, as) e o “s” do plural; liste em `t` os sinônimos aceitos (ex.: `["cápsula", "esporângio"]`).
- Um evento pode ter de 1 a 4 níveis: a Botânica tem dois (Briófitas e Pteridófitas; Gimnospermas e Angiospermas), e os próximos níveis entram como novos itens em `BOT_NIVEIS` e perguntas com `l: 2`, `l: 3`.

## Hospedagem (Vercel) e banco (Supabase)

- A versão web é só o `index.html` com o `vercel.json` (cabeçalhos de segurança e CSP liberando apenas o Supabase e o Google Fonts), publicada como site estático na Vercel.
- O endereço do projeto Supabase e a chave pública (publishable/anon) ficam em `SUPABASE_URL` e `SUPABASE_KEY` no `index.html`. A chave pública pode ficar no código: quem protege os dados são o RLS e as funções do banco.
- Para montar um projeto Supabase do zero: aplique `supabase/migrations/*.sql` e, em Authentication → Sign In / Providers → Email, desligue **Confirm email** (os e-mails internos não recebem mensagens).

## Desenvolvimento do app para computador

O app usa Electron. O jogo é o mesmo `index.html`; `desktop/main.js` cria a janela e cuida das contas, e `desktop/preload.js` expõe só as funções de login para a página.

```bash
cd rpg-ti
npm install
npm start
```

Gerar os instaladores:

```bash
npm run dist:linux
```

```bash
npm run dist:win
```

Para gerar o instalador do Windows a partir do Linux, sem Wine, instale o NSIS (`sudo apt install nsis`) e rode:

```bash
npm run dist:win-linux
```

Esse script (`desktop/windows/build.sh`) monta o app com o electron-builder, grava ícone e versão no executável com a biblioteca `resedit` e cria o instalador com `makensis` a partir de `desktop/windows/installer.nsi`. O instalador fica em `dist/Masmorra-do-Deploy-Setup-<versão>.exe`, instala só para o usuário atual (sem pedir administrador), cria atalhos no Menu Iniciar e na Área de Trabalho e aparece em “Aplicativos instalados” para desinstalar. A desinstalação mantém as contas salvas.

Para trocar o ícone, substitua `desktop/icon.png` e rode `node desktop/windows/make-ico.js` (usa o Playwright) para gerar o `icon.ico`.

Também dá para gerar os dois instaladores no GitHub Actions: o workflow `.github/workflows/rpg-ti-desktop.yml` gera os dois instaladores e, ao receber uma tag `rpg-ti-vX.Y.Z`, publica uma Release com eles.

```bash
git tag rpg-ti-v1.0.1
```

```bash
git push origin rpg-ti-v1.0.1
```

Antes de criar a tag, atualize `version` em `package.json` e a constante `VERSAO` em `index.html` (usada nos botões de download da versão web).

### Testes dos instaladores

O app tem um modo de autoteste: com a variável `MASMORRA_SMOKE=<arquivo>`, ele abre o jogo, espera a tela de login, grava `SMOKE OK` ou `SMOKE FALHOU` no arquivo e fecha (código de saída 0 ou 1). O workflow do GitHub usa isso para instalar e abrir o `.deb` no Ubuntu (como usuário comum, com o sandbox ligado) e o `.exe` no Windows antes de publicar a release.

No Windows, o workflow também roda `Setup.exe /S /ABRIR` por cima da instalação e confere que o jogo reabre, que é o caminho usado pela atualização automática.

O `.deb` usa um script de pós-instalação próprio (`desktop/linux/after-install.tpl`) que sempre deixa o `chrome-sandbox` com dono root e modo 4755. Sem isso, o jogo fechava ao abrir no Ubuntu 24.04 e no Linux Mint 22. Pelo mesmo motivo o `.deb` instala em `/opt/masmorra-do-deploy` (sem espaços no caminho), gerado com `npm run dist:linux`.

## Adicionar perguntas

As perguntas ficam no array `RAW` em `index.html`, no formato:

```js
[nivel, "front" | "js" | "back", "Pergunta", ["correta", "errada", "errada", "errada"], "Explicação"]
```

`nivel` vai de 0 (Júnior) a 3 (Tech Lead). A primeira alternativa é sempre a correta; a ordem é embaralhada no jogo. Escreva alternativas erradas plausíveis e de tamanho parecido com o da correta, para que o tamanho não entregue a resposta.

São 144 perguntas (12 por área em cada nível), todas de programação para a web. **Front-end**: HTML5 semântico, tags, formulários, CSS, acessibilidade, SEO e performance. **JavaScript**: lógica, algoritmos, DOM, eventos, arrays e código assíncrono. **Back-end**: PHP e Java no servidor, sessões, banco de dados, segurança e orientação a objetos. Em cada nível e área, mantenha a ordem da mais fácil para a mais difícil: o jogo entrega as perguntas nessa ordem. As perguntas antigas de Infra e Redes estão no histórico do git.
