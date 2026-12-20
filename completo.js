/* Ajuda Paizão — Curso Completo de Impressão 3D (conteúdo)
   Cada aula: t = título, p = explicação, s = passo a passo, d = dica.
   Cada módulo termina com um teste rápido (q = pergunta, o = opções, c = certa, e = explicação). */
const CURSO_COMPLETO = {
 n: 'Curso Completo de Impressão 3D',
 h: 'Do zero à peça pronta para vender · 9 módulos',
 m: [
 {n: 'Módulo 1 · Conhecendo a impressora', a: [
  {t: 'O que é impressão 3D FDM',
   p: ['FDM (ou FFF) é o tipo de impressora 3D mais comum em casa. Ela puxa um fio de plástico (o filamento), derrete esse fio dentro de um bico quente e desenha a peça camada por camada, de baixo para cima.',
       'Cada camada é bem fina, normalmente entre 0,1 e 0,3 mm. Uma peça de 5 cm de altura pode ter mais de 200 camadas. Por isso imprimir leva horas: a máquina está desenhando centenas de "fatias" uma em cima da outra.'],
   s: ['Você baixa ou cria um modelo 3D (arquivo STL ou 3MF).', 'Um programa chamado fatiador corta o modelo em camadas e gera as instruções (G-code).', 'A impressora lê o G-code, aquece o bico e a mesa e começa a desenhar.', 'No fim, você tira a peça da mesa e faz o acabamento, se precisar.'],
   d: 'Existe também a impressora de resina, que usa luz para endurecer um líquido. Ela tem mais detalhe, mas exige luvas, álcool e cura em UV. Este curso é sobre FDM.'},
  {t: 'As partes da impressora',
   p: ['Conhecer o nome das partes ajuda muito a entender tutoriais e a pedir ajuda.'],
   s: ['Extrusora: o motor com engrenagens que empurra o filamento.', 'Hotend: a parte que esquenta e derrete o plástico. A ponta dele é o bico (nozzle), quase sempre de 0,4 mm.', 'Mesa (cama): onde a peça é construída. Esquenta para o plástico grudar.', 'Eixos X, Y e Z: os movimentos para os lados, para frente e para trás, e para cima.', 'Ventoinha de peça: sopra ar no plástico recém-saído para ele endurecer rápido.', 'Placa-mãe, fonte e tela: o "cérebro", a energia e o painel de controle.'],
   d: 'Extrusora direta fica em cima do bico e lida melhor com filamento flexível. Extrusora Bowden fica longe, ligada por um tubo, e deixa a cabeça mais leve.'},
  {t: 'Tipos de impressora',
   p: ['Os modelos domésticos se dividem principalmente pela forma como se movem.'],
   s: ['Mesa que vai e vem (bed slinger): a mesa se move para frente e para trás. Ex.: Ender 3, Bambu A1. Mais barata e fácil de consertar.', 'CoreXY: a mesa só desce e a cabeça faz todo o resto. É bem mais rápida. Ex.: Bambu P1S, Creality K1.', 'Fechada: tem caixa em volta. Segura o calor e permite ABS, ASA e materiais técnicos.', 'Com AMS ou multicor: troca filamento sozinha e imprime várias cores.'],
   d: 'Para começar, qualquer modelo com nivelamento automático da mesa poupa muita dor de cabeça.'},
  {t: 'Escolhendo a primeira impressora',
   p: ['A melhor impressora para iniciante é a que funciona bem sem precisar de muitos ajustes e tem peças fáceis de achar no Brasil.'],
   s: ['Defina o que quer imprimir: peças pequenas e decorativas ou peças grandes e funcionais.', 'Veja o tamanho da área de impressão (ex.: 220 x 220 x 250 mm).', 'Prefira nivelamento automático e mesa de PEI (folha metálica flexível).', 'Confira se há assistência e peças de reposição (bico, hotend, correias) para vender aqui.', 'Some o custo do filamento: um rolo de 1 kg de PLA rende várias peças.'],
   d: 'Na página Configuração do Ajuda Paizão você digita o modelo e vê o que a máquina aguenta: impressora fechada ou aberta, temperatura máxima e o fatiador indicado.'}
 ], quiz: [
  {q: 'O que o fatiador faz?', o: ['Esquenta o bico', 'Corta o modelo em camadas e gera o G-code', 'Seca o filamento'], c: 1, e: 'O fatiador transforma o modelo 3D em instruções, camada por camada, para a impressora.'},
  {q: 'Qual o diâmetro de bico mais comum?', o: ['0,4 mm', '1,75 mm', '2,85 mm'], c: 0, e: '0,4 mm é o bico padrão. 1,75 mm é a espessura do filamento.'},
  {q: 'Qual tipo de impressora costuma ser mais rápido?', o: ['Mesa que vai e vem', 'CoreXY', 'Todas são iguais'], c: 1, e: 'Na CoreXY a mesa só desce; a cabeça leve faz os movimentos rápidos.'}
 ]},

 {n: 'Módulo 2 · Montagem e primeira impressão', a: [
  {t: 'Conferindo a montagem',
   p: ['Muitas impressoras chegam meio montadas. Um parafuso frouxo ou uma correia solta causa defeito na peça, então vale conferir tudo antes de ligar.'],
   s: ['Confira se a tensão da rede (110 V ou 220 V) está certa na fonte, se ela tiver chave.', 'Aperte os parafusos da estrutura e veja se ela não balança.', 'Puxe as correias de leve: devem estar firmes, como corda de violão grave, sem folga.', 'Encaixe bem todos os cabos e confira se nenhum raspa nas partes que se movem.', 'Mexa os eixos com a máquina desligada: devem deslizar sem travar.'],
   d: 'Coloque a impressora numa mesa firme e nivelada. Mesa que balança aparece como ondas na peça.'},
  {t: 'Nivelando a mesa',
   p: ['Nivelar é deixar o bico à mesma distância da mesa em todos os pontos. É o passo mais importante de toda a impressão 3D.'],
   s: ['Aqueça a mesa e o bico na temperatura que vai usar (ex.: PLA: 60 °C e 200 °C).', 'Se a máquina tem nivelamento automático, rode a função no menu e pronto.', 'Se é manual: leve o bico a cada canto e coloque uma folha de papel A4 entre o bico e a mesa.', 'Gire o parafuso daquele canto até o papel arrastar com leve resistência.', 'Repita nos quatro cantos e no centro, duas vezes, porque um canto mexe no outro.'],
   d: 'Nivele sempre com tudo quente: o metal dilata e a medida muda alguns décimos de milímetro.'},
  {t: 'Ajustando a primeira camada (Z-offset)',
   p: ['Mesmo com a mesa nivelada, a altura do bico precisa de ajuste fino. Esse ajuste se chama Z-offset.', 'Na primeira camada a linha de plástico deve sair levemente achatada, bem colada e sem vãos entre uma linha e outra.'],
   s: ['Imprima um quadrado de uma camada só (muitas máquinas têm esse teste no menu).', 'Linhas redondinhas e soltas: o bico está alto. Diminua o Z-offset (ex.: -0,05 mm).', 'Linhas transparentes, raspando ou com ondas: o bico está baixo. Aumente o Z-offset.', 'Ajuste aos poucos, de 0,02 em 0,02 mm, até a superfície ficar lisa e uniforme.'],
   d: 'Passe o dedo na primeira camada pronta: tem que estar lisa, sem degraus e difícil de soltar.'},
  {t: 'Carregando e trocando o filamento',
   p: ['O filamento precisa entrar reto e limpo na extrusora. Ponta torta ou dobrada é a causa nº 1 de "não sai plástico".'],
   s: ['Aqueça o bico na temperatura do material.', 'Corte a ponta do filamento em diagonal com um alicate.', 'Empurre o filamento pela extrusora até sentir resistência no bico.', 'Use a função "carregar filamento" até sair plástico limpo e da cor nova.', 'Para trocar: aqueça, use "descarregar" e prenda a ponta do rolo velho no furo lateral do carretel.'],
   d: 'Nunca solte a ponta do rolo: o filamento se embola e cria nós que travam a impressão horas depois.'}
 ], quiz: [
  {q: 'Ao nivelar com papel, como deve ficar?', o: ['Papel solto, sem encostar', 'Papel arrastando com leve resistência', 'Papel preso, sem mexer'], c: 1, e: 'Leve resistência significa a distância certa, mais ou menos a espessura do papel.'},
  {q: 'Linhas da primeira camada redondas e soltas indicam:', o: ['Bico alto demais', 'Bico baixo demais', 'Filamento úmido'], c: 0, e: 'Bico alto deixa o plástico cair sem ser achatado. Diminua o Z-offset.'},
  {q: 'Por que nivelar com a mesa quente?', o: ['Para economizar energia', 'Porque o metal dilata e a medida muda', 'Não faz diferença'], c: 1, e: 'Com o calor, a mesa e o bico mudam alguns décimos de milímetro.'}
 ]},

 {n: 'Módulo 3 · Filamentos', a: [
  {t: 'PLA: o primeiro material',
   p: ['PLA é o filamento mais fácil: imprime em temperatura baixa, quase não entorta e tem muitas cores. Serve para decoração, protótipos, brinquedos e peças leves.', 'Ponto fraco: amolece a partir de uns 55 °C. Não serve para dentro do carro no sol nem para peça perto de motor.'],
   s: ['Bico: 190 a 220 °C (comece em 205 °C).', 'Mesa: 55 a 60 °C.', 'Ventoinha de peça: 100% depois da primeira camada.', 'Impressora aberta, sem caixa: o PLA gosta de ar fresco.'],
   d: 'PLA "Silk" (brilhoso) fica lindo, mas é menos resistente e pede uns 5 a 10 °C a mais.'},
  {t: 'PETG: resistente e prático',
   p: ['PETG é mais forte e mais flexível que o PLA, aguenta uns 70 °C e não tem cheiro forte. Ótimo para suportes, peças de uso diário e coisas que ficam na rua por pouco tempo.'],
   s: ['Bico: 230 a 250 °C.', 'Mesa: 70 a 85 °C.', 'Ventoinha: 30 a 50%.', 'Imprima um pouco mais devagar que o PLA.', 'Em mesa PEI lisa, passe cola bastão antes: o PETG gruda demais e pode arrancar pedaço da mesa.'],
   d: 'PETG faz fios com facilidade. Seque o rolo e ajuste a retração.'},
  {t: 'ABS e ASA: calor e sol',
   p: ['ABS aguenta uns 95 °C e pode ser lixado e alisado com vapor de acetona. ASA é parecido, mas resiste ao sol (UV) sem desbotar nem rachar: é o melhor para uso externo.', 'Os dois encolhem ao esfriar. Por isso entortam (warping) e racham se pegarem vento.'],
   s: ['Bico: 240 a 260 °C.', 'Mesa: 95 a 110 °C.', 'Ventoinha: desligada ou bem baixa (0 a 30%).', 'Use impressora fechada, ou pelo menos uma caixa em volta.', 'Use borda (brim) de 5 mm nas peças grandes.'],
   d: 'Esses materiais soltam vapores. Imprima em lugar ventilado e longe de onde você dorme.'},
  {t: 'TPU e materiais técnicos',
   p: ['TPU é borracha: imprime capas, vedações, pés de apoio e pneus. Materiais técnicos como nylon, policarbonato (PC) e os com fibra de carbono (CF) são para peças de engenharia.'],
   s: ['TPU: bico 210 a 230 °C, mesa 40 a 60 °C, bem devagar (20 a 30 mm/s), retração mínima. Extrusora direta ajuda muito.', 'Nylon: 240 a 270 °C, muito sensível à umidade: sempre seque.', 'PC: 260 a 300 °C e mesa acima de 100 °C. Precisa de impressora fechada.', 'Com fibra de carbono ou de vidro: só com bico endurecido. Desgasta o bico de latão em poucas horas.'],
   d: 'Antes de comprar material técnico, veja na página Configuração se a sua impressora aguenta a temperatura.'},
  {t: 'Guardando e secando filamento',
   p: ['O filamento puxa a umidade do ar. Filamento úmido estala no bico, faz bolhas, fios e peças fracas.'],
   s: ['Guarde os rolos em pote ou saco fechado, com sílica gel.', 'Sinais de umidade: estalos no bico, vapor saindo e superfície áspera.', 'Para secar, use um secador de filamento ou forno com controle preciso.', 'Temperaturas comuns: PLA 45 a 50 °C, PETG 60 a 65 °C, nylon 70 a 80 °C, por 4 a 8 horas.', 'Nunca passe da temperatura indicada no rolo: ele amolece e gruda.'],
   d: 'Forno de cozinha costuma variar muito a temperatura. Se usar, confira com um termômetro.'}
 ], quiz: [
  {q: 'Qual material é melhor para peça que fica no sol?', o: ['PLA', 'ASA', 'TPU'], c: 1, e: 'ASA resiste aos raios UV e ao calor.'},
  {q: 'Por que ABS precisa de impressora fechada?', o: ['Para fazer menos barulho', 'Porque encolhe ao esfriar e entorta com vento', 'Porque é flexível'], c: 1, e: 'Esfriar rápido e de forma desigual faz o ABS entortar e rachar.'},
  {q: 'Estalos no bico costumam indicar:', o: ['Filamento úmido', 'Mesa fria', 'Bico novo'], c: 0, e: 'A água vira vapor no bico e estoura. Seque o rolo.'}
 ]},

 {n: 'Módulo 4 · Dominando o fatiador', a: [
  {t: 'O que é fatiar',
   p: ['O fatiador (Bambu Studio, OrcaSlicer, Cura, PrusaSlicer, Creality Print) transforma o modelo 3D em G-code. É nele que você decide qualidade, resistência e tempo de impressão.'],
   s: ['Escolha o perfil da sua impressora, igual ao modelo e ao tamanho do bico.', 'Escolha o perfil do filamento (marca ou "genérico").', 'Escolha o perfil de qualidade (ex.: 0,20 mm padrão).', 'Arraste o modelo, posicione na mesa e clique em Fatiar.', 'Olhe a pré-visualização camada por camada antes de imprimir.'],
   d: 'Comece sempre pelos perfis prontos do fabricante e mude uma coisa de cada vez.'},
  {t: 'Altura de camada e qualidade',
   p: ['A altura de camada é a espessura de cada fatia. Camada fina dá mais detalhe e demora mais. Camada grossa é mais rápida e mais forte entre camadas.'],
   s: ['0,08 a 0,12 mm: miniaturas e detalhes finos.', '0,16 a 0,20 mm: uso geral (o padrão).', '0,24 a 0,28 mm: rascunhos e peças grandes.', 'Regra: a camada não deve passar de 75% do bico (bico 0,4 mm = no máximo 0,3 mm).'],
   d: 'Altura de camada variável (adaptativa) usa camada fina só nas curvas e grossa nas partes retas.'},
  {t: 'Paredes, topo, fundo e preenchimento',
   p: ['Uma peça impressa é oca por dentro: tem uma casca (paredes, topo e fundo) e um enchimento em forma de grade (preenchimento ou infill).', 'Para deixar a peça mais forte, aumentar as paredes ajuda mais do que aumentar o preenchimento.'],
   s: ['Paredes: 2 para decoração, 3 a 4 para peças de uso, 5 ou mais para máxima força.', 'Camadas de topo: 4 a 6 (menos que isso pode deixar buracos em cima).', 'Preenchimento: 10 a 15% para decoração, 25 a 40% para peças funcionais.', 'Padrão: giroide é forte em todas as direções; grade é rápido; relâmpago é só para segurar o topo.'],
   d: 'Topo com furinhos ou "travesseiro" (pillowing) quase sempre se resolve com mais camadas de topo.'},
  {t: 'Suportes e aderência',
   p: ['Partes da peça que ficam no ar precisam de suporte. Ângulos de até uns 45 a 55 graus costumam imprimir sem suporte.'],
   s: ['Ative suporte só onde precisa. Suporte em árvore (tree) gasta menos e sai mais fácil.', 'Use a pintura de suporte para escolher exatamente onde ele vai.', 'Saia (skirt): linha em volta da peça só para limpar o bico.', 'Borda (brim): aba colada na peça que aumenta a área de aderência. Use em peças altas, finas ou em ABS.', 'Jangada (raft): base inteira por baixo. Quase nunca é necessária com mesa bem nivelada.'],
   d: 'Gire a peça antes de pensar em suporte: muitas vezes uma posição diferente elimina o suporte.'},
  {t: 'Velocidade, resfriamento e retração',
   p: ['Esses três ajustes controlam acabamento, fios e tempo de impressão.'],
   s: ['Velocidade: o perfil da sua máquina já é um bom começo. Parede externa mais lenta deixa a superfície mais bonita.', 'Primeira camada sempre devagar (20 a 30 mm/s).', 'Resfriamento: PLA no máximo; PETG médio; ABS e ASA quase nada.', 'Retração: puxa o filamento de volta quando o bico viaja, para evitar fios. Extrusora direta: 0,5 a 1 mm. Bowden: 4 a 6 mm.'],
   d: 'Impressoras rápidas (CoreXY, Klipper, Bambu) usam acelerações altas. Use os perfis do fabricante e não copie números de máquinas antigas.'}
 ], quiz: [
  {q: 'Para deixar uma peça mais forte, o que ajuda mais?', o: ['Subir o preenchimento para 80%', 'Aumentar o número de paredes', 'Diminuir a temperatura'], c: 1, e: 'As paredes carregam a maior parte da força da peça.'},
  {q: 'Qual a altura de camada máxima para bico 0,4 mm?', o: ['0,3 mm', '0,5 mm', '0,8 mm'], c: 0, e: 'A regra é até 75% do bico: 0,4 x 0,75 = 0,3 mm.'},
  {q: 'A borda (brim) serve para:', o: ['Limpar o bico', 'Aumentar a aderência na mesa', 'Deixar o topo liso'], c: 1, e: 'A borda aumenta a área colada e evita que a peça solte ou entorte.'}
 ]},

 {n: 'Módulo 5 · Calibração', a: [
  {t: 'Torre de temperatura',
   p: ['Cada marca de filamento tem um "ponto ideal" de temperatura. A torre de temperatura imprime blocos em temperaturas diferentes para você comparar.'],
   s: ['No OrcaSlicer ou Bambu Studio: menu Calibração → Temperatura.', 'Escolha a faixa do material (ex.: PLA de 190 a 230 °C).', 'Imprima e observe cada bloco: pontes, fios, brilho e união entre camadas.', 'Escolha o bloco mais bonito que ainda é forte (tente quebrar com a mão).', 'Salve essa temperatura no perfil do filamento.'],
   d: 'Refaça a torre sempre que trocar de marca de filamento.'},
  {t: 'Fluxo (flow)',
   p: ['O fluxo ajusta quanto plástico sai em cada linha. Pouco fluxo deixa buracos; fluxo demais deixa a peça inchada e com bolinhas.'],
   s: ['Imprima um cubo oco com uma parede só (modo vaso) ou use o teste de fluxo do fatiador.', 'Meça a parede com paquímetro em 4 pontos e tire a média.', 'Use a calculadora de fluxo na página Ferramentas: novo fluxo = fluxo atual x esperado ÷ medido.', 'Salve o novo valor no perfil do filamento.'],
   d: 'Impressoras Bambu e outras modernas calibram o fluxo sozinhas. Faça manual só se ainda houver problema.'},
  {t: 'E-steps (passos da extrusora)',
   p: ['Os e-steps dizem ao motor quantos passos ele precisa dar para empurrar 1 mm de filamento. Importa principalmente em impressoras com firmware Marlin (como a Ender 3).'],
   s: ['Aqueça o bico e marque o filamento 120 mm acima da entrada da extrusora.', 'Mande extrudar 100 mm, devagar.', 'Meça quanto sobrou até a marca. Se sobrar 20 mm, saíram exatamente 100 mm.', 'Use a calculadora de e-steps na página Ferramentas.', 'Grave o novo valor: M92 E(valor) e depois M500.'],
   d: 'Faça os e-steps antes do fluxo. Fluxo é ajuste fino; e-steps é o ajuste da máquina.'},
  {t: 'Retração e pressure advance',
   p: ['A retração evita fios entre as partes. O pressure advance (ou linear advance) compensa a pressão no bico, deixando cantos retos e sem bolhas.'],
   s: ['Torre de retração: imprime com distâncias diferentes de retração. Escolha a menor que não faz fios.', 'Pressure advance: use o teste do fatiador (padrão de linhas ou torre) e escolha o valor com cantos mais limpos.', 'Valores comuns de pressure advance: 0,02 a 0,06 para extrusora direta e 0,4 a 0,8 para Bowden.'],
   d: 'Retração demais causa entupimento. Aumente aos poucos, de 0,2 mm em 0,2 mm.'},
  {t: 'Ressonância e ghosting',
   p: ['Ghosting (ou ringing) são "ecos" ou ondinhas depois de cantos e letras. Vêm da vibração da máquina em alta velocidade.'],
   s: ['Aperte correias, parafusos e polias.', 'Coloque a impressora em superfície firme e pesada.', 'Se a máquina tiver input shaping (Klipper, Bambu, Prusa MK4), rode a calibração de vibração.', 'Se não tiver, reduza aceleração e velocidade das paredes externas.'],
   d: 'Teste com um cubo com letras nas laterais: as ondinhas aparecem logo depois das letras.'}
 ], quiz: [
  {q: 'O que a torre de temperatura mostra?', o: ['A temperatura ideal daquele filamento', 'Se a mesa está nivelada', 'O tamanho do bico'], c: 0, e: 'Cada bloco é impresso numa temperatura; você compara e escolhe.'},
  {q: 'O que fazer primeiro: e-steps ou fluxo?', o: ['Fluxo', 'E-steps', 'Tanto faz'], c: 1, e: 'E-steps ajusta a máquina; o fluxo é o ajuste fino de cada filamento.'},
  {q: 'Ghosting (ondinhas após cantos) vem de:', o: ['Vibração da máquina', 'Filamento úmido', 'Mesa fria'], c: 0, e: 'É vibração. Firme a máquina e use input shaping ou menos aceleração.'}
 ]},

 {n: 'Módulo 6 · Criando suas peças', a: [
  {t: 'Começando no Tinkercad',
   p: ['O Tinkercad é grátis, roda no navegador e é o jeito mais fácil de desenhar em 3D. Tudo começa com formas prontas: cubo, cilindro, esfera, cone.'],
   s: ['Crie uma conta grátis no Tinkercad e abra um projeto novo.', 'Arraste um cubo para o plano de trabalho.', 'Clique nele e mude as medidas digitando os números (em mm).', 'Use as alças para girar e a seta preta de cima para subir a peça.', 'Agrupe as formas (Ctrl+G) para virar uma peça só.'],
   d: 'Ative a régua (tecla R) para posicionar tudo com medidas exatas.'},
  {t: 'Furos, encaixes e tolerâncias',
   p: ['Para furar, transforme uma forma em "Furo" e agrupe com a peça. Para peças que encaixam, deixe uma folga, porque o plástico sai um pouquinho maior que o desenho.'],
   s: ['Encaixe justo (precisa de força): 0,1 a 0,2 mm de folga de cada lado.', 'Encaixe deslizante: 0,2 a 0,3 mm de cada lado.', 'Encaixe solto ou peças que giram: 0,4 mm ou mais.', 'Furo para parafuso M3: desenhe com 3,2 a 3,4 mm.', 'Imprima uma pecinha de teste antes da peça grande.'],
   d: 'Furos pequenos costumam sair menores que o desenho. Se ficar apertado, aumente 0,1 a 0,2 mm.'},
  {t: 'Orientação e resistência',
   p: ['A peça impressa é mais fraca entre as camadas, como uma pilha de folhas coladas. Se a força puxar as camadas para separar, ela quebra fácil.'],
   s: ['Imagine para onde a força vai na peça em uso.', 'Gire a peça para a força ficar ao longo das camadas, não tentando abri-las.', 'Ganchos e suportes de parede: imprima deitados, de lado.', 'Deixe a face mais plana e larga encostada na mesa.'],
   d: 'Cantos arredondados (filetes) na base de ganchos deixam a peça muito mais forte.'},
  {t: 'Exportar e baixar modelos prontos',
   p: ['Para imprimir, o modelo precisa estar em STL ou 3MF. O 3MF guarda também cores e configurações e é o preferido dos fatiadores novos.'],
   s: ['No Tinkercad: Exportar → STL (ou OBJ).', 'Abra no fatiador e confira se o tamanho está certo, em milímetros.', 'Também dá para baixar modelos prontos em sites de modelos 3D. Confira a licença antes de vender a peça.', 'Modelos com licença "não comercial" (NC) não podem ser vendidos.'],
   d: 'Para peças técnicas mais complexas, o próximo passo é o Fusion (grátis para uso pessoal), que desenha com medidas e restrições.'}
 ], quiz: [
  {q: 'Qual folga usar em peças que precisam deslizar uma dentro da outra?', o: ['0 mm', '0,2 a 0,3 mm de cada lado', '2 mm de cada lado'], c: 1, e: 'Uma folga de 0,2 a 0,3 mm compensa o plástico que sai maior que o desenho.'},
  {q: 'Onde a peça impressa é mais fraca?', o: ['Entre as camadas', 'Na parede externa', 'No preenchimento'], c: 0, e: 'As camadas são "coladas". A força deve correr ao longo delas.'},
  {q: 'Posso vender peça de um modelo com licença NC?', o: ['Sim', 'Não', 'Só se mudar a cor'], c: 1, e: 'NC quer dizer "não comercial": não pode vender.'}
 ]},

 {n: 'Módulo 7 · Resolvendo problemas', a: [
  {t: 'A peça não gruda ou solta no meio',
   p: ['Quase sempre é primeira camada ruim ou mesa suja.'],
   s: ['Lave a mesa PEI com água e detergente, ou passe álcool isopropílico. Gordura do dedo atrapalha.', 'Confira o nivelamento e baixe um pouco o Z-offset.', 'Imprima a primeira camada devagar (20 a 30 mm/s).', 'Desligue a ventoinha nas 2 ou 3 primeiras camadas.', 'Use borda (brim) em peças altas ou com pouca área encostando na mesa.'],
   d: 'Use a página Erro do Ajuda Paizão: tire uma foto e receba o diagnóstico.'},
  {t: 'Peça entortada (warping)',
   p: ['Os cantos levantam porque o plástico encolhe ao esfriar. Acontece mais com ABS, ASA, nylon e peças grandes.'],
   s: ['Aumente a temperatura da mesa em 5 °C.', 'Use borda de 5 a 10 mm.', 'Feche a impressora ou proteja do vento (ar-condicionado, ventilador, janela).', 'Para ABS e ASA, use impressora fechada.', 'Arredonde os cantos vivos no desenho, quando possível.'],
   d: 'Cola bastão ou spray de cabelo na mesa ajuda materiais difíceis, mas lave depois.'},
  {t: 'Fios e teias (stringing)',
   p: ['Fios finos entre partes separadas da peça. O plástico escorre do bico enquanto ele viaja de um lugar para outro.'],
   s: ['Seque o filamento: umidade é causa muito comum.', 'Baixe a temperatura de 5 em 5 °C.', 'Aumente a retração aos poucos.', 'Ative "limpar" (wipe) e evite cruzar perímetros no fatiador.'],
   d: 'Fios bem finos saem com um soprador de cabelo passado rapidinho na peça pronta.'},
  {t: 'Falta plástico ou bico entupido',
   p: ['Linhas falhadas, buracos nas paredes ou a extrusora estalando (clique-clique) indicam que o plástico não está passando direito.'],
   s: ['Confira se o rolo gira livre e não está embolado.', 'Suba a temperatura 5 a 10 °C ou diminua a velocidade.', 'Faça o "cold pull": aqueça, empurre o filamento, deixe esfriar até uns 90 °C (PLA) e puxe com firmeza.', 'Se não resolver, troque o bico (veja o Módulo 8).', 'Confira e-steps e fluxo.'],
   d: 'Engrenagem da extrusora suja de pó de plástico patina. Limpe com escova de dente.'},
  {t: 'Camadas deslocadas e pé de elefante',
   p: ['Camadas deslocadas parecem uma "escada" de lado na peça. Pé de elefante é a base mais larga que o resto da peça.'],
   s: ['Camada deslocada: estique as correias, aperte as polias e diminua velocidade e aceleração.', 'Veja se o bico bateu na peça. Peça entortada para cima causa batidas.', 'Pé de elefante: suba um pouco o Z-offset e baixe a mesa 5 °C.', 'Ative a "compensação de pé de elefante" no fatiador (0,1 a 0,2 mm).'],
   d: 'Na página Ferramentas tem o diagnóstico de defeitos com o passo a passo de cada problema.'}
 ], quiz: [
  {q: 'Peça soltando da mesa: o que fazer primeiro?', o: ['Limpar a mesa e conferir a primeira camada', 'Trocar a impressora', 'Aumentar a velocidade'], c: 0, e: 'Mesa limpa e primeira camada bem achatada resolvem a maioria dos casos.'},
  {q: 'O "cold pull" serve para:', o: ['Esfriar a peça', 'Desentupir e limpar o bico', 'Nivelar a mesa'], c: 1, e: 'O filamento puxado frio arrasta a sujeira de dentro do bico.'},
  {q: 'Camadas deslocadas de lado vêm normalmente de:', o: ['Correia frouxa ou velocidade alta', 'Filamento úmido', 'Pouco preenchimento'], c: 0, e: 'O motor perde passos. Estique as correias e reduza a aceleração.'}
 ]},

 {n: 'Módulo 8 · Manutenção e segurança', a: [
  {t: 'Rotina de limpeza',
   p: ['Uma impressora limpa erra muito menos. Bastam alguns minutos por semana.'],
   s: ['Toda impressão: confira a mesa e tire restos de plástico.', 'Toda semana: lave a mesa PEI e limpe o bico quente com escova de latão.', 'Todo mês: tire o pó dos eixos e das ventoinhas e confira as correias.', 'Limpe a engrenagem da extrusora com escova.'],
   d: 'Ventoinha com pó gira mais devagar e causa entupimento por calor subindo no hotend.'},
  {t: 'Trocando o bico',
   p: ['O bico gasta, principalmente com filamentos com glitter, que brilham no escuro ou com fibra. Bico gasto deixa a peça falhada e imprecisa.'],
   s: ['Aqueça o hotend a uns 220 a 240 °C. O bico se solta melhor quente.', 'Segure o bloco aquecedor com uma chave para ele não girar.', 'Desrosqueie o bico velho com cuidado: está quente!', 'Rosqueie o novo e dê o aperto final ainda quente, firme mas sem exagero.', 'Refaça o Z-offset da primeira camada.'],
   d: 'Em impressoras Bambu e outras modernas o bico vem com o hotend inteiro e troca sem ferramentas. Siga o manual do seu modelo.'},
  {t: 'Eixos, correias e firmware',
   p: ['Peças móveis precisam de cuidado para a máquina continuar precisa.'],
   s: ['Fusos e guias lineares: uma gota do lubrificante indicado pelo fabricante. Não use óleo de cozinha.', 'Rodinhas plásticas (V-slot): confira a folga girando com os dedos.', 'Correias: firmes e sem desgaste nos dentes.', 'Firmware: atualize só pelos canais oficiais do fabricante.'],
   d: 'Anote numa folha o que você fez e quando. Ajuda a descobrir a causa quando algo começar a dar errado.'},
  {t: 'Segurança',
   p: ['A impressora trabalha com temperaturas acima de 200 °C e fica ligada por horas. Algumas regras simples evitam acidentes.'],
   s: ['Não toque no bico nem na mesa: queimam mesmo sem parecer quentes.', 'Nas primeiras impressões, fique por perto e observe.', 'Use em lugar ventilado, principalmente com ABS, ASA e resina.', 'Não deixe objetos inflamáveis em volta e mantenha um extintor por perto.', 'Mantenha longe do alcance de crianças e animais.'],
   d: 'Uma câmera simples apontada para a impressora deixa você acompanhar de longe as impressões longas.'}
 ], quiz: [
  {q: 'Qual a temperatura ideal para trocar o bico?', o: ['Com tudo frio', 'Quente, em torno de 220 a 240 °C', 'Acima de 400 °C'], c: 1, e: 'Quente, o plástico amolece e a rosca solta sem quebrar nada.'},
  {q: 'Ventoinha com muito pó pode causar:', o: ['Entupimento por calor', 'Peça mais bonita', 'Nada'], c: 0, e: 'Sem ventilação, o calor sobe no hotend e o filamento amolece antes da hora.'},
  {q: 'Com ABS e ASA é importante:', o: ['Imprimir em lugar ventilado', 'Usar ventoinha em 100%', 'Imprimir sem mesa'], c: 0, e: 'Eles soltam vapores com cheiro. Ventile o ambiente.'}
 ]},

 {n: 'Módulo 9 · Acabamento e vendas', a: [
  {t: 'Removendo suportes e limpando',
   p: ['Um bom acabamento começa ao tirar a peça da mesa.'],
   s: ['Espere a mesa esfriar e flexione a chapa PEI: a peça solta sozinha.', 'Tire os suportes com alicate de bico e estilete. Corte sempre para longe da mão.', 'Rebarbas: lixa ou ferramenta de rebarbar.', 'Fios: soprador de cabelo, passando rápido.'],
   d: 'Use óculos ao cortar suportes: pedacinhos de plástico voam.'},
  {t: 'Lixar, aplicar primer e pintar',
   p: ['Para esconder as linhas das camadas e deixar a peça com cara de produto.'],
   s: ['Lixe com lixa d\'água, em sequência: 120, 240, 400 e 800.', 'Aplique primer em spray em camadas finas.', 'Encha falhas com massa plástica ou massa de polir.', 'Lixe de novo e pinte com tinta spray ou acrílica.', 'Finalize com verniz para proteger.'],
   d: 'Alisar com vapor de acetona funciona só com ABS e ASA, e deve ser feito ao ar livre.'},
  {t: 'Colando e montando peças',
   p: ['Peças grandes podem ser impressas em partes e montadas depois.'],
   s: ['PLA e PETG: cola instantânea (cianoacrilato) ou epóxi.', 'ABS e ASA: podem ser soldados com "suco" de ABS dissolvido em acetona.', 'Rosca forte: insertos de latão colocados com ferro de solda. O furo fica 0,1 a 0,2 mm menor que o inserto.', 'Use pinos de alinhamento no desenho para as partes encaixarem certinho.'],
   d: 'Lixe de leve as superfícies antes de colar: a cola segura melhor.'},
  {t: 'Calculando o preço para vender',
   p: ['Para vender sem prejuízo, conte tudo: material, energia, falhas e o seu tempo.'],
   s: ['Material: peso da peça (o fatiador informa) x preço do kg.', 'Energia: horas de impressão x potência x tarifa de energia.', 'Some uma margem para falhas (10 a 20%).', 'Some o tempo de acabamento e a embalagem.', 'Use a calculadora de custo na página Ferramentas e defina o seu lucro.'],
   d: 'Só venda peças de modelos seus ou com licença que permita uso comercial.'}
 ], quiz: [
  {q: 'Qual a ordem certa das lixas?', o: ['800 → 120', '120 → 240 → 400 → 800', 'Só a 800'], c: 1, e: 'Comece grossa (número baixo) e termine fina (número alto).'},
  {q: 'Vapor de acetona alisa:', o: ['PLA', 'ABS e ASA', 'TPU'], c: 1, e: 'A acetona dissolve ABS e ASA. No PLA ela não funciona.'},
  {q: 'Para calcular o preço, é preciso contar:', o: ['Só o filamento', 'Material, energia, falhas e tempo', 'Só a energia'], c: 1, e: 'Esquecer energia, falhas ou tempo faz você vender com prejuízo.'}
 ]}
 ]
};
