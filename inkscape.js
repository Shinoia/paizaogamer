/* Ajuda Paizão — Curso de Inkscape (conteúdo)
   Baseado no "Inkscape Beginners' Guide" (autores da documentação do Inkscape), licença CC BY-SA 4.0.
   Esta adaptação em português também é CC BY-SA 4.0.
   Formato igual ao Curso Completo: t = título, p = explicação, s = passo a passo, d = dica; quiz por módulo. */
const CURSO_INKSCAPE = {
 n: 'Curso de Inkscape: vetorização do zero',
 h: 'Desenho vetorial grátis, pronto para corte a laser e plotter · 6 módulos',
 credito: 'Baseado no Inkscape Beginners\' Guide, dos autores da documentação do Inkscape, licença CC BY-SA 4.0. Esta adaptação em português também está sob CC BY-SA 4.0.',
 m: [
 {n: 'Módulo 1 · Fundamentos e instalação', a: [
  {t: 'Vetor ou imagem de pixels?',
   p: ['Fotos e imagens JPG, PNG e GIF são feitas de pixels, quadradinhos de cor. Ao ampliar, ficam borradas e serrilhadas.', 'Desenhos vetoriais, como os arquivos SVG do Inkscape, são feitos de linhas e curvas calculadas. Você pode aumentar até o tamanho de um outdoor e continua nítido. É esse tipo de arquivo que a máquina de corte a laser e a plotter de recorte entendem.'],
   s: ['Use vetor para: logos, letras, adesivos, desenhos para corte e gravação.', 'Use pixels para: fotos e pinturas com muitas cores e sombras.', 'O formato padrão do Inkscape é o SVG.'],
   d: 'Um logo em vetor pode virar adesivo pequeno ou faixa grande usando o mesmo arquivo.'},
  {t: 'Instalando o Inkscape',
   p: ['O Inkscape é gratuito, de código aberto (licença GNU GPL) e roda em Windows, Mac e Linux.'],
   s: ['Windows: baixe o instalador no site oficial do Inkscape ou instale pela Microsoft Store.', 'Mac: baixe o arquivo DMG. Escolha a versão Intel ou a Apple Silicon (Arm64), conforme o seu Mac.', 'Linux: use AppImage, Flatpak, Snap ou o gerenciador de pacotes da sua distribuição.', 'Abra o programa e, na tela inicial, escolha idioma Português e o tema.'],
   d: 'Baixe sempre do site oficial do Inkscape. Sites de "download grátis" costumam vir com propaganda e programas indesejados.'},
  {t: 'Quando usar outro programa',
   p: ['O Inkscape é ótimo para desenho vetorial, mas não faz tudo. Existem outros programas gratuitos para outras tarefas.'],
   s: ['Editar e retocar fotos: GIMP.', 'Revistas, livros e impressão profissional em CMYK com muitas páginas: Scribus.', 'Modelos 3D e animação: Blender. Para impressão 3D simples: Tinkercad.', 'Desenho vetorial, logos, adesivos e arquivos para laser: Inkscape.'],
   d: 'Dá para combinar: trate a foto no GIMP, depois importe no Inkscape para vetorizar.'}
 ], quiz: [
  {q: 'Por que o vetor não perde qualidade ao ampliar?', o: ['Porque tem mais pixels', 'Porque é feito de linhas e curvas calculadas', 'Porque é comprimido em JPG'], c: 1, e: 'O vetor é redesenhado em qualquer tamanho a partir das fórmulas das curvas.'},
  {q: 'Qual programa livre é indicado para impressão profissional em CMYK com muitas páginas?', o: ['Blender', 'GIMP', 'Scribus'], c: 2, e: 'O Scribus é feito para editoração e impressão profissional.'},
  {q: 'Qual é o formato padrão do Inkscape?', o: ['SVG', 'PNG', 'DOCX'], c: 0, e: 'SVG é o formato vetorial que o Inkscape usa para salvar.'}
 ]},

 {n: 'Módulo 2 · Interface e formas básicas', a: [
  {t: 'Conhecendo a tela',
   p: ['A tela do Inkscape tem partes que aparecem em todos os tutoriais. Saber o nome delas ajuda muito.'],
   s: ['Barra de menus, no topo: Arquivo, Editar, Objeto, Caminho, Texto…', 'Barra de controles da ferramenta, logo abaixo: muda conforme a ferramenta escolhida.', 'Caixa de ferramentas, na lateral: seleção, formas, caneta, texto…', 'Área de desenho, no meio, com a página.', 'Paleta de cores, embaixo.', 'Barra de status, no rodapé: mostra o que está selecionado e dá dicas do que fazer.'],
   d: 'Quando o Inkscape não faz o que você espera, olhe primeiro a barra de status, no rodapé.'},
  {t: 'Configurando a página',
   p: ['Antes de desenhar, ajuste o tamanho da página e a unidade de medida. Para corte e impressão, trabalhe em milímetros.'],
   s: ['Abra Arquivo → Propriedades do documento (Shift+Ctrl+D).', 'Escolha a unidade "mm".', 'Digite largura e altura, ou escolha um tamanho pronto como A4.', 'Se for cortar no laser, use o tamanho da mesa da máquina (ex.: 400 x 300 mm).', 'Defina se o fundo fica transparente ou com cor.'],
   d: 'Teclas 5 (página inteira) e 1 (tamanho real) ajudam a navegar rápido.'},
  {t: 'Desenhando formas',
   p: ['As ferramentas de forma criam retângulos, círculos, estrelas, polígonos e espirais. Elas têm alças para ajustar depois.'],
   s: ['Retângulo (R): clique e arraste. Use as alças redondas do canto para arredondar as pontas.', 'Elipse (E): segure Ctrl para fazer um círculo perfeito.', 'Estrela e polígono (*): escolha o número de pontas na barra de controles.', 'Espiral (I): ajuste as voltas na barra de controles.', 'Ctrl mantém a proporção; Shift desenha a partir do centro.'],
   d: 'Prefira digitar largura e altura nos campos L e A da barra de controles: assim a medida fica exata.'},
  {t: 'Selecionando, movendo e girando',
   p: ['A ferramenta de Seleção é a mais usada de todas.'],
   s: ['Seleção (S ou F1): clique no objeto para selecionar.', 'Shift + clique: seleciona vários objetos.', 'Arraste as setas para mudar o tamanho (Ctrl mantém a proporção).', 'Clique de novo no objeto selecionado: as setas viram setas de girar.', 'Use as setas do teclado para mover em passos pequenos.'],
   d: 'Alt + clique seleciona o objeto que está por baixo de outro.'}
 ], quiz: [
  {q: 'Qual atalho abre as Propriedades do documento?', o: ['Alt+F4', 'Shift+Ctrl+D', 'Ctrl+Shift+Z'], c: 1, e: 'Shift+Ctrl+D abre o tamanho da página, as unidades e o fundo.'},
  {q: 'Qual tecla faz um círculo perfeito na ferramenta Elipse?', o: ['Tab', 'Caps Lock', 'Ctrl'], c: 2, e: 'Ctrl trava a proporção: o círculo sai perfeito e o quadrado sai quadrado.'},
  {q: 'Onde olhar primeiro quando algo não funciona?', o: ['Na barra de status, no rodapé', 'Na pasta de fontes do sistema', 'Só no menu Ajuda'], c: 0, e: 'A barra de status diz o que está selecionado e o que a ferramenta espera.'}
 ]},

 {n: 'Módulo 3 · Desenho livre, caminhos e nós', a: [
  {t: 'Lápis, Caneta e Caligrafia',
   p: ['Essas ferramentas criam "caminhos": linhas abertas ou formas fechadas que você pode editar ponto a ponto.'],
   s: ['Lápis (P): desenha à mão livre, como um lápis de verdade.', 'Caneta (B): clique para criar retas; clique e arraste para criar curvas. Enter termina.', 'Caligrafia (C): traço de pincel, mais grosso ou mais fino conforme o movimento.', 'Para fechar uma forma, termine clicando no primeiro ponto.'],
   d: 'A Caneta parece difícil no começo. Treine copiando uma letra ou um logo simples.'},
  {t: 'Juntando e cortando formas (operações booleanas)',
   p: ['No menu Caminho você combina formas como peças de massinha. Isso é muito usado para criar logos e peças de corte.'],
   s: ['União (Ctrl++): junta duas formas numa só.', 'Diferença (Ctrl+-): a forma de cima "fura" a de baixo.', 'Interseção (Ctrl+*): fica só a parte em comum.', 'Exclusão (Ctrl+^): fica tudo menos a parte em comum.', 'Divisão (Ctrl+/): a forma de cima corta a de baixo em pedaços.'],
   d: 'Na Diferença, a ordem importa: a forma que fica por cima é a que fura.'},
  {t: 'Editando nós',
   p: ['Todo caminho é feito de pontos chamados nós, ligados por segmentos. A ferramenta Nós (N ou F2) muda o desenho ponto a ponto.'],
   s: ['Para editar um retângulo ou círculo por nós, converta antes: Caminho → Objeto em caminho (Shift+Ctrl+C).', 'Com a ferramenta Nós, arraste um nó para mudar a forma.', 'Clique duas vezes num segmento para criar um nó novo; Delete apaga o nó.', 'Na barra de controles, mude o tipo de nó: canto, suave, simétrico ou automático.', 'Caminho → Simplificar (Ctrl+L) tira nós demais de desenhos feitos à mão.'],
   d: 'Converter em caminho tira as alças da forma original (como arredondar cantos). Se mudar de ideia logo em seguida, Ctrl+Z desfaz.'}
 ], quiz: [
  {q: 'Qual operação faz uma forma furar a outra?', o: ['União', 'Diferença', 'Agrupar'], c: 1, e: 'Na Diferença, a forma de cima é tirada da de baixo.'},
  {q: 'Qual ferramenta edita o desenho ponto a ponto?', o: ['Nós (N)', 'Texto (T)', 'Zoom (Z)'], c: 0, e: 'A ferramenta Nós mexe nos pontos e segmentos do caminho.'},
  {q: 'Depois de converter uma forma em caminho, dá para voltar atrás?', o: ['Nunca', 'Só reinstalando o programa', 'Sim, logo em seguida, com Ctrl+Z'], c: 2, e: 'Ctrl+Z desfaz a conversão. Depois de salvar e fechar, as alças da forma original não voltam.'}
 ]},

 {n: 'Módulo 4 · Cores, gradientes e contornos', a: [
  {t: 'Preenchimento e contorno pela paleta',
   p: ['Todo objeto tem preenchimento (a cor de dentro) e contorno (a linha de fora).'],
   s: ['Selecione o objeto e clique numa cor da paleta: muda o preenchimento.', 'Shift + clique na cor: muda o contorno.', 'Clique no X da paleta: tira o preenchimento.', 'Shift + clique no X: tira o contorno.'],
   d: 'Copie um objeto (Ctrl+C) e use Shift+Ctrl+V em outro para colar só o estilo: cores, contorno e espessura.'},
  {t: 'A janela Preenchimento e Contorno',
   p: ['A janela Preenchimento e Contorno (Shift+Ctrl+F) controla tudo sobre cores e linhas.'],
   s: ['Aba Preenchimento: cor lisa (RGB, HSL, CMYK…), degradê linear ou radial, malha e padrões.', 'Aba Pintura do contorno: a cor da linha.', 'Aba Estilo do contorno: espessura (em mm), tracejado, cantos e pontas.', 'Marcadores: setas e enfeites no começo, no meio e no fim das linhas.'],
   d: 'Degradês ficam lindos na tela, mas a máquina de laser e a plotter ignoram cor. Para corte, o que importa é a linha.'},
  {t: 'Contorno em caminho (essencial para laser)',
   p: ['Uma linha grossa é só um contorno. Para o laser cortar ou gravar a forma da linha, ela precisa virar uma forma de verdade.'],
   s: ['Selecione a linha com contorno grosso.', 'Caminho → Contorno em caminho (Ctrl+Alt+C).', 'Agora a linha virou uma forma fechada, com preenchimento.', 'Use União (Ctrl++) para juntar as partes que se sobrepõem.'],
   d: 'Faça isso antes de mandar letras e desenhos de linha para corte: a máquina corta exatamente a borda que você vê.'}
 ], quiz: [
  {q: 'Como mudar só a cor do contorno pela paleta?', o: ['Clique simples', 'Shift + clique', 'Clique com o botão do meio'], c: 1, e: 'Clique muda o preenchimento; Shift + clique muda o contorno.'},
  {q: 'Qual atalho cola apenas o estilo de um objeto em outro?', o: ['Shift+Ctrl+V', 'Ctrl+Alt+C', 'Shift+F2'], c: 0, e: 'Shift+Ctrl+V cola cor, contorno e espessura, sem colar o objeto.'},
  {q: 'Por que usar "Contorno em caminho" antes do laser?', o: ['Para deixar o arquivo colorido', 'Para a linha grossa virar uma forma que a máquina corta pela borda', 'Para apagar o desenho'], c: 1, e: 'A máquina entende formas. O contorno grosso vira uma forma fechada.'}
 ]},

 {n: 'Módulo 5 · Texto, arquivos e produtividade', a: [
  {t: 'Trabalhando com texto',
   p: ['A ferramenta Texto (T) escreve em qualquer lugar da página, com as fontes instaladas no computador.'],
   s: ['Texto simples: clique e digite.', 'Texto em caixa: clique e arraste antes de digitar. O texto quebra a linha sozinho.', 'Texto no caminho: selecione o texto e uma linha ou círculo e use Texto → Colocar no caminho.', 'Antes de enviar para corte ou gráfica: Caminho → Objeto em caminho (Shift+Ctrl+C). Assim o texto vira desenho e não depende da fonte.'],
   d: 'Guarde uma cópia com o texto ainda editável. Depois de virar caminho, não dá mais para corrigir as letras digitando.'},
  {t: 'Salvar, exportar e formatos',
   p: ['Salvar e exportar são coisas diferentes. O arquivo de trabalho é o SVG do Inkscape; os outros formatos são cópias para usar fora.'],
   s: ['Ctrl+S: salva em "SVG do Inkscape", com tudo editável.', 'Shift+Ctrl+E: exporta imagem PNG para internet e redes sociais.', 'Arquivo → Salvar uma cópia (Shift+Ctrl+Alt+S): cria PDF, SVG simples ou DXF sem mexer no original.', 'Para laser e plotter: "SVG simples" ou "DXF". Confira as medidas em milímetros.'],
   d: 'Sempre guarde o SVG original. PDF e DXF podem perder detalhes, e editar a partir deles dá mais trabalho.'},
  {t: 'Atalhos que poupam tempo',
   p: ['Alguns comandos você vai usar o tempo todo.'],
   s: ['Duplicar (Ctrl+D): copia o objeto no mesmo lugar.', 'Clonar (Alt+D): cria uma cópia ligada ao original. Mudou o original, muda o clone.', 'Agrupar (Ctrl+G) e Desagrupar (Shift+Ctrl+G).', 'Alinhar e distribuir (Shift+Ctrl+A): centraliza e espaça objetos igualmente.', 'Desfazer (Ctrl+Z) e Refazer (Shift+Ctrl+Z).'],
   d: 'Para fazer várias peças iguais num mesmo arquivo de laser, use Duplicar e depois Alinhar e distribuir.'}
 ], quiz: [
  {q: 'Qual atalho duplica um objeto no mesmo lugar?', o: ['Ctrl+X', 'Alt+F1', 'Ctrl+D'], c: 2, e: 'Ctrl+D cria uma cópia exatamente em cima do original.'},
  {q: 'Por que transformar o texto em caminho antes do corte?', o: ['Para não depender da fonte instalada no outro computador', 'Para mudar a cor', 'Para diminuir o arquivo'], c: 0, e: 'Como caminho, as letras viram desenho e saem iguais em qualquer máquina.'},
  {q: 'Por que guardar o SVG original ao exportar PDF ou DXF?', o: ['Porque o PDF não aceita cores', 'Para não perder o que é editável e evitar perdas na conversão', 'Porque o Inkscape apaga o arquivo'], c: 1, e: 'O SVG do Inkscape guarda tudo editável; as cópias são para usar fora.'}
 ]},

 {n: 'Módulo 6 · Vetorização e recursos avançados', a: [
  {t: 'Importar e vetorizar uma imagem',
   p: ['Vetorizar é transformar uma imagem de pixels (foto, logo em PNG) em vetor. Funciona melhor com desenhos simples, de poucas cores e bom contraste.'],
   s: ['Arquivo → Importar (Ctrl+I) e escolha a imagem.', 'Escolha "Incorporar": a imagem fica dentro do SVG. "Vincular" depende do arquivo original continuar no mesmo lugar.', 'Selecione a imagem e abra Caminho → Vetorizar bitmap (Shift+Alt+B).', 'Use "Corte de brilho" para preto e branco, ou "Cores" para várias cores. Ative a prévia e ajuste o limite.', 'Clique em Aplicar, arraste o vetor para o lado e apague a imagem original.'],
   d: 'Antes de vetorizar, aumente o contraste da imagem (no GIMP, por exemplo). O resultado fica muito mais limpo.'},
  {t: 'Recorte e máscara',
   p: ['Recorte e máscara escondem partes de um objeto usando outro objeto como "molde".'],
   s: ['Recorte: coloque uma forma por cima e selecione os dois. Objeto → Recorte → Definir. Só aparece o que está dentro da forma.', 'Máscara: funciona parecido, mas usa o claro e o escuro da forma de cima (branco mostra, preto esconde).', 'Para desfazer: Objeto → Recorte (ou Máscara) → Remover.'],
   d: 'Recorte é ótimo para colocar uma foto dentro de um círculo ou de uma letra.'},
  {t: 'Filtros, extensões e efeitos ao vivo',
   p: ['O Inkscape tem recursos para efeitos e tarefas repetitivas.'],
   s: ['Filtros: sombras, desfoques e texturas. Ficam bonitos na tela, mas o laser e a plotter não usam.', 'Extensões: geram coisas prontas, como grades, engrenagens, códigos de barras e caixas com encaixe.', 'Efeitos de caminho ao vivo (Caminho → Efeitos de caminho): mudam o desenho sem estragar o original. Dá para desligar quando quiser.', 'Atalhos personalizados: Editar → Preferências → Interface → Teclado.'],
   d: 'Para caixas com encaixe, use a página Corte laser do Ajuda Paizão: ela já gera o SVG pronto.'},
  {t: 'Preparando o arquivo para laser e plotter',
   p: ['A máquina não "vê" o desenho como você: ela segue linhas. Um arquivo bem preparado evita cortes duplos, peças erradas e desperdício de material.'],
   s: ['Confira a página e as medidas em milímetros.', 'Transforme textos em caminho (Shift+Ctrl+C) e contornos grossos em forma (Ctrl+Alt+C).', 'Linhas de corte: sem preenchimento, contorno fino (0,01 a 0,1 mm), em vermelho.', 'Áreas de gravação: preenchimento preto, sem contorno.', 'Junte partes sobrepostas com União (Ctrl++) e apague linhas repetidas.', 'Salve uma cópia em SVG simples ou DXF.'],
   d: 'Cada programa de laser tem suas cores padrão. Confira no LightBurn, RDWorks ou LaserGRBL qual cor ele usa para corte e qual para gravação.'}
 ], quiz: [
  {q: 'Qual atalho abre o Vetorizar bitmap?', o: ['Shift+Alt+B', 'Ctrl+B', 'F5'], c: 0, e: 'Shift+Alt+B abre a janela de vetorização (Caminho → Vetorizar bitmap).'},
  {q: 'Ao importar uma imagem, o que faz "Incorporar"?', o: ['Converte em vetor na hora', 'Guarda a imagem dentro do SVG', 'Apaga o fundo da imagem'], c: 1, e: 'Incorporada, a imagem vai junto no arquivo. Vinculada, depende do arquivo original.'},
  {q: 'Como deve ficar uma linha de corte para o laser?', o: ['Preenchimento preto e contorno grosso', 'Com sombra e desfoque', 'Sem preenchimento, contorno fino e vermelho'], c: 2, e: 'Linha fina e sem preenchimento é lida pela máquina como caminho de corte.'}
 ]}
 ]
};
