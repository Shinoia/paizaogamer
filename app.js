/* Ajuda Paizão — app.js (todas as páginas)
   Site: GitHub Pages | Login e limite de fotos: Apps Script + planilha Google */
'use strict';

// ====== CONFIGURAÇÃO ======
// Cole aqui a URL do app da web do Apps Script (termina em /exec)
const API_URL = 'https://script.google.com/macros/s/AKfycbwZwJc91KBTqUghKBgjA1DvgRfL753dQ_6UGCwp094EcRvid9BzL1Tmysn8-U_wi5rW/exec';
const VERSAO_SITE = '0038';

// ====== UTILIDADES ======
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = {
  get(k, d) { try { const v = localStorage.getItem('pg_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('pg_' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } },
  del(k) { try { localStorage.removeItem('pg_' + k); } catch (e) { /* idem */ } },
};

// ====== MÁSCARAS (cadastro) ======
const soDigitos = (v) => String(v || '').replace(/\D/g, '');
function fmtTel(v) { // (xx)xxx.xxx.xxx
  const d = soDigitos(v).slice(0, 11);
  let o = '';
  if (d.length) o = '(' + d.slice(0, 2);
  if (d.length >= 2) o += ')';
  if (d.length > 2) o += d.slice(2, 5);
  if (d.length > 5) o += '.' + d.slice(5, 8);
  if (d.length > 8) o += '.' + d.slice(8, 11);
  return o;
}
function fmtCep(v) { // xxx.xx-xxx
  const d = soDigitos(v).slice(0, 8);
  let o = d.slice(0, 3);
  if (d.length > 3) o += '.' + d.slice(3, 5);
  if (d.length > 5) o += '-' + d.slice(5, 8);
  return o;
}
function mascara(input, fmt) {
  if (!input) return;
  input.addEventListener('input', () => { input.value = fmt(input.value); });
  input.addEventListener('keypress', (ev) => { if (ev.key.length === 1 && !/\d/.test(ev.key)) ev.preventDefault(); });
}

// ====== API (planilha) ======
async function api(dados) {
  if (!API_URL) return { ok: false, erro: 'Login ainda não ligado à planilha.' };
  try {
    const r = await fetch(API_URL, { method: 'POST', body: JSON.stringify(dados) });
    const j = await r.json();
    if (j.versaoPlanilha) { ls.set('versaoPlanilha', j.versaoPlanilha); rodape(); mostraExcluir(); }
    return j;
  } catch (e) { return { ok: false, erro: 'Sem conexão com a planilha. Tente de novo.' }; }
}

const sessao = {
  get() { return ls.get('sessao', null); },
  set(s) { ls.set('sessao', s); },
  // "ver como" (SUPREME): o site mostra o que outro usuário vê, sem gravar nada
  como() { const s = this.get(); return s && s.como ? s.como : null; },
  quem() { const s = this.get(); return s ? (s.como ? s.como.nick : s.nick) : 'anon'; },
  admin() { const s = this.get(); return !!(s && !s.como && (s.perfil === 'ADMIN' || s.perfil === 'SUPREME')); },
  supremo() { const s = this.get(); return !!(s && s.perfil === 'SUPREME'); },
  sair() { ls.del('sessao'); ls.del('cursosRemoto'); ls.del('cursosComo'); },
};

// ====== TOPO E RODAPÉ (iguais em todas as páginas) ======
const PAGINAS = [['configuracao.html', 'Configuração'], ['erro.html', 'Erro'], ['guia.html', 'Guia'], ['ferramentas.html', 'Ferramentas'], ['corte-laser.html', 'Corte laser'], ['caixa3d.html', 'Caixa 3D']];
function montaTopo() {
  const el = $('#topo');
  if (!el) return;
  const atual = location.pathname.split('/').pop() || 'index.html';
  el.innerHTML = `<a class="pular" href="${location.pathname}#conteudo">Pular para o conteúdo</a><div class="wrap">
    <a class="logo" href="index.html"><img src="logo.svg" alt="" width="36" height="36">Ajuda Paizão</a>
    <button type="button" class="menu-bt ghost" aria-expanded="false" aria-controls="menu-pag"><span aria-hidden="true">☰</span> Menu</button>
    <nav aria-label="Páginas" id="menu-pag">${PAGINAS.map(([h, t]) => `<a href="${h}"${h === atual ? ' class="ativo" aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <div id="login"></div></div>`;
  const bt = el.querySelector('.menu-bt');
  bt.onclick = () => { const ab = el.classList.toggle('aberto'); bt.setAttribute('aria-expanded', ab ? 'true' : 'false'); };
}
function montaRodape() {
  const el = $('#rodape');
  if (!el) return;
  el.innerHTML = `<div class="wrap"><span>Recomendações são ponto de partida: confira o rolo e o manual da sua máquina. · <a href="privacidade.html">Privacidade</a> · <a href="#" data-contato>Contato</a> · <a href="https://estudaevai.com.br/">Mais sites</a><br>© 2026 Ajuda Paizão. Todos os direitos reservados.</span><span id="versao"></span></div>`;
  rodape();
  try { if (!sessionStorage.getItem('pg_ping')) { sessionStorage.setItem('pg_ping', '1'); api({ acao: 'ping' }).catch(() => {}); } } catch (e) { /* nada */ }
}
function rodape() {
  const el = $('#versao');
  if (el) el.textContent = `Si v${VERSAO_SITE.slice(-3)} - Pla v${String(ls.get('versaoPlanilha', '---')).slice(-3)}`;
}

window.contatoDados = () => { const s = sessao.get(); return s ? { nick: s.nick } : {}; }; // usado pela janela Contato

// ====== LOGIN / CADASTRO ======
function montaLogin() {
  const box = $('#login');
  if (!box) return;
  const s = sessao.get();
  if (s && s.como) {
    box.innerHTML = `<span class="selo">👁 Vendo como <b>${esc(s.como.nick)}</b></span> <button id="voltar">Voltar ao painel</button>`;
    $('#voltar').onclick = () => { delete s.como; sessao.set(s); ls.del('cursosComo'); location.href = 'admin.html'; };
    return;
  }
  if (s) {
    box.innerHTML = `<span>Olá, <b>${esc(s.nick)}</b></span>${sessao.admin() ? ' <span class="selo">' + esc(s.perfil) + '</span> <a class="botao ghost" href="admin.html" style="min-height:40px;padding:6px 14px">Painel</a>' : ''} <button class="link" id="troca-senha">Trocar senha</button> <button class="link" id="sair">Sair</button>`;
    $('#sair').onclick = () => { sessao.sair(); location.reload(); };
    $('#troca-senha').onclick = abreTrocaSenha;
    if (!sessao.admin()) {
      $('#troca-senha').insertAdjacentHTML('afterend', ' <button class="link" id="exclui-conta" hidden>Excluir conta</button>');
      $('#exclui-conta').onclick = abreExcluiConta;
      mostraExcluir();
    }
    return;
  }
  box.innerHTML = '<button id="abre-login">Entrar</button> <button id="abre-cad" class="ghost">Criar conta</button>';
  $('#abre-login').onclick = () => abreModal('entrar');
  $('#abre-cad').onclick = () => abreModal('cadastro');
}

// Caixa "Mostrar senha"
document.addEventListener('change', (ev) => {
  const c = ev.target;
  if (!c.matches || !c.matches('input[data-mostra]')) return;
  document.querySelectorAll(c.dataset.mostra).forEach((i) => { i.type = c.checked ? 'text' : 'password'; });
});

function janela(html) {
  let m = $('#modal');
  if (!m) { m = document.createElement('div'); m.id = 'modal'; document.body.appendChild(m); }
  m.innerHTML = '<div class="fundo-modal"></div>' + html;
  m.hidden = false;
  const antes = document.activeElement;
  const fecha = () => { m.hidden = true; if (antes && antes.focus) antes.focus(); };
  m.querySelector('.fechar').onclick = fecha;
  m.querySelector('.fundo-modal').onclick = fecha;
  m.onkeydown = (ev) => {
    if (ev.key === 'Escape') { fecha(); return; }
    if (ev.key !== 'Tab') return;
    const f = [...m.querySelectorAll('a[href],button,input,select,textarea')].filter((x) => !x.disabled && x.offsetParent);
    if (!f.length) return;
    if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); }
    else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
  };
  return { m, fecha };
}

/** O botão só aparece quando a planilha já sabe excluir (versão 0013 em diante). */
function mostraExcluir() {
  const b = $('#exclui-conta');
  if (b) b.hidden = Number(ls.get('versaoPlanilha', 0)) < 13;
}

/** A própria pessoa exclui a conta. Pede a senha e apaga também o que ficou neste aparelho. */
function abreExcluiConta() {
  const s = sessao.get();
  if (!s) return;
  const { m } = janela(`<form class="caixa" id="f-exclui" novalidate role="dialog" aria-modal="true" aria-labelledby="ex-tit">
    <button type="button" class="fechar" aria-label="Fechar">×</button>
    <h2 id="ex-tit">Excluir conta</h2>
    <p>Apaga seu cadastro, as aulas concluídas, o resumo das suas fotos e suas mensagens. <b>Não dá para desfazer.</b></p>
    <label>Sua senha <input id="ex-senha" type="password" maxlength="20" autocomplete="current-password" required></label>
    <label class="ver-senha"><input type="checkbox" data-mostra="#ex-senha"> Mostrar senha</label>
    <label class="ver-senha"><input type="checkbox" id="ex-certo"> Quero apagar tudo para sempre</label>
    <small class="msg" role="status" aria-live="polite"></small>
    <button type="submit">Excluir minha conta</button></form>`);
  $('#ex-senha').focus();
  const msg = m.querySelector('.msg');
  $('#f-exclui').onsubmit = async (ev) => {
    ev.preventDefault();
    const codigo = $('#ex-senha').value.trim();
    if (!codigo) { msg.textContent = 'Digite a sua senha.'; return; }
    if (!$('#ex-certo').checked) { msg.textContent = 'Marque a caixa para confirmar.'; return; }
    const bt = m.querySelector('button[type=submit]'); bt.disabled = true; msg.textContent = 'Excluindo…';
    const r = await api({ acao: 'excluir', nick: s.nick, codigo });
    if (!r.excluida) { bt.disabled = false; msg.textContent = r.erro || 'Não deu certo. Tente de novo.'; return; }
    try { Object.keys(localStorage).forEach((k) => { if (k.indexOf('pg_') === 0 && k.indexOf('pg_a_') !== 0) localStorage.removeItem(k); }); } catch (e) { /* sem armazenamento */ }
    m.querySelector('.caixa').innerHTML = '<h2>Conta excluída</h2><p>Seus dados foram apagados.</p><button type="button" id="ex-fim">Voltar ao início</button>';
    $('#ex-fim').onclick = () => { location.href = './'; }; $('#ex-fim').focus();
    m.querySelector('.fundo-modal').onclick = () => { location.href = './'; }; m.onkeydown = null;
  };
}

function abreTrocaSenha() {
  const s = sessao.get();
  if (!s) return;
  const { m, fecha } = janela(`<form class="caixa" id="f-senha" novalidate role="dialog" aria-modal="true" aria-labelledby="ts-tit">
    <button type="button" class="fechar" aria-label="Fechar">×</button>
    <h2 id="ts-tit">Trocar senha</h2>
    <label>Senha atual <input id="ts-atual" type="password" maxlength="20" autocomplete="current-password" required></label>
    <label>Nova senha <input id="ts-nova" type="password" maxlength="20" autocomplete="new-password" required></label>
    <label>Repita a nova senha <input id="ts-nova2" type="password" maxlength="20" autocomplete="new-password" required></label>
    <label class="ver-senha"><input type="checkbox" data-mostra="#ts-atual,#ts-nova,#ts-nova2"> Mostrar senhas</label>
    <span class="msg" role="status" aria-live="polite"></span>
    <button type="submit">Trocar senha</button></form>`);
  $('#ts-atual').focus();
  const msg = m.querySelector('.msg');
  $('#f-senha').onsubmit = async (ev) => {
    ev.preventDefault();
    const atual = $('#ts-atual').value.trim(), nova = $('#ts-nova').value.trim();
    msg.className = 'msg';
    if (!atual) { msg.textContent = 'Digite a senha atual.'; return; }
    if (nova.length < 4) { msg.textContent = 'Nova senha: pelo menos 4 caracteres.'; return; }
    if (nova !== $('#ts-nova2').value.trim()) { msg.textContent = 'As duas novas senhas não são iguais.'; return; }
    if (nova === atual) { msg.textContent = 'A nova senha precisa ser diferente da atual.'; return; }
    const bt = m.querySelector('button[type=submit]'); bt.disabled = true; msg.textContent = 'Trocando…';
    const r = await api({ acao: 'senha', nick: s.nick, codigo: atual, nova });
    bt.disabled = false;
    if (!r.ok) { msg.textContent = r.erro || 'Não deu certo.'; return; }
    const s2 = sessao.get(); s2.codigo = nova; sessao.set(s2);
    msg.className = 'msg ok'; msg.textContent = '✔ Senha trocada!';
    bt.textContent = 'Fechar'; bt.onclick = (e) => { e.preventDefault(); fecha(); };
  };
}

/** "Esqueci a senha": a planilha manda uma senha nova para o e-mail do cadastro. */
function abreEsqueci() {
  janela(`<form class="caixa" id="f-esq" novalidate role="dialog" aria-modal="true" aria-label="Esqueci a senha">
    <button type="button" class="fechar" aria-label="Fechar">×</button>
    <h2>Esqueci a senha</h2>
    <p class="troca">Digite o seu nick e o e-mail do cadastro. A senha nova chega no seu e-mail.</p>
    <label>Nick <input id="e-nick" maxlength="20" autocomplete="username" required></label>
    <label>E-mail do cadastro <input id="e-email" type="email" maxlength="80" autocomplete="email" required></label>
    <button id="e-ok" type="submit">Receber senha nova</button>
    <small id="e-msg" class="msg" role="status" aria-live="polite"></small>
    <p class="troca">Lembrou? <a href="#" id="e-volta">Entrar</a></p>
  </form>`);
  $('#e-volta').onclick = (ev) => { ev.preventDefault(); abreModal('entrar'); };
  $('#e-nick').focus();
  $('#f-esq').onsubmit = async (ev) => {
    ev.preventDefault();
    const msg = $('#e-msg'), nick = $('#e-nick').value.trim(), email = $('#e-email').value.trim();
    msg.className = 'msg';
    if (!nick) { msg.textContent = 'Informe o nick.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = 'E-mail precisa ter @ (ex.: nome@email.com).'; return; }
    $('#e-ok').disabled = true; msg.textContent = 'Enviando…';
    const r = await api({ acao: 'esqueci', nick, email });
    if (!r.enviado) { $('#e-ok').disabled = false; msg.textContent = r.erro || 'Ainda não disponível. Tente mais tarde.'; return; }
    msg.className = 'msg ok'; msg.textContent = 'Se o nick e o e-mail estiverem certos, a senha nova chega em alguns minutos. Olhe também a caixa de spam.';
  };
}

function abreModal(modo) {
  const cad = modo === 'cadastro';
  const { fecha } = janela(`<form class="caixa" id="f-conta" novalidate role="dialog" aria-modal="true" aria-labelledby="c-tit">
    <button type="button" class="fechar" aria-label="Fechar">×</button>
    <h2 id="c-tit">${cad ? 'Criar conta grátis' : 'Entrar'}</h2>
    <label>Nick <input id="c-nick" maxlength="20" autocomplete="username" required></label>
    <label>Senha <input id="c-cod" type="password" maxlength="20" autocomplete="${cad ? 'new-password' : 'current-password'}" required></label>
    <label class="ver-senha"><input type="checkbox" data-mostra="#c-cod"> Mostrar senha</label>
    ${cad ? `
    <label>Nome completo <input id="c-nome" maxlength="80" autocomplete="name" required></label>
    <label>Telefone com DDD <input id="c-tel" maxlength="15" inputmode="numeric" autocomplete="tel" placeholder="(11)912.345.678" required></label>
    <label>E-mail <input id="c-email" type="email" maxlength="80" autocomplete="email" required></label>
    <div class="linha2" id="c-linha-cep" hidden>
      <label>CEP <input id="c-cep" maxlength="10" inputmode="numeric" autocomplete="postal-code" placeholder="000.00-000" required></label>
      <label>Número <input id="c-num" maxlength="6" inputmode="numeric" required></label>
    </div>
    <span id="c-end" class="end"></span>
    <label class="aceite"><input type="checkbox" id="c-aceite"> Li e aceito a <a href="privacidade.html" target="_blank">Política de Privacidade</a></label>` : ''}
    <button id="c-ok" type="submit">${cad ? 'Criar conta' : 'Entrar'}</button>
    <span id="c-msg" role="status" aria-live="polite"></span>
    ${cad ? '' : '<p class="troca"><a href="#" id="c-esqueci">Esqueci a senha</a></p>'}
    <p class="troca">${cad ? 'Já tem conta? <a href="#" id="c-troca">Entrar</a>' : 'Novo por aqui? <a href="#" id="c-troca">Criar conta</a>'}</p>
  </form>`);
  if (cad) {
    // CEP e número saíram do cadastro. Só aparecem enquanto o Apps Script publicado for anterior ao 0009, que ainda os exige.
    api({ acao: 'versao' }).then((r) => {
      const l = $('#c-linha-cep');
      if (l && r.versaoPlanilha && Number(r.versaoPlanilha) < 9) l.hidden = false;
    });
    mascara($('#c-tel'), fmtTel); mascara($('#c-cep'), fmtCep); mascara($('#c-num'), soDigitos);
    $('#c-cep').addEventListener('input', async () => {
      const cep = soDigitos($('#c-cep').value), out = $('#c-end');
      if (cep.length !== 8) { out.textContent = ''; return; }
      out.textContent = 'Buscando endereço…';
      try {
        const j = await (await fetch(`https://viacep.com.br/ws/${cep}/json/`)).json();
        out.textContent = j.erro ? 'CEP não encontrado.' : [j.logradouro, j.bairro, `${j.localidade} - ${j.uf}`].filter(Boolean).join(', ');
      } catch (e) { out.textContent = ''; }
    });
  }
  if (!cad) $('#c-esqueci').onclick = (ev) => { ev.preventDefault(); abreEsqueci(); };
  $('#c-troca').onclick = (ev) => { ev.preventDefault(); abreModal(cad ? 'entrar' : 'cadastro'); };
  $('#c-nick').focus();
  $('#f-conta').onsubmit = async (ev) => {
    ev.preventDefault();
    const msg = $('#c-msg');
    const d = { acao: 'login', nick: $('#c-nick').value.trim(), codigo: $('#c-cod').value.trim() };
    if (cad && !/^[A-Za-z0-9_]{3,20}$/.test(d.nick)) { msg.textContent = 'Nick: 3 a 20 letras, números ou _.'; return; }
    if (!d.nick) { msg.textContent = 'Informe o nick.'; return; }
    if (d.codigo.length < 4) { msg.textContent = 'Senha: pelo menos 4 caracteres.'; return; }
    if (cad) {
      Object.assign(d, { cadastro: true, nome: $('#c-nome').value.trim(), telefone: $('#c-tel').value, email: $('#c-email').value.trim(),
        aceite: $('#c-aceite').checked });
      const pedeCep = !$('#c-linha-cep').hidden;
      if (pedeCep) Object.assign(d, { cep: $('#c-cep').value, numero: $('#c-num').value.trim() });
      if (d.nome.split(/\s+/).length < 2) { msg.textContent = 'Informe nome e sobrenome.'; return; }
      if (!/^\(\d{2}\)\d{3}\.\d{3}\.\d{3}$/.test(d.telefone)) { msg.textContent = 'Telefone no formato (xx)xxx.xxx.xxx.'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) { msg.textContent = 'E-mail precisa ter @ (ex.: nome@email.com).'; return; }
      if (pedeCep && !/^\d{3}\.\d{2}-\d{3}$/.test(d.cep)) { msg.textContent = 'CEP no formato xxx.xx-xxx.'; return; }
      if (pedeCep && !/^\d+$/.test(d.numero)) { msg.textContent = 'Informe o número do endereço (só números).'; return; }
      if (!d.aceite) { msg.textContent = 'Marque o aceite da Política de Privacidade.'; return; }
    }
    $('#c-ok').disabled = true; msg.textContent = cad ? 'Criando conta…' : 'Entrando…';
    const r = await api(d);
    $('#c-ok').disabled = false;
    if (!r.ok) {
      if (cad && /^CEP/.test(r.erro || '')) $('#c-linha-cep').hidden = false; // script antigo ainda no ar
      msg.textContent = r.erro || 'Não deu certo.'; return;
    }
    sessao.set({ nick: d.nick, codigo: d.codigo, perfil: r.perfil });
    ls.set('cursosRemoto', r.cursos || '');
    fecha();
    location.reload();
  };
}

// ====== INÍCIO DE TODA PÁGINA ======
montaTopo();
montaRodape();
montaLogin();
document.querySelectorAll('[data-cadastro]').forEach((b) => { b.onclick = () => abreModal('cadastro'); });
document.querySelectorAll('[data-entrar]').forEach((b) => { b.onclick = () => abreModal('entrar'); });
