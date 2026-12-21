/* Ajuda Paizão — Caixas sob medida (corte a laser e impressão 3D) */
{
const $=i=>document.getElementById(i),num=i=>parseFloat($(i).value)||0,val=i=>$(i).value;
const f2=v=>Math.round(v*1000)/1000;
const TIPOS={
  basica:['Caixa básica','laser'],dobradica:['Caixa com dobradiça','laser'],encaixe:['Caixa com tampa encaixável','laser'],
  grade:['Caixa divisória em grade','laser'],colunas:['Caixa divisória por colunas','laser'],
  gavgrade:['Caixa com gavetas em grade','laser'],gavcol:['Caixa de gavetas por colunas','laser'],
  deslizante:['Caixa com tampa deslizante','laser'],empilhavel:['Caixa empilhável para peças','laser'],
  poligonal:['Caixa poligonal','laser'],curvada:['Caixa curvada','laser'],
  b3d:['Caixa 3D básica','3d'],grade3d:['Caixa 3D divisória em grade','3d'],pers3d:['Caixa 3D divisória personalizada','3d']
};
const DICAS={
  basica:'Encaixe de dedos, bordas planas (para colar) ou junção em T (parafuso M3 com porca).',
  dobradica:'A tampa gira em pinos cortados da mesma chapa: cole 3 bolachas por pino e uma arruela em cada ponta.',
  encaixe:'A tampa é uma caixa rasa que entra por fora, com a folga escolhida.',
  grade:'As divisórias se cruzam pela metade e entram em furos no fundo e nas paredes.',
  colunas:'Cada coluna tem as suas próprias divisões. Ex.: 3,2,4 = 3 colunas com 3, 2 e 4 espaços.',
  gavgrade:'Móvel com prateleiras e separadores, mais uma gaveta para cada espaço.',
  gavcol:'Cada coluna tem a sua quantidade de gavetas. Ex.: 3,2 = 2 colunas com 3 e 2 gavetas.',
  deslizante:'A tampa corre por cima de dois trilhos. Cole trilhos, espaçador e moldura na ordem da lista.',
  empilhavel:'Frente aberta. As abas em cima de cada lado encaixam nos vãos do fundo da caixa de cima.',
  poligonal:'As paredes entram em furos no fundo (e na tampa). Passe cola nos cantos entre as paredes.',
  curvada:'A parte riscada dobra nos cantos: use MDF ou compensado. Se a dobra quebrar, aumente o raio.',
  b3d:'Arquivo STL pronto para o fatiador. A tampa sai ao lado, já virada para imprimir.',
  grade3d:'Caixa com divisões iguais. Imprima sem suporte, com a boca para cima.',
  pers3d:'Clique num espaço da prévia para escolhê-lo; depois divida, mude o tamanho ou apague.'
};
const CAMPOS=['cx-w','cx-d','cx-h','cx-t','cx-f','cx-k','cx-med','cx-junta','cx-tipotampa','cx-hl','cx-pivo','cx-g','cx-lin','cx-col','cx-plin','cx-pcol','cx-porcol',
  'cx-jg','cx-fg','cx-tg','cx-alca','cx-ra','cx-pf','cx-q','cx-elin','cx-ecol','cx-n','cx-tam','cx-r','cx-dob','cx-est','cx-p','cx-fb','cx-t3','cx-arv'];
const RADIOS=['cx-tampa-f','cx-tampa-a'];
let tipo=null,T=3,F=9;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const erro=m=>{throw m};

/* ---------- bordas e contornos ---------- */
/* borda de comprimento L -> segmentos {a,b,d}; d = recuo para dentro (mm) */
function borda(L,sp){
  if(!sp||sp==='liso')return [{a:0,b:L,d:0}];
  if(sp==='A'||sp==='B'){let n=Math.floor(L/F);if(n<3)n=3;if(n%2===0)n--;const s=L/n;
    return Array.from({length:n},(_,i)=>({a:i*s,b:(i+1)*s,d:sp==='A'?(i%2?T:0):(i%2?0:T)}))}
  const iv=sp.iv.map(([a,b,d])=>[clamp(a,0,L),clamp(b,0,L),d]).filter(x=>x[1]-x[0]>1e-6).sort((p,q)=>p[0]-q[0]);
  const s=[];let u=0;
  for(const [a,b,d] of iv){if(a>u+1e-9)s.push({a:u,b:a,d:sp.base});s.push({a:Math.max(a,u),b,d});u=b}
  if(u<L-1e-9)s.push({a:u,b:L,d:sp.base});
  const m=[];for(const x of s){const l=m[m.length-1];if(l&&Math.abs(l.d-x.d)<1e-9)l.b=x.b;else m.push({...x})}
  return m.length?m:[{a:0,b:L,d:sp.base}];
}
/* V: vértices em sentido horário (y para baixo); specs: uma por aresta */
function contorno(V,specs){
  const N=V.length,E=[];
  for(let k=0;k<N;k++){const a=V[k],b=V[(k+1)%N],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),dir=[dx/L,dy/L];
    E.push({a,L,dir,nin:[-dir[1],dir[0]],s:borda(L,specs?specs[k]:'liso')})}
  const col=(x,y)=>Math.abs(x.dir[0]*y.dir[1]-x.dir[1]*y.dir[0])<1e-6&&x.dir[0]*y.dir[0]+x.dir[1]*y.dir[1]>0;
  const pts=[];
  for(let k=0;k<N;k++){const e=E[k],p=E[(k+N-1)%N],n=E[(k+1)%N],s=e.s;
    const u0=col(p,e)?0:p.s[p.s.length-1].d,u1=col(e,n)?e.L:e.L-n.s[0].d;
    const P=(u,v)=>[e.a[0]+e.dir[0]*u+e.nin[0]*v,e.a[1]+e.dir[1]*u+e.nin[1]*v];
    pts.push(P(u0,s[0].d));
    for(let j=1;j<s.length;j++)if(Math.abs(s[j].d-s[j-1].d)>1e-9){pts.push(P(s[j].a,s[j-1].d));pts.push(P(s[j].a,s[j].d))}
    pts.push(P(u1,s[s.length-1].d));
  }
  const q=[];for(const p of pts){const l=q[q.length-1];if(!l||Math.abs(l[0]-p[0])>1e-7||Math.abs(l[1]-p[1])>1e-7)q.push(p)}
  while(q.length>1){const a=q[0],b=q[q.length-1];if(Math.abs(a[0]-b[0])<1e-7&&Math.abs(a[1]-b[1])<1e-7)q.pop();else break}
  /* tira pontos no meio de retas */
  const r=[];for(let i=0;i<q.length;i++){const a=q[(i-1+q.length)%q.length],b=q[i],c=q[(i+1)%q.length];
    if(Math.abs((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))>1e-9)r.push(b)}
  return r;
}
const ret=(W,H)=>[[0,0],[W,0],[W,H],[0,H]];
const R=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const peca=(nome,V,specs)=>({nome,p:contorno(V,specs),h:[],c:[],l:[]});
/* inverte intervalos [a,b,d] de uma borda percorrida ao contrário */
const inv=(L,iv)=>iv.map(([a,b,d])=>[L-b,L-a,d]);
/* kerf: desloca o contorno d mm para fora (d<0 encolhe) */
function kerf(p,d){if(!d)return p;const N=p.length;let A=0;for(let i=0;i<N;i++){const a=p[i],b=p[(i+1)%N];A+=a[0]*b[1]-b[0]*a[1]}const sg=A>0?1:-1;
  const nor=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return [sg*dy/l,-sg*dx/l]};
  return p.map((v,i)=>{const n1=nor(p[(i-1+N)%N],v),n2=nor(v,p[(i+1)%N]),k=1+n1[0]*n2[0]+n1[1]*n2[1];
    return k<0.05?v:[v[0]+d*(n1[0]+n2[0])/k,v[1]+d*(n1[1]+n2[1])/k]})}
/* arco (centro, raio, ângulo inicial e final em radianos), sem o ponto inicial */
function arco(cx,cy,r,a0,a1,n){const o=[];n=n||Math.max(6,Math.ceil(Math.abs(a1-a0)*r/2));for(let i=1;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}return o}
/* cortes de dobra (living hinge): linhas ao longo de x, repetidas em y (ou ao contrário) */
function dobra(x0,x1,y0,y1,vert){
  const L=[],p=Math.max(1.2,0.6*T),c=18,b=3,per=c+b,sp=x1-x0;
  let row=0;
  for(let y=y0+p/2;y<y1-p/4;y+=p,row++){
    const off=row%2?-per/2:0;
    for(let s=x0+b+off;s<x1;s+=per){const a=Math.max(row%2?x0:x0+b,s),e=Math.min(row%2?x1:x1-b,s+c);
      if(e-a>1)L.push(vert?[y,a,y,e]:[a,y,e,y])}
  }
  return L;
}

/* ---------- caixa básica ---------- */

/* ---------- utilidades de peças ---------- */
const lista=P=>Object.values(P).filter(Boolean);
const fatia=(s,a,b)=>({base:0,iv:s.filter(x=>x.b>a&&x.a<b&&x.d).map(x=>[Math.max(x.a,a)-a,Math.min(x.b,b)-a,x.d])});
const furoW=(p,a0,a1,z0,z1)=>p.h.push(R(a0-p.m.ox,p.m.ztop-z1,a1-p.m.ox,p.m.ztop-z0));
const furoF=(p,x0,y0,x1,y1)=>p.h.push(R(x0-p.m.ox,y0-p.m.oy,x1-p.m.ox,y1-p.m.oy));
const disco=(nome,r)=>{const V=arco(r,r,r,0,2*Math.PI,Math.max(24,Math.ceil(r*3)));V.pop();return peca(nome,[[2*r,r],...V])};
function partes(total,n,prop){const w=(prop||'').split(/[,;\s]+/).filter(Boolean).map(Number).filter(x=>x>0);
  const ws=w.length===n?w:Array(n).fill(1),S=ws.reduce((a,b)=>a+b,0),liv=total-(n-1)*T;if(liv<n*2*T)erro('Espaços pequenos demais para tantas divisões.');return ws.map(x=>x*liv/S)}
const inicios=s=>{const o=[];let a=0;for(const x of s){o.push(a);a+=x+T}return o};
const divPos=s=>inicios(s).slice(1).map(a=>a-T);
const centros=s=>inicios(s).map((a,i)=>a+s[i]/2);
const dedup=p=>{const v=new Set();p.h=p.h.filter(q=>{const k=q.map(x=>x.map(f2).join(',')).join(';');if(v.has(k))return false;v.add(k);return true})};

/* ---------- corpo da caixa (fundo + 4 paredes) com o tipo de tampa ---------- */
const pos=L=>L<45?[L/2]:[L*0.22,L*0.78];
function pecaT(nome,W,H,edges){
  const sp=edges.map(us=>us&&us.length?{base:0,iv:us.map(u=>[u-1.6,u+1.6,10])}:'liso');
  const p=peca(nome,ret(W,H),sp),E=[[[0,0],[1,0]],[[W,0],[0,1]],[[W,H],[-1,0]],[[0,H],[0,-1]]];
  edges.forEach((us,k)=>{if(!us)return;const [a,d]=E[k],n=[-d[1],d[0]],P=(u,v)=>[a[0]+d[0]*u+n[0]*v,a[1]+d[1]*u+n[1]*v];
    for(const u of us)p.h.push([P(u-2.9,5),P(u+2.9,5),P(u+2.9,7.6),P(u-2.9,7.6)])});
  return p}
function corpo(W,D,H,o){
  const t=T,n=o.nomes||{},N=(k,d)=>n[k]||d,tp=o.tampa,ex=[];let P,hd,med=[W,D,H],aviso='';
  if(tp==='dobradica')return dobradica(W,D,H,o);
  if(tp==='deslizante')return deslizante(W,D,H,o);
  const fe=tp==='fechada';
  if(o.junta==='plano'||o.junta==='t'){
    const Hw=H-t-(fe?t:0),Ds=D-2*t;if(Hw<2*t||Ds<2*t)erro('Medidas pequenas demais.');
    if(o.junta==='t'){
      if(Math.min(W,Ds,Hw)<25)erro('A junção em T precisa de peças com pelo menos 25 mm.');
      const pw=pos(W),pd=pos(Ds),ph=pos(Hw),r=1.65;
      P={fundo:pecaT(N('fundo','Fundo'),W,D,[null,null,null,null]),
        frente:pecaT(N('frente','Frente'),W,Hw,[fe?pw:null,null,pw,null]),tras:pecaT(N('tras','Trás'),W,Hw,[fe?pw:null,null,pw,null]),
        le:pecaT(N('le','Lado esquerdo'),Ds,Hw,[fe?pd:null,ph,pd,ph]),ld:pecaT(N('ld','Lado direito'),Ds,Hw,[fe?pd:null,ph,pd,ph])};
      if(fe)P.tampa=pecaT(N('tampa','Tampa'),W,D,[null,null,null,null]);
      for(const f of [P.fundo,P.tampa].filter(Boolean)){for(const x of pw)f.c.push([x,t/2,r],[x,D-t/2,r]);for(const y of pd)f.c.push([t/2,t+y,r],[W-t/2,t+y,r])}
      for(const f of [P.frente,P.tras])for(const y of ph)f.c.push([t/2,y,r],[W-t/2,y,r]);
    }else{
      P={fundo:peca(N('fundo','Fundo'),ret(W,D)),frente:peca(N('frente','Frente'),ret(W,Hw)),tras:peca(N('tras','Trás'),ret(W,Hw)),
        le:peca(N('le','Lado esquerdo'),ret(Ds,Hw)),ld:peca(N('ld','Lado direito'),ret(Ds,Hw))};
      if(fe)P.tampa=peca(N('tampa','Tampa'),ret(W,D));
    }
    P.fundo.m={ox:0,oy:0};P.frente.m={ox:0,ztop:t+Hw};P.tras.m={ox:0,ztop:t+Hw};P.le.m={ox:t,ztop:t+Hw};P.ld.m={ox:t,ztop:t+Hw};
    hd=Hw;
  }else{
    const top=fe?'B':'liso';
    P={fundo:peca(N('fundo','Fundo'),ret(W,D),['A','A','A','A']),
      frente:peca(N('frente','Frente'),ret(W,H),[top,'A','B','A']),tras:peca(N('tras','Trás'),ret(W,H),[top,'A','B','A']),
      le:peca(N('le','Lado esquerdo'),ret(D,H),[top,'B','B','B']),ld:peca(N('ld','Lado direito'),ret(D,H),[top,'B','B','B'])};
    if(fe)P.tampa=peca(N('tampa','Tampa'),ret(W,D),['A','A','A','A']);
    P.fundo.m={ox:0,oy:0};for(const k of ['frente','tras','le','ld'])P[k].m={ox:0,ztop:H};
    hd=H-(fe?2*t:t);
  }
  if(tp==='encaixe'){
    const g=o.g,hl=o.hl;if(hl<2*t+3)erro('A altura da tampa precisa ser maior.');
    const Wl=W+2*g+2*t,Dl=D+2*g+2*t;
    const L=corpo(Wl,Dl,hl,{tampa:'aberta',junta:o.junta==='t'?'plano':o.junta,nomes:{fundo:'Tampa (topo)',frente:'Tampa (frente)',tras:'Tampa (trás)',le:'Tampa (lado)',ld:'Tampa (lado)'}});
    ex.push(...lista(L.P));med=[Wl,Dl,H+t];
  }
  return {P,ex,hd,med,aviso,W,D,H};
}
/* tampa com pino: a tampa é uma caixa rasa por fora, girando em pinos atrás */
function dobradica(W,D,H,o){
  const t=T,g=o.g,pd=o.pivo;let hl=o.hl,aviso='';
  let ov=hl-t;const need=pd+3*t;if(ov<need){ov=need;hl=ov+t;aviso='Altura da tampa aumentada para '+f2(hl)+' mm, por causa do pino.'}
  const re=Math.min(ov/2-0.3,pd/2+1.5*t),yb=ov/2,force=yb+re;
  const sA=borda(H,'A'),sideSegs=[];
  for(const s of sA){if(s.d&&s.b>force)sideSegs.push({a:Math.max(s.a,force),b:s.b,d:t})}
  const segsFull=[];let u=0;for(const s of sideSegs){if(s.a>u)segsFull.push({a:u,b:s.a,d:0});segsFull.push(s);u=s.b}if(u<H)segsFull.push({a:u,b:H,d:0});
  const trasSp={base:t,iv:sideSegs.map(s=>[s.a,s.b,0])};
  const P={fundo:peca('Fundo',ret(W,D),['A','A','A','A']),frente:peca('Frente',ret(W,H),['liso','B','B','B']),
    tras:peca('Trás',ret(W,H),['liso',trasSp,'B',{base:t,iv:inv(H,trasSp.iv)}])};
  const V=[[0,0],[D,0],[D,yb-re],...arco(D,yb,re,-Math.PI/2,Math.PI/2).slice(0,-1),[D,yb+re],[D,H],[0,H]];
  const sp=V.map(()=>'liso');sp[V.length-3]=fatia(segsFull,yb+re,H);sp[V.length-2]='B';sp[V.length-1]='A';
  P.le=peca('Lado esquerdo',V,sp);P.ld=peca('Lado direito',V,sp);
  for(const s of [P.le,P.ld])s.c.push([D,yb,pd/2+0.15]);
  P.fundo.m={ox:0,oy:0};for(const k of ['frente','tras','le','ld'])P[k].m={ox:0,ztop:H};
  const Wl=W+2*(t+g),Dl=D+t+g,yp=t+ov/2;
  const VL=[[0,0],[Dl,0],[Dl,yp-re],...arco(Dl,yp,re,-Math.PI/2,Math.PI/2).slice(0,-1),[Dl,yp+re],[Dl,hl],[0,hl]];
  const spL=VL.map(()=>'liso');spL[0]='B';spL[VL.length-1]='B';
  const sk=[peca('Tampa (lado)',VL,spL),peca('Tampa (lado)',VL,spL)];for(const s of sk)s.c.push([Dl,yp,pd/2+0.15]);
  const ex=[peca('Tampa (topo)',ret(Wl,Dl),['A','A','liso','A']),peca('Tampa (frente)',ret(Wl,hl),['B','A','liso','A']),...sk];
  for(let i=0;i<6;i++)ex.push(disco('Pino',pd/2));for(let i=0;i<4;i++)ex.push(disco('Arruela',pd/2+1.5*t));
  return {P,ex,hd:H-t,med:[Wl,Dl+re,H+t],aviso,W,D,H,nota:'pinos: 3 bolachas coladas por lado'};
}
function deslizante(W,D,H,o){
  const t=T,g=o.g,Hw=H-2*t;if(Hw<3*t)erro('Altura pequena demais.');
  const B=corpo(W,D,Hw,{tampa:'aberta',junta:'dedo'}),rr=Math.max(6,2*t),oc=Math.max(4,1.5*t),c=t+oc;
  if(W-2*c<10)erro('Largura pequena demais para a tampa deslizante.');
  const U=w=>[[0,0],[w,0],[w,D-w],[W-w,D-w],[W-w,0],[W,0],[W,D],[0,D]];
  const lw=W-2*t-g,ll=D-t-g/2,tp=peca('Tampa deslizante',ret(lw,ll));tp.c.push([lw/2,Math.min(15,ll/4),Math.min(8,lw/6)]);
  const ex=[peca('Trilho (cole por dentro, rente ao topo)',ret(D-2*t,rr)),peca('Trilho (cole por dentro, rente ao topo)',ret(D-2*t,rr)),
    peca('Espaçador (cole em cima das paredes)',U(t)),peca('Moldura de cima (cole por último)',U(c)),tp];
  return {P:B.P,ex,hd:Hw-t-rr,med:[W,D,H],aviso:'',W,D,H};
}

/* ---------- divisórias ---------- */
function divGrade(B,cxs,cys,nx,ny){
  const t=T,P=B.P,hd=B.hd,xs=divPos(cxs),ys=divPos(cys),a=hd/3,b=2*hd/3,zz=v=>t+hd-v,out=[];
  const fim={base:t,iv:[[a,b,0]]},fimV={base:t,iv:[[hd+t-b,hd+t-a,0]]};
  for(const y0 of ys){
    const L=B.W,tabs=[];
    centros(cxs).forEach((c,i)=>{const tw=Math.min(F,cxs[i]*0.5);tabs.push([t+c-tw/2,t+c+tw/2,0]);furoF(P.fundo,t+c-tw/2,t+y0,t+c+tw/2,2*t+y0)});
    const top=xs.length?{base:0,iv:xs.map(x0=>[t+x0,2*t+x0,hd/2])}:'liso';
    out.push(peca(nx,ret(L,hd+t),[top,fim,{base:t,iv:inv(L,tabs)},fimV]));
    for(const w of [P.le,P.ld])furoW(w,t+y0,2*t+y0,zz(b),zz(a));
  }
  for(const x0 of xs){
    const L=B.D,iv=[];
    centros(cys).forEach((c,i)=>{const tw=Math.min(F,cys[i]*0.5);iv.push([t+c-tw/2,t+c+tw/2,0]);furoF(P.fundo,t+x0,t+c-tw/2,2*t+x0,t+c+tw/2)});
    for(const y0 of ys)iv.push([t+y0,2*t+y0,t+hd/2]);
    out.push(peca(ny,ret(L,hd+t),['liso',fim,{base:t,iv:inv(L,iv)},fimV]));
    for(const w of [P.frente,P.tras])furoW(w,t+x0,2*t+x0,zz(b),zz(a));
  }
  return out;
}
function divColunas(B,cxs,listas,nx,ny){
  const t=T,P=B.P,hd=B.hd,Di=B.D-2*t,xs=divPos(cxs),x0s=inicios(cxs),a=hd/3,b=2*hd/3,zz=v=>t+hd-v,out=[];
  const fim={base:t,iv:[[a,b,0]]},fimV={base:t,iv:[[hd+t-b,hd+t-a,0]]};
  const yp=xs.map(x0=>{const L=B.D,iv=[];for(const f of [1/6,1/2,5/6]){const c=t+Di*f,tw=Math.min(F,Di/8);iv.push([c-tw/2,c+tw/2,0]);furoF(P.fundo,t+x0,c-tw/2,2*t+x0,c+tw/2)}
    for(const w of [P.frente,P.tras])furoW(w,t+x0,2*t+x0,zz(b),zz(a));
    const p=peca(ny,ret(L,hd+t),['liso',fim,{base:t,iv:inv(L,iv)},fimV]);out.push(p);return p});
  listas.forEach((cys,j)=>{
    const cw=cxs[j],xs0=x0s[j];
    for(const y0 of divPos(cys)){
      const L=cw+2*t,tw=Math.min(F,cw*0.5),c=cw/2;
      furoF(P.fundo,t+xs0+c-tw/2,t+y0,t+xs0+c+tw/2,2*t+y0);
      out.push(peca(nx,ret(L,hd+t),['liso',fim,{base:t,iv:inv(L,[[t+c-tw/2,t+c+tw/2,0]])},fimV]));
      const viz=[j===0?null:yp[j-1],j===cxs.length-1?null:yp[j]];
      if(!viz[0])furoW(P.le,t+y0,2*t+y0,zz(b),zz(a));else viz[0].h.push(R(t+y0,a,2*t+y0,b));
      if(!viz[1])furoW(P.ld,t+y0,2*t+y0,zz(b),zz(a));else viz[1].h.push(R(t+y0,a,2*t+y0,b));
    }
  });
  for(const p of [...yp,P.le,P.ld])dedup(p);
  return out;
}
const listaNum=(txt,n0)=>{const v=(txt||'').split(/[,;\s]+/).filter(Boolean).map(x=>clamp(parseInt(x)||1,1,20));return v.length?v.slice(0,12):[n0]};

/* ---------- medidas ---------- */
const dentro=()=>val('cx-med')==='in';
const aberta=()=>$('cx-tampa-a').checked;
function hExtra(tp){const t=T;return tp==='deslizante'?3*t:tp==='fechada'?2*t:t}
function fora(w,d,h,tp){const t=T;return dentro()?[w+2*t,d+2*t,h+hExtra(tp)]:[w,d,h]}
const opts=tp=>({tampa:tp,junta:val('cx-junta'),hl:num('cx-hl'),pivo:num('cx-pivo'),g:num('cx-g')});
const tampaDiv=()=>({nenhuma:'aberta',dobradica:'dobradica',deslizante:'deslizante',encaixe:'encaixe'})[val('cx-tipotampa')]||'aberta';
const res=(B,extra,nota)=>({pecas:[...lista(B.P),...(extra||[]),...B.ex],med:B.med,aviso:B.aviso,nota:nota||B.nota});

/* ---------- tipos (laser) ---------- */
const LASER={
  basica(){const tp=aberta()?'aberta':'fechada',[W,D,H]=fora(num('cx-w'),num('cx-d'),num('cx-h'),tp);return res(corpo(W,D,H,opts(tp)))},
  dobradica(){const [W,D,H]=fora(num('cx-w'),num('cx-d'),num('cx-h'),'aberta');return res(corpo(W,D,H,opts('dobradica')))},
  encaixe(){const [W,D,H]=fora(num('cx-w'),num('cx-d'),num('cx-h'),'aberta');return res(corpo(W,D,H,opts('encaixe')))},
  deslizante(){const [W,D,H]=fora(num('cx-w'),num('cx-d'),num('cx-h'),'deslizante');return res(corpo(W,D,H,opts('deslizante')))},
  grade(){
    const t=T,tp=tampaDiv(),rows=clamp(Math.round(num('cx-lin')),1,20),cols=clamp(Math.round(num('cx-col')),1,20);
    let [w,d,h]=[num('cx-w'),num('cx-d'),num('cx-h')],W,D,H;
    if(val('cx-med')==='cel'){W=cols*w+(cols+1)*t;D=rows*d+(rows+1)*t;H=h+hExtra(tp)}else[W,D,H]=fora(w,d,h,tp);
    const B=corpo(W,D,H,opts(tp)),cxs=partes(W-2*t,cols,val('cx-pcol')),cys=partes(D-2*t,rows,val('cx-plin'));
    return res(B,divGrade(B,cxs,cys,'Divisória de lado a lado','Divisória da frente para trás'),rows*cols+' espaços')},
  colunas(){
    const t=T,tp=tampaDiv(),L=listaNum(val('cx-porcol'),2),[W,D,H]=fora(num('cx-w'),num('cx-d'),num('cx-h'),tp);
    const B=corpo(W,D,H,opts(tp)),cxs=partes(W-2*t,L.length,'');
    return res(B,divColunas(B,cxs,L.map(n=>partes(D-2*t,n,'')),'Divisória curta','Divisória da coluna'),L.reduce((a,b)=>a+b,0)+' espaços em '+L.length+' colunas')},
  gavgrade(){return gavetas(false)},gavcol(){return gavetas(true)},
  empilhavel(){
    const t=T,q=clamp(Math.round(num('cx-q')),1,10),rows=clamp(Math.round(num('cx-elin')),1,10),cols=clamp(Math.round(num('cx-ecol')),1,10);
    const [W,D,H]=fora(num('cx-w'),num('cx-d'),num('cx-h'),'aberta');let o=[];
    for(let i=1;i<=q;i++)o.push(...pote(W,D,H,num('cx-pf'),rows,cols,q>1?' '+i:''));
    return {pecas:o,med:[W,D,H+t],nota:q+' caixa'+(q>1?'s':'')}},
  poligonal(){
    const t=T,n=clamp(Math.round(num('cx-n')),3,16),ab=aberta(),dedo=val('cx-junta')!=='plano',m=dedo?t:0,v=num('cx-w'),h=num('cx-h'),cs=Math.cos(Math.PI/n);
    const a=val('cx-tam')==='lado'?v/(2*Math.tan(Math.PI/n)):val('cx-tam')==='de'?v/2*cs-t-m:v/2*cs;
    if(a<5||h<5)erro('Medidas pequenas demais.');
    const Lw=2*a*Math.tan(Math.PI/n),tw=Math.min(F,Lw/4),cent=Lw>=5*F?[Lw/4,3*Lw/4]:[Lw/2];
    const tabs=cent.map(c=>[c-tw/2,c+tw/2,0]),Ap=a+t+m,Rc=Ap/cs;
    const placa=nome=>{const ang=i=>Math.PI/2+i*2*Math.PI/n,V=[];for(let i=0;i<n;i++)V.push([Rc*Math.cos(ang(i)-Math.PI/n),Rc*Math.sin(ang(i)-Math.PI/n)]);
      const pc=peca(nome,V);if(dedo)for(let i=0;i<n;i++){const th=ang(i),N=[Math.cos(th),Math.sin(th)],Tg=[-Math.sin(th),Math.cos(th)];
        for(const c of cent){const P=(r,s)=>[N[0]*r+Tg[0]*s,N[1]*r+Tg[1]*s],s0=c-Lw/2-tw/2,s1=c-Lw/2+tw/2;pc.h.push([P(a,s0),P(a,s1),P(a+t,s1),P(a+t,s0)])}}
      return pc};
    const o=[placa('Fundo')];if(!ab)o.push(placa('Tampa'));
    for(let i=1;i<=n;i++)o.push(dedo?peca('Parede '+i,ret(Lw,h+t+(ab?0:t)),[ab?'liso':{base:t,iv:tabs},'liso',{base:t,iv:inv(Lw,tabs)},'liso']):peca('Parede '+i,ret(Lw,h)));
    return {pecas:o,med:[2*Rc,2*Rc,h+(ab?t:2*t)],nota:n+' paredes de '+f2(Lw)+' mm · diâmetro interno '+f2(2*a/cs)+' mm'}},
  curvada(){
    const t=T,m=t,ab=aberta(),N=parseInt(val('cx-dob'))||1,est=1+clamp(num('cx-est'),-10,10)/100;let Wi=num('cx-w'),Di=num('cx-d'),Hi=num('cx-h');
    if(!dentro()){Wi-=2*(t+m);Di-=2*(t+m);Hi-=ab?t:2*t}
    if(Wi<10||Di<10||Hi<5)erro('Medidas pequenas demais.');
    const r=clamp(num('cx-r'),t,Math.min(Wi,Di)/2),Sb=Wi-2*r,Sd=Di-2*r,A=Math.PI/2*(r+t/2)*est,o=t+m;
    const segs=[['s',Sb/2,'tb'],['a',A],['s',Sd/2,'d1'],['s',Sd/2,'d2'],['a',A],['s',Sb/2,'f1'],['s',Sb/2,'f2'],['a',A],['s',Sd/2,'e1'],['s',Sd/2,'e2'],['a',A],['s',Sb/2,'te']];
    const cortes=N===4?['d2','f2','e2']:N===2?['f2']:[];
    const vt=ab?0:t,Hs=Hi+vt+t,tabs=[],furos=[],flex=[],seams=[0];let u=0;
    const map={tb:(a0,a1)=>R(o+Wi/2+a0,o-t,o+Wi/2+a1,o),d1:(a0,a1)=>R(o+Wi,o+r+a0,o+Wi+t,o+r+a1),d2:(a0,a1)=>R(o+Wi,o+r+Sd/2+a0,o+Wi+t,o+r+Sd/2+a1),
      f1:(a0,a1)=>R(o+Wi-r-a1,o+Di,o+Wi-r-a0,o+Di+t),f2:(a0,a1)=>R(o+Wi-r-Sb/2-a1,o+Di,o+Wi-r-Sb/2-a0,o+Di+t),
      e1:(a0,a1)=>R(o-t,o+Di-r-a1,o,o+Di-r-a0),e2:(a0,a1)=>R(o-t,o+Di-r-Sd/2-a1,o,o+Di-r-Sd/2-a0),te:(a0,a1)=>R(o+r+a0,o-t,o+r+a1,o)};
    for(const [k,L,lado] of segs){
      if(cortes.includes(lado))seams.push(u);
      if(k==='a')flex.push([u,u+L]);
      else if(L>=3*t){const tw=Math.min(F,L/2),n=Math.max(1,Math.floor(L/(2*tw)));
        for(let i=0;i<n;i++){const c=(i+0.5)*L/n,a0=c-tw/2,a1=c+tw/2;tabs.push([u+a0,u+a1,0]);furos.push(map[lado](a0,a1))}}
      u+=L;
    }
    const Pn=u;seams.push(Pn);
    const pw=Wi+2*o,pd=Di+2*o,rp=r+o,V=[[rp,0],[pw-rp,0],...arco(pw-rp,rp,rp,-Math.PI/2,0),[pw,pd-rp],...arco(pw-rp,pd-rp,rp,0,Math.PI/2),[rp,pd],...arco(rp,pd-rp,rp,Math.PI/2,Math.PI),[0,rp],...arco(rp,rp,rp,Math.PI,1.5*Math.PI)];
    const Vd=V.filter((p,i)=>{const q=V[(i+1)%V.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-6});
    const placa=nome=>{const p=peca(nome,Vd);p.h=furos.map(f=>f.map(x=>[...x]));return p};
    const out=[placa('Fundo')];if(!ab)out.push(placa('Tampa'));
    for(let k=0;k<seams.length-1;k++){
      const s0=seams[k],s1=seams[k+1],L=s1-s0,tb=tabs.filter(x=>x[0]>=s0-1e-6&&x[1]<=s1+1e-6).map(x=>[x[0]-s0,x[1]-s0,0]);
      const p=peca(seams.length>2?'Parede curva '+(k+1):'Parede curva (1 peça)',ret(L,Hs),[ab?'liso':{base:t,iv:tb},'liso',{base:t,iv:inv(L,tb)},'liso']);
      for(const [a0,a1] of flex)if(a1>s0&&a0<s1)p.l.push(...dobra(vt,vt+Hi,Math.max(a0,s0)-s0,Math.min(a1,s1)-s0,true));
      out.push(p);
    }
    return {pecas:out,med:[pw,pd,Hi+(ab?t:2*t)],nota:'raio mínimo sugerido '+f2(4*t)+' mm'}}
};
function gavetas(porColuna){
  const t=T,g=num('cx-g'),jg=val('cx-jg'),tg=num('cx-tg')||t,fg=num('cx-fg')||F,alca=val('cx-alca'),ra=num('cx-ra');
  let Wc=num('cx-w'),Dc=num('cx-d'),Hc=num('cx-h'),cols,L;
  if(porColuna){L=listaNum(val('cx-porcol'),3);cols=L.length}
  else{const rows=clamp(Math.round(num('cx-lin')),1,10);cols=clamp(Math.round(num('cx-col')),1,8);L=Array(cols).fill(rows);
    if(val('cx-med')==='gav'){const cw=Wc+2*g,ch=Hc+2*g;Wc=cols*cw+(cols+1)*t;Hc=rows*ch+(rows+1)*t;Dc=Dc+g+t}}
  const B=corpo(Wc,Hc,Dc,{tampa:'aberta',junta:val('cx-junta')==='plano'?'plano':'dedo',nomes:{fundo:'Costas',frente:'Topo',tras:'Base',le:'Lado esquerdo',ld:'Lado direito'}});
  const cxs=partes(Wc-2*t,cols,porColuna?'':val('cx-pcol'));
  let divs,cels=[];
  if(porColuna){const ls=L.map(n=>partes(Hc-2*t,n,''));divs=divColunas(B,cxs,ls,'Prateleira','Separador');ls.forEach((cys,j)=>cys.forEach(ch=>cels.push([cxs[j],ch])))}
  else{const cys=partes(Hc-2*t,L[0],val('cx-plin'));divs=divGrade(B,cxs,cys,'Prateleira','Separador');cys.forEach(ch=>cxs.forEach(cw=>cels.push([cw,ch])))}
  const dd=B.hd-g,gv=[],T0=T,F0=F;T=tg;F=Math.max(fg,1.5*tg);
  try{cels.forEach(([cw,ch],i)=>{const dw=cw-2*g,dh=ch-2*g,n=i+1;if(dw<4*T||dh<3*T||dd<4*T)erro('Gavetas pequenas demais: aumente o móvel ou diminua a quantidade.');
    const G=corpo(dw,dd,dh,{tampa:'aberta',junta:jg,nomes:{fundo:'Gaveta '+n+' fundo',frente:'Gaveta '+n+' frente',tras:'Gaveta '+n+' trás',le:'Gaveta '+n+' lado',ld:'Gaveta '+n+' lado'}});
    const r=Math.min(ra,dw/3,dh/2.5),fw=G.P.frente;
    if(alca==='sup')fw.c.push([dw/2,0,r]);else if(alca==='cen')fw.c.push([dw/2,(fw.m.ztop)/2,r]);
    gv.push(...lista(G.P))})}finally{T=T0;F=F0}
  return {pecas:[...lista(B.P),...divs,...gv],med:[Wc,Dc,Hc],nota:cels.length+' gavetas'}
}
/* caixa empilhável de frente aberta: abas em cima dos lados encaixam nos vãos do fundo da caixa de cima */
function pote(W,D,H,Hf,rows,cols,s){
  const t=T;Hf=clamp(Hf,2*t+2,H);const yr=clamp(D*0.5,2*t,D-2*F),zp=y=>y>=yr?H:Hf+(H-Hf)*y/yr;
  const sA=borda(D,'A'),cand=sA.map((x,i)=>({...x,i})).filter(x=>x.d===0&&x.i>0&&x.i<sA.length-1&&x.a>yr+t);
  const sock=cand.length>2?[cand[Math.floor(cand.length/3)],cand[cand.length-1]]:cand;
  const fsp={base:0,iv:[...sA.filter(x=>x.d).map(x=>[x.a,x.b,t]),...sock.map(x=>[x.a,x.b,t])]};
  const fundo=peca('Fundo'+s,ret(W,D),['A',fsp,'A',{base:0,iv:inv(D,fsp.iv)}]);fundo.m={ox:0,oy:0};
  const Vs=[[0,H-Hf],[yr,0],[D,0],[D,H],[0,H]],th=t-0.3;
  const topo={base:0,iv:sock.map(x=>[x.a+0.3-yr,x.b-0.3-yr,-th])};
  const le=peca('Lado'+s,Vs,['liso',topo,'A','B','A']),ld=peca('Lado'+s,Vs,['liso',topo,'A','B','A']);
  le.m=ld.m={ox:0,ztop:H};
  const frente=peca('Frente baixa'+s,ret(W,Hf),['liso','B','B','B']),tras=peca('Trás'+s,ret(W,H),['liso','B','B','B']);
  frente.m={ox:0,ztop:Hf};tras.m={ox:0,ztop:H};
  const out=[fundo,frente,tras,le,ld],Wi=W-2*t,Di=D-2*t;
  if(rows>1||cols>1){
    const cxs=partes(Wi,cols,''),cys=partes(Di,rows,''),xs=divPos(cxs),ys=divPos(cys);
    for(const y0 of ys){const hr=zp(t+y0)-t,a=hr/3,b=2*hr/3,L=Wi+2*t,tabs=[];
      centros(cxs).forEach((c,i)=>{const tw=Math.min(F,cxs[i]*0.5);tabs.push([t+c-tw/2,t+c+tw/2,0]);furoF(fundo,t+c-tw/2,t+y0,t+c+tw/2,2*t+y0)});
      out.push(peca('Divisória de lado a lado'+s,ret(L,hr+t),[xs.length?{base:0,iv:xs.map(x0=>[t+x0,2*t+x0,hr/2])}:'liso',{base:t,iv:[[a,b,0]]},{base:t,iv:inv(L,tabs)},{base:t,iv:[[hr+t-b,hr+t-a,0]]}]));
      for(const w of [le,ld])furoW(w,t+y0,2*t+y0,t+hr-b,t+hr-a)}
    for(const x0 of xs){
      const z0=zp(t),V=[[t,H-z0]];if(yr>t)V.push([yr,0]);V.push([D-t,0],[D-t,H-t],[t,H-t]);
      const Lb=H-t,Lbot=D-2*t,Lf=z0-t,iv=[];
      centros(cys).forEach((c,i)=>{const tw=Math.min(F,cys[i]*0.5),y=t+c;iv.push([D-t-(y+tw/2),D-t-(y-tw/2),-t]);furoF(fundo,t+x0,y-tw/2,2*t+x0,y+tw/2)});
      for(const y0 of ys){const hr=zp(t+y0)-t;iv.push([D-t-(2*t+y0),D-t-(t+y0),hr/2])}
      const sp=V.map(()=>'liso'),k=V.length;sp[k-3]={base:0,iv:[[Lb/3,2*Lb/3,-t]]};sp[k-2]={base:0,iv};sp[k-1]={base:0,iv:[[Lf/3,2*Lf/3,-t]]};
      out.push(peca('Divisória da frente para trás'+s,V,sp));
      furoW(tras,t+x0,2*t+x0,H-2*Lb/3,H-Lb/3);furoW(frente,t+x0,2*t+x0,t+Lf/3,Math.min(Hf-0.5,t+2*Lf/3));
    }
  }
  return out;
}

/* ---------- impressão 3D: malha de "alturas" ---------- */
function malha(rects){
  const xs=[...new Set(rects.flatMap(r=>[r[0],r[2]]).map(f2))].sort((a,b)=>a-b),ys=[...new Set(rects.flatMap(r=>[r[1],r[3]]).map(f2))].sort((a,b)=>a-b);
  const zs=[...new Set([0,...rects.map(r=>f2(r[4]))])].sort((a,b)=>a-b),nx=xs.length-1,ny=ys.length-1;
  const h=Array.from({length:nx},(_,i)=>Array.from({length:ny},(_,j)=>{const cx=(xs[i]+xs[i+1])/2,cy=(ys[j]+ys[j+1])/2;let m=0;
    for(const r of rects)if(cx>r[0]&&cx<r[2]&&cy>r[1]&&cy<r[3])m=Math.max(m,f2(r[4]));return m}));
  const H=(i,j)=>i<0||j<0||i>=nx||j>=ny?0:h[i][j],T3=[];
  const quad=(a,b,c,d,n)=>{T3.push([n,a,b,c],[n,a,c,d])};
  const faixas=(lo,hi)=>{const o=[];const z=zs.filter(v=>v>lo&&v<hi);let p=lo;for(const v of z){o.push([p,v]);p=v}o.push([p,hi]);return o};
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const z=h[i][j];if(!z)continue;const x0=xs[i],x1=xs[i+1],y0=ys[j],y1=ys[j+1];
    quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[0,0,1]);quad([x0,y0,0],[x0,y1,0],[x1,y1,0],[x1,y0,0],[0,0,-1])}
  for(let i=0;i<=nx;i++)for(let j=0;j<ny;j++){const a=H(i-1,j),b=H(i,j);if(a===b)continue;const X=xs[i],y0=ys[j],y1=ys[j+1];
    for(const [lo,hi] of faixas(Math.min(a,b),Math.max(a,b))){if(a>b)quad([X,y0,lo],[X,y1,lo],[X,y1,hi],[X,y0,hi],[1,0,0]);else quad([X,y0,lo],[X,y0,hi],[X,y1,hi],[X,y1,lo],[-1,0,0])}}
  for(let j=0;j<=ny;j++)for(let i=0;i<nx;i++){const a=H(i,j-1),b=H(i,j);if(a===b)continue;const Y=ys[j],x0=xs[i],x1=xs[i+1];
    for(const [lo,hi] of faixas(Math.min(a,b),Math.max(a,b))){if(a>b)quad([x0,Y,lo],[x0,Y,hi],[x1,Y,hi],[x1,Y,lo],[0,1,0]);else quad([x0,Y,lo],[x1,Y,lo],[x1,Y,hi],[x0,Y,hi],[0,-1,0])}}
  return {tris:T3,xs,ys,h};
}
function stl(tris,cab){const v=p=>p.map(x=>(+x).toFixed(3)).join(' ');let s='solid '+cab+'\n';
  for(const [n,a,b,c] of tris)s+=`facet normal ${n.join(' ')}\nouter loop\nvertex ${v(a)}\nvertex ${v(b)}\nvertex ${v(c)}\nendloop\nendfacet\n`;
  return s+'endsolid ajudapaizao\n'}
/* árvore de divisões da caixa personalizada: {s:'x'|'y', f:fração, a, b} ou {} (espaço) */
let arvore=null,selec='r';
function lerArvore(){try{const a=JSON.parse(val('cx-arv'));if(a&&typeof a==='object')return a}catch(e){}return {s:'y',f:0.5,a:{s:'x',f:0.5,a:{},b:{}},b:{s:'x',f:1/3,a:{},b:{s:'x',f:0.5,a:{},b:{}}}}}
const salvaArvore=()=>{$('cx-arv').value=JSON.stringify(arvore)};
function no(id){let n=arvore;for(const c of id.slice(1))n=n[c];return n}
function gerar3d(){
  const p=num('cx-p'),fb=num('cx-fb'),g=num('cx-g'),tampa=val('cx-t3')==='plana';
  if(p<0.8||fb<0.6)erro('Parede mínima 0,8 mm e fundo mínimo 0,6 mm.');
  let W=num('cx-w'),D=num('cx-d'),H=num('cx-h');if(dentro()){W+=2*p;D+=2*p;H+=fb}
  const Wi=W-2*p,Di=D-2*p,lip=4,tl=1.6,pl=1.2,hd=tampa?H-lip-0.5:H;
  if(Wi<5||Di<5||H<fb+3)erro('Medidas pequenas demais.');
  const r=[[0,0,W,D,fb],[0,0,W,p,H],[0,D-p,W,D,H],[0,0,p,D,H],[W-p,0,W,D,H]],cels=[];
  if(tipo==='grade3d'){const rows=clamp(Math.round(num('cx-lin')),1,20),cols=clamp(Math.round(num('cx-col')),1,20),cy=(Di-(rows-1)*p)/rows,cx=(Wi-(cols-1)*p)/cols;
    if(cx<3||cy<3)erro('Divisões estreitas demais.');
    for(let k=1;k<rows;k++){const y=p+k*cy+(k-1)*p;r.push([p,y,W-p,y+p,hd])}
    for(let j=1;j<cols;j++){const x=p+j*cx+(j-1)*p;r.push([x,p,x+p,D-p,hd])}
    for(let k=0;k<rows;k++)for(let j=0;j<cols;j++)cels.push({x0:p+j*(cx+p),y0:p+k*(cy+p),w:cx,d:cy})}
  else if(tipo==='pers3d'){arvore=arvore||lerArvore();
    const anda=(n,id,x0,y0,x1,y1)=>{if(!n.s){cels.push({id,x0,y0,w:x1-x0,d:y1-y0});return}
      if(n.s==='x'){const wx=x0+n.f*(x1-x0-p);if(wx-x0<3||x1-wx-p<3)erro('Algum espaço ficou estreito demais.');r.push([wx,y0,wx+p,y1,hd]);anda(n.a,id+'a',x0,y0,wx,y1);anda(n.b,id+'b',wx+p,y0,x1,y1)}
      else{const wy=y0+n.f*(y1-y0-p);if(wy-y0<3||y1-wy-p<3)erro('Algum espaço ficou estreito demais.');r.push([x0,wy,x1,wy+p,hd]);anda(n.a,id+'a',x0,y0,x1,wy);anda(n.b,id+'b',x0,wy+p,x1,y1)}};
    anda(arvore,'r',p,p,W-p,D-p)}
  else cels.push({x0:p,y0:p,w:Wi,d:Di});
  if(tampa){const x0=W+10,a=p+g,b=a+pl;r.push([x0,0,x0+W,D,tl],[x0+a,a,x0+W-a,b,tl+lip],[x0+a,D-b,x0+W-a,D-a,tl+lip],[x0+a,a,x0+b,D-a,tl+lip],[x0+W-b,a,x0+W-a,D-a,tl+lip])}
  return {r,W,D,H,cels};
}
let ultimo=null;
function params(){const o={tipo};for(const i of CAMPOS)o[i]=$(i).value;for(const i of RADIOS)if($(i).checked)o[i]=1;return o}
const pathD=(p)=>'M'+p.map(v=>f2(v[0])+' '+f2(v[1])).join(' L')+' Z';
const circD=([x,y,r])=>`M${f2(x-r)} ${f2(y)} a${f2(r)} ${f2(r)} 0 1 0 ${f2(2*r)} 0 a${f2(r)} ${f2(r)} 0 1 0 ${f2(-2*r)} 0`;
function gerar(){
  const msg=$('cx-msg');msg.textContent='';
  try{
    if(TIPOS[tipo][1]==='3d')return gerarSTL();
    T=num('cx-t');F=num('cx-f');const k=num('cx-k');
    if(num('cx-w')<=0||num('cx-h')<=0||T<=0||F<=0||($('cx-d').closest('[data-t]').hidden===false&&num('cx-d')<=0))throw 'Preencha todas as medidas com números maiores que zero.';
    if(F<T*1.5)F=T*1.5;
    const res=LASER[tipo]();
    /* normaliza, aplica kerf e organiza na chapa */
    const pcs=res.pecas.map(o=>{const all=[...o.p,...o.h.flat()];const mx=Math.min(...all.map(v=>v[0])),my=Math.min(...all.map(v=>v[1]));
      const mv=v=>[v[0]-mx,v[1]-my];const p=o.p.map(mv),W=Math.max(...p.map(v=>v[0])),H=Math.max(...p.map(v=>v[1]));
      return {nome:o.nome,W,H,p:kerf(p,k/2),h:o.h.map(q=>kerf(q.map(mv),-k/2)),c:o.c.map(([x,y,r])=>[x-mx,y-my,Math.max(0.5,r-k/2)]),l:o.l.map(([a,b,c,d])=>[a-mx,b-my,c-mx,d-my])}});
    const gap=4,area=pcs.reduce((s,o)=>s+(o.W+gap)*(o.H+gap),0),maxW=Math.max(...pcs.map(o=>o.W))+2*gap,lim=Math.max(maxW,Math.sqrt(area)*1.35);
    let x=gap,y=gap,lh=0,SW=0;
    for(const o of pcs){if(x+o.W+gap>lim+0.01&&x>gap){x=gap;y+=lh+gap;lh=0}o.x=x;o.y=y;x+=o.W+gap;lh=Math.max(lh,o.H);SW=Math.max(SW,x)}
    const SH=f2(y+lh+gap);SW=f2(SW);
    const mv=o=>v=>[v[0]+o.x,v[1]+o.y];
    const pecasD=pcs.map(o=>({o,d:[pathD(o.p.map(mv(o))),...o.h.map(q=>pathD(q.map(mv(o)))),...o.c.map(([a,b,r])=>circD([a+o.x,b+o.y,r]))].join(' '),
      l:o.l.map(([a,b,c,d])=>`M${f2(a+o.x)} ${f2(b+o.y)} L${f2(c+o.x)} ${f2(d+o.y)}`).join(' ')}));
    const cab='ajudapaizao:'+JSON.stringify(params());
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${SW}mm" height="${SH}mm" viewBox="0 0 ${SW} ${SH}"><!-- ${cab} -->`+
      pecasD.map(x=>`<path d="${x.d}${x.l?' '+x.l:''}" fill="none" stroke="#ff0000" stroke-width="0.1"/>`).join('')+'</svg>';
    const sw=Math.max(SW,SH)/450,fs=Math.max(SW,SH)/55;
    const prev=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SW} ${SH}">`+pecasD.map(x=>`<path d="${x.d}" fill="#e8fbef" fill-rule="evenodd" stroke="#0b0b0b" stroke-width="${sw}"/>`+
      (x.l?`<path d="${x.l}" stroke="#c0392b" stroke-width="${sw}"/>`:'')+
      `<text x="${f2(x.o.x+x.o.W/2)}" y="${f2(x.o.y+x.o.H/2)}" font-size="${f2(Math.min(fs,x.o.W/8,x.o.H/2.5))}" text-anchor="middle" dominant-baseline="middle" fill="#0b0b0b" font-family="system-ui,sans-serif">${x.o.nome}</text>`).join('')+'</svg>';
    let dxf='999\n'+cab+'\n0\nSECTION\n2\nENTITIES\n';
    const L=(a,b)=>{dxf+=`0\nLINE\n8\nCORTE\n10\n${f2(a[0])}\n20\n${f2(SH-a[1])}\n11\n${f2(b[0])}\n21\n${f2(SH-b[1])}\n`};
    for(const o of pcs){for(const q of [o.p,...o.h]){const pp=q.map(mv(o));for(let i=0;i<pp.length;i++)L(pp[i],pp[(i+1)%pp.length])}
      for(const [a,b,r] of o.c)dxf+=`0\nCIRCLE\n8\nCORTE\n10\n${f2(a+o.x)}\n20\n${f2(SH-b-o.y)}\n40\n${f2(r)}\n`;
      for(const [a,b,c,d] of o.l)L([a+o.x,b+o.y],[c+o.x,d+o.y])}
    dxf+='0\nENDSEC\n0\nEOF\n';
    const [W,D,H]=res.med;
    ultimo={svg,dxf,nome:`${tipo}_${Math.round(num('cx-w'))}x${Math.round(num('cx-d'))}x${Math.round(num('cx-h'))}`};
    $('cx-prev').innerHTML=prev;
    $('cx-info').innerHTML=`<p style="margin:0">Por fora: <b>${f2(W)} × ${f2(D)} × ${f2(H)} mm</b> · ${pcs.length} peças${res.nota?' · '+res.nota:''}</p><p style="margin:0">Chapa necessária: <b>${Math.ceil(SW)} × ${Math.ceil(SH)} mm</b></p><p style="margin:0"><small>${DICAS[tipo]}</small></p>`;
    if(res.aviso)msg.textContent=res.aviso;
  }catch(e){if(typeof e!=='string')console.error(e);msg.textContent=typeof e==='string'?e:'Não consegui desenhar com essas medidas. Confira os números.';$('cx-prev').innerHTML='';ultimo=null}
}
let regioes={};
function gerarSTL(){
  const m=gerar3d(),mm=malha(m.r),cab='ajudapaizao:'+JSON.stringify(params());
  ultimo={stl:stl(mm.tris,cab),nome:`${tipo}_${Math.round(num('cx-w'))}x${Math.round(num('cx-d'))}x${Math.round(num('cx-h'))}`};
  const {xs,ys,h}=mm,SW=xs[xs.length-1],SH=ys[ys.length-1],mx=Math.max(...h.flat());let s='';
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){const z=h[i][j];if(!z)continue;const c=Math.round(235-150*z/mx);
    s+=`<rect x="${f2(xs[i])}" y="${f2(SH-ys[j+1])}" width="${f2(xs[i+1]-xs[i]+0.05)}" height="${f2(ys[j+1]-ys[j]+0.05)}" fill="rgb(${c},${Math.min(255,c+20)},${c})"/>`}
  const fs=Math.max(SW,SH)/40;regioes={};
  for(const c of m.cels){const y=SH-c.y0-c.d,sel=c.id&&c.id===selec;if(c.id)regioes[c.id]=c;
    s+=`<rect ${c.id?`data-cel="${c.id}" style="cursor:pointer"`:''} x="${f2(c.x0)}" y="${f2(y)}" width="${f2(c.w)}" height="${f2(c.d)}" fill="${sel?'#b8f5d0':'transparent'}" stroke="${sel?'#0b0b0b':'none'}" stroke-width="${f2(fs/8)}"/>`+
      `<text x="${f2(c.x0+c.w/2)}" y="${f2(y+c.d/2)}" font-size="${f2(Math.min(fs,c.w/4.5,c.d/2))}" text-anchor="middle" dominant-baseline="middle" fill="#0b0b0b" font-family="system-ui,sans-serif" pointer-events="none">${Math.round(c.w)}×${Math.round(c.d)}</text>`}
  $('cx-prev').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${f2(SW+4)} ${f2(SH+4)}">${s}</svg>`;
  const tp=val('cx-t3')==='plana',n=m.cels.length;
  $('cx-info').innerHTML=`<p style="margin:0">Por fora: <b>${f2(m.W)} × ${f2(m.D)} × ${f2(m.H)} mm</b> · ${n} espaço${n>1?'s':''}${tp?' · com tampa':''}</p><p style="margin:0">Vista de cima, medidas internas de cada espaço em mm${tp?'. A tampa está à direita.':''}</p><p style="margin:0"><small>${DICAS[tipo]}</small></p>`;
  if(tipo==='pers3d')editor();
}
function editor(){
  if(!regioes[selec])selec=Object.keys(regioes)[0]||'r';
  const c=regioes[selec],pai=selec.length>1?no(selec.slice(0,-1)):null;
  $('cx-sel').textContent=c?`Espaço escolhido: ${f2(c.w)} × ${f2(c.d)} mm (largura × profundidade)`:'';
  $('cx-del').disabled=!pai;$('cx-tsel-w').hidden=!pai;
  if(pai){$('lb-tsel').textContent=pai.s==='x'?'Largura deste espaço (mm)':'Profundidade deste espaço (mm)';$('cx-tsel').value=f2(pai.s==='x'?c.w:c.d)}
}
/* ---------- tela ---------- */
const MED={grade:['in','out','cel'],gavgrade:['out','gav'],gavcol:['out']};
const DIV=t=>t==='grade'||t==='colunas';
function mostra(){
  const g=TIPOS[tipo][1],tt=val('cx-tipotampa');
  const ok=MED[tipo]||['in','out'];for(const o of $('cx-med').options)o.hidden=!ok.includes(o.value);
  if(!ok.includes(val('cx-med')))$('cx-med').value=ok[0];
  const tOk=tipo==='basica';$('cx-junta').querySelector('[value=t]').hidden=!tOk;if(!tOk&&val('cx-junta')==='t')$('cx-junta').value='dedo';
  document.querySelectorAll('[data-t]').forEach(el=>{const l=el.dataset.t.split(' ');let v=l.includes(tipo)||l.includes(g);
    if(v&&el.dataset.c&&DIV(tipo))v=el.dataset.c.split(' ').includes(tt);
    if(el.id==='w-med'&&tipo==='gavcol')v=false;el.hidden=!v});
  const md=val('cx-med'),tam=val('cx-tam');
  const W=tipo==='poligonal'?{di:'Diâmetro interno (mm)',de:'Diâmetro externo (mm)',lado:'Comprimento do lado (mm)'}[tam]:md==='cel'?'Largura de cada espaço (mm)':md==='gav'?'Largura da gaveta (mm)':'Largura (mm)';
  const D=md==='cel'?'Profundidade de cada espaço (mm)':md==='gav'?'Profundidade da gaveta (mm)':'Profundidade (mm)';
  const H=tipo==='poligonal'?'Altura interna (mm)':md==='gav'?'Altura da gaveta (mm)':tipo==='empilhavel'?'Altura atrás (mm)':'Altura (mm)';
  $('lb-w').textContent=W;$('lb-d').textContent=D;$('lb-h').textContent=H;
  $('lb-porcol').textContent=tipo==='gavcol'?'Gavetas em cada coluna':'Espaços em cada coluna';
  $('cx-svg').hidden=$('cx-dxf').hidden=$('cx-copy').hidden=g==='3d';$('cx-stl').hidden=g!=='3d';
}
const GRUPO=document.body.dataset.grupo||'laser';
function galeria(){tipo=null;$('cx-galeria').hidden=false;$('cx-editor').hidden=true;document.querySelectorAll('[name=cx-tipo]').forEach(r=>r.checked=false);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function escolhe(t,semHash){
  if(!TIPOS[t]||TIPOS[t][1]!==GRUPO)return galeria();
  tipo=t;const el=$('tp-'+t);if(el)el.checked=true;
  $('cx-galeria').hidden=true;$('cx-editor').hidden=false;$('cx-nome').textContent=TIPOS[t][0];
  if(t==='pers3d'&&!arvore)arvore=lerArvore();mostra();gerar();if(!semHash)try{history.replaceState(null,'','#'+t)}catch(e){}}
let dl=null;try{window.claude?.use?.('downloads').then(x=>dl=x).catch(()=>{})}catch(e){}
async function baixar(txt,nome,tp){
  const msg=$('cx-msg');
  if(dl){try{await dl.save({filename:nome,data:txt});msg.textContent='Arquivo '+nome+' salvo.'}catch(e){msg.textContent='Download cancelado.'}return}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:tp}));a.download=nome;document.body.appendChild(a);a.click();a.remove();
    msg.textContent='Arquivo '+nome+' baixado.'}catch(e){msg.textContent='Download bloqueado aqui.'}}
$('cx-svg').addEventListener('click',()=>ultimo?.svg&&baixar(ultimo.svg,ultimo.nome+'.svg','image/svg+xml'));
$('cx-dxf').addEventListener('click',()=>ultimo?.dxf&&baixar(ultimo.dxf,ultimo.nome+'.dxf','application/dxf'));
$('cx-stl').addEventListener('click',()=>ultimo?.stl&&baixar(ultimo.stl,ultimo.nome+'.stl','model/stl'));
$('cx-copy').addEventListener('click',async()=>{if(!ultimo?.svg)return;try{await navigator.clipboard.writeText(ultimo.svg);$('cx-msg').textContent='SVG copiado. Cole num editor de texto e salve como caixa.svg.'}catch(e){$('cx-msg').textContent='Não consegui copiar neste navegador.'}});
function aplica(o,nome){for(const i of CAMPOS)if(o[i]!=null&&$(i))$(i).value=o[i];for(const i of RADIOS)if(o[i]&&$(i))$(i).checked=true;arvore=null;selec='r';
  escolhe(o.tipo);if(nome)$('cx-msg').textContent='Medidas do arquivo '+nome+' carregadas.'}
async function abre(e){const f=e.target.files[0];e.target.value='';if(!f)return;
  const txt=await f.text(),m=txt.match(/ajudapaizao:(\{[^}]*\})/);
  const avisa=t=>{if(tipo)$('cx-msg').textContent=t;else alert(t)};
  if(!m)return avisa('Esse arquivo não foi feito aqui no Ajuda Paizão, então não dá para reabrir.');
  let o;try{o=JSON.parse(m[1])}catch(x){return avisa('Não consegui ler esse arquivo.')}
  if(!TIPOS[o.tipo])return avisa('Não consegui ler esse arquivo.');
  if(TIPOS[o.tipo][1]!==GRUPO){try{sessionStorage.setItem('cx-abrir',JSON.stringify({o,nome:f.name}))}catch(x){}location.href=(TIPOS[o.tipo][1]==='3d'?'caixa3d.html':'corte-laser.html')+'#'+o.tipo;return}
  aplica(o,f.name)}
$('cx-abrir').addEventListener('change',abre);$('cx-abrir2').addEventListener('change',abre);
$('cx-voltar').addEventListener('click',()=>{galeria();scrollTo(0,0)});
for(const t in TIPOS)$('tp-'+t)?.addEventListener('change',()=>{escolhe(t);scrollTo(0,0)});
for(const i of CAMPOS){$(i).addEventListener('input',()=>{if(tipo){mostra();gerar()}});$(i).addEventListener('change',()=>{if(tipo){mostra();gerar()}})}
$('cx-prev').addEventListener('click',e=>{const c=e.target.closest('[data-cel]');if(c&&tipo==='pers3d'){selec=c.dataset.cel;gerar()}});
const divide=s=>{const n=no(selec);if(n.s)return;Object.assign(n,{s,f:0.5,a:{},b:{}});selec+='a';salvaArvore();gerar()};
$('cx-dx').addEventListener('click',()=>divide('x'));$('cx-dy').addEventListener('click',()=>divide('y'));
$('cx-del').addEventListener('click',()=>{if(selec.length<2)return;const pid=selec.slice(0,-1),pai=no(pid),irmao=pai[selec.slice(-1)==='a'?'b':'a'];
  if(pid==='r')arvore=irmao;else no(pid.slice(0,-1))[pid.slice(-1)]=irmao;selec=pid;salvaArvore();gerar()});
$('cx-tsel').addEventListener('change',()=>{if(selec.length<2)return;const pid=selec.slice(0,-1),pai=no(pid),s=num('cx-tsel'),p=num('cx-p');
  const ra=regioes[selec];if(!ra)return;
  const irm=Object.keys(regioes).filter(k=>k.startsWith(pid)).map(k=>regioes[k]);
  const L=pai.s==='x'?Math.max(...irm.map(c=>c.x0+c.w))-Math.min(...irm.map(c=>c.x0)):Math.max(...irm.map(c=>c.y0+c.d))-Math.min(...irm.map(c=>c.y0));
  let f=s/(L-p);if(selec.slice(-1)==='b')f=1-f;pai.f=clamp(f,0.03,0.97);salvaArvore();gerar()});
for(const i of RADIOS)$(i).addEventListener('change',()=>{if(tipo){mostra();gerar()}});
addEventListener('hashchange',()=>escolhe(location.hash.slice(1),true));
let pend=null;try{pend=JSON.parse(sessionStorage.getItem('cx-abrir')||'null');sessionStorage.removeItem('cx-abrir')}catch(e){}
if(pend&&TIPOS[pend.o.tipo]?.[1]===GRUPO)aplica(pend.o,pend.nome);else escolhe(location.hash.slice(1),true);
}
