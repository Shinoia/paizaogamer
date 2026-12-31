/* Ajuda Paizão — Assistente */
{
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- Impressoras: [nome, marca, fechada, bicoMax, mesaMax, direta, endurecido, rápida, fatiador] ---------- */
const P=[
['Bambu Lab A1 mini','Bambu',0,300,80,1,0,1,'bambu'],['Bambu Lab A1','Bambu',0,300,100,1,0,1,'bambu'],
['Bambu Lab P1P','Bambu',0,300,100,1,0,1,'bambu'],['Bambu Lab P1S','Bambu',1,300,100,1,0,1,'bambu'],
['Bambu Lab X1 Carbon','Bambu',1,300,110,1,1,1,'bambu'],['Bambu Lab X1E','Bambu',1,320,120,1,1,1,'bambu'],
['Bambu Lab H2D','Bambu',1,350,120,1,1,1,'bambu'],['Bambu Lab H2S','Bambu',1,350,120,1,1,1,'bambu'],['Bambu Lab H2C','Bambu',1,350,120,1,1,1,'bambu'],
['Creality Ender 3','Creality',0,240,100,0,0,0,'cura'],['Creality Ender 3 Pro','Creality',0,240,100,0,0,0,'cura'],
['Creality Ender 3 V2','Creality',0,240,100,0,0,0,'cura'],['Creality Ender 3 S1','Creality',0,260,100,1,0,0,'cura'],
['Creality Ender 3 S1 Pro','Creality',0,300,110,1,0,0,'cura'],['Creality Ender 3 V3 SE','Creality',0,260,100,1,0,1,'creality'],
['Creality Ender 3 V3 KE','Creality',0,300,100,1,0,1,'creality'],['Creality Ender 3 V3','Creality',0,300,100,1,0,1,'creality'],
['Creality K1','Creality',1,300,100,1,0,1,'creality'],['Creality K1C','Creality',1,300,100,1,1,1,'creality'],
['Creality K1 Max','Creality',1,300,100,1,1,1,'creality'],['Creality K2 Plus','Creality',1,350,120,1,1,1,'creality'],
['Creality K2','Creality',1,300,100,1,0,1,'creality'],['Creality K2 Pro','Creality',1,300,110,1,0,1,'creality'],['Creality K1 SE','Creality',0,300,100,1,0,1,'creality'],['Creality Ender 5 S1','Creality',0,300,110,1,0,0,'cura'],
['Prusa MK3S+','Prusa',0,285,120,1,0,0,'prusa'],['Prusa MK4','Prusa',0,290,120,1,0,1,'prusa'],
['Prusa MK4S','Prusa',0,290,120,1,0,1,'prusa'],['Prusa MINI+','Prusa',0,280,100,0,0,0,'prusa'],
['Prusa Core One','Prusa',1,290,120,1,0,1,'prusa'],['Prusa XL','Prusa',0,290,120,1,0,1,'prusa'],
['Elegoo Neptune 3 Pro','Elegoo',0,260,100,1,0,0,'elegoo'],['Elegoo Neptune 4','Elegoo',0,300,110,1,0,1,'elegoo'],
['Elegoo Neptune 4 Pro','Elegoo',0,300,110,1,0,1,'elegoo'],['Elegoo Neptune 4 Max','Elegoo',0,300,85,1,0,1,'elegoo'],
['Elegoo Centauri Carbon','Elegoo',1,320,110,1,1,1,'elegoo'],['Elegoo Centauri Carbon 2','Elegoo',1,350,110,1,1,1,'elegoo'],
['Anycubic Kobra 2 Neo','Anycubic',0,260,110,1,0,1,'anycubic'],['Anycubic Kobra 3','Anycubic',0,300,110,1,0,1,'anycubic'],
['Anycubic Kobra 2 Pro','Anycubic',0,260,110,1,0,1,'anycubic'],['Anycubic Kobra S1','Anycubic',1,320,120,1,0,1,'anycubic'],
['Sovol SV06','Sovol',0,300,100,1,0,0,'orca'],['Sovol SV07','Sovol',0,300,100,1,0,1,'orca'],['Sovol SV08','Sovol',0,300,100,1,0,1,'orca'],
['Flashforge Adventurer 5M','Flashforge',0,280,100,1,0,1,'flashforge'],['Flashforge Adventurer 5M Pro','Flashforge',1,280,100,1,0,1,'flashforge'],
['Flashforge AD5X','Flashforge',0,300,110,1,0,1,'flashforge'],
['QIDI Q1 Pro','QIDI',1,350,120,1,1,1,'qidi'],['QIDI X-Plus 3','QIDI',1,350,120,1,1,1,'qidi'],['QIDI X-Max 3','QIDI',1,350,120,1,1,1,'qidi'],
['Artillery Sidewinder X2','Artillery',0,240,110,1,0,0,'cura'],['Artillery Genius Pro','Artillery',0,240,110,1,0,0,'cura'],
['Artillery Sidewinder X4 Plus','Artillery',0,300,110,1,0,1,'orca'],['Voron 2.4','Voron',1,300,110,1,0,1,'orca']
].map(a=>({n:a[0],b:a[1],enc:!!a[2],hot:a[3],bed:a[4],dd:!!a[5],hard:!!a[6],fast:!!a[7],sw:a[8]}));

const norm=s=>s.toLowerCase().replace(/bambu ?lab|bambulab|creality|prusa ?research|original/g,'').replace(/[^a-z0-9+]/g,'');
function find(q){
  const k=norm(q); if(!k) return null;
  let best=null,score=0;
  for(const p of P){const pk=norm(p.n);
    if(pk===k) return p;
    if(pk.endsWith(k)||k.endsWith(pk)){const s=Math.min(pk.length,k.length)/Math.max(pk.length,k.length);if(s>score){score=s;best=p}}}
  return score>=.6?best:null;
}

/* ---------- Fatiadores ---------- */
const SW={
 bambu:{nome:'Bambu Studio',alt:'OrcaSlicer',fam:'orca',url:'https://bambulab.com/pt/download/studio'},
 creality:{nome:'Creality Print',alt:'OrcaSlicer',fam:'orca',url:'https://www.creality.com/pages/download-software'},
 prusa:{nome:'PrusaSlicer',alt:'OrcaSlicer',fam:'prusa',url:'https://www.prusa3d.com/page/prusaslicer_424/'},
 cura:{nome:'UltiMaker Cura',alt:'OrcaSlicer',fam:'cura',url:'https://ultimaker.com/software/ultimaker-cura/'},
 elegoo:{nome:'ElegooSlicer',alt:'OrcaSlicer',fam:'orca',url:'https://www.elegoo.com'},
 anycubic:{nome:'Anycubic Slicer Next',alt:'OrcaSlicer',fam:'orca',url:'https://www.anycubic.com'},
 flashforge:{nome:'Orca-Flashforge',alt:'FlashPrint',fam:'orca',url:'https://www.flashforge.com'},
 qidi:{nome:'QIDI Studio',alt:'OrcaSlicer',fam:'orca',url:'https://qidi3d.com'},
 orca:{nome:'OrcaSlicer',alt:'Cura',fam:'orca',url:'https://github.com/SoftFever/OrcaSlicer'}
};
const T={
 orca:{lay:'Qualidade › Altura da camada',wall:'Resistência › Loops de parede',top:'Resistência › Camadas sólidas superiores',inf:'Resistência › Densidade de preenchimento esparso',pat:'Resistência › Padrão de preenchimento',spd:'Velocidade › Parede externa',noz:'Filamento › Temperatura do bico',bed:'Filamento › Temperatura da mesa',fan:'Filamento › Resfriamento (ventilador)',ret:'Impressora › Extrusora › Comprimento de retração',sup:'Suporte › Ativar suporte',brim:'Outros › Tipo de borda (brim)',vaso:'Outros › Modo vaso espiral'},
 prusa:{lay:'Configurações de impressão › Camadas › Altura da camada',wall:'Camadas e perímetros › Perímetros',top:'Camadas e perímetros › Camadas sólidas superiores',inf:'Preenchimento › Densidade',pat:'Preenchimento › Padrão',spd:'Velocidade › Perímetros externos',noz:'Filamento › Temperatura › Extrusora',bed:'Filamento › Temperatura › Mesa',fan:'Filamento › Resfriamento',ret:'Impressora › Extrusor › Retração › Comprimento',sup:'Material de suporte › Gerar suportes',brim:'Saia e borda › Largura da borda',vaso:'Camadas e perímetros › Vaso espiral'},
 cura:{lay:'Quality › Layer Height (Altura da camada)',wall:'Walls › Wall Line Count (Nº de paredes)',top:'Top/Bottom › Top Layers (Camadas superiores)',inf:'Infill › Infill Density (Densidade)',pat:'Infill › Infill Pattern (Padrão)',spd:'Speed › Outer Wall Speed (Parede externa)',noz:'Material › Printing Temperature (Bico)',bed:'Material › Build Plate Temperature (Mesa)',fan:'Cooling › Fan Speed (Ventilador)',ret:'Travel › Retraction Distance (Retração)',sup:'Support › Generate Support',brim:'Build Plate Adhesion › Brim',vaso:'Special Modes › Spiralize Outer Contour'}
};

/* ---------- Filamentos ---------- */
const F={
 PLA:{n:'PLA',t:[200,215],b:[55,60],fan:'100%',min:210,enc:0,hard:0,dry:0,sp:[200,60],ret:[0.8,5],d:1.24,why:'Fácil de imprimir, barato, ótimo acabamento. Amolece acima de ~55 °C.'},
 PETG:{n:'PETG',t:[235,245],b:[70,80],fan:'30–50%',min:240,enc:0,hard:0,dry:1,sp:[120,45],ret:[1.0,5.5],d:1.27,why:'Mais resistente a impacto e calor que o PLA (~70 °C), bom contra umidade.'},
 ABS:{n:'ABS',t:[245,255],b:[100,105],fan:'0–15%',min:255,enc:1,hard:0,dry:0,sp:[150,50],ret:[0.8,5],d:1.04,why:'Aguenta ~95 °C e pode ser lixado e alisado com acetona. Solta odor: ventile.'},
 ASA:{n:'ASA',t:[245,260],b:[95,105],fan:'10–30%',min:255,enc:1,hard:0,dry:0,sp:[150,50],ret:[0.8,5],d:1.07,why:'Como o ABS, mas resistente a UV: não desbota nem racha no sol.'},
 TPU:{n:'TPU 95A',t:[220,230],b:[45,55],fan:'50–80%',min:230,enc:0,hard:0,dry:1,sp:[30,20],ret:[0.6,3],d:1.21,why:'Borracha flexível: capas, vedações, pés de apoio, pneus.'},
 PC:{n:'PC (policarbonato)',t:[270,290],b:[105,115],fan:'0–20%',min:280,enc:1,hard:0,dry:1,sp:[100,40],ret:[0.8,5],d:1.20,why:'Muito resistente e aguenta ~110 °C. Exige impressora fechada e quente.'},
 PACF:{n:'PA-CF (nylon + fibra de carbono)',t:[270,290],b:[90,100],fan:'0–20%',min:280,enc:1,hard:1,dry:1,sp:[120,45],ret:[0.8,5],d:1.10,why:'Rígido, leve e resistente ao calor. Abrasivo: só com bico endurecido.'},
 PETGCF:{n:'PETG-CF',t:[245,260],b:[70,80],fan:'20–40%',min:250,enc:0,hard:1,dry:1,sp:[120,45],ret:[1.0,5.5],d:1.29,why:'PETG mais rígido e fosco. Abrasivo: só com bico endurecido.'}
};

/* ---------- Aplicações ---------- */
const A={
 deco:{n:'Decorativo / enfeite',f:['PLA'],lay:.16,w:2,top:4,inf:10,pat:'Giroide',sup:'Só se tiver balanço acima de 55°'},
 proto:{n:'Protótipo rápido',f:['PLA'],lay:.28,w:2,top:3,inf:10,pat:'Grade',sup:'Só onde for necessário'},
 mini:{n:'Miniatura / alto detalhe',f:['PLA'],lay:.08,w:2,top:6,inf:15,pat:'Giroide',sup:'Suporte em árvore (tree), contato fino'},
 vaso:{n:'Vaso / modo espiral',f:['PLA','PETG'],lay:.24,w:1,top:0,inf:0,pat:'—',sup:'Não',vaso:1},
 cosplay:{n:'Cosplay / peça grande e leve',f:['PLA','PETG'],lay:.24,w:3,top:4,inf:8,pat:'Relâmpago (lightning)',sup:'Suporte em árvore'},
 mec:{n:'Peça funcional mecânica',f:['PETG','ABS','PLA'],lay:.20,w:4,top:5,inf:40,pat:'Giroide',sup:'Oriente a peça para evitar'},
 ext:{n:'Uso externo (sol e chuva)',f:['ASA','PETG'],lay:.20,w:4,top:5,inf:25,pat:'Giroide',sup:'Oriente a peça para evitar'},
 calor:{n:'Resistente a calor (carro, motor)',f:['PC','ASA','ABS','PETG'],lay:.20,w:4,top:5,inf:35,pat:'Giroide',sup:'Oriente a peça para evitar'},
 flex:{n:'Flexível (capa, vedação, pneu)',f:['TPU'],lay:.20,w:3,top:4,inf:15,pat:'Giroide',sup:'Evite: TPU solta mal do suporte'},
 forte:{n:'Máxima resistência / engenharia',f:['PACF','PETGCF','PC','PETG'],lay:.20,w:5,top:6,inf:50,pat:'Giroide ou cúbico',sup:'Oriente a peça para evitar'}
};

/* ---------- Monta formulário ---------- */
$('lista').innerHTML=P.map(p=>`<option value="${esc(p.n)}">`).join('');
$('app').innerHTML=Object.entries(A).map(([k,a])=>`<option value="${k}">${esc(a.n)}</option>`).join('');
let cur=null;
function setCaps(p){
  $('c-enc').checked=p.enc;$('c-dd').checked=p.dd;$('c-hard').checked=p.hard;$('c-fast').checked=p.fast;$('c-hot').value=p.hot;$('c-bed').value=p.bed;
}
function onModel(){
  const v=$('modelo').value.trim(), p=find(v);
  if(!v){$('match').textContent='';$('caps').classList.remove('on');cur=null;return}
  if(p){ if(cur!==p){cur=p;setCaps(p)} $('match').textContent='Encontrada: '+p.n+'. Confira os itens abaixo.'}
  else{ if(cur!==false){cur=false;setCaps({enc:false,dd:true,hard:false,fast:false,hot:260,bed:100})} $('match').textContent='Modelo fora da lista: preencha o que sua impressora tem.'}
  $('caps').classList.add('on');
}
$('modelo').addEventListener('input',onModel);

function cap(){return{enc:$('c-enc').checked,dd:$('c-dd').checked,hard:$('c-hard').checked,fast:$('c-fast').checked,hot:+$('c-hot').value||240,bed:+$('c-bed').value||60}}
function falta(f,c){const r=[];if(f.enc&&!c.enc)r.push('impressora fechada');if(f.hard&&!c.hard)r.push('bico endurecido');if(c.hot<f.min)r.push('bico até '+f.min+' °C');if(c.bed<f.b[0])r.push('mesa até '+f.b[0]+' °C');return r}

$('f').addEventListener('submit',e=>{
  e.preventDefault(); onModel();
  const nome=$('modelo').value.trim(); if(!nome) return;
  const c=cap(), app=A[$('app').value], bico=+$('bico').value;
  const sw=cur?SW[cur.sw]:SW.orca, t=T[sw.fam];
  const opts=app.f.map(k=>({k,f:F[k],x:falta(F[k],c)}));
  const ok=opts.filter(o=>!o.x.length);
  const pick=(ok[0]||{k:'PLA',f:F.PLA,x:[]});
  const f=pick.f;
  let lay=app.lay; if(bico===.2)lay=Math.min(lay,.12); if(bico>=.6)lay=Math.max(lay,bico*.5); lay=Math.min(lay,bico*.75);
  let spd=c.fast?f.sp[0]:f.sp[1]; if(app===A.mini)spd=Math.round(spd*.5); if(f===F.TPU&&!c.dd)spd=15;
  const ret=c.dd?f.ret[0]:f.ret[1];
  const tz=[f.t[0],Math.min(f.t[1],c.hot-5)], tb=[Math.min(f.b[0],c.bed),Math.min(f.b[1],c.bed)];
  const brim=f.enc?'Sim, 5 mm':'Não precisa';
  const rows=[
   ['lay','Altura da camada',lay.toFixed(2).replace('.',',')+' mm'],
   ['wall','Paredes',app.vaso?'1 (automático no vaso)':app.w],
   ['top','Camadas superiores',app.vaso?'0':app.top],
   ['inf','Preenchimento',app.inf+'%'],
   ['pat','Padrão de preenchimento',app.pat],
   ['spd','Velocidade da parede externa',spd+' mm/s'],
   ['noz','Temperatura do bico',tz[0]+'–'+tz[1]+' °C'],
   ['bed','Temperatura da mesa',tb[0]+'–'+tb[1]+' °C'],
   ['fan','Ventilador de peça',f.fan],
   ['ret','Retração',(c.dd?'Direta: ':'Bowden: ')+String(ret).replace('.',',')+' mm'],
   ['sup','Suportes',app.sup],
   ['brim','Borda (brim)',brim]];
  if(app.vaso)rows.push(['vaso','Modo vaso espiral','Ligado']);
  const avisos=[];
  if(!ok.length)avisos.push('Sua impressora não atende o material ideal para esta aplicação. Indicamos PLA como alternativa segura; veja abaixo o que faltaria para os outros.');
  if(f.dry)avisos.push('Seque o filamento antes (50–65 °C por 4–6 h). '+f.n+' absorve umidade e isso causa fios e bolhas.');
  if(f===F.TPU&&!c.dd)avisos.push('Extrusora Bowden com TPU: prefira TPU 98A, imprima a 15 mm/s e reduza a retração.');
  if(f.enc)avisos.push('Mantenha a impressora fechada e longe de corrente de ar; ventile o ambiente depois.');
  if(app===A.mini&&bico>=.4)avisos.push('Para miniaturas, um bico 0,2 mm (ou impressora de resina) dá muito mais detalhe.');
  if(app===A.vaso&&bico===.4)avisos.push('Para vasos, bico 0,6 ou 0,8 mm deixa a parede mais grossa e forte.');
  if(sw.fam==='cura'&&c.fast)avisos.push('Sua impressora é rápida: confira se o perfil do Cura ativou aceleração e input shaping.');
  const perfil=sw.fam==='cura'?'Preparar › Adicionar impressora':'Assistente de configuração';
  const isBambu=cur&&cur.b==='Bambu';
  $('res').innerHTML=`<div>
  <h2>${esc(nome)}: ${esc(app.n.toLowerCase())}</h2>
  <div class="big"><div class="hl"><small>Filamento indicado</small><strong>${esc(f.n)}</strong></div>
  <div><small>Bico / mesa</small><strong>${tz[0]}–${tz[1]} / ${tb[1]} °C</strong></div>
  <div><small>Fatiador</small><strong>${esc(sw.nome)}</strong></div></div>
  <div class="cols"><div>
   <h3>Por que ${esc(f.n)}</h3><p>${esc(f.why)}</p>
   <div class="alt">${opts.map(o=>o.x.length?`<span class="tag no" title="Falta: ${esc(o.x.join(', '))}">${esc(o.f.n)}: falta ${esc(o.x.join(', '))}</span>`:`<span class="tag">${esc(o.f.n)} ✓</span>`).join('')}</div>
   ${avisos.map((a,i)=>`<div class="note${i===0&&!ok.length?' warn':''}">${esc(a)}</div>`).join('')}
   <h3 style="margin-top:22px">Como configurar no ${esc(sw.nome)}</h3>
   <ol class="steps">
    <li>Baixe em <a href="${sw.url}" target="_blank" rel="noopener">${esc(sw.nome)}</a> (alternativa: ${esc(sw.alt)}).</li>
    <li>No ${esc(perfil)}, escolha <b>${esc(cur?cur.n:nome)}</b> com bico ${String(bico).replace('.',',')} mm.</li>
    <li>Filamento: perfil da marca do seu rolo ou <b>Genérico ${esc(f.n.split(' ')[0])}</b>${isBambu?' (no AMS, marque o slot)':''}.</li>
    <li>Processo: comece pelo perfil <b>${lay<=.12?'Fino / 0,12 mm':lay>=.24?'Rascunho / 0,28 mm':'Padrão / 0,20 mm'}</b> e ajuste os campos da tabela.</li>
    <li>Fatie, confira a pré-visualização camada por camada e imprima.</li>
   </ol>
  </div><div>
   <h3>Configuração recomendada</h3>
   <table class="stack"><thead><tr><th>Ajuste</th><th>Valor</th><th>Onde fica no ${esc(sw.nome)}</th></tr></thead><tbody>
   ${rows.map(r=>`<tr><td>${esc(r[1])}</td><td><b>${esc(r[2])}</b></td><td>${esc(t[r[0]])}</td></tr>`).join('')}
   </tbody></table>
   <p style="font-size:14px;color:var(--mut)">Dados de fábrica das impressoras podem variar por versão. Se trocou peças (bico, hotend, mesa), ajuste os itens no formulário.</p>
  </div></div></div>`;
  $('res').scrollIntoView({block:'start'});
});

}
