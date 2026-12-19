/* Paizão Gamer — Analisar foto (IA Gemini via planilha) */
{
const s = sessao.get();
const area = $('#ft');
const MAX = 1280; // lado maior da foto enviada (px)
let foto64 = '';

function aviso(html) { area.innerHTML = html; }


const logado = () => !!(s && !s.como);
function convite(txt) {
  return `<div class="note"><p style="margin:0 0 10px">${txt}</p><button type="button" data-cad>Criar conta grátis</button> <button type="button" class="ghost" data-ent>Entrar</button></div>`;
}
function ligaConvite(el) {
  el.querySelectorAll('[data-cad]').forEach((b) => { b.onclick = () => abreModal('cadastro'); });
  el.querySelectorAll('[data-ent]').forEach((b) => { b.onclick = () => abreModal('entrar'); });
}
function monta() {
  area.innerHTML = (logado() ? '' : `<div id="ft-aviso">${ls.get('fotoGratis', false)
    ? convite('Você já usou a análise grátis sem conta neste aparelho. Com uma conta grátis você analisa 5 fotos por dia.')
    : '<p class="note">Sem conta você tem <b>1 análise grátis</b>. Com conta grátis são <b>5 por dia</b>.</p>'}</div>`) + `<form id="f-foto" class="ft" novalidate>
   <div class="ft-in">
    <label class="ft-drop" id="ft-drop" for="ft-arq"><input type="file" id="ft-arq" accept="image/*"><img id="ft-prev" alt="" hidden><span id="ft-txt"><b>Toque para tirar ou escolher a foto</b><small>Foto bem perto do defeito, com boa luz</small></span></label>
    <div class="row2"><div><label for="ft-mod">Impressora (modelo)</label><input id="ft-mod" maxlength="60" placeholder="Ex.: Ender 3 V2, Bambu A1"></div>
    <div><label for="ft-fil">Filamento</label><select id="ft-fil"><option value="">Não sei</option><option>PLA</option><option>PETG</option><option>ABS</option><option>ASA</option><option>TPU</option><option>PC</option><option>Nylon / PA-CF</option><option>Resina</option></select></div></div>
    <div><label for="ft-nota">O que está acontecendo? (opcional)</label><input id="ft-nota" maxlength="300" placeholder="Ex.: soltou da mesa no meio da impressão"></div>
    <button type="submit" id="ft-ok">Analisar foto</button>
    <span class="msg" id="ft-msg" role="status" aria-live="polite"></span>
   </div>
  </form>
  <section id="ft-res" aria-live="polite"></section>`;
  try { const m = ls.get('ftModelo', ''); if (m) $('#ft-mod').value = m; } catch (e) { /* nada */ }
  $('#ft-arq').onchange = () => { const f = $('#ft-arq').files[0]; if (f) prepara(f); };
  $('#f-foto').onsubmit = envia;
  ligaConvite(area);
}

function prepara(arquivo) {
  const msg = $('#ft-msg'); msg.className = 'msg'; msg.textContent = 'Preparando foto…';
  const url = URL.createObjectURL(arquivo), img = new Image();
  img.onload = () => {
    const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/jpeg', 0.82);
    foto64 = dataUrl.split(',')[1];
    $('#ft-prev').src = dataUrl; $('#ft-prev').hidden = false; $('#ft-txt').hidden = true;
    URL.revokeObjectURL(url);
    msg.textContent = '';
  };
  img.onerror = () => { msg.textContent = 'Não consegui abrir essa imagem. Tente uma foto JPG ou PNG.'; };
  img.src = url;
}

async function envia(ev) {
  ev.preventDefault();
  const msg = $('#ft-msg'); msg.className = 'msg';
  if (!foto64) { msg.textContent = 'Escolha uma foto primeiro.'; return; }
  if (!logado() && ls.get('fotoGratis', false)) {
    $('#ft-res').innerHTML = convite('Você já usou a análise grátis sem conta neste aparelho. Crie uma conta grátis para analisar 5 fotos por dia.');
    ligaConvite($('#ft-res')); msg.textContent = ''; return;
  }
  const modelo = $('#ft-mod').value.trim();
  ls.set('ftModelo', modelo);
  $('#ft-ok').disabled = true; msg.textContent = 'Analisando… pode levar até 1 minuto.';
  $('#ft-res').innerHTML = '';
  const quem = s && !s.como ? { nick: s.nick, codigo: s.codigo } : {};
  const r = await api(Object.assign({ acao: 'foto', img: foto64, modelo, filamento: $('#ft-fil').value, nota: $('#ft-nota').value.trim() }, quem));
  $('#ft-ok').disabled = false;
  if (!r.ok) {
    msg.textContent = r.erro || 'Não deu certo.';
    if (r.semIa || /IA não/.test(r.erro || '')) $('#ft-res').innerHTML = '<p class="note">Enquanto isso, use o <a href="ferramentas.html#defeito">diagnóstico de defeitos</a>: escolha o problema e veja o que fazer.</p>';
    return;
  }
  if (r.semConta) ls.set('fotoGratis', true);
  msg.className = 'msg ok'; msg.textContent = r.restantes == null ? '✔ Pronto.' : r.semConta ? '✔ Pronto. Essa foi sua análise grátis sem conta.' : `✔ Pronto. Restam ${r.restantes} análises hoje.`;
  mostra(r);
  if (r.semConta) { const d = document.createElement('div'); d.innerHTML = convite('Gostou? Crie uma conta grátis para analisar 5 fotos por dia.'); $('#ft-res').appendChild(d); ligaConvite(d); }
}

function mostra(r) {
  const a = r.analise || {};
  const defeitos = Array.isArray(a.defeitos) ? a.defeitos : [];
  const cor = (c) => (/alta/i.test(c) ? 'alta' : /baixa/i.test(c) ? 'baixa' : 'media');
  let html = `<h2>${a.e_impressao_3d === false ? 'Não deu para avaliar' : 'O que a análise encontrou'}</h2><p class="lead">${esc(a.resumo || '')}</p>`;
  html += defeitos.map((d, i) => `<article class="ft-def">
    <div class="ft-cab"><h3>${i + 1}. ${esc(d.nome)}</h3><span class="selo ${cor(d.certeza)}">Certeza ${esc(String(d.certeza || '').toLowerCase())}</span></div>
    ${d.o_que_vejo ? `<p>${esc(d.o_que_vejo)}</p>` : ''}
    ${Array.isArray(d.causas) && d.causas.length ? `<h4>Por que acontece</h4><ul>${d.causas.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
    ${Array.isArray(d.solucoes) && d.solucoes.length ? `<h4>Como resolver, nesta ordem</h4><ol class="steps">${d.solucoes.map((x) => `<li>${esc(x.passo)}${x.onde ? `<small>Onde: ${esc(x.onde)}</small>` : ''}</li>`).join('')}</ol>` : ''}
  </article>`).join('');
  if (a.dica_final) html += `<div class="note">${esc(a.dica_final)}</div>`;
  if (Array.isArray(r.base) && /^https:\/\//.test(r.base[1])) html += `<p>Guia oficial${r.baseGeral ? ' (vale para qualquer impressora)' : ' da sua marca'}: <a href="${esc(r.base[1])}" target="_blank" rel="noopener">${esc(r.base[0])}</a></p>`;
  html += '<p class="aviso-ia">Análise feita por inteligência artificial (Google Gemini). Pode errar: confira antes de mexer em peças da impressora.</p>';
  $('#ft-res').innerHTML = html;
  $('#ft-res').scrollIntoView({ block: 'start' });
}

monta();
}
