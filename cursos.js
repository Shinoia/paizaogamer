/* Ajuda Paizão — Cursos */
{
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- Cursos ---------- */
const C=[
 {n:'1. Primeiros passos',h:'5 aulas · iniciante',a:[
  ['Como uma impressora FDM funciona','O filamento é derretido no bico e depositado em camadas finas, de baixo para cima. Cada camada é um "desenho" feito pelo movimento dos eixos X e Y; o eixo Z sobe a cada camada.'],
  ['Tipos de impressora','Bed slinger (mesa vai e vem, ex. Ender 3, A1), CoreXY (mesa só desce, mais rápida, ex. K1, P1S) e resina (detalhe extremo, mas exige lavagem e cura).'],
  ['Nivelamento e primeira camada','90% dos problemas começam aqui. A primeira camada deve sair levemente "esmagada", sem falhas e sem raspar. Limpe a mesa com álcool isopropílico antes.'],
  ['Do arquivo ao print','Baixe ou modele um STL/3MF, abra no fatiador, escolha impressora, filamento e processo, fatie (gera o G-code) e envie por cartão, USB ou Wi-Fi.'],
  ['Segurança','Nunca deixe a impressora sozinha nas primeiras horas, ventile o ambiente com ABS/ASA e mantenha extintor por perto. Não toque no bico: passa de 200 °C.']]},
 {n:'2. Calibração',h:'5 aulas · iniciante',a:[
  ['Temperatura (torre)','Imprima uma torre de temperatura: cada bloco usa uma temperatura diferente. Escolha o bloco com melhor ponte, menos fio e boa aderência entre camadas.'],
  ['E-steps','Garante que 100 mm pedidos sejam 100 mm extrudados. Use a ferramenta de e-steps desta página. Impressoras com Klipper chamam de rotation_distance.'],
  ['Fluxo','Ajusta a quantidade de plástico por linha. Imprima um cubo de parede única, meça com paquímetro e use a ferramenta de fluxo.'],
  ['Retração','Puxa o filamento de volta ao viajar, evitando fios. Direta: 0,5–1 mm. Bowden: 4–6 mm. Teste com uma torre de retração.'],
  ['Pressure advance / linear advance','Compensa a pressão no bico nas curvas e cantos. OrcaSlicer e Bambu Studio têm testes prontos no menu Calibração.']]},
 {n:'3. Modelagem 3D no Tinkercad',h:'4 aulas · iniciante',a:[
  ['Formas básicas','No Tinkercad, tudo nasce de cubos, cilindros e esferas. Arraste para o plano, redimensione pelas alças e use a régua para medidas exatas.'],
  ['Furos e agrupamento','Transforme uma forma em "Furo" e agrupe com outra para recortar. É assim que se fazem encaixes, rasgos e furos de parafuso.'],
  ['Tolerâncias','Peças que encaixam precisam de folga: 0,2 a 0,3 mm de cada lado para encaixe justo, 0,4 mm para encaixe solto.'],
  ['Exportar certo','Exporte em STL ou OBJ. Confira no fatiador se a peça ficou na escala correta (milímetros) e apoiada na face mais plana.']]},
 {n:'4. Fatiador avançado',h:'4 aulas · intermediário',a:[
  ['Paredes valem mais que preenchimento','Para resistência, aumentar de 2 para 4 paredes ajuda mais que subir o preenchimento de 20% para 50%.'],
  ['Orientação da peça','A peça é mais fraca entre camadas. Gire para que a força caia ao longo das camadas, não tentando separá-las.'],
  ['Suportes em árvore','Gastam menos material, saem mais fácil e marcam menos a peça. Use pintura de suporte para colocar só onde precisa.'],
  ['Altura de camada variável','Camadas finas só nas curvas e grossas nas partes retas: mesmo acabamento em menos tempo.']]},
 {n:'5. Materiais técnicos e acabamento',h:'4 aulas · intermediário',a:[
  ['Secagem de filamento','PETG, TPU, nylon e PC absorvem umidade. Use secador de filamento ou forno bem controlado e guarde em pote fechado com sílica.'],
  ['Bico endurecido','Fibra de carbono, vidro e filamentos que brilham no escuro desgastam bico de latão em poucas horas. Use aço endurecido ou bico com ponta de rubi.'],
  ['Lixa e primer','Lixe em sequência (120, 240, 400), aplique primer em spray, lixe de novo e pinte. Massa plástica fecha as linhas de camada.'],
  ['Insertos e parafusos','Insertos de latão colocados com ferro de solda dão roscas fortes. Projete o furo 0,1–0,2 mm menor que o inserto.']]},
 {n:'6. Vetorização simples (Inkscape)',h:'4 aulas · iniciante',a:[
  ['Vetor ou imagem?','Foto e PNG são feitos de pontinhos (pixels) e borram ao aumentar. Vetor (SVG, DXF) é feito de linhas e curvas: fica nítido em qualquer tamanho e é o que o laser e a plotter de recorte entendem.'],
  ['Transformar imagem em vetor','Baixe o Inkscape (grátis). Arquivo › Importar a imagem, clique nela e abra Caminho › Vetorizar bitmap (Shift+Alt+B). Use "Corte de brilho", marque a prévia ao vivo, ajuste o limite até o desenho ficar limpo e clique Aplicar.'],
  ['Limpar o desenho','Arraste o vetor criado para o lado e apague a imagem original. Use Caminho › Simplificar (Ctrl+L) para tirar excesso de pontos e a ferramenta de nós (N) para apagar sujeiras. Logos simples, preto e branco, dão o melhor resultado.'],
  ['Exportar para corte a laser','Deixe as linhas de corte sem preenchimento, com contorno fino (0,01 a 0,1 mm), em vermelho. Confira o tamanho em milímetros e salve como SVG simples ou DXF. Para gravar (preencher), use preenchimento preto.']]}
];
/* todas as aulas abertas. Sem conta o progresso fica só neste aparelho; com conta fica salvo na planilha */
const s=sessao.get(), como=sessao.como(), quem=sessao.quem();
let feito={};
if(como){String(ls.get('cursosComo','')||'').split(',').filter(Boolean).forEach(id=>{feito[id]=true})}
else{feito=ls.get('cursos_'+quem,{});
  if(s){const rem=ls.get('cursosRemoto','');String(rem||'').split(',').filter(Boolean).forEach(id=>{feito[id]=true});ls.set('cursos_'+quem,feito)}}
const TOTAL=C.reduce((n,c)=>n+c.a.length,0);
let timer=null;
function salva(){
  if(como)return; // ver como: só olha
  ls.set('cursos_'+quem,feito);
  if(!s)return;
  clearTimeout(timer);
  timer=setTimeout(async()=>{const lista=Object.keys(feito).filter(k=>feito[k]);
    const r=await api({acao:'cursos',nick:s.nick,codigo:s.codigo,feitas:lista.join(','),total:TOTAL});
    if(r.ok)ls.set('cursosRemoto',lista.join(','));},1200);
}
function drawC(){
  let ok=0;
  $('clist').innerHTML=C.map((c,i)=>{const d=c.a.filter((_,j)=>feito[i+'-'+j]).length;ok+=d;
   return `<article class="course"><h3>${esc(c.n)}</h3><div class="meta">${esc(c.h)} · ${d}/${c.a.length} concluídas</div>${c.a.map((a,j)=>{const id=i+'-'+j,livre=true;
    return `<details><summary>${livre?'':'🔒 '}${esc(a[0])}${feito[id]?'<span class="ok">✓ feita</span>':''}</summary>${livre?`<p>${esc(a[1])}</p><button class="done ${feito[id]?'ghost':''}" data-id="${id}">${feito[id]?'Desmarcar':'Marcar como concluída'}</button>`:`<p class="trava">Aula liberada para quem tem conta grátis. <button class="link" data-cad>Criar conta</button> ou <button class="link" data-ent>Entrar</button></p>`}</details>`}).join('')}</article>`}).join('');
  $('pbar').style.width=(ok/TOTAL*100)+'%';
  $('pinfo').textContent=como?`Vendo como ${como.nick}: ${ok} de ${TOTAL} aulas concluídas. Nada que você marcar aqui é gravado.`:s?`${ok} de ${TOTAL} aulas concluídas. Seu progresso fica salvo na sua conta.`:`${ok} de ${TOTAL} aulas concluídas. Sem conta, o progresso fica só neste aparelho; crie uma conta grátis para guardar.`;
}
$('clist').addEventListener('click',e=>{
  if(e.target.closest('[data-cad]')){abreModal('cadastro');return}
  if(e.target.closest('[data-ent]')){abreModal('entrar');return}
  const b=e.target.closest('.done');if(!b)return;const id=b.dataset.id;feito[id]=!feito[id];salva();
  const op=[...document.querySelectorAll('#clist details')].map(d=>d.open);drawC();document.querySelectorAll('#clist details').forEach((d,i)=>d.open=op[i])});
drawC();
}
