/**
 * Ajuda Paizão — Apps Script da planilha
 * Menu EXECUTAR: só a função "executar" (as outras terminam com _).
 * doGet/doPost precisam ter esse nome para o app da web funcionar.
 *
 * O site usa a planilha para:
 *   - login e cadastro (aba KEY, usuários do site abaixo da linha 20)
 *   - trocar senha
 *   - guardar as aulas concluídas nos cursos (aba CURSOS)
 *   - painel do site (admin.html) para ADMIN e SUPREME
 *   - analisar foto de impressão com a IA Gemini (com ou sem conta) (chave em Propriedades do script: GEMINI_KEY)
 */
const VERSAO_PLANILHA = '0013';
const VERSAO_SITE = '0037';
const CAB_KEY = ['Usuário', 'Senha/Código', 'Perfil', 'Celular', 'Criado em', 'LIBERADO', 'Nome', 'E-mail', 'Cidade', 'UF', 'Último acesso', 'Fotos hoje'];
const LINHA_USUARIOS_KEY = 21; // usuários do site começam abaixo da linha 20
const CAB_CURSOS = ['Nick', 'Aulas feitas', 'Total', '%', 'Lista', 'Último acesso'];
const CAB_CONTATO = ['Data/hora', 'Nome', 'E-mail', 'Telefone', 'Nick', 'Mensagem'];
const CAB_FOTOS = ['Data/hora', 'Nick', 'Impressora', 'Filamento', 'Defeito encontrado', 'Certeza'];
const LIMITE_FOTOS = 2; // análises por dia para USER (ADMIN e SUPREME sem limite)
const LIMITE_FOTOS_SEM_LOGIN = 30; // trava geral: o site dá 1 análise por aparelho sem conta, e no máximo 30 por dia somando todos
// tenta na ordem; se um não existir ou estiver sem cota, passa para o próximo
const MODELOS_IA = ['gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-2.5-flash'];
const BASES_MARCA = {
  bambu: ['Bambu Lab Wiki: problemas de qualidade', 'https://wiki.bambulab.com/en/knowledge-sharing/common-print-quality-problem'],
  prusa: ['Prusa: solução de problemas de impressão', 'https://help.prusa3d.com/category/print-quality-troubleshooting_225'],
  creality: ['Creality Wiki', 'https://wiki.creality.com/en'],
  elegoo: ['ELEGOO Wiki: base de conhecimento', 'https://wiki.elegoo.com/en/knowledge-base'],
  anycubic: ['Anycubic Wiki', 'https://wiki.anycubic.com/en']
};
const TAM_TEXTO = 10, TAM_CAB = 13; // cabeçalho 3 tamanhos maior
const COR_CAB = '#0b0b0b', COR_CAB_TXT = '#b8f5d0';

const MANUAL = [
  ['Guia', 'Procure um defeito, impressora ou material e veja causas, números e cuidados.'],
  ['Excluir conta', 'Logado, a pessoa confirma com a senha. Apaga cadastro, aulas, fotos analisadas e mensagens.'],
  ['Executar', 'No Apps Script, escolha executar e clique em Executar para criar ou arrumar as abas.'],
  ['Publicar', 'Implantar, Nova implantação, App da web, acesso Qualquer pessoa; copie a URL terminada em exec.'],
  ['Nova versão', 'Depois de mudar o código: Implantar, Gerenciar implantações, editar, Nova versão, Implantar.'],
  ['URL no site', 'Cole a URL do app da web na linha API_URL do arquivo app.js do GitHub.'],
  ['LOG', 'Cada alteração do site e da planilha fica registrada aqui, a mais nova no topo.'],
  ['KEY', 'Linhas 2 e 3: TÉCNICA e shino. Contas criadas no site entram abaixo da linha 20.'],
  ['Perfil', 'SUPREME tem acesso total; ADMIN administra; USER é a conta comum criada pelo site.'],
  ['LIBERADO', 'Coluna reservada para liberar conteúdo extra no futuro; marque com X.'],
  ['Senha', 'Fica embaralhada entre ##. Para trocar, digite outra na coluna B; ela se embaralha sozinha.'],
  ['Esqueci a senha', 'O usuário informa nick e e-mail e recebe senha nova. São 3 pedidos em 6 horas.'],
  ['CONTATO', 'Mensagens da janela Contato, a mais nova no topo. Você também recebe em contato@estudaevai.com.br.'],
  ['RESEND_KEY', 'Chave do envio de e-mail (Resend). Fica em Configurações do projeto, Propriedades do script.'],
  ['Endereço', 'O cadastro não pede mais CEP nem número. Só contas antigas têm endereço.'],
  ['CURSOS', 'Mostra quantas aulas cada usuário concluiu; atualiza sozinha quando ele marca uma aula.'],
  ['Versão', 'O rodapé do site mostra Si v (site) e Pla v (planilha).'],
  ['Painel', 'ADMIN e SUPREME veem o link Painel no topo do site depois de entrar.'],
  ['ADMIN', 'No painel vê contas, busca por nick ou telefone e vê o progresso nos cursos.'],
  ['SUPREME', 'Também marca LIBERADO, troca perfil, zera senha, exclui conta e usa Ver como.'],
  ['Zerar senha', 'Gera senha nova de 6 números; passe ao usuário para ele trocar depois.'],
  ['Ver como', 'Abre o site como outro usuário, só para olhar, sem gravar nada.'],
  ['Foto IA', 'Qualquer visitante envia foto da peça; a IA Gemini aponta o defeito e a solução.'],
  ['GEMINI_KEY', 'Configurações do projeto, Propriedades do script: nome GEMINI_KEY, valor a chave do AI Studio.'],
  ['Limite', 'Sem conta: 1 por aparelho. Conta: 2 por dia. Com chave própria do Gemini: sem limite.'],
  ['Chave própria', 'Na página Erro a pessoa pode colar a chave Gemini dela; fica só no navegador.'],
  ['FOTOS', 'Registra cada análise: quem, impressora, filamento e defeito. A foto não é guardada.'],
  ['Caixas', 'Corte laser: 11 modelos (SVG/DXF). Caixa 3D: 3 modelos (STL). Abrem numa galeria.'],
  ['Abrir arquivo', 'Abrir arquivo salvo: carrega as medidas de um SVG, DXF ou STL feito no site.'],
  ['Divisões 3D', 'Na caixa 3D personalizada, clique num espaço da prévia para dividir, redimensionar ou juntar.'],
  ['Junção em T', 'Só na caixa básica: parafuso M3 com porca; peças precisam ter 25 mm ou mais.'],
];

/** Única função do menu EXECUTAR: cria ou arruma as abas. */
function executar() {
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL); // pede as permissões que faltarem (a de e-mail é nova)
  const ss = SpreadsheetApp.getActive();
  const nova = !ss.getSheetByName('LOG');
  criaLog_(ss); criaManual_(ss); const colKey = colunasKey_(criaKey_(ss)); abaCursos_(ss); abaFotos_(ss); abaContato_(ss);
  const trava = LockService.getScriptLock(); trava.waitLock(20000);
  try { fechaTodas_(criaKey_(ss), colKey['Senha/Código']); } finally { trava.releaseLock(); }
  const p1 = ss.getSheetByName('Página1') || ss.getSheetByName('Sheet1');
  if (p1 && ss.getSheets().length > 1 && p1.getLastRow() === 0) ss.deleteSheet(p1);
  formataTudo_(ss);
  if (nova) {
    log_(ss, 'Pedido', 'Site 3D com assistente, cursos, ferramentas e login');
    log_(ss, 'Criado', 'Páginas separadas e login igual Bateu Gabarito');
    log_(ss, 'Planilha', 'Criadas abas LOG, MANUAL, KEY e CURSOS');
  }
  const temChave = !!PropertiesService.getScriptProperties().getProperty('GEMINI_KEY');
  const msg = 'Abas prontas.' + (temChave ? ' Chave da IA OK.' : ' Falta a chave GEMINI_KEY para analisar fotos.') + ' ' + testaEmail_() + ' Versão ' + VERSAO_SITE + '-' + VERSAO_PLANILHA;
  ss.toast(msg, 'Ajuda Paizão', 10);
  Logger.log(msg);
}

// ================= APP DA WEB =================
function doGet(e) {
  return resposta_(trata_((e && e.parameter) || {}));
}

function doPost(e) {
  let dados = {};
  try { dados = JSON.parse(e.postData.contents); } catch (err) { return resposta_({ ok: false, erro: 'Pedido inválido.' }); }
  return resposta_(trata_(dados));
}

function trata_(d) {
  try {
    const ss = SpreadsheetApp.getActive();
    let r;
    if (d.acao === 'login') r = comTrava_(function () { return login_(ss, d); });
    else if (d.acao === 'senha') r = comTrava_(function () { return trocaSenha_(ss, d); });
    else if (d.acao === 'excluir') r = comTrava_(function () { return excluir_(ss, d); });
    else if (d.acao === 'esqueci') r = comTrava_(function () { return esqueci_(ss, d); });
    else if (d.acao === 'cursos') r = comTrava_(function () { return salvaCursos_(ss, d); });
    else if (d.acao === 'admin') r = comTrava_(function () { return admin_(ss, d); });
    else if (d.acao === 'contato') r = comTrava_(function () { return contato_(ss, d); });
    else if (d.acao === 'foto') r = foto_(ss, d);
    else r = { ok: true };
    r.versaoPlanilha = VERSAO_PLANILHA;
    return r;
  } catch (err) {
    return { ok: false, erro: 'Erro na planilha: ' + err.message, versaoPlanilha: VERSAO_PLANILHA };
  }
}

function comTrava_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function resposta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ================= USUÁRIOS (aba KEY) =================
function criaKey_(ss) {
  let sh = ss.getSheetByName('KEY');
  if (sh) return sh;
  sh = ss.insertSheet('KEY', 2);
  estilo_(sh.getRange(1, 1, 1, CAB_KEY.length).setValues([CAB_KEY]), true);
  sh.getRange(2, 1, 2, 3).setValues([['TÉCNICA', '', 'SUPREME'], ['shino', '', 'ADMIN']]);
  sh.getRange(LINHA_USUARIOS_KEY - 1, 1).setValue('— usuários do site abaixo —').setFontColor('#6b7280');
  sh.getRange('A:N').setNumberFormat('@');
  sh.setFrozenRows(1);
  return sh;
}

function colunasKey_(sh) {
  const ult = Math.max(sh.getLastColumn(), 1);
  let cab = sh.getRange(1, 1, 1, ult).getValues()[0].map(String);
  const faltam = CAB_KEY.filter(function (c) { return cab.indexOf(c) < 0; });
  if (faltam.length) {
    estilo_(sh.getRange(1, cab.length + 1, 1, faltam.length).setValues([faltam]), true);
    cab = cab.concat(faltam);
  }
  const m = {};
  cab.forEach(function (c, i) { if (c) m[c] = i + 1; });
  return m;
}

function acharUsuario_(ss, nick) {
  const sh = criaKey_(ss), col = colunasKey_(sh), n = sh.getLastRow();
  if (n < 2 || !nick) return null;
  const vals = sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues();
  for (let i = 0; i < vals.length; i++) {
    if (String(vals[i][col['Usuário'] - 1]) === nick) {
      const l = vals[i];
      const pega = function (c) { const v = l[col[c] - 1]; return v == null ? '' : String(v); };
      return { linha: i + 2, sh: sh, col: col, nick: nick, codigo: pega('Senha/Código').trim(), email: pega('E-mail'), perfil: (pega('Perfil') || 'USER').toUpperCase(),
        liberado: pega('LIBERADO').trim().toUpperCase() === 'X' };
    }
  }
  return null;
}

function usuarioPorTel_(ss, tel) {
  const sh = criaKey_(ss), col = colunasKey_(sh), n = sh.getLastRow();
  if (n < 2 || !tel) return null;
  const vals = sh.getRange(2, col['Celular'], n - 1, 1).getValues();
  for (let i = 0; i < vals.length; i++) if (tel_(vals[i][0]) === tel) return i + 2;
  return null;
}

function autentica_(ss, d) {
  const u = acharUsuario_(ss, String(d.nick || '').trim());
  if (!u || !senhaCerta_(u.codigo, String(d.codigo || '').trim())) return null;
  return u;
}

function login_(ss, d) {
  const nick = String(d.nick || '').trim(), codigo = String(d.codigo || '').trim();
  if (d.cadastro && !/^[A-Za-z0-9_]{3,20}$/.test(nick)) return { ok: false, erro: 'Nick: 3 a 20 letras, números ou _.' };
  if (!nick) return { ok: false, erro: 'Informe o nick.' };
  if (codigo.length < 4) return { ok: false, erro: 'Senha precisa de pelo menos 4 caracteres.' };
  const key = criaKey_(ss);
  fechaTodas_(key, colunasKey_(key)['Senha/Código']);
  let u = acharUsuario_(ss, nick);
  if (d.cadastro) {
    if (u) return { ok: false, erro: 'Este nick já existe. Escolha outro ou use Entrar.' };
    const nome = String(d.nome || '').trim(), tel = String(d.telefone || '').replace(/\D/g, ''),
      email = String(d.email || '').trim();
    if (nome.split(/\s+/).length < 2) return { ok: false, erro: 'Informe nome e sobrenome.' };
    if (!/^\(\d{2}\)\d{3}\.\d{3}\.\d{3}$/.test(String(d.telefone || '').trim())) return { ok: false, erro: 'Telefone no formato (xx)xxx.xxx.xxx.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, erro: 'E-mail precisa ter @ (ex.: nome@email.com).' };
    if (!d.aceite) return { ok: false, erro: 'É preciso aceitar a Política de Privacidade.' };
    if (usuarioPorTel_(ss, tel)) return { ok: false, erro: 'Já existe uma conta com este telefone.' };
    const sh = criaKey_(ss), col = colunasKey_(sh);
    if (sh.getMaxRows() < LINHA_USUARIOS_KEY) sh.insertRowsAfter(sh.getMaxRows(), LINHA_USUARIOS_KEY - sh.getMaxRows());
    sh.insertRowBefore(LINHA_USUARIOS_KEY); // novo usuário no topo da lista
    const linha = new Array(sh.getLastColumn()).fill('');
    const poe = function (c, v) { linha[col[c] - 1] = v; };
    poe('Usuário', nick); poe('Senha/Código', fecha_(codigo)); poe('Perfil', 'USER'); poe('Celular', fmtTel_(tel));
    poe('Criado em', agora_()); poe('Último acesso', agora_());
    poe('Nome', nome); poe('E-mail', email);
    estilo_(sh.getRange(LINHA_USUARIOS_KEY, 1, 1, linha.length).setNumberFormat('@').setValues([linha]), false).setBackground(null);
    log_(ss, 'Planilha', 'Novo usuário ' + nick + ' cadastrado pelo site');
    u = acharUsuario_(ss, nick);
  } else if (!u || !senhaCerta_(u.codigo, codigo)) {
    return { ok: false, erro: 'Nick ou senha errada. Novo por aqui? Use Criar conta.' };
  } else {
    u.sh.getRange(u.linha, u.col['Último acesso']).setNumberFormat('@').setValue(agora_());
  }
  return { ok: true, perfil: u.perfil, liberado: u.liberado, cursos: cursosDe_(ss, nick) };
}

/** Troca a senha: só grava se a senha atual (d.codigo) estiver certa. */
function trocaSenha_(ss, d) {
  const u = autentica_(ss, d);
  if (!u) return { ok: false, erro: 'Senha atual errada. A senha não foi trocada.' };
  const nova = String(d.nova || '').trim();
  if (nova.length < 4 || nova.length > 20) return { ok: false, erro: 'Nova senha: de 4 a 20 caracteres.' };
  if (senhaCerta_(u.codigo, nova)) return { ok: false, erro: 'A nova senha precisa ser diferente da atual.' };
  u.sh.getRange(u.linha, u.col['Senha/Código']).setNumberFormat('@').setValue(fecha_(nova));
  log_(ss, 'Planilha', 'Usuário ' + u.nick + ' trocou a senha pelo site');
  return { ok: true };
}

/** A própria pessoa exclui a conta. Pede a senha e apaga tudo o que é dela. */
function excluir_(ss, d) {
  const u = autentica_(ss, d);
  if (!u) return { ok: false, erro: 'Senha errada. A conta não foi excluída.' };
  if (u.perfil !== 'USER') return { ok: false, erro: 'Conta de administrador não pode ser excluída pelo site.' };
  apagaConta_(ss, u);
  log_(ss, 'Planilha', 'Uma pessoa excluiu a própria conta pelo site');
  return { ok: true, excluida: true };
}

/** Apaga cadastro, cursos, análises de foto e mensagens. */
function apagaConta_(ss, u) {
  const email = u.email.trim().toLowerCase();
  tiraLinhas_(ss.getSheetByName('CURSOS'), function (l) { return l[0] === u.nick; });
  tiraLinhas_(ss.getSheetByName('FOTOS'), function (l) { return l[1] === u.nick; });
  tiraLinhas_(ss.getSheetByName('CONTATO'), function (l) { return l[4] === u.nick || (!!email && l[2].toLowerCase() === email); });
  if (u.linha < LINHA_USUARIOS_KEY) u.sh.getRange(u.linha, 1, 1, u.sh.getLastColumn()).clearContent(); // não desloca as linhas de cima
  else u.sh.deleteRow(u.linha);
  tiraDoLog_(ss, u.nick);
}

/** Apaga as linhas de uma aba em que o teste dá certo, de baixo para cima. */
function tiraLinhas_(sh, teste) {
  const n = sh ? sh.getLastRow() : 0;
  if (n < 2) return 0;
  const v = sh.getRange(2, 1, n - 1, sh.getLastColumn()).getDisplayValues();
  let q = 0;
  for (let i = v.length - 1; i >= 0; i--) {
    if (!teste(v[i].map(function (x) { return String(x).trim(); }))) continue;
    try { sh.deleteRow(i + 2); } catch (e) { sh.getRange(i + 2, 1, 1, sh.getLastColumn()).clearContent(); } // a última linha solta não pode ser apagada
    q++;
  }
  return q;
}
/** Tira o nome da conta das linhas antigas do LOG. */
function tiraDoLog_(ss, nick) {
  const sh = ss.getSheetByName('LOG'), n = sh ? sh.getLastRow() : 0;
  if (n < 2) return;
  const quem = nick.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('(^|[Uu]suário |[Pp]rofessor |para |mudou |LIBERADO de |perfil de |senha de |conta |excluiu |excluirConta |entrarComo |liberar |liberou |bloqueou |tornou ADMIN |tornou USER )' + quem + '(?= |$)', 'g');
  sh.getRange(2, 4, n - 1, 1).getDisplayValues().forEach(function (l, i) {
    const novo = l[0].replace(re, '$1(conta excluída)');
    if (novo !== l[0]) sh.getRange(i + 2, 4).setValue(novo);
  });
}

// ================= SENHAS EMBARALHADAS =================
/* Na planilha a senha fica assim: ##sal.código##. Ninguém consegue ler, nem quem abre a planilha.
   Digitou uma senha nova na KEY? Ela é embaralhada no próximo login de qualquer pessoa ou ao rodar o menu Executar.
   A propriedade SEGREDO_SENHA (Configurações do projeto) faz parte do código: se for apagada, todas as senhas param de valer. */
function segredoSenha_() {
  const p = PropertiesService.getScriptProperties();
  let s = p.getProperty('SEGREDO_SENHA');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('SEGREDO_SENHA', s); }
  return s;
}
function fechada_(v) { return /^##[0-9a-f]{12}\.[\w-]{43}(\.[\w-]{43})?##$/.test(String(v)); }
function base64_(b) { return Utilities.base64EncodeWebSafe(b).replace(/=+$/, ''); }
function codigoSenha_(sal, senha) { return base64_(Utilities.computeHmacSha256Signature(sal + '|' + senha, segredoSenha_(), Utilities.Charset.UTF_8)); }
function fecha_(senha) {
  const sal = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  return '##' + sal + '.' + codigoSenha_(sal, String(senha)) + '##';
}
/** Compara a senha digitada com a da planilha (embaralhada ou recém-digitada na KEY). */
function senhaCerta_(guardada, digitada) {
  guardada = String(guardada || ''); digitada = String(digitada || '');
  if (!guardada || !digitada) return false;
  if (!fechada_(guardada)) return guardada === digitada;
  const p = guardada.slice(2, -2).split('.');
  return codigoSenha_(p[0], digitada) === p[1];
}
/** Embaralha as senhas que ainda estão legíveis na coluna. Chame sempre com a trava ligada. */
function fechaTodas_(sh, col) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return 0;
  const rg = sh.getRange(2, col, n, 1), v = rg.getValues();
  let k = 0;
  v.forEach(function (l) { const s = String(l[0]).trim(); if (s && !fechada_(s)) { l[0] = fecha_(s); k++; } });
  if (k) rg.setNumberFormat('@').setValues(v);
  return k;
}
/** Senha nova sorteada, sem letras que confundem (l, i, o, 0, 1). */
function senhaSorteada_() {
  const c = 'abcdefghjkmnpqrstuvwxyz23456789', b = Utilities.computeHmacSha256Signature(Utilities.getUuid(), segredoSenha_(), Utilities.Charset.UTF_8);
  let s = '';
  for (let i = 0; i < 8; i++) s += c[(b[i] & 255) % c.length];
  return s;
}
/** Limite do "Esqueci a senha": 3 pedidos por conta a cada 6 horas e 30 por hora no site todo. Devolve o erro ou ''. */
function limiteEsqueci_(nome) {
  const c = CacheService.getScriptCache(), k = 'esq_' + String(nome).toLowerCase().slice(0, 40), g = 'esqg_' + Math.floor(Date.now() / 3600000);
  const n = Number(c.get(k) || 0), m = Number(c.get(g) || 0);
  if (n >= 3) return 'Muitos pedidos para esta conta. Tente de novo em 6 horas.';
  if (m >= 30 || (!chaveEmail_() && MailApp.getRemainingDailyQuota() < 5)) return 'Muitos pedidos agora. Tente mais tarde.';
  c.put(k, String(n + 1), 21600); c.put(g, String(m + 1), 3700);
  return '';
}
/** Manda uma senha nova para o e-mail do cadastro. A resposta é sempre a mesma, para ninguém descobrir quais contas existem. */
function esqueci_(ss, d) {
  const nick = String(d.nick || '').trim(), email = String(d.email || '').trim().toLowerCase();
  if (!nick || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, erro: 'Informe o nick e o e-mail do cadastro.' };
  const lim = limiteEsqueci_(nick);
  if (lim) return { ok: false, erro: lim };
  const u = acharUsuario_(ss, nick);
  if (u && u.perfil === 'USER' && u.email.trim().toLowerCase() === email) {
    const nova = senhaSorteada_();
    mandaEmail_(email, 'Ajuda Paizão: sua senha nova', 'Olá, ' + nick + '!\n\nVocê pediu uma senha nova no Ajuda Paizão.\n\nNick: ' + nick + '\nSenha nova: ' + nova +
      '\n\nEntre em https://ajudapaizao.com.br com ela. Depois, se quiser, clique em Trocar senha.\n\nNão foi você que pediu? Sua conta continua segura: a senha nova só chegou neste e-mail.');
    u.sh.getRange(u.linha, u.col['Senha/Código']).setNumberFormat('@').setValue(fecha_(nova));
    log_(ss, 'Planilha', 'Senha nova enviada por e-mail para ' + nick);
  }
  return { ok: true, enviado: true };
}

// ================= ENVIO DE E-MAIL =================
/* Os e-mails para visitantes saem de ajudapaizao@estudaevai.com.br, pelo Resend.
   A chave fica em Configurações do projeto > Propriedades do script, com o nome RESEND_KEY. Nunca escreva a chave aqui no código.
   Sem a chave, o envio continua saindo pela conta Google dona da planilha. */
function chaveEmail_() { return String(PropertiesService.getScriptProperties().getProperty('RESEND_KEY') || '').trim(); }
function mandaEmail_(para, assunto, corpo, responder) {
  const chave = chaveEmail_();
  if (!chave) {
    if (MailApp.getRemainingDailyQuota() < 1) throw new Error('Limite diário de e-mails atingido. Tente amanhã.');
    MailApp.sendEmail(para, assunto, corpo, { name: 'Ajuda Paizão' });
    return;
  }
  const r = UrlFetchApp.fetch('https://api.resend.com/emails', { method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + chave }, muteHttpExceptions: true,
    payload: JSON.stringify({ from: 'Ajuda Paizão <ajudapaizao@estudaevai.com.br>', to: [String(para)], reply_to: responder || 'contato@estudaevai.com.br', subject: assunto, text: corpo }) });
  const c = r.getResponseCode();
  if (c >= 200 && c < 300) return;
  console.error('Resend ' + c + ': ' + r.getContentText().slice(0, 300)); // aparece em Execuções
  throw new Error(c === 429 ? 'Limite de e-mails atingido. Tente mais tarde.' : 'Não foi possível enviar o e-mail agora. Tente mais tarde.');
}
/** Aviso de mensagem do site: sai do endereço do site e chega em contato@. "Responder" vai direto para a pessoa.
    Até 15 por dia pelo Resend, para sobrar limite para as senhas; depois disso, ou sem a chave, vai pela conta Google. A mensagem já está na planilha. */
function avisaPorEmail_(assunto, email, corpo) {
  assunto = String(assunto).replace(/\s+/g, ' ').slice(0, 150);
  const resp = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '')) ? String(email) : '';
  if (!resp) corpo += '\n\nA pessoa não deixou e-mail. Não use Responder: chame pelo telefone.';
  const p = PropertiesService.getScriptProperties(), hoje = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd');
  const v = String(p.getProperty('AVISOS_DIA') || '').split('|'), n = v[0] === hoje ? Number(v[1]) : 0;
  if (chaveEmail_() && n < 15) {
    try { mandaEmail_('contato@estudaevai.com.br', assunto, corpo, resp); p.setProperty('AVISOS_DIA', hoje + '|' + (n + 1)); return; } catch (e) { console.warn('aviso: ' + e.message); }
  }
  try {
    const m = { to: Session.getEffectiveUser().getEmail(), subject: assunto, body: corpo, name: 'Ajuda Paizão' };
    if (resp) m.replyTo = resp;
    MailApp.sendEmail(m);
  } catch (e) { console.warn('aviso: ' + e.message); }
}
/** No Executar: manda um e-mail de teste para o dono da planilha, só uma vez para cada chave. */
function testaEmail_() {
  const p = PropertiesService.getScriptProperties(), chave = chaveEmail_();
  if (!chave) return 'E-mail: falta a propriedade RESEND_KEY.';
  if (p.getProperty('RESEND_TESTE') === chave.slice(-4)) return 'E-mail: OK.';
  try {
    const eu = Session.getEffectiveUser().getEmail();
    mandaEmail_(eu, 'Ajuda Paizão: teste de e-mail', 'Funcionou! Os e-mails do Ajuda Paizão agora saem de ajudapaizao@estudaevai.com.br.');
    p.setProperty('RESEND_TESTE', chave.slice(-4));
    return 'E-mail: teste enviado para ' + eu + '.';
  } catch (e) { return 'E-mail: ERRO. ' + e.message + ' Confira a RESEND_KEY.'; }
}

// ================= CONTATO =================
function abaContato_(ss) {
  let sh = ss.getSheetByName('CONTATO');
  if (sh) return sh;
  sh = ss.insertSheet('CONTATO', 3);
  estilo_(sh.getRange(1, 1, 1, CAB_CONTATO.length).setValues([CAB_CONTATO]), true);
  sh.setFrozenRows(1); sh.setColumnWidth(6, 520);
  return sh;
}
/** Mensagem da janela Contato: entra no topo da aba CONTATO e avisa por e-mail. */
function contato_(ss, d) {
  if (d.site) return { ok: true, enviado: true }; // campo escondido preenchido = robô
  const nome = String(d.nome || '').trim().slice(0, 80), email = String(d.email || '').trim().slice(0, 80);
  const tel = String(d.telefone || '').trim().slice(0, 20), msg = String(d.mensagem || '').trim().slice(0, 2000), nick = String(d.nick || '').trim().slice(0, 20);
  if (nome.length < 3) return { ok: false, erro: 'Informe seu nome.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, erro: 'E-mail inválido.' };
  if (tel && !/^\(\d{2}\)\d{3}\.\d{3}\.\d{3}$/.test(tel)) return { ok: false, erro: 'Telefone no formato (xx)xxx.xxx.xxx.' };
  if (msg.length < 5) return { ok: false, erro: 'Escreva sua mensagem.' };
  const c = CacheService.getScriptCache(), n = Number(c.get('contatos') || 0);
  if (n >= 20) return { ok: false, erro: 'Recebemos muitas mensagens agora. Tente de novo em uma hora.' };
  c.put('contatos', String(n + 1), 3600);
  const sh = abaContato_(ss), linha = [agora_(), nome, email, tel, nick, msg];
  sh.insertRowBefore(2);
  estilo_(sh.getRange(2, 1, 1, linha.length).setNumberFormat('@').setValues([linha]).setBackground(null), false).setWrap(true); // texto puro: não vira fórmula
  avisaPorEmail_('Ajuda Paizão: mensagem de ' + nome, email, 'Nome: ' + nome + '\nE-mail: ' + email + '\nTelefone: ' + (tel || 'não informou') + '\nNick: ' + (nick || 'sem login') + '\n\n' + msg + '\n\nEstá na aba CONTATO: ' + ss.getUrl());
  return { ok: true, enviado: true };
}

// ================= CURSOS =================
function abaCursos_(ss) {
  let sh = ss.getSheetByName('CURSOS');
  if (sh) return sh;
  sh = ss.insertSheet('CURSOS', 3);
  estilo_(sh.getRange(1, 1, 1, CAB_CURSOS.length).setValues([CAB_CURSOS]), true);
  sh.setFrozenRows(1); sh.setColumnWidth(5, 320);
  return sh;
}

function cursosDe_(ss, nick) {
  const sh = abaCursos_(ss);
  const achado = sh.getRange('A:A').createTextFinder(nick).matchEntireCell(true).matchCase(true).findNext();
  return achado && achado.getRow() > 1 ? String(sh.getRange(achado.getRow(), 5).getValue()) : '';
}

/** Grava as aulas concluídas (lista "curso-aula" separada por vírgula). */
function salvaCursos_(ss, d) {
  const u = autentica_(ss, d);
  if (!u) return { ok: false, erro: 'Faça login de novo.' };
  const lista = String(d.feitas || '').split(',').filter(function (x) { return /^\d{1,2}-\d{1,2}$/.test(x); }).slice(0, 500);
  const total = Math.max(1, Math.min(500, parseInt(d.total, 10) || 1));
  const linha = [u.nick, lista.length, total, Math.round(lista.length / total * 100) + '%', lista.join(','), agora_()];
  const sh = abaCursos_(ss);
  const achado = sh.getRange('A:A').createTextFinder(u.nick).matchEntireCell(true).matchCase(true).findNext();
  let r;
  if (achado && achado.getRow() > 1) r = achado.getRow();
  else { sh.insertRowBefore(2); r = 2; } // usuário novo no topo
  estilo_(sh.getRange(r, 1, 1, linha.length).setNumberFormat('@').setValues([linha]), false).setBackground(null);
  return { ok: true };
}


// ================= PAINEL (ADMIN / SUPREME) =================
/** ADMIN vê contas e progresso. SUPREME também altera. Ninguém mexe em SUPREME nem em si mesmo. */
function admin_(ss, d) {
  const eu = autentica_(ss, d);
  if (!eu) return { ok: false, login: true, erro: 'Faça login de novo.' };
  if (eu.perfil !== 'ADMIN' && eu.perfil !== 'SUPREME') return { ok: false, erro: 'Área só para administradores.' };
  const supremo = eu.perfil === 'SUPREME';
  const op = String(d.op || 'usuarios');
  const alvo = function () {
    const u = acharUsuario_(ss, String(d.alvo || ''));
    if (!u) throw new Error('Usuário não encontrado.');
    return u;
  };
  const so = function () { if (!supremo) throw new Error('Só o perfil SUPREME pode alterar.'); };
  const intocavel = function (u) {
    if (u.nick === eu.nick) throw new Error('Não dá para fazer isso na sua própria conta.');
    if (u.perfil === 'SUPREME') throw new Error('Não dá para mexer numa conta SUPREME.');
  };

  if (op === 'usuarios') {
    const sh = criaKey_(ss), col = colunasKey_(sh), n = sh.getLastRow();
    const cursos = mapaCursos_(ss), lista = [];
    if (n > 1) sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues().forEach(function (l) {
      const pega = function (c) { return col[c] ? String(l[col[c] - 1] || '') : ''; };
      const nick = pega('Usuário');
      if (!nick || /^—/.test(nick)) return;
      const c = cursos[nick] || { feitas: 0, total: 0 };
      lista.push({ nick: nick, perfil: (pega('Perfil') || 'USER').toUpperCase(), nome: pega('Nome'), tel: pega('Celular'), email: pega('E-mail'),
        cidade: pega('Cidade'), uf: pega('UF'), liberado: pega('LIBERADO').trim().toUpperCase() === 'X', criado: pega('Criado em'),
        ultimo: pega('Último acesso'), aulas: c.feitas, total: c.total });
    });
    return { ok: true, supremo: supremo, eu: eu.nick, usuarios: lista };
  }
  if (op === 'detalhe') {
    const u = alvo();
    return { ok: true, supremo: supremo, nick: u.nick, cursos: cursosDe_(ss, u.nick) };
  }

  // ---- daqui para baixo: só SUPREME ----
  so();
  const u = alvo();
  intocavel(u);
  let extra = {};
  if (op === 'entrarComo') {
    return { ok: true, como: { nick: u.nick, perfil: u.perfil }, cursos: cursosDe_(ss, u.nick) };
  } else if (op === 'liberar') {
    u.sh.getRange(u.linha, u.col['LIBERADO']).setValue(d.valor ? 'X' : '');
  } else if (op === 'perfil') {
    const novo = String(d.valor || '').toUpperCase();
    if (novo !== 'USER' && novo !== 'ADMIN') throw new Error('Perfil inválido.');
    u.sh.getRange(u.linha, u.col['Perfil']).setValue(novo);
  } else if (op === 'zerarSenha') {
    const nova = String(Math.floor(100000 + Math.random() * 900000));
    u.sh.getRange(u.linha, u.col['Senha/Código']).setNumberFormat('@').setValue(fecha_(nova));
    extra = { senha: nova };
  } else if (op === 'excluirConta') {
    if (u.linha < LINHA_USUARIOS_KEY) throw new Error('Contas acima da linha 20 só pela planilha.');
    apagaConta_(ss, u);
  } else {
    throw new Error('Operação desconhecida.');
  }
  const nomes = { liberar: 'mudou LIBERADO de', perfil: 'mudou perfil de', zerarSenha: 'zerou senha de', excluirConta: 'excluiu conta' };
  log_(ss, 'Planilha', eu.nick + ' ' + nomes[op] + (op === 'excluirConta' ? '' : ' ' + u.nick));
  extra.ok = true;
  return extra;
}

/** nick -> {feitas, total} da aba CURSOS */
function mapaCursos_(ss) {
  const sh = abaCursos_(ss), n = sh.getLastRow(), m = {};
  if (n < 2) return m;
  sh.getRange(2, 1, n - 1, 3).getValues().forEach(function (l) {
    if (l[0]) m[String(l[0])] = { feitas: Number(l[1]) || 0, total: Number(l[2]) || 0 };
  });
  return m;
}


// ================= ANÁLISE DE FOTO (IA Gemini) =================
function abaFotos_(ss) {
  let sh = ss.getSheetByName('FOTOS');
  if (sh) return sh;
  sh = ss.insertSheet('FOTOS', 4);
  estilo_(sh.getRange(1, 1, 1, CAB_FOTOS.length).setValues([CAB_FOTOS]), true);
  sh.setFrozenRows(1); sh.setColumnWidth(5, 320);
  return sh;
}

function marca_(modelo) {
  const m = String(modelo || '').toLowerCase();
  if (/bambu|\b(a1|p1[ps]|x1|h2[ds]|p2s)\b/.test(m)) return 'bambu';
  if (/prusa|\bmk[34]|core ?one|mini\+?/.test(m)) return 'prusa';
  if (/creality|ender|\bk[12]\b|k1c|k1 max|k2 plus|cr-?10/.test(m)) return 'creality';
  if (/elegoo|neptune|centauri/.test(m)) return 'elegoo';
  if (/anycubic|kobra|vyper/.test(m)) return 'anycubic';
  return '';
}

/** Recebe a foto (JPEG em base64), pergunta à IA e devolve defeitos, causas e soluções. A foto não é guardada. */
function foto_(ss, d) {
  const u = d.nick ? autentica_(ss, d) : null; // sem conta também pode (limite geral do dia)
  if (d.nick && !u) return { ok: false, login: true, erro: 'Faça login de novo.' };
  const chave = PropertiesService.getScriptProperties().getProperty('GEMINI_KEY');
  if (!chave) return { ok: false, semIa: true, erro: 'A análise de fotos ainda não foi ligada pelo administrador.' };
  const img = String(d.img || '');
  if (!/^[A-Za-z0-9+/=]+$/.test(img) || img.length < 1000) return { ok: false, erro: 'Foto inválida. Tente outra.' };
  if (img.length > 2500000) return { ok: false, erro: 'Foto grande demais.' };
  const semLimite = !!u && (u.perfil === 'ADMIN' || u.perfil === 'SUPREME');
  const hoje = dataHoje_(), props = PropertiesService.getScriptProperties();
  const limite = u ? LIMITE_FOTOS : LIMITE_FOTOS_SEM_LOGIN;
  let usadas = 0;
  const marcaHoje = String(u ? u.sh.getRange(u.linha, u.col['Fotos hoje']).getValue() || '' : props.getProperty('FOTOS_SEM_LOGIN') || '').split('|');
  if (marcaHoje[0] === hoje) usadas = parseInt(marcaHoje[1], 10) || 0;
  if (!semLimite && usadas >= limite) return { ok: false, erro: u ? 'Você já usou as ' + LIMITE_FOTOS + ' análises de hoje. Volte amanhã.'
    : 'As análises grátis sem conta acabaram por hoje. Crie uma conta grátis para ter ' + LIMITE_FOTOS + ' por dia.' };

  const modelo = String(d.modelo || '').slice(0, 60), fil = String(d.filamento || '').slice(0, 30), nota = String(d.nota || '').slice(0, 400);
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
    e_impressao_3d: { type: 'BOOLEAN' },
    resumo: { type: 'STRING' },
    defeitos: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
      nome: { type: 'STRING' }, certeza: { type: 'STRING' }, o_que_vejo: { type: 'STRING' },
      causas: { type: 'ARRAY', items: { type: 'STRING' } },
      solucoes: { type: 'ARRAY', items: { type: 'OBJECT', properties: { passo: { type: 'STRING' }, onde: { type: 'STRING' } }, required: ['passo'] } }
    }, required: ['nome', 'certeza', 'causas', 'solucoes'] } },
    dica_final: { type: 'STRING' }
  }, required: ['e_impressao_3d', 'resumo', 'defeitos'] };
  const corpo = { contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: img } }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.2 } };

  let analise = null, ultimoErro = '';
  for (let i = 0; i < MODELOS_IA.length && !analise; i++) {
    try {
      const r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + MODELOS_IA[i] + ':generateContent', {
        method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': chave },
        payload: JSON.stringify(corpo), muteHttpExceptions: true });
      const cod = r.getResponseCode();
      if (cod !== 200) { ultimoErro = 'IA respondeu ' + cod + ' em ' + MODELOS_IA[i]; continue; }
      const j = JSON.parse(r.getContentText());
      const txt = j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts ? j.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('') : '';
      analise = JSON.parse(txt);
    } catch (err) { ultimoErro = err.message; }
  }
  if (!analise) return { ok: false, erro: 'A IA não conseguiu analisar agora (' + ultimoErro + '). Tente de novo em alguns minutos.' };

  usadas++;
  if (u) u.sh.getRange(u.linha, u.col['Fotos hoje']).setNumberFormat('@').setValue(hoje + '|' + usadas);
  else props.setProperty('FOTOS_SEM_LOGIN', hoje + '|' + usadas);
  const principal = analise.defeitos && analise.defeitos[0] ? analise.defeitos[0] : { nome: analise.e_impressao_3d ? 'nenhum' : 'foto sem impressão', certeza: '' };
  comTrava_(function () {
    const sh = abaFotos_(ss);
    sh.insertRowBefore(2);
    estilo_(sh.getRange(2, 1, 1, CAB_FOTOS.length).setNumberFormat('@')
      .setValues([[agora_(), u ? u.nick : '(sem conta)', modelo, fil, String(principal.nome).slice(0, 80), String(principal.certeza || '')]]), false).setBackground(null);
  });
  const mk = marca_(modelo);
  return { ok: true, analise: analise, base: mk ? BASES_MARCA[mk] : BASES_MARCA.prusa, baseGeral: !mk,
    restantes: semLimite ? null : Math.max(0, limite - usadas), semConta: !u };
}

function dataHoje_() {
  return Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd');
}

// ================= LOG E MANUAL =================
function criaLog_(ss) {
  let sh = ss.getSheetByName('LOG');
  if (!sh) {
    sh = ss.insertSheet('LOG', 0);
    estilo_(sh.getRange(1, 1, 1, 4).setValues([['Data/hora', 'Versão', 'Tipo', 'Descrição']]), true);
    sh.setFrozenRows(1); sh.setColumnWidth(4, 420);
  }
  return sh;
}

function criaManual_(ss) {
  let sh = ss.getSheetByName('MANUAL');
  if (!sh) {
    sh = ss.insertSheet('MANUAL', 1);
    sh.setColumnWidth(1, 140); sh.setColumnWidth(2, 600); sh.setFrozenRows(1);
  }
  sh.clearContents();
  sh.getRange(1, 1, 1, 2).setValues([['Item', 'Como usar']]);
  sh.getRange(2, 1, MANUAL.length, 2).setValues(MANUAL);
  estilo_(sh.getRange(1, 1, 1, 2), true);
  estilo_(sh.getRange(2, 1, MANUAL.length, 2), false).setWrap(true);
  return sh;
}

/** Linha nova no topo do LOG: descrição cortada em 10 palavras. */
function log_(ss, tipo, descricao) {
  const sh = criaLog_(ss);
  const curta = String(descricao).split(/\s+/).slice(0, 10).join(' ');
  sh.insertRowBefore(2);
  estilo_(sh.getRange(2, 1, 1, 4).setNumberFormat('@').setValues([[agora_(), VERSAO_SITE + '-' + VERSAO_PLANILHA, tipo, curta]]), false).setBackground(null);
}

function agora_() {
  return Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm');
}

// ================= FORMATAÇÃO PADRÃO =================
/** Bordas pretas, tudo centralizado; cabeçalho 3 tamanhos maior. */
function estilo_(rg, cabecalho) {
  rg.setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID)
    .setHorizontalAlignment('center').setVerticalAlignment('middle')
    .setFontSize(cabecalho ? TAM_CAB : TAM_TEXTO).setFontWeight(cabecalho ? 'bold' : 'normal');
  if (cabecalho) rg.setBackground(COR_CAB).setFontColor(COR_CAB_TXT);
  else rg.setFontColor('#000000');
  return rg;
}

function formataTudo_(ss) {
  ss.getSheets().forEach(function (sh) {
    const lin = sh.getLastRow(), col = sh.getLastColumn();
    if (!lin || !col) return;
    estilo_(sh.getRange(1, 1, 1, col), true);
    if (lin > 1) {
      sh.getRange(2, 1, lin - 1, col).setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID)
        .setHorizontalAlignment('center').setVerticalAlignment('middle').setFontSize(TAM_TEXTO);
    }
  });
}

// ================= FORMATOS =================
function fmtTel_(t) { // (xx)xxx.xxx.xxx
  const d = String(t || '').replace(/\D/g, '');
  return d.length === 11 ? '(' + d.slice(0, 2) + ')' + d.slice(2, 5) + '.' + d.slice(5, 8) + '.' + d.slice(8) : d;
}

function tel_(t) {
  const d = String(t || '').replace(/\D/g, '');
  return d.length > 11 ? d.slice(-11) : d;
}
