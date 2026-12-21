/* Ajuda Paizão — Caixas sob medida (corte a laser e impressão 3D) */
{
const $=i=>document.getElementById(i),num=i=>parseFloat($(i).value)||0;
const f2=v=>Math.round(v*1000)/1000;
const TIPOS={
  basica:['Caixa básica','laser'],dobradica:['Com dobradiça','laser'],encaixe:['Tampa encaixável','laser'],
  grade:['Divisória em grade','laser'],colunas:['Divisória por colunas','laser'],
  gavgrade:['Gavetas em grade','laser'],gavcol:['Gavetas por coluna','laser'],
  deslizante:['Tampa deslizante','laser'],empilhavel:['Empilhável para peças','laser'],
  poligonal:['Poligonal','laser'],curvada:['Curvada','laser'],
  b3d:['Caixa básica','3d'],grade3d:['Divisória em grade','3d'],pers3d:['Divisória personalizada','3d']
};
const DICAS={
  basica:'Caixa de 6 peças (ou 5, sem tampa) com encaixes nos cantos.',
  dobradica:'A tampa e o fundo de trás são uma peça só. A parte riscada dobra: use MDF ou compensado de 3 mm.',
  encaixe:'A tampa tem uma aba colada por baixo que entra na boca da caixa e não deixa escorregar.',
  grade:'As divisórias se cruzam pela metade e entram em furos no fundo e nas paredes.',
  colunas:'Divisórias numa direção só, presas por furos no fundo e nas paredes.',
  gavgrade:'Móvel com prateleiras e separadores, mais uma gaveta para cada espaço.',
  gavcol:'Móvel com gavetas uma em cima da outra.',
  deslizante:'A tampa corre por cima de dois trilhos. Cole trilhos, espaçador e moldura na ordem da lista.',
  empilhavel:'Caixa de peças com a frente baixa e inclinada, fácil de pegar e de empilhar na prateleira.',
  poligonal:'As paredes entram em furos no fundo e na tampa. Passe cola nos cantos entre as paredes.',
  curvada:'Uma tira só dá a volta inteira. A parte riscada dobra nos cantos: use MDF ou compensado de 3 mm.',
  b3d:'Arquivo STL pronto para o fatiador. A tampa (se tiver) sai ao lado, já virada para imprimir.',
  grade3d:'Caixa com divisões iguais. Imprima sem suporte, com a boca para cima.',
  pers3d:'Escolha quantas divisões cada fileira terá, da frente para o fundo. Ex.: 3,2,4.'
};
const ROT={
  gavgrade:{w:'Largura do móvel (mm)',d:'Profundidade do móvel (mm)',h:'Altura do móvel (mm)'},
  gavcol:{w:'Largura do móvel (mm)',d:'Profundidade do móvel (mm)',h:'Altura do móvel (mm)',lin:'Quantas gavetas'},
  poligonal:{w:'Largura de lado a lado (mm)'},
  empilhavel:{h:'Altura atrás (mm)'},
  dobradica:{r:'Raio da dobra (mm)'},curvada:{r:'Raio dos cantos (mm)'}
};
const ROT0={w:'Largura (mm)',d:'Profundidade (mm)',h:'Altura (mm)',lin:'Linhas (da frente para trás)',r:'Raio (mm)'};
const CAMPOS=['cx-w','cx-d','cx-h','cx-t','cx-f','cx-k','cx-lin','cx-col','cx-g','cx-r','cx-n','cx-pf','cx-q','cx-p','cx-fb','cx-pers'];
const RADIOS=['cx-med-in','cx-med-out','cx-tampa-f','cx-tampa-a','cx-t3-s','cx-t3-n'];
let tipo='basica',T=3,F=9;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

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
function caixa(W,D,H,aberta,nomes){
  const top=aberta?'liso':'B',n=nomes||{};
  const P={fundo:peca(n.fundo||'Fundo',ret(W,D),['A','A','A','A'])};
  if(!aberta)P.tampa=peca(n.tampa||'Tampa',ret(W,D),['A','A','A','A']);
  P.frente=peca(n.frente||'Frente',ret(W,H),[top,'A','B','A']);
  P.tras=peca(n.tras||'Trás',ret(W,H),[top,'A','B','A']);
  P.le=peca(n.le||'Lado esquerdo',ret(D,H),[top,'B','B','B']);
  P.ld=peca(n.ld||'Lado direito',ret(D,H),[top,'B','B','B']);
  return P;
}
/* divisórias que se cruzam pela metade; furos no fundo e nas paredes */
function divisorias(P,W,D,H,hd,rows,cols,nx,ny){
  const t=T,Wi=W-2*t,Di=D-2*t,cx=(Wi-(cols-1)*t)/cols,cy=(Di-(rows-1)*t)/rows;
  const xs=[],ys=[];for(let j=1;j<cols;j++)xs.push(j*cx+(j-1)*t);for(let k=1;k<rows;k++)ys.push(k*cy+(k-1)*t);
  const twx=Math.min(F,cx*0.5),twy=Math.min(F,cy*0.5),a=hd/3,b=2*hd/3,out=[];
  const fim={base:t,iv:[[a,b,0]]},fimV={base:t,iv:[[hd+t-b,hd+t-a,0]]},z=v=>H-t-hd+v;
  /* divisórias ao longo da largura (separam fileiras) */
  for(const y0 of ys){
    const L=Wi+2*t,tabs=[];for(let i=0;i<cols;i++){const c=t+i*(cx+t)+cx/2;tabs.push([c-twx/2,c+twx/2,0]);P.fundo.h.push(R(c-twx/2,t+y0,c+twx/2,t+y0+t))}
    const top=xs.length?{base:0,iv:xs.map(x0=>[t+x0,2*t+x0,hd/2])}:'liso';
    out.push(peca(nx,ret(L,hd+t),[top,fim,{base:t,iv:inv(L,tabs)},fimV]));
    for(const w of [P.le,P.ld])w.h.push(R(t+y0,z(a),2*t+y0,z(b)));
  }
  /* divisórias ao longo da profundidade (separam colunas) */
  for(const x0 of xs){
    const L=Di+2*t,iv=[];for(let i=0;i<rows;i++){const c=t+i*(cy+t)+cy/2;iv.push([c-twy/2,c+twy/2,0]);P.fundo.h.push(R(t+x0,c-twy/2,2*t+x0,c+twy/2))}
    for(const y0 of ys)iv.push([t+y0,2*t+y0,t+hd/2]);
    out.push(peca(ny,ret(L,hd+t),['liso',fim,{base:t,iv:inv(L,iv)},fimV]));
    for(const w of [P.frente,P.tras])w.h.push(R(t+x0,z(a),2*t+x0,z(b)));
  }
  return {pecas:out,cx,cy,Wi,Di};
}
const lista=P=>Object.values(P);

/* ---------- cada tipo (laser) ---------- */
function medidas(extraH){ /* devolve medidas por fora */
  const t=T,dentro=$('cx-med-in').checked;let W=num('cx-w'),D=num('cx-d'),H=num('cx-h');
  if(dentro){W+=2*t;D+=2*t;H+=extraH}
  return {W,D,H};
}
const aberta=()=>$('cx-tampa-a').checked;
const LASER={
  basica(){const {W,D,H}=medidas(aberta()?T:2*T);return {pecas:lista(caixa(W,D,H,aberta())),med:[W,D,H]}},
  encaixe(){const t=T,g=num('cx-g'),{W,D,H}=medidas(t);const P=caixa(W,D,H,true);
    const ab=[W-2*t-2*g,D-2*t-2*g];if(ab[0]<5||ab[1]<5)throw 'Caixa pequena demais para a aba.';
    const tp=peca('Tampa',ret(W,D)),aba=peca('Aba da tampa (cole embaixo)',ret(...ab));
    return {pecas:[...lista(P),tp,aba],med:[W,D,H+t]}},
  grade(){return divs(true)},colunas(){return divs(false)},
  gavgrade(){return gavetas(Math.round(num('cx-lin')),Math.round(num('cx-col')))},
  gavcol(){return gavetas(Math.round(num('cx-lin')),1)},
  dobradica(){
    const t=T,{W,D,H}=medidas(2*t),Hs=H-t;let r=num('cx-r');r=clamp(r,2*t,Math.min(D/2,Hs/2));
    const fundo=peca('Fundo',ret(W,D),['A','A','A','A']),frente=peca('Frente',ret(W,Hs),['liso','A','B','A']);
    const V=[[0,0],[D-r,0],...arco(D-r,r-t,r-t,-Math.PI/2,0),[D,r-t],[D,Hs],[0,Hs]];
    const sp=V.map(()=> 'liso');sp[V.length-3]='B';sp[V.length-2]='B';sp[V.length-1]='B';
    const lados=[peca('Lado esquerdo',V,sp),peca('Lado direito',V,sp)];
    const Lt=D-r,Lf=Math.PI/2*(r-t/2),Lb=H-r,Lx=Lt+Lf+Lb;
    const tira=peca('Tampa + dobra + trás (1 peça)',[[0,0],[W,0],[W,Lt+Lf],[W,Lx],[0,Lx],[0,Lt+Lf]],['liso','liso','A','B','A','liso']);
    tira.l=dobra(0,W,Lt,Lt+Lf,false);
    return {pecas:[fundo,frente,...lados,tira],med:[W,D,H],aviso:r!==num('cx-r')?'Raio ajustado para '+f2(r)+' mm.':''}},
  deslizante(){
    const t=T,g=num('cx-g'),{W,D,H}=medidas(3*t),Hw=H-2*t;if(Hw<3*t)throw 'Altura pequena demais.';
    const P=caixa(W,D,Hw,true),rr=Math.max(6,2*t),oc=Math.max(4,1.5*t),c=t+oc;
    if(W-2*c<10)throw 'Largura pequena demais para a tampa deslizante.';
    const U=w=>[[0,0],[w,0],[w,D-w],[W-w,D-w],[W-w,0],[W,0],[W,D],[0,D]];
    const lw=W-2*t-g,ll=D-t-g/2,tp=peca('Tampa deslizante',ret(lw,ll));tp.c.push([lw/2,Math.min(15,ll/4),Math.min(8,lw/6)]);
    return {pecas:[...lista(P),peca('Trilho (cole por dentro, rente ao topo)',ret(D-2*t,rr)),peca('Trilho (cole por dentro, rente ao topo)',ret(D-2*t,rr)),
      peca('Espaçador (cole em cima das paredes)',U(t)),peca('Moldura de cima (cole por último)',U(c)),tp],med:[W,D,H]}},
  empilhavel(){
    const t=T,{W,D,H}=medidas(t),q=clamp(Math.round(num('cx-q')),1,10),Hf=clamp(H*num('cx-pf')/100,3*t,H);
    const um=n=>{const s=n>1?' '+n:'';const V=[[0,H-Hf],[D,0],[D,H],[0,H]];
      return [peca('Fundo'+s,ret(W,D),['A','A','A','A']),peca('Frente'+s,ret(W,Hf),['liso','B','B','B']),peca('Trás'+s,ret(W,H),['liso','B','B','B']),
        peca('Lado'+s,V,['liso','A','B','A']),peca('Lado'+s,V,['liso','A','B','A'])]};
    const o=[];for(let i=1;i<=q;i++)o.push(...um(q>1?i:1));return {pecas:o,med:[W,D,H]}},
  poligonal(){
    const t=T,m=t,n=clamp(Math.round(num('cx-n')),3,16),ab=aberta(),dentro=$('cx-med-in').checked;
    let a=num('cx-w')/2,h=num('cx-h');if(!dentro){a-=t+m;h-=ab?t:2*t}
    if(a<5||h<5)throw 'Medidas pequenas demais.';
    const Lw=2*a*Math.tan(Math.PI/n),tw=Math.min(F,Lw/4),cs=Lw>=5*F?[Lw/4,3*Lw/4]:[Lw/2];
    const tabs=cs.map(c=>[c-tw/2,c+tw/2,0]),Ap=a+t+m,Rc=Ap/Math.cos(Math.PI/n);
    const placa=nome=>{const ang=i=>Math.PI/2+i*2*Math.PI/n;const V=[];for(let i=0;i<n;i++)V.push([Rc*Math.cos(ang(i)-Math.PI/n),Rc*Math.sin(ang(i)-Math.PI/n)]);
      const pc=peca(nome,V);for(let i=0;i<n;i++){const th=ang(i),N=[Math.cos(th),Math.sin(th)],Tg=[-Math.sin(th),Math.cos(th)];
        for(const c of cs){const P=(r,s)=>[N[0]*r+Tg[0]*s,N[1]*r+Tg[1]*s],s0=c-Lw/2-tw/2,s1=c-Lw/2+tw/2;pc.h.push([P(a,s0),P(a,s1),P(a+t,s1),P(a+t,s0)])}}
      return pc};
    const Hp=h+t+(ab?0:t),top=ab?'liso':{base:t,iv:tabs},o=[placa('Fundo')];if(!ab)o.push(placa('Tampa'));
    for(let i=1;i<=n;i++)o.push(peca('Parede '+i,ret(Lw,Hp),[top,'liso',{base:t,iv:inv(Lw,tabs)},'liso']));
    return {pecas:o,med:[2*Ap,2*Ap,h+(ab?t:2*t)],nota:n+' paredes de '+f2(Lw)+' mm'}},
  curvada(){
    const t=T,m=t,ab=aberta(),dentro=$('cx-med-in').checked;let Wi=num('cx-w'),Di=num('cx-d'),Hi=num('cx-h');
    if(!dentro){Wi-=2*(t+m);Di-=2*(t+m);Hi-=ab?t:2*t}
    if(Wi<10||Di<10||Hi<5)throw 'Medidas pequenas demais.';
    const r=clamp(num('cx-r'),2*t,Math.min(Wi,Di)/2),Sb=Wi-2*r,Sd=Di-2*r,A=Math.PI/2*(r+t/2),o=t+m;
    const segs=[['s',Sb/2,'tb'],['a',A],['s',Sd,'d'],['a',A],['s',Sb,'f'],['a',A],['s',Sd,'e'],['a',A],['s',Sb/2,'te']];
    const Pn=segs.reduce((s,x)=>s+x[1],0),vt=ab?0:t,Hs=Hi+vt+t,tabs=[],furos=[],flex=[];let u=0;
    for(const [k,L,lado] of segs){
      if(k==='a')flex.push([u,u+L]);
      else if(L>=3*t){const tw=Math.min(F,L/2),n=Math.max(1,Math.floor(L/(2*tw)));
        for(let i=0;i<n;i++){const c=(i+0.5)*L/n,a0=c-tw/2,a1=c+tw/2;tabs.push([u+a0,u+a1,0]);
          furos.push(lado==='tb'?R(o+Wi/2+a0,o-t,o+Wi/2+a1,o):lado==='d'?R(o+Wi,o+r+a0,o+Wi+t,o+r+a1):lado==='f'?R(o+Wi-r-a1,o+Di,o+Wi-r-a0,o+Di+t):
            lado==='e'?R(o-t,o+Di-r-a1,o,o+Di-r-a0):R(o+r+a0,o-t,o+r+a1,o))}}
      u+=L;
    }
    const pw=Wi+2*o,pd=Di+2*o,rp=r+o,V=[[rp,0],[pw-rp,0],...arco(pw-rp,rp,rp,-Math.PI/2,0),[pw,pd-rp],...arco(pw-rp,pd-rp,rp,0,Math.PI/2),[rp,pd],...arco(rp,pd-rp,rp,Math.PI/2,Math.PI),[0,rp],...arco(rp,rp,rp,Math.PI,1.5*Math.PI)];
    const dedup=V.filter((p,i)=>{const q=V[(i+1)%V.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-6});
    const placa=nome=>{const p=peca(nome,dedup);p.h=furos.map(f=>f.map(x=>[...x]));return p};
    const tira=peca('Tira das paredes (1 peça)',ret(Pn,Hs),[ab?'liso':{base:t,iv:tabs},'liso',{base:t,iv:inv(Pn,tabs)},'liso']);
    for(const [a0,a1] of flex)tira.l.push(...dobra(vt,vt+Hi,a0,a1,true));
    const o2=[placa('Fundo')];if(!ab)o2.push(placa('Tampa'));o2.push(tira);
    return {pecas:o2,med:[pw,pd,Hi+(ab?t:2*t)],nota:'tira de '+f2(Pn)+' mm'}}
};
function divs(grade){
  const t=T,ab=aberta(),{W,D,H}=medidas(ab?t:2*t),rows=grade?clamp(Math.round(num('cx-lin')),1,20):1,cols=clamp(Math.round(num('cx-col')),1,20);
  if(rows*cols<2)throw 'Escolha pelo menos 2 espaços.';
  const P=caixa(W,D,H,ab),hd=H-(ab?t:2*t),r=divisorias(P,W,D,H,hd,rows,cols,'Divisória de lado a lado','Divisória da frente para trás');
  if(r.cx<2*t||r.cy<2*t)throw 'Espaços pequenos demais para tantas divisões.';
  return {pecas:[...lista(P),...r.pecas],med:[W,D,H],nota:rows*cols+' espaços de '+f2(r.cx)+' × '+f2(r.cy)+' mm'}}
function gavetas(rows,cols){
  const t=T,g=num('cx-g');rows=clamp(rows,1,10);cols=clamp(cols,1,6);
  const dentro=$('cx-med-in').checked;let W=num('cx-w'),Hc=num('cx-h'),D=num('cx-d');if(dentro){W+=2*t;Hc+=2*t;D+=t}
  /* o móvel é uma caixa aberta deitada: o "fundo" vira as costas */
  const P=caixa(W,Hc,D,true,{fundo:'Costas',frente:'Topo',tras:'Base',le:'Lado esquerdo',ld:'Lado direito'});
  const hd=D-t,r=divisorias(P,W,Hc,D,hd,rows,cols,'Prateleira','Separador');
  const dw=r.cx-2*g,dh=r.cy-2*g,dd=hd-g;if(dw<4*t||dh<3*t||dd<4*t)throw 'Gavetas pequenas demais: aumente o móvel ou diminua a quantidade.';
  const gv=[];let n=0;
  for(let i=0;i<rows*cols;i++){n++;const G=caixa(dw,dd,dh,true,{fundo:'Gaveta '+n+' fundo',frente:'Gaveta '+n+' frente',tras:'Gaveta '+n+' trás',le:'Gaveta '+n+' lado',ld:'Gaveta '+n+' lado'});
    G.frente.c.push([dw/2,dh*0.35,Math.min(10,dh*0.2,dw*0.2)]);gv.push(...lista(G))}
  return {pecas:[...lista(P),...r.pecas,...gv],med:[W,D,Hc],nota:rows*cols+' gavetas de '+f2(dw)+' × '+f2(dd)+' × '+f2(dh)+' mm (por fora)'}}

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
function gerar3d(){
  const p=num('cx-p'),fb=num('cx-fb'),g=num('cx-g'),tampa=$('cx-t3-s').checked,dentro=$('cx-med-in').checked;
  if(p<0.8||fb<0.6)throw 'Parede mínima 0,8 mm e fundo mínimo 0,6 mm.';
  let W=num('cx-w'),D=num('cx-d'),H=num('cx-h');if(dentro){W+=2*p;D+=2*p;H+=fb}
  const Wi=W-2*p,Di=D-2*p,lip=4,tl=1.6,pl=1.2,hd=tampa?H-lip-0.5:H;
  if(Wi<5||Di<5||H<fb+3)throw 'Medidas pequenas demais.';
  const r=[[0,0,W,D,fb],[0,0,W,p,H],[0,D-p,W,D,H],[0,0,p,D,H],[W-p,0,W,D,H]];
  let fil=[];
  if(tipo==='grade3d')fil=Array(clamp(Math.round(num('cx-lin')),1,20)).fill(clamp(Math.round(num('cx-col')),1,20));
  if(tipo==='pers3d'){fil=$('cx-pers').value.split(/[,;\s]+/).filter(Boolean).map(x=>clamp(parseInt(x)||1,1,20));if(!fil.length)fil=[1];if(fil.length>20)throw 'Máximo de 20 fileiras.'}
  if(fil.length){const rows=fil.length,cy=(Di-(rows-1)*p)/rows;if(cy<3)throw 'Fileiras finas demais.';
    for(let k=1;k<rows;k++){const y=p+k*cy+(k-1)*p;r.push([p,y,W-p,y+p,hd])}
    fil.forEach((c,k)=>{const y0=p+k*(cy+p),cx=(Wi-(c-1)*p)/c;if(cx<3)throw 'Divisões estreitas demais na fileira '+(k+1)+'.';
      for(let j=1;j<c;j++){const x=p+j*cx+(j-1)*p;r.push([x,y0,x+p,y0+cy,hd])}})}
  if(tampa){const x0=W+10,a=p+g,b=a+pl;r.push([x0,0,x0+W,D,tl],[x0+a,a,x0+W-a,b,tl+lip],[x0+a,D-b,x0+W-a,D-a,tl+lip],[x0+a,a,x0+b,D-a,tl+lip],[x0+W-b,a,x0+W-a,D-a,tl+lip])}
  return {r,W,D,H,fil};
}

/* ---------- desenho e arquivos ---------- */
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
function gerarSTL(){
  const m=gerar3d(),mm=malha(m.r),cab='ajudapaizao:'+JSON.stringify(params());
  ultimo={stl:stl(mm.tris,cab),nome:`${tipo}_${Math.round(num('cx-w'))}x${Math.round(num('cx-d'))}x${Math.round(num('cx-h'))}`};
  const {xs,ys,h}=mm,SW=xs[xs.length-1],SH=ys[ys.length-1],mx=Math.max(...h.flat());let s='';
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){const z=h[i][j];if(!z)continue;const c=Math.round(235-150*z/mx);
    s+=`<rect x="${f2(xs[i])}" y="${f2(SH-ys[j+1])}" width="${f2(xs[i+1]-xs[i]+0.05)}" height="${f2(ys[j+1]-ys[j]+0.05)}" fill="rgb(${c},${Math.min(255,c+20)},${c})"/>`}
  $('cx-prev').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${f2(SW+4)} ${f2(SH+4)}">${s}</svg>`;
  const comp=m.fil.length?m.fil.reduce((a,b)=>a+b,0):1;
  $('cx-info').innerHTML=`<p style="margin:0">Por fora: <b>${f2(m.W)} × ${f2(m.D)} × ${f2(m.H)} mm</b> · ${comp} espaço${comp>1?'s':''}${$('cx-t3-s').checked?' · com tampa':''}</p><p style="margin:0">Vista de cima (mais escuro = mais alto)${$('cx-t3-s').checked?'. A tampa está à direita.':''}</p><p style="margin:0"><small>${DICAS[tipo]}</small></p>`;
}

/* ---------- tela ---------- */
function mostra(){
  const g=TIPOS[tipo][1];
  document.querySelectorAll('[data-t]').forEach(el=>{const l=el.dataset.t.split(' ');el.hidden=!(l.includes(tipo)||l.includes(g))});
  const r={...ROT0,...(ROT[tipo]||{})};for(const k in ROT0)if($('lb-'+k))$('lb-'+k).textContent=r[k];
  $('cx-svg').hidden=$('cx-dxf').hidden=$('cx-copy').hidden=g==='3d';$('cx-stl').hidden=g!=='3d';
}
const GRUPO=document.body.dataset.grupo||'laser';
function galeria(){tipo=null;$('cx-galeria').hidden=false;$('cx-editor').hidden=true;document.querySelectorAll('[name=cx-tipo]').forEach(r=>r.checked=false);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function escolhe(t,semHash){
  if(!TIPOS[t]||TIPOS[t][1]!==GRUPO)return galeria();
  tipo=t;const el=$('tp-'+t);if(el)el.checked=true;
  $('cx-galeria').hidden=true;$('cx-editor').hidden=false;$('cx-nome').textContent=TIPOS[t][0];
  mostra();gerar();if(!semHash)try{history.replaceState(null,'','#'+t)}catch(e){}}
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
function aplica(o,nome){for(const i of CAMPOS)if(o[i]!=null&&$(i))$(i).value=o[i];for(const i of RADIOS)if(o[i]&&$(i))$(i).checked=true;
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
for(const i of CAMPOS)$(i).addEventListener('input',gerar);
for(const i of RADIOS)$(i).addEventListener('change',gerar);
addEventListener('hashchange',()=>escolhe(location.hash.slice(1),true));
let pend=null;try{pend=JSON.parse(sessionStorage.getItem('cx-abrir')||'null');sessionStorage.removeItem('cx-abrir')}catch(e){}
if(pend&&TIPOS[pend.o.tipo]?.[1]===GRUPO)aplica(pend.o,pend.nome);else escolhe(location.hash.slice(1),true);
}
