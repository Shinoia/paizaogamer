/* Ajuda Paizão — Painel (ADMIN e SUPREME) */
{
const CURSOS = [['Primeiros passos', 5], ['Calibração', 5], ['Modelagem no Tinkercad', 4], ['Fatiador avançado', 4], ['Materiais e acabamento', 4], ['Vetorização simples', 4], ['Curso Completo (9 módulos)', 40], ['Curso de Inkscape', 20]];
const s = sessao.get();
const box = $('#pn');
let dados = null, sel = null, filtro = '';

function pede(op, extra) { return api(Object.assign({ acao: 'admin', op, nick: s.nick, codigo: s.codigo }, extra || {})); }
const pct = (a, t) => (t ? Math.round(a / t * 100) : 0);

function aviso(t) { box.innerHTML = `<p class="lead">${esc(t)}</p>`; }

async function carrega(manter) {
  const r = await pede('usuarios');
  if (!r.ok) { aviso(r.erro || 'Não deu certo.'); return; }
  dados = r;
  if (!manter) sel = null;
  desenha();
}

function lista() {
  const f = filtro.toLowerCase(), dig = soDigitos(filtro);
  return dados.usuarios.filter((u) => !f || u.nick.toLowerCase().includes(f) || u.nome.toLowerCase().includes(f) || (dig.length >= 3 && soDigitos(u.tel).includes(dig)));
}

function desenha() {
  const us = dados.usuarios, l = lista();
  const lib = us.filter((u) => u.liberado).length, comAula = us.filter((u) => u.aulas > 0).length;
  box.innerHTML = `<div class="pn-num"><div><small>Contas</small><b>${us.length}</b></div><div><small>Com LIBERADO</small><b>${lib}</b></div><div><small>Fizeram aula</small><b>${comAula}</b></div></div>
  <div class="pn">
   <div>
    <div class="pn-busca"><input id="pn-q" type="search" placeholder="Buscar por nick, nome ou telefone" value="${esc(filtro)}" aria-label="Buscar conta"><button class="ghost" id="pn-rec">Atualizar</button></div>
    <div class="scroll"><table class="stack"><thead><tr><th>Nick</th><th>Nome</th><th>Cidade</th><th>Cursos</th><th>Último acesso</th></tr></thead>
    <tbody id="pn-lista">${l.map((u) => `<tr data-n="${esc(u.nick)}"${sel === u.nick ? ' class="sel"' : ''} tabindex="0"><td><b>${esc(u.nick)}</b>${u.perfil !== 'USER' ? ` <span class="selo">${esc(u.perfil)}</span>` : ''}${u.liberado ? ' <span class="selo x">X</span>' : ''}</td><td>${esc(u.nome)}</td><td>${esc([u.cidade, u.uf].filter(Boolean).join(' - '))}</td><td><div class="barra" title="${u.aulas} aulas"><i style="width:${pct(u.aulas, u.total)}%"></i></div></td><td>${esc(u.ultimo)}</td></tr>`).join('') || '<tr><td colspan="5">Nenhuma conta encontrada.</td></tr>'}</tbody></table></div>
   </div>
   <aside class="pn-det" id="pn-det" aria-live="polite"><p class="lead" style="margin:0">Clique numa conta para ver os detalhes${dados.supremo ? ' e as ações' : ''}.</p></aside>
  </div>`;
  const q = $('#pn-q');
  q.oninput = () => { filtro = q.value; const pos = q.selectionStart; desenha(); const n = $('#pn-q'); n.focus(); n.setSelectionRange(pos, pos); };
  $('#pn-rec').onclick = () => carrega(true);
  $('#pn-lista').onclick = (ev) => { const tr = ev.target.closest('tr[data-n]'); if (tr) abre(tr.dataset.n); };
  $('#pn-lista').onkeydown = (ev) => { if (ev.key === 'Enter') { const tr = ev.target.closest('tr[data-n]'); if (tr) abre(tr.dataset.n); } };
  if (sel) abre(sel, true);
}

async function abre(nick, semRolar) {
  sel = nick;
  document.querySelectorAll('#pn-lista tr').forEach((t) => t.classList.toggle('sel', t.dataset.n === nick));
  const u = dados.usuarios.find((x) => x.nick === nick);
  const det = $('#pn-det');
  if (!u) { det.innerHTML = ''; return; }
  const pode = dados.supremo && u.nick !== dados.eu && u.perfil !== 'SUPREME';
  det.innerHTML = `<h3>${esc(u.nick)}</h3>
   <dl><dt>Perfil</dt><dd>${esc(u.perfil)}</dd><dt>Nome</dt><dd>${esc(u.nome) || '—'}</dd><dt>Telefone</dt><dd>${esc(u.tel) || '—'}</dd><dt>E-mail</dt><dd>${esc(u.email) || '—'}</dd>
   <dt>Cidade</dt><dd>${esc([u.cidade, u.uf].filter(Boolean).join(' - ')) || '—'}</dd><dt>Criada</dt><dd>${esc(u.criado) || '—'}</dd><dt>Último acesso</dt><dd>${esc(u.ultimo) || '—'}</dd><dt>LIBERADO</dt><dd>${u.liberado ? 'X' : 'não'}</dd></dl>
   <h3 style="font-size:17px">Cursos</h3><div id="pn-cursos"><small>Carregando…</small></div>
   ${pode ? `<div class="pn-acoes">
     <button class="ghost" data-a="liberar">${u.liberado ? 'Tirar X de LIBERADO' : 'Marcar X em LIBERADO'}</button>
     <button class="ghost" data-a="perfil">${u.perfil === 'ADMIN' ? 'Rebaixar para USER' : 'Promover para ADMIN'}</button>
     <button class="ghost" data-a="zerarSenha">Zerar senha</button>
     <button class="ghost" data-a="entrarComo">Ver como ${esc(u.nick)}</button>
     <button class="perigo" data-a="excluirConta">Excluir conta</button></div>` : dados.supremo ? '<small>Esta conta não pode ser alterada pelo painel.</small>' : ''}
   <span class="msg" id="pn-msg" role="status"></span>`;
  if (!semRolar && innerWidth < 900) det.scrollIntoView({ block: 'start' });
  det.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => acao(b.dataset.a, u); });
  const r = await pede('detalhe', { alvo: nick });
  if (sel !== nick || !$('#pn-cursos')) return;
  const feitas = new Set(String(r.cursos || '').split(',').filter(Boolean));
  $('#pn-cursos').innerHTML = CURSOS.map(([n, t], i) => { let d = 0; for (let j = 0; j < t; j++) if (feitas.has(i + '-' + j)) d++;
    return `<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;font-size:14px;margin:4px 0"><span>${esc(n)}</span><span>${d}/${t}</span></div>`; }).join('');
}

function confirma(titulo, texto, botao, digitar) {
  return new Promise((ok) => {
    const { m, fecha } = janela(`<form class="caixa" id="f-conf" role="dialog" aria-modal="true" aria-labelledby="cf-tit">
      <button type="button" class="fechar" aria-label="Fechar">×</button><h2 id="cf-tit">${esc(titulo)}</h2><p>${texto}</p>
      ${digitar ? `<label>Digite <b>${esc(digitar)}</b> para confirmar <input id="cf-txt" autocomplete="off"></label>` : ''}
      <span class="msg"></span><button type="submit" class="${digitar ? 'perigo' : ''}" style="${digitar ? 'background:var(--bad);border-color:var(--bad);color:#fff' : ''}">${esc(botao)}</button>
      <button type="button" class="ghost" id="cf-nao">Cancelar</button></form>`);
    const sai = (v) => { fecha(); ok(v); };
    m.querySelector('.fechar').onclick = () => sai(false); m.querySelector('.fundo-modal').onclick = () => sai(false); $('#cf-nao').onclick = () => sai(false);
    (digitar ? $('#cf-txt') : $('#cf-nao')).focus();
    $('#f-conf').onsubmit = (ev) => { ev.preventDefault(); if (digitar && $('#cf-txt').value.trim() !== digitar) { m.querySelector('.msg').textContent = 'O nick digitado não confere.'; return; } sai(true); };
  });
}

async function acao(op, u) {
  const msg = $('#pn-msg');
  let extra = { alvo: u.nick };
  if (op === 'liberar') extra.valor = !u.liberado;
  if (op === 'perfil') {
    extra.valor = u.perfil === 'ADMIN' ? 'USER' : 'ADMIN';
    if (!(await confirma('Mudar perfil', `${esc(u.nick)} vai passar a ser <b>${extra.valor}</b>.${extra.valor === 'ADMIN' ? ' ADMIN vê todas as contas no painel.' : ''}`, 'Mudar perfil'))) return;
  }
  if (op === 'zerarSenha' && !(await confirma('Zerar senha', `A senha de ${esc(u.nick)} será trocada por 6 números. A senha antiga para de funcionar.`, 'Zerar senha'))) return;
  if (op === 'excluirConta' && !(await confirma('Excluir conta', `Apaga a conta de ${esc(u.nick)} da KEY e o progresso dos cursos. <b>Não dá para desfazer.</b>`, 'Excluir para sempre', u.nick))) return;
  msg.className = 'msg'; msg.textContent = 'Gravando…';
  document.querySelectorAll('.pn-acoes button').forEach((b) => { b.disabled = true; });
  const r = await pede(op, extra);
  if (!r.ok) { msg.textContent = r.erro || 'Não deu certo.'; document.querySelectorAll('.pn-acoes button').forEach((b) => { b.disabled = false; }); return; }
  if (op === 'entrarComo') {
    const s2 = sessao.get(); s2.como = r.como; sessao.set(s2); ls.set('cursosComo', r.cursos || '');
    location.href = 'cursos.html'; return;
  }
  if (op === 'zerarSenha') {
    const { m, fecha } = janela(`<div class="caixa" role="dialog" aria-modal="true"><button type="button" class="fechar" aria-label="Fechar">×</button>
      <h2>Senha nova de ${esc(u.nick)}</h2><p style="font-size:40px;font-weight:800;margin:0;letter-spacing:4px">${esc(r.senha)}</p>
      <p>Passe esta senha para o usuário. Ele pode trocar depois em Trocar senha.</p><button type="button" id="sn-ok">Fechar</button></div>`);
    $('#sn-ok').onclick = fecha; m.querySelector('#sn-ok').focus();
  }
  if (op === 'excluirConta') sel = null;
  await carrega(true);
  if (op !== 'excluirConta' && $('#pn-msg')) { $('#pn-msg').className = 'msg ok'; $('#pn-msg').textContent = '✔ Feito.'; }
}

if (!s) {
  box.innerHTML = '<p class="lead">Entre com uma conta ADMIN ou SUPREME para ver o painel.</p><button data-entrar>Entrar</button>';
  box.querySelector('[data-entrar]').onclick = () => abreModal('entrar');
} else if (s.como) {
  aviso('Você está vendo o site como outro usuário. Clique em Voltar ao painel, no topo.');
} else if (!sessao.admin()) {
  aviso('Área só para administradores.');
} else {
  aviso('Carregando contas…');
  carrega();
}
}
