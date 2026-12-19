/* Paizão Gamer — Caixa laser */
{
const $=i=>document.getElementById(i),num=i=>parseFloat($(i).value)||0;
const f2=v=>(Math.round(v*1000)/1000);
/* uma borda: lista de estados (0=fora, 1=dentro) */
function estados(L,f,tipo){if(tipo==='liso')return [0];let n=Math.floor(L/f);if(n<3)n=3;if(n%2===0)n--;return Array.from({length:n},(_,i)=>tipo==='A'?(i%2?1:0):(i%2?0:1))}
/* peça retangular W x H com tipos de borda [cima, direita, baixo, esquerda] em sentido horário */
function peca(W,H,tipos,t,f){
  const Ls=[W,H,W,H],st=tipos.map((ty,k)=>estados(Ls[k],f,ty));
  const cs=[[0,0],[W,0],[W,H],[0,H]],dir=[[1,0],[0,1],[-1,0],[0,-1]],nin=[[0,1],[-1,0],[0,-1],[1,0]];
  const pts=[];
  for(let k=0;k<4;k++){
    const L=Ls[k],s=st[k],n=s.length,seg=L/n,prev=st[(k+3)%4],next=st[(k+1)%4];
    const u0=prev[prev.length-1]?t:0,u1=next[0]?L-t:L;
    const P=(u,v)=>[cs[k][0]+dir[k][0]*u+nin[k][0]*v*t,cs[k][1]+dir[k][1]*u+nin[k][1]*v*t];
    pts.push(P(u0,s[0]));
    for(let j=1;j<n;j++)if(s[j]!==s[j-1]){pts.push(P(j*seg,s[j-1]));pts.push(P(j*seg,s[j]))}
    pts.push(P(u1,s[n-1]));
  }
  const q=[];for(const p of pts){const l=q[q.length-1];if(!l||Math.abs(l[0]-p[0])>1e-9||Math.abs(l[1]-p[1])>1e-9)q.push(p)}
  if(q.length>1){const a=q[0],b=q[q.length-1];if(Math.abs(a[0]-b[0])<1e-9&&Math.abs(a[1]-b[1])<1e-9)q.pop()}
  return q;
}
/* compensa o kerf: empurra cada vértice para fora (cantos retos) */
function kerf(p,d){if(!d)return p;const N=p.length;let A=0;for(let i=0;i<N;i++){const a=p[i],b=p[(i+1)%N];A+=a[0]*b[1]-b[0]*a[1]}const sg=A>0?1:-1;
  const nor=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return [sg*dy/l,-sg*dx/l]};
  return p.map((v,i)=>{const n1=nor(p[(i-1+N)%N],v),n2=nor(v,p[(i+1)%N]);return [v[0]+d*(n1[0]+n2[0]),v[1]+d*(n1[1]+n2[1])]})}
let ultimo=null;
function gerar(){
  let w=num('cx-w'),d=num('cx-d'),h=num('cx-h'),t=num('cx-t'),f=num('cx-f'),k=num('cx-k');
  const dentro=$('cx-med-in').checked,aberta=$('cx-tampa-a').checked;
  if(w<=0||d<=0||h<=0||t<=0||f<=0){$('cx-msg').textContent='Preencha todas as medidas com números maiores que zero.';return}
  if(dentro){w+=2*t;d+=2*t;h+=aberta?t:2*t}
  if(f<t*1.5)f=t*1.5;
  const top=aberta?'liso':'B';
  const lista=[
    ['Fundo',w,d,['A','A','A','A']],
    ...(aberta?[]:[['Tampa',w,d,['A','A','A','A']]]),
    ['Frente',w,h,[top,'A','B','A']],['Trás',w,h,[top,'A','B','A']],
    ['Lado esquerdo',d,h,[top,'B','B','B']],['Lado direito',d,h,[top,'B','B','B']]
  ];
  const gap=6;let x=gap,y=gap,linhaH=0,maxW=0;const larguraMax=Math.max(w*2+gap*3,d*2+gap*3);
  const pecas=[];
  for(const [nome,W,H,tp] of lista){
    if(x+W+gap>larguraMax+0.01&&x>gap){x=gap;y+=linhaH+gap;linhaH=0}
    const p=kerf(peca(W,H,tp,t,f),k/2).map(v=>[f2(v[0]+x),f2(v[1]+y)]);
    pecas.push({nome,p,cx:x+W/2,cy:y+H/2});x+=W+gap;linhaH=Math.max(linhaH,H);maxW=Math.max(maxW,x);
  }
  const SW=f2(maxW),SH=f2(y+linhaH+gap);
  const paths=pecas.map(o=>`<path d="M${o.p.map(v=>v.join(' ')).join(' L')} Z" fill="none" stroke="#ff0000" stroke-width="0.1"/>`).join('');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${SW}mm" height="${SH}mm" viewBox="0 0 ${SW} ${SH}">${paths}</svg>`;
  const prev=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SW} ${SH}">${pecas.map(o=>`<path d="M${o.p.map(v=>v.join(' ')).join(' L')} Z" fill="#e8fbef" stroke="#0b0b0b" stroke-width="${Math.max(SW,SH)/400}"/><text x="${o.cx}" y="${o.cy}" font-size="${Math.max(SW,SH)/40}" text-anchor="middle" dominant-baseline="middle" fill="#0b0b0b" font-family="system-ui,sans-serif">${o.nome}</text>`).join('')}</svg>`;
  let dxf='0\nSECTION\n2\nENTITIES\n';
  for(const o of pecas){const p=o.p;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];dxf+=`0\nLINE\n8\nCORTE\n10\n${a[0]}\n20\n${f2(SH-a[1])}\n11\n${b[0]}\n21\n${f2(SH-b[1])}\n`}}
  dxf+='0\nENDSEC\n0\nEOF\n';
  ultimo={svg,dxf,nome:`caixa_${Math.round(num('cx-w'))}x${Math.round(num('cx-d'))}x${Math.round(num('cx-h'))}`};
  $('cx-prev').innerHTML=prev;
  $('cx-info').innerHTML=`<p style="margin:0">Caixa por fora: <b>${f2(w)} × ${f2(d)} × ${f2(h)} mm</b> · ${lista.length} peças</p><p style="margin:0">Chapa necessária: <b>${Math.ceil(SW)} × ${Math.ceil(SH)} mm</b></p>`;
  $('cx-msg').textContent='';
}
let dl=null;try{window.claude?.use?.('downloads').then(x=>dl=x).catch(()=>{})}catch(e){}
async function baixar(txt,nome,tipo){
  if(dl){try{await dl.save({filename:nome,data:txt});$('cx-msg').textContent='Arquivo '+nome+' salvo.'}catch(e){$('cx-msg').textContent='Download cancelado. Use "Copiar SVG" se preferir.'}return}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:tipo}));a.download=nome;document.body.appendChild(a);a.click();a.remove();
    $('cx-msg').textContent='Se o download não começar, use "Copiar SVG" e cole num arquivo .svg.'}catch(e){$('cx-msg').textContent='Download bloqueado aqui: use "Copiar SVG".'}}
$('cx-svg').addEventListener('click',()=>ultimo&&baixar(ultimo.svg,ultimo.nome+'.svg','image/svg+xml'));
$('cx-dxf').addEventListener('click',()=>ultimo&&baixar(ultimo.dxf,ultimo.nome+'.dxf','application/dxf'));
$('cx-copy').addEventListener('click',async()=>{if(!ultimo)return;try{await navigator.clipboard.writeText(ultimo.svg);$('cx-msg').textContent='SVG copiado. Cole num editor de texto e salve como caixa.svg.'}catch(e){$('cx-msg').textContent='Não consegui copiar neste navegador.'}});
for(const i of ['cx-w','cx-d','cx-h','cx-t','cx-f','cx-k'])$(i).addEventListener('input',gerar);
for(const i of ['cx-med-in','cx-med-out','cx-tampa-f','cx-tampa-a'])$(i).addEventListener('change',gerar);
gerar();
}
