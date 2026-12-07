/* =====================================================================
 * EVENTO SEMANAL: RINGUE DA BOTÂNICA (grupos de plantas)
 * ---------------------------------------------------------------------
 * Quem usa este arquivo: js/ringue-regras.js coloca a ficha do evento
 * (a constante no fim do arquivo) na lista EVENTOS, que define o rodízio
 * semanal. As telas do ringue ficam em js/ringue-telas.js.
 * Carregado por index.html antes de js/ringue-regras.js.
 *
 * Níveis: { nome, cor, tema, txt, fonte, resumo: [tópicos do resumo da matéria] }
 *
 * Perguntas (aparecem na ordem do array, da mais fácil para a mais difícil):
 *   { l: nível (0 = Nível 1), q: "enunciado", s: ["passo 1 da resolução", ...] } e mais UM destes tipos:
 *   o: ["CERTA", "errada"...], ow: [null, "por que a 1ª errada está errada", ...]  → marcar
 *   f: ["resposta"...], lab?: ["rótulo de cada campo"], set?: true (qualquer ordem) → calcular e digitar
 *   t: ["nome aceito", "outro nome aceito"]                                        → escrever um nome
 *
 * Nas respostas de nome (t), maiúsculas, acentos, artigos e o "s" do plural não importam.

 * O formato é conferido por `npm test` e pelo `npm run montar`.
 * ===================================================================== */
"use strict";

const BOT_NIVEIS = [
  {
    nome: "Nível 1", cor: "#8fcf8a", tema: "Briófitas e Pteridófitas",
    txt: "Plantas sem sementes: musgos, hepáticas e antóceros (avasculares) e samambaias, avencas, cavalinhas e licopódios (vasculares).",
    fonte: "Botânica",
    resumo: [
      "Briófitas (musgos, hepáticas e antóceros) são avasculares: não têm xilema nem floema. A água passa de célula em célula, por isso são pequenas e vivem em lugares úmidos e sombreados.",
      "Briófitas não têm raiz, caule e folha verdadeiros: têm rizoides (fixação), cauloide e filoides.",
      "Pteridófitas (samambaias, avencas, cavalinhas, licopódios e selaginelas) são as primeiras plantas vasculares: têm xilema e floema, raiz, caule e folhas verdadeiros, mas ainda não têm sementes nem flores.",
      "Os dois grupos têm alternância de gerações: o esporófito (2n) faz meiose e forma esporos (n); o esporo germina num gametófito (n), que forma gametas por mitose; os gametas se unem e o zigoto (2n) forma um novo esporófito.",
      "Nas briófitas a fase duradoura é o gametófito; o esporófito (haste + cápsula) cresce sobre ele e depende dele. Nas pteridófitas a fase duradoura é o esporófito (a samambaia), e o gametófito é o prótalo, pequeno e passageiro.",
      "Nos dois grupos o anterozoide é flagelado e nada até a oosfera: a fecundação depende de água líquida.",
      "Samambaias: esporângios agrupados em soros na face inferior das folhas, folhas jovens enroladas (báculos) e caule geralmente subterrâneo (rizoma).",
      "Importância: briófitas são pioneiras na sucessão ecológica e formam turfeiras (Sphagnum); florestas de pteridófitas gigantes do Carbonífero deram origem ao carvão mineral."
    ]
  },
  {
    nome: "Nível 2", cor: "#e6b866", tema: "Gimnospermas e Angiospermas",
    txt: "Plantas com sementes: pinheiros, araucárias, cicas e ginkgo (sementes nuas) e as plantas com flores e frutos.",
    fonte: "Botânica",
    resumo: [
      "Gimnospermas e angiospermas são espermatófitas: plantas vasculares com sementes. A semente protege e nutre o embrião e permite esperar condições boas para germinar.",
      "Com o grão de pólen e o tubo polínico, a fecundação deixa de depender de água líquida: o gameta masculino chega à oosfera pelo tubo.",
      "Gimnospermas (gimno = nu): sementes nuas, sem fruto, presas em estróbilos (cones). Exemplos: pinheiros, araucária, cicas, ginkgo e sequoia. Polinização quase sempre pelo vento.",
      "Na araucária, o pinhão é a semente. Nas gimnospermas, o tecido de reserva da semente é o próprio gametófito feminino, haploide (n).",
      "Angiospermas (angio = vaso, urna): sementes dentro de frutos. São o grupo mais diverso, com flores que atraem polinizadores (insetos, aves, morcegos) ou usam o vento.",
      "Flor completa: cálice (sépalas), corola (pétalas), androceu (estames: antera + filete) e gineceu (carpelo: estigma, estilete e ovário com óvulos).",
      "Depois da fecundação, o óvulo vira semente e o ovário vira fruto. Pseudofrutos (caju, maçã, morango) têm a parte carnosa vinda de outra parte da flor.",
      "Dupla fecundação (só nas angiospermas): um núcleo espermático + oosfera = zigoto (2n); outro núcleo espermático + 2 núcleos polares = endosperma (3n).",
      "Monocotiledôneas (milho, arroz, cana, capim, orquídeas): 1 cotilédone, folhas com nervuras paralelas, raiz fasciculada, flores trímeras. Eudicotiledôneas (feijão, rosa, eucalipto): 2 cotilédones, nervuras reticuladas, raiz pivotante, flores com 4 ou 5 peças."
    ]
  }
];

const BOT_PERGUNTAS = [
  /* ---------- Briófitas ---------- */
  { l: 0, q: "Qual destas plantas é uma briófita?", o: ["Musgo", "Samambaia", "Pinheiro", "Feijão"],
    ow: [null, "A samambaia é uma pteridófita: tem vasos condutores (xilema e floema).", "O pinheiro é uma gimnosperma: tem vasos e sementes, mas não tem frutos.", "O feijão é uma angiosperma: tem flores, frutos e sementes."],
    s: ["Briófitas são as plantas mais simples: pequenas, sem vasos condutores e sem sementes.", "O grupo reúne musgos, hepáticas e antóceros.", "Resposta: musgo."] },
  { l: 0, q: "O que as briófitas NÃO possuem?", o: ["Vasos condutores (xilema e floema)", "Clorofila e capacidade de fazer fotossíntese", "Células com parede celular", "Reprodução sexuada"],
    ow: [null, "Briófitas são verdes e fazem fotossíntese, como todas as plantas.", "Todas as plantas têm parede celular de celulose, inclusive as briófitas.", "Briófitas têm reprodução sexuada, com anterozoides e oosferas."],
    s: ["O que define as briófitas é a ausência de tecidos condutores: são avasculares.", "Clorofila, parede de celulose e reprodução sexuada elas têm, como as outras plantas.", "Resposta: vasos condutores (xilema e floema)."] },
  { l: 0, q: "As briófitas não têm raízes verdadeiras. Como se chamam os filamentos que fixam o musgo ao substrato?", t: ["rizoides", "rizoide"],
    s: ["Raiz verdadeira tem tecidos condutores, e as briófitas não têm vasos.", "No lugar dela, filamentos simples prendem a planta ao solo, à rocha ou ao tronco: os rizoides.", "Resposta: rizoides."] },
  { l: 0, q: "Por que as briófitas são plantas pequenas, de poucos centímetros?", o: ["Sem vasos, a água passa de célula em célula, devagar", "Porque vivem só na sombra e não conseguem fazer fotossíntese suficiente", "Porque são plantas jovens, que ainda não terminaram de crescer", "Porque o esporófito impede o crescimento do gametófito"],
    ow: [null, "Elas fazem fotossíntese normalmente; preferir lugares úmidos e sombreados tem a ver com a falta de água, não de luz.", "Mesmo adultas continuam pequenas: o limite é estrutural, não a idade.", "O esporófito vive sobre o gametófito e depende dele, mas não é ele que limita o tamanho da planta."],
    s: ["Para crescer em altura, a planta precisa levar água do solo até o topo.", "Sem xilema, a água se move de célula em célula (difusão e osmose), o que só funciona em distâncias curtas.", "Por isso as briófitas ficam com poucos centímetros e vivem coladas a superfícies úmidas."] },
  { l: 0, q: "Quais são os três grupos de briófitas?", o: ["Musgos, hepáticas e antóceros", "Musgos, samambaias e avencas", "Hepáticas, cavalinhas e licopódios", "Algas, liquens e musgos"],
    ow: [null, "Samambaias e avencas são pteridófitas, não briófitas.", "Cavalinhas e licopódios são pteridófitas (vasculares).", "Algas não são plantas terrestres, e líquen é uma associação entre fungo e alga."],
    s: ["As briófitas se dividem em musgos (os mais conhecidos), hepáticas (como a Marchantia, de corpo achatado) e antóceros (esporófito em forma de chifre).", "Resposta: musgos, hepáticas e antóceros."] },
  { l: 0, q: "Por que musgos e samambaias dependem de água líquida para a reprodução sexuada?", o: ["O anterozoide nada até a oosfera", "Os esporos só germinam quando ficam submersos", "A água da chuva leva o pólen até a flor", "O zigoto precisa ficar debaixo d'água para não secar"],
    ow: [null, "Os esporos são espalhados pelo vento e germinam em solo úmido; não precisam ficar submersos.", "Briófitas e pteridófitas não têm pólen nem flores.", "O zigoto fica protegido dentro do arquegônio, no gametófito; não precisa estar submerso."],
    s: ["O gameta masculino (anterozoide) tem flagelos e se desloca nadando.", "Ele precisa de uma película de água (chuva, orvalho) para chegar ao arquegônio, onde está a oosfera.", "Por isso os dois grupos vivem, em geral, em ambientes úmidos."] },
  { l: 0, q: "No ciclo de vida do musgo, qual é a fase duradoura e mais visível, a \"plantinha verde\"?", o: ["O gametófito, haploide (n)", "O esporófito, diploide (2n)", "O protonema, diploide (2n)", "O zigoto, haploide (n)"],
    ow: [null, "O esporófito do musgo é só a haste com a cápsula, que cresce sobre o gametófito e dura pouco.", "O protonema é uma fase jovem do gametófito, portanto haploide (n), e não é a fase duradoura.", "O zigoto é diploide (2n): vem da união de dois gametas n."],
    s: ["Nas briófitas a fase dominante é a sexuada: o gametófito, haploide.", "O tapete verde de musgo é formado por gametófitos.", "Resposta: o gametófito (n)."] },
  { l: 0, q: "Ao germinar, o esporo do musgo forma primeiro um filamento verde e ramificado, parecido com uma alga. Qual é o nome dessa estrutura?", t: ["protonema"],
    s: ["O esporo (n) germina e forma um filamento de células, o protonema.", "Do protonema brotam os gametófitos adultos, com cauloide, filoides e rizoides.", "Resposta: protonema."] },
  { l: 0, q: "Sobre o esporófito do musgo, é correto afirmar:", o: ["Vive sobre o gametófito feminino e depende dele", "É a fase de vida livre e mais duradoura do ciclo do musgo", "Forma gametas por meiose dentro da cápsula", "É haploide e forma os esporos por mitose"],
    ow: [null, "Nos musgos a fase de vida livre e duradoura é o gametófito.", "A cápsula forma esporos, não gametas; os gametas se formam no gametófito.", "O esporófito é diploide (2n) e forma os esporos por meiose."],
    s: ["Depois da fecundação, o zigoto se desenvolve sobre o gametófito feminino.", "O esporófito (haste + cápsula) tem pouca clorofila e recebe água e nutrientes do gametófito.", "Na cápsula ocorre a meiose, que forma os esporos."] },
  { l: 0, q: "Na ponta do esporófito do musgo fica a estrutura onde, por meiose, se formam os esporos. Qual é o nome dela?", t: ["cápsula", "esporângio"],
    s: ["O esporófito do musgo é uma haste (seta) com uma cápsula na ponta.", "A cápsula é o esporângio: dentro dela as células-mãe sofrem meiose e formam os esporos.", "Resposta: cápsula (esporângio)."] },
  { l: 0, q: "Uma célula-mãe de esporos sofre meiose na cápsula de um musgo. Quantos esporos ela forma?", f: ["4"],
    s: ["A meiose tem duas divisões seguidas.", "Uma célula diploide dá origem a 4 células haploides.", "Cada uma é um esporo: 4 esporos."] },
  { l: 0, q: "As células do gametófito de um musgo têm 12 cromossomos (n = 12). Quantos cromossomos tem cada célula do esporófito?", f: ["24"],
    s: ["O gametófito é haploide: n = 12.", "O esporófito nasce do zigoto, que une dois gametas de 12 cromossomos.", "2n = 2 · 12 = 24 cromossomos."] },
  { l: 0, q: "Qual a importância das briófitas na sucessão ecológica?", o: ["São pioneiras e ajudam a formar o solo", "São as últimas a chegar, quando a floresta já está madura", "Impedem o crescimento de outras plantas liberando toxinas", "Servem principalmente de alimento para grandes herbívoros"],
    ow: [null, "As espécies da comunidade clímax são árvores e outras plantas maiores; as briófitas estão entre as primeiras.", "Ao contrário: o pouco solo e a umidade que elas acumulam facilitam a chegada de outras plantas.", "Poucos animais grandes se alimentam de musgos; o papel ecológico principal é outro."],
    s: ["Junto com os liquens, as briófitas se instalam em rochas e solos pobres.", "Elas retêm água e matéria orgânica, que, ao se decompor, forma uma camada de solo.", "Isso prepara o ambiente para plantas maiores: são espécies pioneiras."] },
  { l: 0, q: "Qual é o gênero de musgo que forma as turfeiras e é usado na jardinagem por reter muita água?", t: ["sphagnum", "esfagno"],
    s: ["O Sphagnum (esfagno) tem células mortas que armazenam muita água.", "Acumulado por séculos em brejos, forma a turfa, usada como combustível e substrato.", "Resposta: Sphagnum."] },
  { l: 0, q: "A hepática Marchantia se reproduz assexuadamente por propágulos (gemas). Onde eles se formam?", o: ["Nos conceptáculos, taças no talo", "Em soros na face inferior das folhas", "Em cones no alto do caule", "Dentro da cápsula do esporófito, junto com os esporos"],
    ow: [null, "Soros são grupos de esporângios das samambaias.", "Cones (estróbilos) aparecem em gimnospermas, cavalinhas e licopódios, não em hepáticas.", "Na cápsula se formam esporos por meiose; propágulos são assexuados e se formam no gametófito."],
    s: ["O talo achatado da Marchantia tem pequenas taças, os conceptáculos.", "Dentro deles ficam os propágulos, espalhados pelas gotas de chuva.", "Cada propágulo origina um novo gametófito idêntico: reprodução assexuada."] },

  /* ---------- Pteridófitas ---------- */
  { l: 0, q: "Qual destas plantas é uma pteridófita?", o: ["Avenca", "Musgo", "Araucária", "Orquídea"],
    ow: [null, "O musgo é uma briófita (sem vasos).", "A araucária é uma gimnosperma: tem sementes, mas não frutos.", "A orquídea é uma angiosperma: tem flores e frutos."],
    s: ["Pteridófitas são plantas vasculares sem sementes.", "Exemplos: samambaias, avencas, cavalinhas, licopódios e selaginelas.", "Resposta: avenca."] },
  { l: 0, q: "Qual novidade evolutiva as pteridófitas têm e as briófitas não?", o: ["Xilema e floema", "Sementes", "Flores e frutos", "Grão de pólen e tubo polínico"],
    ow: [null, "Sementes aparecem só nas gimnospermas e angiospermas.", "Flores e frutos são exclusivos das angiospermas.", "O grão de pólen surge com as gimnospermas."],
    s: ["As pteridófitas foram as primeiras plantas vasculares.", "O xilema leva água e sais; o floema leva a seiva com açúcares.", "Com isso surgem raiz, caule e folhas verdadeiros e a planta pode crescer bem mais."] },
  { l: 0, q: "Nas folhas férteis da samambaia aparecem pontinhos marrons na face de baixo, que reúnem esporângios. Como se chamam?", t: ["soros", "soro"],
    s: ["Os esporângios das samambaias ficam agrupados na face inferior das folhas.", "Cada grupo é um soro, às vezes coberto por uma membrana, o indúsio.", "Resposta: soros."] },
  { l: 0, q: "Nas pteridófitas, qual é a fase duradoura e dominante do ciclo de vida?", o: ["O esporófito (2n)", "O gametófito, haploide (n)", "O prótalo, diploide (2n)", "O esporo, diploide (2n)"],
    ow: [null, "Esse é o caso das briófitas. Nas pteridófitas o gametófito é pequeno e dura pouco.", "O prótalo é o gametófito: haploide (n) e passageiro.", "O esporo vem da meiose, portanto é haploide (n)."],
    s: ["A samambaia que conhecemos, com raiz, caule e folhas, é o esporófito (2n).", "O gametófito (prótalo) é pequeno e de vida curta.", "Resposta: o esporófito."] },
  { l: 0, q: "O gametófito das samambaias é pequeno, verde, em forma de coração, e vive pouco tempo. Qual é o nome dele?", t: ["prótalo"],
    s: ["O esporo (n) germina e forma uma lâmina verde, achatada e em forma de coração.", "Ela tem os anterídios e arquegônios: é o gametófito, chamado prótalo.", "Resposta: prótalo."] },
  { l: 0, q: "As folhas jovens das samambaias nascem enroladas, como a ponta de um cajado. Como se chama essa folha jovem?", o: ["Báculo", "Soro", "Rizoide", "Indúsio"],
    ow: [null, "Soro é o grupo de esporângios na face inferior da folha adulta.", "Rizoide é o filamento de fixação das briófitas.", "Indúsio é a membrana que cobre o soro."],
    s: ["A folha jovem se desenrola à medida que cresce (prefoliação circinada).", "Enrolada, lembra um cajado de pastor: é o báculo.", "Resposta: báculo."] },
  { l: 0, q: "Na maioria das samambaias o caule é subterrâneo e cresce paralelo ao solo. Esse tipo de caule é um:", o: ["Rizoma", "Tubérculo", "Bulbo", "Colmo"],
    ow: [null, "Tubérculo é um caule subterrâneo que acumula reserva, como a batata-inglesa.", "Bulbo é um caule curto com folhas de reserva, como a cebola.", "Colmo é um caule aéreo com nós bem marcados, como o bambu."],
    s: ["O caule da samambaia fica sob o solo, cresce na horizontal e emite folhas e raízes.", "Esse tipo de caule se chama rizoma.", "Resposta: rizoma."] },
  { l: 0, q: "Equisetum é uma pteridófita de caule articulado, com nós e entrenós, rico em sílica. Qual é o seu nome popular?", t: ["cavalinha"],
    s: ["Equisetum tem caule verde, com gomos, e folhas reduzidas em verticilos nos nós.", "É usada como planta medicinal e pela aspereza da sílica.", "Resposta: cavalinha."] },
  { l: 0, q: "Na samambaia, onde ocorre a meiose?", o: ["Nos esporângios, formando esporos", "No prótalo, formando os gametas", "No zigoto, logo depois da fecundação", "Nos báculos, durante o crescimento da folha"],
    ow: [null, "O prótalo é haploide: forma os gametas por mitose.", "Meiose no zigoto (zigótica) acontece em muitas algas e fungos, não nas plantas.", "O crescimento da folha é feito por mitose."],
    s: ["Nas plantas a meiose é espórica: ela forma esporos, não gametas.", "Nas samambaias isso acontece dentro dos esporângios, nos soros.", "Os gametas, depois, são formados por mitose no gametófito (prótalo)."] },
  { l: 0, q: "As células das folhas de uma samambaia têm 2n = 40 cromossomos. Quantos cromossomos tem o anterozoide formado pelo prótalo?", f: ["20"],
    s: ["A folha pertence ao esporófito: 2n = 40.", "No esporângio, a meiose forma esporos com n = 20.", "O esporo vira o prótalo (n = 20), que forma os gametas por mitose.", "O anterozoide tem 20 cromossomos."] },
  { l: 0, q: "Qual é a sequência correta no ciclo da samambaia, começando pelo esporófito?", o: ["Esporófito → esporângio (meiose) → esporo → prótalo → gametas → zigoto", "Esporófito → prótalo → esporo → esporângio → gametas → zigoto", "Esporófito → gametas → esporo → prótalo → esporângio → zigoto", "Esporófito → esporo → esporângio (meiose) → gametas → prótalo → zigoto"],
    ow: [null, "O prótalo nasce do esporo, então não pode vir antes dele.", "O esporófito não forma gametas: ele forma esporos.", "O esporo se forma dentro do esporângio, e os gametas são produzidos pelo prótalo."],
    s: ["O esporófito (2n) tem soros com esporângios, onde a meiose forma esporos (n).", "O esporo germina e forma o prótalo (n), que produz anterozoides e oosferas.", "A fecundação, na água, forma o zigoto (2n), que cresce e vira um novo esporófito."] },
  { l: 0, q: "Comparando os ciclos de musgo e samambaia, o que é verdadeiro?", o: ["Os dois alternam gerações, mas a fase dominante é diferente", "Só a samambaia tem alternância de gerações; o musgo não tem", "Nos dois o esporófito vive preso ao gametófito a vida inteira", "Nos dois a fase dominante e duradoura é o esporófito"],
    ow: [null, "O musgo também alterna gametófito e esporófito (ciclo haplodiplobionte).", "Isso só vale para o musgo; o esporófito da samambaia fica independente quando cresce.", "No musgo, a fase dominante é o gametófito."],
    s: ["Todas as plantas têm alternância de gerações (metagênese).", "Nas briófitas domina o gametófito (n); o esporófito depende dele.", "Nas pteridófitas domina o esporófito (2n); o gametófito (prótalo) é pequeno e efêmero."] },
  { l: 0, q: "A selaginela forma dois tipos de esporos: micrósporos, que originam gametófitos masculinos, e megásporos, que originam femininos. Como se chama essa condição?", o: ["Heterosporia", "Homosporia", "Partenogênese", "Isogamia"],
    ow: [null, "Homosporia é formar um único tipo de esporo, como na maioria das samambaias.", "Partenogênese é o desenvolvimento de um embrião sem fecundação.", "Isogamia é a fecundação entre gametas iguais em forma e tamanho."],
    s: ["Hetero = diferente: dois tipos de esporo, de tamanhos diferentes.", "Essa condição aparece em selaginelas e em algumas samambaias aquáticas, e antecipa o que acontece nas plantas com semente.", "Resposta: heterosporia."] },
  { l: 0, q: "A Azolla é uma pteridófita aquática usada como adubo verde em plantações de arroz. Por quê?", o: ["Abriga cianobactérias que fixam nitrogênio", "Libera muito fósforo quando se decompõe na água", "Produz sementes que enriquecem o solo do arrozal", "Absorve metais pesados e corrige a acidez do solo"],
    ow: [null, "O ganho principal é de nitrogênio, não de fósforo.", "Pteridófitas não têm sementes.", "O uso da Azolla no arroz vem da fixação de nitrogênio, não da correção do solo."],
    s: ["Nas folhas da Azolla vivem cianobactérias (Anabaena) que transformam o N₂ do ar em compostos nitrogenados.", "Quando a Azolla morre e se decompõe, esse nitrogênio vai para a água e o solo do arrozal.", "Por isso ela funciona como adubo verde."] },
  { l: 0, q: "Por que a extração do xaxim (samambaiaçu, Dicksonia sellowiana) foi proibida no Brasil?", o: ["Está ameaçado e cresce muito devagar", "Porque o xaxim é venenoso para animais domésticos", "Porque transmite fungos às outras plantas do vaso", "Porque é uma espécie invasora que prejudica a Mata Atlântica"],
    ow: [null, "A proibição não tem relação com toxicidade.", "Não é por transmitir doenças a outras plantas.", "O xaxim é nativo da Mata Atlântica, não invasor."],
    s: ["O tronco fibroso do xaxim era muito usado para fazer vasos e substrato.", "A planta cresce poucos centímetros por ano, e a exploração reduziu muito as populações.", "Por isso ela entrou na lista de espécies ameaçadas e a extração foi proibida (Resolução CONAMA 278/2001)."] },
  { l: 0, q: "O carvão mineral usado hoje se formou principalmente a partir de quê?", o: ["Pteridófitas gigantes do Carbonífero", "Musgos das turfeiras atuais", "Algas marinhas do período Cambriano", "Gimnospermas do período Cretáceo"],
    ow: [null, "A turfa atual é um estágio inicial; o carvão levou centenas de milhões de anos para se formar.", "O Cambriano é anterior à ocupação do ambiente terrestre pelas plantas, e algas originam sobretudo petróleo, não carvão.", "As grandes jazidas de carvão são do Carbonífero, bem antes do Cretáceo."],
    s: ["No Carbonífero (cerca de 360 a 300 milhões de anos atrás) havia florestas de licopódios, cavalinhas e samambaias com vários metros de altura.", "Soterrados em pântanos, sem oxigênio, esses restos se transformaram em carvão sob pressão e calor.", "Resposta: pteridófitas gigantes do Carbonífero."] },
  /* ================= Nível 2 · Gimnospermas ================= */
  { l: 1, q: "Qual destas plantas é uma gimnosperma?", o: ["Pinheiro", "Laranjeira", "Samambaia", "Musgo"],
    ow: [null, "A laranjeira tem flores e frutos: é uma angiosperma.", "A samambaia é uma pteridófita: não tem sementes.", "O musgo é uma briófita: não tem vasos nem sementes."],
    s: ["Gimnospermas são plantas com sementes, mas sem flores e sem frutos.", "Exemplos: pinheiros, araucária, cicas, ginkgo e sequoia.", "Resposta: pinheiro."] },
  { l: 1, q: "O que significa o nome “gimnosperma”?", o: ["Semente nua, sem fruto em volta", "Planta sem semente, que se reproduz por esporos", "Semente guardada dentro de um vaso (fruto)", "Planta que vive apenas em lugares frios"],
    ow: [null, "Plantas sem semente são briófitas e pteridófitas; as gimnospermas têm sementes.", "Esse é o significado de angiosperma (angio = vaso, urna).", "Muitas vivem em climas frios, mas o nome se refere à semente."],
    s: ["Do grego: gymnos = nu e sperma = semente.", "Nas gimnospermas os óvulos e as sementes ficam expostos nas escamas dos cones, sem ovário e sem fruto.", "Resposta: semente nua."] },
  { l: 1, q: "Na araucária (pinheiro-do-paraná), o pinhão que comemos é:", o: ["A semente", "O fruto", "A flor feminina", "O grão de pólen"],
    ow: [null, "Gimnospermas não têm frutos. O pinhão é uma semente nua.", "Gimnospermas não têm flores; o pinhão se forma no cone (pinha) feminino.", "O grão de pólen é microscópico e é levado pelo vento."],
    s: ["A pinha da araucária é o estróbilo (cone) feminino.", "Cada pinhão é uma semente, com o embrião e uma reserva de alimento.", "Resposta: a semente."] },
  { l: 1, q: "Nas gimnospermas, as estruturas reprodutivas ficam reunidas em ramos modificados, chamados de cones. Qual é o outro nome deles?", t: ["estróbilo", "estróbilos", "pinha"],
    s: ["Os cones das gimnospermas reúnem folhas modificadas que produzem esporos.", "O nome técnico é estróbilo: há estróbilos masculinos (com pólen) e femininos (com óvulos).", "Resposta: estróbilo."] },
  { l: 1, q: "Qual novidade das gimnospermas tornou a fecundação independente da água?", o: ["O grão de pólen e o tubo polínico", "Os vasos condutores de seiva", "O fruto, que protege as sementes", "As flores coloridas, que atraem insetos"],
    ow: [null, "Vasos condutores já existiam nas pteridófitas, que ainda dependem de água para a fecundação.", "Gimnospermas não têm frutos.", "Gimnospermas não têm flores; a polinização delas é feita principalmente pelo vento."],
    s: ["O grão de pólen é levado pelo vento até o óvulo.", "Lá ele forma o tubo polínico, que leva o gameta masculino até a oosfera.", "Assim o gameta não precisa nadar: a fecundação deixa de depender de água líquida."] },
  { l: 1, q: "Como se chama a polinização feita pelo vento, típica das gimnospermas?", t: ["anemofilia", "anemófila", "anemofila"],
    s: ["Anemos = vento e filia = afinidade.", "Os pinheiros produzem muito pólen leve, às vezes com sacos de ar, que o vento espalha.", "Resposta: anemofilia."] },
  { l: 1, q: "Por que pinheiros e outras coníferas costumam ter folhas em forma de agulha (aciculares)?", o: ["Perdem menos água no frio e na seca", "Para capturar mais luz do que uma folha larga", "Para facilitar a polinização pelo vento", "Porque as agulhas fazem a reprodução assexuada da planta"],
    ow: [null, "Uma folha larga capta mais luz; a agulha é uma adaptação para economizar água.", "A forma da folha não ajuda o pólen; quem faz isso são os cones e o pólen leve.", "As folhas não têm papel reprodutivo nas coníferas."],
    s: ["Em regiões frias, a água do solo pode congelar e ficar indisponível.", "Folhas finas, com pouca superfície e cutícula espessa, perdem menos água por transpiração.", "Por isso as coníferas dominam a taiga e regiões frias."] },
  { l: 1, q: "Qual formação vegetal do Sul do Brasil é marcada por uma gimnosperma ameaçada de extinção?", o: ["Mata de Araucárias", "Caatinga", "Manguezal", "Cerrado, com seus campos e veredas"],
    ow: [null, "A Caatinga é semiárida, com cactos e árvores que perdem folhas na seca; não tem araucárias.", "No manguezal predominam angiospermas adaptadas à água salobra.", "No Cerrado predominam angiospermas de troncos tortuosos e gramíneas."],
    s: ["A Araucaria angustifolia forma a Mata de Araucárias no Planalto Sul.", "A exploração da madeira reduziu muito essa floresta, e a espécie está ameaçada.", "Resposta: Mata de Araucárias."] },
  { l: 1, q: "No ciclo de uma gimnosperma, qual é a fase dominante, a árvore que vemos?", o: ["O esporófito, diploide (2n)", "O gametófito, haploide (n)", "O grão de pólen, diploide (2n)", "O óvulo, haploide (n)"],
    ow: [null, "O gametófito das gimnospermas é microscópico e fica dentro do óvulo ou do grão de pólen.", "O grão de pólen é o gametófito masculino, haploide (n).", "O óvulo é uma estrutura com camadas de origem diferente; a fase dominante é o esporófito."],
    s: ["Das pteridófitas em diante, o esporófito (2n) é a fase dominante.", "Nas gimnospermas o gametófito ficou ainda menor e depende totalmente do esporófito.", "Resposta: o esporófito."] },
  { l: 1, q: "Nas gimnospermas, a reserva de alimento da semente é o próprio gametófito feminino. Se o embrião de um pinheiro tem 2n = 24 cromossomos, quantos cromossomos tem cada célula dessa reserva?", f: ["12"],
    s: ["O embrião vem do zigoto: 2n = 24.", "A reserva é o gametófito feminino, que nasceu de um megásporo formado por meiose.", "Ela é haploide: n = 24 ÷ 2 = 12 cromossomos.", "(Nas angiospermas é diferente: a reserva, o endosperma, é triploide.)"] },
  { l: 1, q: "Qual destes produtos vem de gimnospermas?", o: ["Resina, usada em breu e terebintina", "Algodão, usado em tecidos", "Açúcar da cana", "Borracha natural extraída da seringueira"],
    ow: [null, "O algodoeiro é uma angiosperma: a fibra cresce nas sementes, dentro do fruto.", "A cana-de-açúcar é uma angiosperma (monocotiledônea, uma gramínea).", "A seringueira é uma angiosperma da Amazônia."],
    s: ["Pinheiros produzem resina em canais da madeira e das folhas.", "Dela se fazem breu, terebintina e vernizes. O âmbar é resina fossilizada.", "Pinus também fornece madeira e celulose para papel."] },

  /* ================= Nível 2 · Angiospermas ================= */
  { l: 1, q: "Qual característica é exclusiva das angiospermas?", o: ["Flores e frutos", "Sementes", "Vasos condutores", "Grão de pólen"],
    ow: [null, "As gimnospermas também têm sementes.", "Pteridófitas e gimnospermas também têm vasos.", "As gimnospermas também têm grão de pólen."],
    s: ["Angio = vaso, urna: a semente fica protegida dentro do fruto.", "Flor e fruto só existem nas angiospermas.", "Resposta: flores e frutos."] },
  { l: 1, q: "Qual parte da flor, depois da fecundação, se desenvolve e forma o fruto?", t: ["ovário"],
    s: ["O ovário fica na base do carpelo e guarda os óvulos.", "Depois da fecundação, os óvulos viram sementes e a parede do ovário cresce e forma o fruto.", "Resposta: ovário."] },
  { l: 1, q: "E o que se transforma em semente?", o: ["O óvulo fecundado", "O ovário", "A antera", "A pétala, depois que a flor murcha"],
    ow: [null, "O ovário forma o fruto, não a semente.", "A antera produz os grãos de pólen.", "As pétalas costumam cair depois da fecundação."],
    s: ["Dentro do óvulo está a oosfera.", "Fecundado, o óvulo forma a semente, com o embrião e a reserva.", "Resumo: óvulo → semente; ovário → fruto."] },
  { l: 1, q: "Os estames formam a parte masculina da flor. Como se chama a parte do estame que produz os grãos de pólen?", t: ["antera"],
    s: ["O estame tem uma haste, o filete, e uma ponta dilatada, a antera.", "Na antera os grãos de pólen são formados.", "Resposta: antera."] },
  { l: 1, q: "Qual é a sequência das partes do carpelo (pistilo), de cima para baixo?", o: ["Estigma → estilete → ovário", "Ovário → estilete → estigma", "Antera → filete → ovário", "Estilete → estigma → ovário"],
    ow: [null, "Essa é a ordem de baixo para cima.", "Antera e filete formam o estame, a parte masculina.", "O estigma fica no topo, antes do estilete."],
    s: ["No topo do carpelo fica o estigma, pegajoso, que recebe o pólen.", "O estilete é o tubo por onde cresce o tubo polínico.", "Na base fica o ovário, com os óvulos."] },
  { l: 1, q: "Como se chama o conjunto das pétalas de uma flor?", o: ["Corola", "Cálice", "Androceu", "Gineceu"],
    ow: [null, "Cálice é o conjunto das sépalas, em geral verdes.", "Androceu é o conjunto dos estames (parte masculina).", "Gineceu é o conjunto dos carpelos (parte feminina)."],
    s: ["Flor completa: cálice (sépalas), corola (pétalas), androceu (estames) e gineceu (carpelos).", "As pétalas, muitas vezes coloridas, atraem polinizadores.", "Resposta: corola."] },
  { l: 1, q: "Uma flor vermelha, tubular, sem perfume e com muito néctar é polinizada principalmente por quem?", o: ["Beija-flores (ornitofilia)", "Vento (anemofilia)", "Morcegos (quiropterofilia)", "Abelhas, que enxergam bem o vermelho"],
    ow: [null, "Flores polinizadas pelo vento costumam ser pequenas, sem cor viva e sem néctar.", "Flores de morcegos costumam ser claras, abrir à noite e ter cheiro forte.", "Abelhas enxergam mal o vermelho; preferem flores azuis, amarelas e com guias de néctar."],
    s: ["Aves enxergam bem o vermelho e têm olfato pouco desenvolvido.", "O beija-flor alcança o néctar no fundo da flor tubular com o bico longo.", "Resposta: beija-flores (ornitofilia)."] },
  { l: 1, q: "O milho é monocotiledônea. Qual destas características ele deve ter?", o: ["Nervuras paralelas e raiz fasciculada", "Folhas com nervuras reticuladas e raiz pivotante", "Semente com dois cotilédones", "Flores com peças em múltiplos de 4 ou 5"],
    ow: [null, "Nervuras reticuladas e raiz pivotante são típicas das eudicotiledôneas.", "Mono = um: monocotiledôneas têm um só cotilédone.", "Flores de monocotiledôneas têm peças em múltiplos de 3."],
    s: ["Monocotiledôneas: 1 cotilédone, nervuras paralelas, raiz fasciculada, feixes vasculares espalhados no caule e flores trímeras.", "Exemplos: milho, arroz, trigo, cana, capim, bananeira e orquídeas.", "Resposta: nervuras paralelas e raiz fasciculada."] },
  { l: 1, q: "Qual destas plantas é uma eudicotiledônea?", o: ["Feijão", "Arroz", "Cana-de-açúcar", "Orquídea"],
    ow: [null, "O arroz é uma gramínea, monocotiledônea.", "A cana é uma gramínea, monocotiledônea.", "As orquídeas são monocotiledôneas."],
    s: ["Eudicotiledôneas têm 2 cotilédones, nervuras reticuladas e raiz pivotante.", "O feijão tem a semente dividida em duas metades: os dois cotilédones.", "Resposta: feijão."] },
  { l: 1, q: "Uma flor de eudicotiledônea tem as peças da corola em múltiplos de 5. Ela tem 2 verticilos de estames com 5 estames cada. Quantos estames tem a flor?", f: ["10"],
    s: ["Cada verticilo (círculo) tem 5 estames.", "São 2 verticilos: 2 × 5 = 10 estames."] },
  { l: 1, q: "O caju é um pseudofruto. O que isso significa?", o: ["A parte carnosa não vem do ovário", "Ele se forma sem fecundação e por isso não tem sementes", "É um fruto que vem de várias flores reunidas", "É a semente que ficou carnosa"],
    ow: [null, "Fruto formado sem fecundação é partenocárpico, como a banana cultivada.", "Fruto vindo de várias flores é uma infrutescência, como o abacaxi.", "A parte carnosa do caju não é a semente; a semente fica dentro da castanha."],
    s: ["Fruto verdadeiro vem do ovário.", "No caju, a parte suculenta é o pedúnculo (a haste da flor) que cresceu.", "O fruto verdadeiro é a castanha, que tem a semente dentro."] },
  { l: 1, q: "A banana cultivada não tem sementes desenvolvidas porque o fruto se forma sem fecundação. Como se chama esse tipo de fruto?", t: ["partenocárpico", "partenocárpicos", "partenocarpia"],
    s: ["Partenocarpia: o ovário vira fruto sem que haja fecundação dos óvulos.", "Sem fecundação não há sementes (os pontinhos da banana são óvulos que não se desenvolveram).", "Resposta: fruto partenocárpico."] },
  { l: 1, q: "Quantos núcleos espermáticos (gametas masculinos) o tubo polínico leva até o óvulo de uma angiosperma?", f: ["2"],
    s: ["O grão de pólen forma o tubo polínico, que carrega dois núcleos espermáticos.", "Um fecunda a oosfera e o outro fecunda os núcleos polares: é a dupla fecundação.", "Resposta: 2."] },
  { l: 1, q: "Na dupla fecundação das angiospermas, o que se forma quando um núcleo espermático se une aos dois núcleos polares?", o: ["O endosperma (3n), que nutre o embrião", "O zigoto, diploide (2n), que forma o embrião", "O fruto, diploide (2n), que protege a semente", "O tubo polínico, haploide (n)"],
    ow: [null, "O zigoto vem da união do outro núcleo espermático com a oosfera.", "O fruto vem da parede do ovário, que não participa da fecundação.", "O tubo polínico é formado pelo grão de pólen antes da fecundação."],
    s: ["Núcleo espermático (n) + oosfera (n) = zigoto (2n) → embrião.", "Núcleo espermático (n) + 2 núcleos polares (n + n) = endosperma (3n).", "O endosperma é a reserva que alimenta o embrião (como o amido do milho)."] },
  { l: 1, q: "Uma angiosperma tem 2n = 14 cromossomos. Quantos cromossomos tem cada célula do endosperma da semente?", f: ["21"],
    s: ["Se 2n = 14, então n = 7.", "O endosperma vem de 1 núcleo espermático (n) + 2 núcleos polares (n + n): é 3n.", "3n = 3 × 7 = 21 cromossomos."] },
  { l: 1, q: "O que o surgimento do fruto trouxe de vantagem para as angiospermas?", o: ["Proteger as sementes e espalhá-las", "Permitir a fecundação sem água, com o tubo polínico", "Fazer o transporte de água pela planta", "Substituir a fotossíntese durante o inverno"],
    ow: [null, "O tubo polínico já existe nas gimnospermas, que não têm fruto.", "Quem transporta água é o xilema.", "Frutos não fazem a fotossíntese da planta."],
    s: ["O fruto envolve e protege as sementes.", "Frutos carnosos são comidos por animais, que espalham as sementes nas fezes; outros têm asas, ganchos ou flutuam.", "A dispersão leva a espécie a novos lugares e ajuda a explicar o sucesso das angiospermas."] },
  { l: 1, q: "Comparando gimnospermas e angiospermas, qual afirmação é correta?", o: ["Só as angiospermas têm ovário, fruto e dupla fecundação", "As duas têm flores e frutos, mas só as angiospermas têm sementes", "As gimnospermas dependem de água para a fecundação; as angiospermas, não", "O endosperma é triploide (3n) nos dois grupos"],
    ow: [null, "Só as angiospermas têm flores e frutos, e os dois grupos têm sementes.", "Os dois grupos usam o tubo polínico e não dependem de água para a fecundação.", "Nas gimnospermas a reserva é o gametófito feminino, haploide (n)."],
    s: ["Em comum: vasos, sementes, grão de pólen e tubo polínico.", "Só nas angiospermas: flores, ovário (fruto) e dupla fecundação com endosperma 3n.", "Nas gimnospermas, a reserva da semente é haploide (n)."] },
  { l: 1, q: "A soja (eudicotiledônea) praticamente não tem endosperma na semente madura. Onde fica a reserva de alimento do embrião?", o: ["Nos cotilédones", "No tegumento, a casca da semente", "No fruto, a vagem", "Na raiz, que se forma antes da germinação"],
    ow: [null, "O tegumento protege a semente; não é o tecido de reserva.", "A vagem fica na planta-mãe e não acompanha a semente.", "A raiz só cresce depois da germinação; antes disso o embrião usa a reserva da semente."],
    s: ["Em muitas eudicotiledôneas (feijão, soja, amendoim), o endosperma é consumido pelo embrião durante a formação da semente.", "A reserva passa a ficar nos cotilédones, que ficam grandes e carnosos.", "Por isso o feijão se divide em duas metades: são os dois cotilédones."] }
];

/* ficha do evento: textos da tela do ringue + níveis + perguntas */
const RINGUE_BOTANICA = {
  id: "botanica", ringue: "Ringue da Botânica", materia: "Grupos de plantas",
  desc: "Botânica em dois níveis: briófitas e pteridófitas (plantas sem sementes) no Nível 1, gimnospermas e angiospermas (plantas com sementes) no Nível 2.",
  responder: "As perguntas seguem a ordem do nível, da mais fácil para a mais difícil. A maioria é de marcar; algumas pedem um número ou o nome de uma estrutura, digitado.",
  exemplos: ["Nomes: <code>prótalo</code>, <code>soros</code> (maiúsculas, acentos e plural não importam)", "Números: <code>24</code>"],
  niveis: BOT_NIVEIS, perguntas: BOT_PERGUNTAS
};
