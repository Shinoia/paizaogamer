/* Ajuda Paizão — Erro: analisar foto (IA Gemini pela planilha, ou direto com a chave da própria pessoa) */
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
/* chave própria do Gemini: fica só neste navegador */
const minhaChave = () => String(ls.get('minhaChave', '') || '');
const MODELOS = ['gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-2.5-flash'];
const BASES = {
  bambu: ['Bambu Lab Wiki: problemas de qualidade', 'https://wiki.bambulab.com/en/knowledge-sharing/common-print-quality-problem'],
  prusa: ['Prusa: solução de problemas de impressão', 'https://help.prusa3d.com/category/print-quality-troubleshooting_225'],
  creality: ['Creality Wiki', 'https://wiki.creality.com/en'],
  elegoo: ['ELEGOO Wiki: base de conhecimento', 'https://wiki.elegoo.com/en/knowledge-base'],
  anycubic: ['Anycubic Wiki', 'https://wiki.anycubic.com/en']
};
function marca(modelo) {
  const m = String(modelo || '').toLowerCase();
  if (/bambu|\b(a1|p1[ps]|x1|h2[ds]|p2s)\b/.test(m)) return 'bambu';
  if (/prusa|\bmk[34]|core ?one|mini\+?/.test(m)) return 'prusa';
  if (/creality|ender|\bk[12]\b|k1c|k1 max|k2 plus|cr-?10/.test(m)) return 'creality';
  if (/elegoo|neptune|centauri/.test(m)) return 'elegoo';
  if (/anycubic|kobra|vyper/.test(m)) return 'anycubic';
  return '';
}
async function analisaDireto(img, modelo, fil, nota) {
  const prompt = [
    'Você é técnico experiente em impressão 3D FDM e resina, e conhece os manuais e guias oficiais de solução de problemas',
    'dos fabricantes (Bambu Lab, Prusa, Creality, Elegoo, Anycubic, Sovol, Flashforge, QIDI, Artillery, Voron e outros).',
    'Analise a foto da peça impressa ou da impressora e identifique os defeitos visíveis.',
    'Impressora: ' + (modelo || 'não informada') + '. Filamento: ' + (fil || 'não informado') + '. Observação do usuário: ' + (nota || 'nenhuma') + '.',
    'Regras: escreva em português do Brasil simples, para leigos, com acentuação correta (ç, ã, é, ó etc.). Liste no máximo 3 defeitos, do mais provável ao menos provável.',
    'Para cada solução, diga onde mexer (na impressora ou no fatiador, com o nome da opção) e valores típicos quando fizer sentido.',
    'Se souber a orientação específica do fabricante para essa impressora, use-a. Não invente códigos de erro nem peças.',
    'Se a foto não mostrar uma impressão 3D ou estiver ruim demais para avaliar, marque e_impressao_3d como false e explique em resumo.',
    'Certeza: alta, média ou baixa.'
  ].join(' ');
  const schema = { type: 'OBJECT', properties: {
    e_impressao_3d: { type: 'BOOLEAN' }, resumo: { type: 'STRING' },
    defeitos: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
      nome: { type: 'STRING' }, certeza: { type: 'STRING' }, o_que_vejo: { type: 'STRING' },
      causas: { type: 'ARRAY', items: { type: 'STRING' } },
      solucoes: { type: 'ARRAY', items: { type: 'OBJECT', properties: { passo: { type: 'STRING' }, onde: { type: 'STRING' } }, required: ['passo'] } }
    }, required: ['nome', 'certeza', 'causas', 'solucoes'] } },
    dica_final: { type: 'STRING' }
  }, required: ['e_impressao_3d', 'resumo', 'defeitos'] };
  const corpo = { contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: img } }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.2 } };
  let ultimo = '';
  for (const m of MODELOS) {
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': minhaChave() }, body: JSON.stringify(corpo) });
      if (r.status === 400 || r.status === 401 || r.status === 403) {
        const j = await r.json().catch(() => ({}));
        const t = JSON.stringify(j);
        if (/API_KEY_INVALID|API key not valid|PERMISSION_DENIED|unregistered callers/i.test(t)) return { ok: false, erro: 'Sua chave do Gemini não funcionou. Confira se copiou inteira ou apague e use o limite do site.' };
        ultimo = 'IA respondeu ' + r.status; continue;
      }
      if (r.status === 429) return { ok: false, erro: 'Sua chave do Gemini chegou no limite do Google por agora. Espere alguns minutos.' };
      if (!r.ok) { ultimo = 'IA respondeu ' + r.status; continue; }
      const j = await r.json();
      const txt = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
      const mk = marca(modelo);
      return { ok: true, analise: JSON.parse(txt), base: mk ? BASES[mk] : BASES.prusa, baseGeral: !mk, restantes: null, chavePropria: true };
    } catch (err) { ultimo = err.message; }
  }
  return { ok: false, erro: 'A IA não conseguiu analisar agora (' + ultimo + '). Tente de novo em alguns minutos.' };
}
function painelChave() {
  const tem = !!minhaChave();
  return `<details class="ft-chave"${tem ? ' open' : ''}><summary>${tem ? '✔ Usando a sua chave do Gemini: sem limite' : 'Quer analisar sem limite? Use a sua própria chave do Gemini (grátis)'}</summary>
   ${tem ? `<p>As fotos vão direto do seu aparelho para o Google, usando a sua chave. A chave fica guardada só neste navegador.</p><button type="button" class="ghost" id="ch-apaga">Apagar minha chave</button>`
   : `<ol class="steps"><li>Abra o Google AI Studio (aistudio.google.com) e entre com a sua conta Google.</li><li>Clique em <b>Get API key</b> e depois em <b>Create API key</b>.</li><li>Copie a chave e cole aqui embaixo.</li></ol>
   <p class="note">A chave fica guardada só neste navegador e é usada só para analisar as suas fotos. Não use em computador emprestado. Na conta grátis do Google não há cobrança: quando a cota acaba, ele só pede para esperar.</p>
   <div class="row2"><div><label for="ch-val">Sua chave do Gemini</label><input id="ch-val" type="password" autocomplete="off" spellcheck="false" placeholder="Cole a chave aqui"></div>
   <div style="align-self:end"><button type="button" id="ch-salva">Salvar chave</button></div></div><span class="msg" id="ch-msg" role="status"></span>`}
  </details>`;
}
function ligaChave() {
  const sv = $('#ch-salva'), ap = $('#ch-apaga');
  if (sv) sv.onclick = () => { const v = $('#ch-val').value.trim(); if (v.length < 20 || /\s/.test(v)) { $('#ch-msg').textContent = 'Essa chave parece incompleta. Copie de novo.'; return; } ls.set('minhaChave', v); monta(); };
  if (ap) ap.onclick = () => { ls.set('minhaChave', ''); monta(); };
}
function monta() {
  const propria = !!minhaChave();
  area.innerHTML = (logado() || propria ? '' : `<div id="ft-aviso">${ls.get('fotoGratis', false)
    ? convite('Você já usou a análise grátis sem conta neste aparelho. Com uma conta grátis você analisa 2 fotos por dia.')
    : '<p class="note">Sem conta você tem <b>1 análise grátis</b>. Com conta grátis são <b>2 por dia</b>. Com a sua própria chave do Gemini, <b>sem limite</b>.</p>'}</div>`) + painelChave() + `<form id="f-foto" class="ft" novalidate>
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
  ligaChave();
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
  const propria = !!minhaChave();
  if (!propria && !logado() && ls.get('fotoGratis', false)) {
    $('#ft-res').innerHTML = convite('Você já usou a análise grátis sem conta neste aparelho. Crie uma conta grátis para analisar 2 fotos por dia, ou use a sua própria chave do Gemini.');
    ligaConvite($('#ft-res')); msg.textContent = ''; return;
  }
  const modelo = $('#ft-mod').value.trim();
  ls.set('ftModelo', modelo);
  $('#ft-ok').disabled = true; msg.textContent = 'Analisando… pode levar até 1 minuto.';
  $('#ft-res').innerHTML = '';
  const quem = s && !s.como ? { nick: s.nick, codigo: s.codigo } : {};
  const r = propria ? await analisaDireto(foto64, modelo, $('#ft-fil').value, $('#ft-nota').value.trim())
    : await api(Object.assign({ acao: 'foto', img: foto64, modelo, filamento: $('#ft-fil').value, nota: $('#ft-nota').value.trim() }, quem));
  $('#ft-ok').disabled = false;
  if (!r.ok) {
    msg.textContent = r.erro || 'Não deu certo.';
    if (r.semIa || /IA não/.test(r.erro || '')) $('#ft-res').innerHTML = '<p class="note">Enquanto isso, use o <a href="ferramentas.html#defeito">diagnóstico de defeitos</a>: escolha o problema e veja o que fazer.</p>';
    return;
  }
  if (r.semConta) ls.set('fotoGratis', true);
  msg.className = 'msg ok'; msg.textContent = r.chavePropria ? '✔ Pronto (usando a sua chave).' : r.restantes == null ? '✔ Pronto.' : r.semConta ? '✔ Pronto. Essa foi sua análise grátis sem conta.' : `✔ Pronto. Restam ${r.restantes} análises hoje.`;
  mostra(r);
  if (r.semConta) { const d = document.createElement('div'); d.innerHTML = convite('Gostou? Crie uma conta grátis para analisar 2 fotos por dia.'); $('#ft-res').appendChild(d); ligaConvite(d); }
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
  html += `<p class="aviso-ia">Análise feita por inteligência artificial (Google Gemini)${r.chavePropria ? ', com a sua chave' : ''}. Pode errar: confira antes de mexer em peças da impressora.</p>`;
  $('#ft-res').innerHTML = html;
  $('#ft-res').scrollIntoView({ block: 'start' });
}

monta();
}
