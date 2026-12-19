/* Paizão Gamer — Ferramentas */
{
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- Ferramentas ---------- */
const F={PLA:{n:'PLA',d:1.24},PETG:{n:'PETG',d:1.27},ABS:{n:'ABS',d:1.04},ASA:{n:'ASA',d:1.07},TPU:{n:'TPU 95A',d:1.21},PC:{n:'PC (policarbonato)',d:1.20},PACF:{n:'PA-CF',d:1.10},PETGCF:{n:'PETG-CF',d:1.29}};
function aba(t){const b=document.querySelector('#tabs [data-t="'+t+'"]');if(!b)return;
  document.querySelectorAll('#tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));
  document.querySelectorAll('.tool').forEach(x=>x.classList.toggle('on',x.id==='t-'+t))}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;aba(b.dataset.t);history.replaceState(null,'','#'+b.dataset.t)});
if(location.hash)aba(location.hash.slice(1));
const R=v=>'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const n=i=>parseFloat($(i).value)||0;
function custo(){const mat=n('k-g')/1000*n('k-kg'),ene=n('k-h')*n('k-w')/1000*n('k-kwh'),base=(mat+ene)*(1+n('k-falha')/100),venda=base*(1+n('k-lucro')/100);
  $('k-venda').textContent=R(venda);$('k-det').innerHTML=`<p>Material: <b>${R(mat)}</b></p><p>Energia: <b>${R(ene)}</b></p><p>Custo com falhas: <b>${R(base)}</b></p>`}
function esteps(){const ext=n('e-ped')-(n('e-sob')-(120-n('e-ped')));const novo=ext>0?n('e-at')*n('e-ped')/ext:0;
  $('e-novo').textContent=novo?novo.toFixed(2).replace('.',','):'—';$('e-det').innerHTML=`<p>Extrudou de fato: <b>${ext.toFixed(1).replace('.',',')} mm</b></p><p>Marlin: <code>M92 E${novo.toFixed(2)}</code> e depois <code>M500</code></p>`}
function fluxo(){const m=n('f-med'),novo=m?n('f-at')*n('f-esp')/m:0;$('f-novo').textContent=novo?novo.toFixed(1).replace('.',',')+'%':'—';
  $('f-det').innerHTML=`<p>${novo<n('f-at')?'Está sobrando plástico: reduza.':'Está faltando plástico: aumente.'}</p><p>Ajuste em Filamento › Fluxo (ou Flow / Taxa de fluxo).</p>`}
$('m-mat').innerHTML=Object.entries(F).map(([k,f])=>`<option value="${k}">${esc(f.n)} (${String(f.d).replace('.',',')} g/cm³)</option>`).join('');
let modoM='m';
function metros(){const f=F[$('m-mat').value],r=parseFloat($('m-d').value)/20,area=Math.PI*r*r,gpm=area*100*f.d;
  if(modoM==='g'&&n('m-g')){const m=n('m-g')/gpm;$('m-lbl').textContent='Comprimento';$('m-res').textContent=m.toFixed(1).replace('.',',')+' m'}
  else{$('m-lbl').textContent='Peso';$('m-res').textContent=(n('m-m')*gpm).toFixed(1).replace('.',',')+' g'}
  $('m-det').innerHTML=`<p>1 metro = <b>${gpm.toFixed(2).replace('.',',')} g</b></p><p>Rolo de 1 kg ≈ <b>${Math.round(1000/gpm)} m</b></p>`}
$('m-m').addEventListener('input',()=>{modoM='m';$('m-g').value='';metros()});
$('m-g').addEventListener('input',()=>{modoM='g';$('m-m').value='';metros()});
const D=[
 ['Fios entre as partes (stringing)',['Temperatura alta demais: baixe 5–10 °C','Filamento úmido: seque','Aumente a retração aos poucos (0,2 mm direta / 1 mm Bowden)','Ative "Wipe" / limpeza na retração']],
 ['Peça descola / cantos levantam (warping)',['Limpe a mesa com álcool isopropílico','Suba a mesa 5 °C e desligue o ventilador nas 3 primeiras camadas','Use brim de 5 mm','ABS/ASA/PC: impressora fechada, sem corrente de ar']],
 ['Primeira camada não gruda',['Renivele: bico mais perto da mesa','Velocidade da 1ª camada em 20–30 mm/s','Limpe gordura de dedo da mesa','PETG em PEI lisa: use cola bastão (como separador)']],
 ['Camadas deslocadas (layer shift)',['Verifique se a correia está esticada e polias apertadas','Reduza aceleração e velocidade','Procure batidas: peça empenada ou cabos presos','Motor muito quente: confira a corrente do driver']],
 ['Falhas / pouco plástico (subextrusão)',['Bico parcialmente entupido: faça cold pull','Confira e-steps e fluxo','Temperatura baixa para a velocidade: suba 5–10 °C ou reduza a velocidade','Engrenagem da extrusora suja ou com pressão errada']],
 ['Base alargada (pé de elefante)',['Bico um pouco mais longe da mesa','Baixe a temperatura da mesa 5 °C','Ative "Compensação de pé de elefante" no fatiador (0,1–0,2 mm)']],
 ['Bolhas, estalos e superfície áspera',['Filamento úmido: seque antes de imprimir','Guarde em pote fechado com sílica','Confirme se a temperatura não está acima do indicado no rolo']]
];
$('d-sel').innerHTML=D.map((d,i)=>`<option value="${i}">${esc(d[0])}</option>`).join('');
function defeito(){const d=D[+$('d-sel').value];$('d-out').innerHTML=`<small>Tente nesta ordem</small><ol class="steps">${d[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`}
for(const [ids,fn] of [[['k-g','k-kg','k-h','k-w','k-kwh','k-falha','k-lucro'],custo],[['e-at','e-ped','e-sob'],esteps],[['f-at','f-esp','f-med'],fluxo],[['m-mat','m-d'],metros],[['d-sel'],defeito]])
  for(const i of ids)$(i).addEventListener(/select/i.test($(i).tagName)?'change':'input',fn);
addEventListener('input',()=>setTimeout(()=>{custo();esteps();fluxo()},0));
custo();esteps();fluxo();metros();defeito();}
