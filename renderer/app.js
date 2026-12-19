// Xerife TeleDisco renderer UI (sandboxed: uses window.api via preload only)
import {
  initI18n,
  setLocale,
  syncLocaleFromBackend,
  bindLanguageSelectors,
  onLocaleChange,
  t,
  getLocale,
  isI18nReady,
  formatBytes,
  formatNumber,
  formatDateTime,
} from './i18n.js';

const $ = (id) => document.getElementById(id);
const api = window.api;
let estado = null;
let telaAtual = 'unidade';
let aba = 'qr';
let qrPedido = false;
let codigoViaApp = null; // null = default hint, true = Telegram app, false = SMS
let conversasEstado = 'inicial'; // 'inicial' | 'carregando' | 'erro' | 'pronto'
let sincronizandoIdioma = false;
let ultimoIdiomaSincronizado = '';

const fmt = (b) => formatBytes(b);
const quando = (ts) => formatDateTime(ts);

function toast(msg, erro) {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'toast' + (erro ? ' erro' : '');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.add('oculto'), erro ? 7000 : 3500);
}

async function chamar(botao, fn, ...args) {
  if (botao) botao.disabled = true;
  const erroEl = botao && botao.closest('.cartao') ? botao.closest('.cartao').querySelector('.erro-inline') : null;
  if (erroEl) erroEl.classList.add('oculto');
  try {
    const r = await api[fn](...args);
    if (!r.ok) {
      const msg = r.error || t('common.unknownError');
      toast(msg, true);
      if (erroEl) { erroEl.textContent = msg; erroEl.classList.remove('oculto'); }
      return null;
    }
    return r.data === undefined ? true : r.data;
  } finally {
    if (botao) botao.disabled = false;
  }
}

function mostrar(id) {
  for (const s of document.querySelectorAll('.tela')) s.classList.toggle('oculto', s.id !== id);
}

function textoTipoTransferencia(type) {
  if (type === 'enviando') return t('drive.transferTypeUploading');
  if (type === 'baixando') return t('drive.transferTypeDownloading');
  if (type === 'recebendo') return t('drive.transferTypeReceiving');
  return type || '';
}

function renderUsuario(user) {
  const box = $('usuario');
  box.textContent = '';
  if (!user) return;
  box.appendChild(document.createTextNode(t('sidebar.connectedAs')));
  box.appendChild(document.createElement('br'));
  const b = document.createElement('b');
  b.textContent = user.name || user.phone || '';
  box.appendChild(b);
}

function atualizaDicaCodigo() {
  if (codigoViaApp === true) $('dicaCod').textContent = t('login.codeSentApp');
  else if (codigoViaApp === false) $('dicaCod').textContent = t('login.codeSentSms');
  else $('dicaCod').textContent = t('login.codeHintDefault');
}

function render(s) {
  estado = s;
  if (s.idioma && s.idioma !== getLocale() && !sincronizandoIdioma && s.idioma !== ultimoIdiomaSincronizado) {
    sincronizandoIdioma = true;
    ultimoIdiomaSincronizado = s.idioma;
    syncLocaleFromBackend(api).finally(() => { sincronizandoIdioma = false; });
  }

  const temChave = Boolean(s.temChave !== undefined ? s.temChave : s.hasApi);
  const logado = s.status === 'conectado' || s.status === 'montado';
  document.querySelector('nav').classList.toggle('oculto', !logado);
  renderUsuario(s.user);

  $('avisoSemChave').classList.toggle('oculto', logado || temChave);
  if (!logado) {
    mostrar('telaLogin');
    const reconectando = temChave && s.status === 'reconectando';
    $('passoReconectando').classList.toggle('oculto', !reconectando);
    $('dicaReconectando').textContent = s.semRede ? t('login.reconnectingOffline') : t('login.reconnectingHint');
    const inicio = temChave && (s.status === 'desconectado' || s.status === 'aguardando-qr');
    $('abas').classList.toggle('oculto', !inicio);
    $('passoQr').classList.toggle('oculto', !(inicio && aba === 'qr'));
    $('passoTel').classList.toggle('oculto', !(inicio && aba === 'tel'));
    $('passoCod').classList.toggle('oculto', !(temChave && s.status === 'aguardando-codigo'));
    $('passoSenha').classList.toggle('oculto', !(temChave && s.status === 'aguardando-senha'));
    $('trocarChaveApiWrap').classList.toggle('oculto', !(inicio && !s.chaveEmbutida));
    document.querySelectorAll('.aba').forEach((x) => x.classList.toggle('ativo', x.dataset.aba === aba));
    if (s.qr) { $('qrImg').src = s.qr.dataUrl; $('qrCarregando').classList.add('oculto'); }
    else { $('qrImg').removeAttribute('src'); $('qrCarregando').classList.remove('oculto'); }
    if (s.status === 'aguardando-codigo') atualizaDicaCodigo();
    // Auto-start QR login on first load without extra clicks
    if (temChave && aba === 'qr' && s.status === 'desconectado' && !qrPedido) { qrPedido = true; api.qrIniciar(); }
    if (s.status === 'aguardando-qr') qrPedido = true;
    if (!temChave) qrPedido = false;
  } else {
    qrPedido = false;
    mostrar({ unidade: 'telaUnidade', sync: 'telaSync', opcoes: 'telaOpcoes', registro: 'telaRegistro' }[telaAtual]);
    renderSync(s.sync);
  }

  // Drive dashboard
  const m = s.mounted;
  $('disco').classList.toggle('montado', !!m);
  $('discoTitulo').textContent = m ? t('drive.titleMounted', { letter: m.letter }) : t('drive.title');
  $('discoSub').textContent = m ? t('drive.statusMounted') : (logado ? t('drive.statusReady') : t('drive.statusDisconnected'));
  $('discoUso').textContent = t('drive.usageText', { used: fmt(s.stats.bytes) });
  $('btMontar').classList.toggle('oculto', !!m);
  $('btAbrir').classList.toggle('oculto', !m);
  $('btDesmontar').classList.toggle('oculto', !m);
  $('letra').disabled = !!m;
  const sel = $('letra');
  const letras = [...new Set([...(m ? [m.letter] : []), ...s.freeLetters])].sort();
  const atual = m ? m.letter : (sel.value || s.letter);
  if (sel.dataset.l !== letras.join()) {
    sel.innerHTML = letras.map((L) => `<option value="${L}">${L}:</option>`).join('');
    sel.dataset.l = letras.join();
  }
  sel.value = letras.includes(atual) ? atual : (letras.includes(s.letter) ? s.letter : letras[letras.length - 1] || '');
  $('nArq').textContent = formatNumber(s.stats.files);
  $('nPastas').textContent = formatNumber(s.stats.dirs);
  $('nUso').textContent = fmt(s.stats.bytes);
  $('nModo').textContent = m ? (m.mode === 'rclone' ? t('drive.modeFull') : t('drive.modeNative')) : '—';
  $('avisoWinfsp').classList.toggle('oculto', s.winfsp);
  if (s.channel) $('nomeCanal').textContent = s.channel.title;

  const mi = s.miniaturas;
  $('infoMiniaturas').textContent = !mi || !mi.ligado
    ? t('options.thumbsOff')
    : !s.mounted
      ? t('options.thumbsWaitMount')
      : mi.total
        ? t('options.thumbsProgress', {
          done: formatNumber(mi.feitos),
          total: formatNumber(mi.total),
          suffix: mi.rodando ? t('options.thumbsRunningSuffix') : (mi.feitos >= mi.total ? ' ✓' : ''),
        })
        : (mi.ativo ? t('options.thumbsStarting') : '');

  $('infoPrevias').textContent = s.previas
    ? t('options.previewCacheUsage', {
      used: fmt(s.previas.bytes),
      limit: fmt(s.previas.limite),
      count: formatNumber(s.previas.arquivos),
    })
    : (s.cachePreviasMB === 0 ? t('options.previewCacheOffInfo') : '');

  if (pastaCacheEscolhida === undefined) {
    $('infoPastaCache').textContent = s.pastaCache || '';
  } else {
    atualizaTextoPastaCachePendente();
  }
  renderCifra(s.cifra);

  const at = $('atividade');
  at.textContent = '';
  if (!s.activity.length) {
    const p = document.createElement('p');
    p.className = 'vazio';
    p.textContent = t('drive.transfersEmpty');
    at.appendChild(p);
  } else {
    for (const a of s.activity) {
      const pct = a.total ? Math.min(100, (a.done / a.total) * 100) : 0;
      const el = document.createElement('div');
      el.className = 'item';
      el.innerHTML = '<span class="tipo"></span><span class="nome"></span><span></span><div class="barra"><i></i></div>';
      el.children[0].textContent = textoTipoTransferencia(a.type);
      el.children[1].textContent = a.name;
      el.children[2].textContent = a.total ? `${fmt(a.done)} / ${fmt(a.total)}` : fmt(a.done);
      el.querySelector('.barra i').style.width = `${pct.toFixed(1)}%`;
      at.appendChild(el);
    }
  }

  const log = $('log');
  const fim = log.scrollTop + log.clientHeight >= log.scrollHeight - 10;
  log.textContent = s.log.join('\n');
  if (fim) log.scrollTop = log.scrollHeight;
}

// ---------- Navigation & links ----------
document.querySelectorAll('.nav').forEach((b) => b.addEventListener('click', async () => {
  document.querySelectorAll('.nav').forEach((x) => x.classList.toggle('ativo', x === b));
  telaAtual = b.dataset.tela;
  if (telaAtual === 'opcoes') carregarOpcoes();
  if (telaAtual === 'sync' && !conversas) carregarConversas();
  if (estado) render(estado);
}));

$('lnkYt').onclick = (e) => { e.preventDefault(); api.abrirLink('yt'); };
$('lnkTg').onclick = (e) => { e.preventDefault(); api.abrirLink('tg'); };
$('btnAbrirMyTelegram').onclick = () => chamar($('btnAbrirMyTelegram'), 'abrirExterno', 'https://my.telegram.org');
$('btnSalvarChaveApi').onclick = async () => {
  const apiId = $('campoApiId').value.trim();
  const apiHash = $('campoApiHash').value.trim();
  const r = await chamar($('btnSalvarChaveApi'), 'definirChaveApi', apiId, apiHash);
  if (!r) return;
  $('campoApiId').value = '';
  $('campoApiHash').value = '';
  aba = 'qr';
  qrPedido = false;
  toast(t('login.apiKeySavedToast'));
  if (typeof r === 'object') render(r);
};
$('campoApiId').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  if (!$('campoApiHash').value.trim()) $('campoApiHash').focus();
  else $('btnSalvarChaveApi').click();
});
$('campoApiHash').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('btnSalvarChaveApi').click();
});
$('lnkTrocarChaveApi').onclick = async (e) => {
  e.preventDefault();
  qrPedido = false;
  aba = 'qr';
  const r = await chamar(null, 'limparChaveApi');
  if (!r) return;
  toast(t('login.apiKeyClearedToast'));
  if (typeof r === 'object') render(r);
  setTimeout(() => $('campoApiId').focus(), 50);
};

// ---------- Login ----------
function normalizaTelefone(p) {
  const s = String(p || '').trim();
  const temMais = s.startsWith('+') || s.startsWith('00');
  let d = s.replace(/[^0-9]/g, '');
  if (s.startsWith('00')) d = d.slice(2);
  if (!temMais) { d = d.replace(/^0+/, ''); if (d.length === 10 || d.length === 11) d = '55' + d; }
  if (d.startsWith('55')) {
    d = '55' + d.slice(2).replace(/^0+/, '');
    const resto = d.slice(2);
    if (resto.length !== 10 && resto.length !== 11) return null;
  }
  if (d.length < 8) return null;
  return '+' + d;
}

const previa = () => {
  const v = $('tel').value.trim();
  const n = normalizaTelefone(v);
  $('telPrevia').textContent = v ? (n ? t('login.phonePreview', { phone: n }) : t('login.phoneIncomplete')) : '';
};
$('tel').addEventListener('input', previa);

document.querySelectorAll('.aba').forEach((b) => b.addEventListener('click', () => {
  aba = b.dataset.aba;
  document.querySelectorAll('.aba').forEach((x) => x.classList.toggle('ativo', x === b));
  if (aba === 'tel') { api.qrCancelar(); setTimeout(() => $('tel').focus(), 50); }
  else qrPedido = false;
  if (estado) render(estado);
}));

api.aoErro((m) => {
  toast(m, true);
  qrPedido = aba === 'qr';
  setTimeout(() => { qrPedido = false; if (estado) render(estado); }, 5000);
});

$('btCodigo').onclick = async () => {
  const r = await chamar($('btCodigo'), 'enviarCodigo', $('tel').value);
  if (r) {
    codigoViaApp = !!r.viaApp;
    atualizaDicaCodigo();
    setTimeout(() => $('cod').focus(), 50);
  }
};
$('btVoltarTel').onclick = () => {
  aba = 'tel';
  codigoViaApp = null;
  render({ ...estado, status: 'desconectado' });
};
$('btEntrar').onclick = async () => {
  const r = await chamar($('btEntrar'), 'entrar', $('cod').value);
  if (r && !r.needPassword) toast(t('login.connectedMounting'));
  if (r && r.needPassword) setTimeout(() => $('senha').focus(), 50);
};
$('btSenha').onclick = async () => {
  const r = await chamar($('btSenha'), 'senha', $('senha').value);
  $('senha').value = '';
  if (r) toast(t('login.connectedMounting'));
};
for (const [inp, bt] of [['tel', 'btCodigo'], ['cod', 'btEntrar'], ['senha', 'btSenha']]) {
  $(inp).addEventListener('keydown', (e) => { if (e.key === 'Enter') $(bt).click(); });
}

// ---------- Drive actions ----------
$('btMontar').onclick = async () => {
  toast(t('drive.toastMounting'));
  if (await chamar($('btMontar'), 'montar', $('letra').value)) toast(t('drive.toastMounted'));
};
$('btAbrir').onclick = () => api.abrirUnidade();
$('btOutraConta').onclick = () => { qrPedido = false; api.pararReconexao(); };
$('btWinfsp').onclick = async () => {
  toast(t('drive.toastInstallingWinfsp'));
  if (await chamar($('btWinfsp'), 'instalarWinfsp')) toast(t('drive.toastWinfspInstalled'));
};
$('btDesmontar').onclick = () => chamar($('btDesmontar'), 'desmontar');
$('letra').addEventListener('focus', () => api.letras());

// ---------- Options ----------
let pastaCacheEscolhida; // undefined = unchanged; '' = default folder
const modoEscolhido = () => (document.querySelector('input[name=modoEnvio]:checked') || {}).value || 'direto';
const atualizaModo = () => $('lblCache').classList.toggle('oculto', modoEscolhido() !== 'cache');
document.querySelectorAll('input[name=modoEnvio]').forEach((r) => r.addEventListener('change', atualizaModo));

function atualizaTextoPastaCachePendente() {
  if (pastaCacheEscolhida === undefined) return;
  $('infoPastaCache').textContent = pastaCacheEscolhida === ''
    ? t('options.cacheFolderDefaultPending')
    : t('options.cacheFolderPending', { path: pastaCacheEscolhida });
}

async function carregarOpcoes() {
  const o = await chamar(null, 'opcoes');
  if (!o) return;
  $('optAutoMount').checked = o.autoMount;
  $('optAutoStart').checked = o.autoStart;
  $('optCache').value = o.cacheSizeGB;
  $('optMiniaturas').checked = o.miniaturas;
  document.querySelectorAll('input[name=modoEnvio]').forEach((r) => { r.checked = r.value === o.modoEnvio; });
  const sel = $('optPrevias');
  if (![...sel.options].some((x) => Number(x.value) === o.cachePreviasMB)) {
    sel.add(new Option(`${o.cachePreviasMB} MB`, String(o.cachePreviasMB)));
  }
  sel.value = String(o.cachePreviasMB);
  pastaCacheEscolhida = undefined;
  $('infoPastaCache').textContent = o.pastaCache;
  atualizaModo();
}
$('btPastaCache').onclick = async () => {
  const p = await chamar($('btPastaCache'), 'escolherPastaCache');
  if (p) { pastaCacheEscolhida = p; atualizaTextoPastaCachePendente(); }
};
$('btPastaPadrao').onclick = () => { pastaCacheEscolhida = ''; atualizaTextoPastaCachePendente(); };
$('btSalvarOpc').onclick = async () => {
  const o = {
    autoMount: $('optAutoMount').checked,
    autoStart: $('optAutoStart').checked,
    cacheSizeGB: Number($('optCache').value),
    miniaturas: $('optMiniaturas').checked,
    modoEnvio: modoEscolhido(),
    cachePreviasMB: Number($('optPrevias').value),
  };
  if (pastaCacheEscolhida !== undefined) o.pastaCache = pastaCacheEscolhida;
  const r = await chamar($('btSalvarOpc'), 'salvarOpcoes', o);
  if (!r) return;
  pastaCacheEscolhida = undefined;
  toast(
    r.remontar === 'feito'
      ? t('options.toastSavedRemounted')
      : r.remontar === 'depois'
        ? t('options.toastSavedRemountLater')
        : t('options.toastSaved'),
  );
  carregarOpcoes();
};

// ---------- Optional file encryption ----------
function renderCifra(c) {
  if (!c) return;
  $('cifraNova').classList.toggle('oculto', c.existe);
  $('cifraDesbloq').classList.toggle('oculto', !c.precisaSenha);
  $('cifraAtiva').classList.toggle('oculto', !(c.existe && c.desbloqueada));
  if (document.activeElement !== $('optCifrar')) $('optCifrar').checked = c.ligado;
  $('cifraStatus').textContent = !c.existe
    ? t('encryption.statusOff')
    : c.precisaSenha
      ? t('encryption.statusNeedPassword')
      : c.ligado
        ? t('encryption.statusOn')
        : t('encryption.statusOffFuture');
}
const limpaSenhas = () => ['cifraSenha1', 'cifraSenha2', 'cifraSenhaDesbloq', 'cifraAtual', 'cifraNova1', 'cifraNova2'].forEach((id) => { $(id).value = ''; });
$('btCifraLigar').onclick = async () => {
  if ($('cifraSenha1').value.length < 6) return toast(t('encryption.errMinLength'), true);
  if ($('cifraSenha1').value !== $('cifraSenha2').value) return toast(t('encryption.errMismatch'), true);
  if (!confirm(t('encryption.confirmEnable'))) return;
  if (await chamar($('btCifraLigar'), 'cifraLigar', $('cifraSenha1').value)) {
    limpaSenhas();
    toast(t('encryption.toastEnabled'));
  }
};
$('btCifraDesbloq').onclick = async () => {
  if (await chamar($('btCifraDesbloq'), 'cifraDesbloquear', $('cifraSenhaDesbloq').value)) {
    limpaSenhas();
    toast(t('encryption.toastUnlocked'));
  }
};
$('optCifrar').onchange = async () => {
  const r = await chamar(null, $('optCifrar').checked ? 'cifraLigar' : 'cifraDesligar', '');
  if (r) toast($('optCifrar').checked ? t('encryption.toastToggleOn') : t('encryption.toastToggleOff'));
};
$('btCifraTrocar').onclick = async () => {
  if ($('cifraNova1').value !== $('cifraNova2').value) return toast(t('encryption.errNewMismatch'), true);
  if (await chamar($('btCifraTrocar'), 'cifraTrocar', $('cifraAtual').value, $('cifraNova1').value)) {
    limpaSenhas();
    toast(t('encryption.toastPwChanged'));
  }
};
$('btBackup').onclick = async () => { if (await chamar($('btBackup'), 'backup')) toast(t('account.toastBackupDone')); };
$('btDados').onclick = () => api.abrirDados();
$('btLimparPrevias').onclick = async () => { if (await chamar($('btLimparPrevias'), 'limparPrevias')) toast(t('options.toastPreviewCacheCleared')); };
$('btSair').onclick = async () => {
  if (!confirm(t('account.confirmLogout'))) return;
  await chamar($('btSair'), 'sair');
};

// ---------- Sync ----------
let conversas = null;

function atualizaOpcoesIntervaloPersonalizado() {
  const si = $('syncIntervalo');
  for (const opt of si.options) {
    if (opt.dataset.customMin) {
      opt.textContent = t('sync.intervalCustomMin', { minutes: opt.dataset.customMin });
    }
  }
}

function renderSync(sy) {
  if (!sy) return;
  const st = $('syncStatus');
  if (sy.rodando) {
    const p = sy.progresso;
    st.textContent = p
      ? t('sync.statusRunningProgress', {
        chat: p.conversa,
        seen: formatNumber(p.vistos),
        added: formatNumber(p.novos),
      })
      : t('sync.statusRunning');
  } else if (sy.ultimo) {
    st.textContent = t('sync.statusLast', {
      time: quando(sy.ultimo),
      count: formatNumber(sy.marcadas),
    });
  } else {
    st.textContent = sy.marcadas
      ? t('sync.statusReady', { count: formatNumber(sy.marcadas) })
      : t('sync.statusNone');
  }
  $('syncBarra').classList.toggle('oculto', !sy.rodando);
  $('btSincronizar').disabled = !!sy.rodando;
  if (document.activeElement !== $('optSyncAuto')) $('optSyncAuto').checked = sy.auto;
  if (!agendaMexida) {
    $('syncModo').value = sy.modo;
    const si = $('syncIntervalo');
    if (![...si.options].some((x) => Number(x.value) === sy.intervaloMin)) {
      const opt = new Option(t('sync.intervalCustomMin', { minutes: sy.intervaloMin }), String(sy.intervaloMin));
      opt.dataset.customMin = String(sy.intervaloMin);
      si.add(opt);
    }
    si.value = String(sy.intervaloMin);
    $('syncHorario').value = sy.horario;
    atualizaAgenda();
  }
  $('syncProxima').textContent = !sy.auto
    ? t('sync.nextAutoOff')
    : !sy.marcadas
      ? t('sync.nextNeedChat')
      : sy.proxima
        ? t('sync.nextScheduled', { time: quando(Math.max(sy.proxima, Date.now())) })
        : '';
  desenharPastas(sy.pastas || []);
}

let pastasAssin = '';
function desenharPastas(lista) {
  const assin = getLocale() + '|' + JSON.stringify(lista);
  if (assin === pastasAssin) return;
  pastasAssin = assin;
  const el = $('listaPastas');
  el.textContent = '';
  if (!lista.length) {
    const p = document.createElement('p');
    p.className = 'vazio';
    p.textContent = t('sync.foldersEmpty');
    el.appendChild(p);
    return;
  }
  for (const p of lista) {
    const row = document.createElement('div');
    row.className = 'conv';
    row.innerHTML = '<span class="t"></span><span class="tag"></span>';
    const nomePasta = p.path.slice(1);
    row.querySelector('.t').textContent = nomePasta + (p.title && p.title !== nomePasta ? t('sync.folderChannelSuffix', { title: p.title }) : '');
    row.querySelector('.tag').textContent = p.apagado
      ? t('sync.folderDeleted')
      : p.off
        ? t('sync.folderOffDrive')
        : t('sync.folderSynced', { count: formatNumber(p.arquivos) });
    if (p.off && !p.apagado) {
      const b = document.createElement('button');
      b.className = 'sec';
      b.textContent = t('sync.folderBringBackBtn');
      b.onclick = async () => {
        if (await chamar(b, 'reativarPasta', p.chave)) toast(t('sync.toastFolderRestored'));
      };
      row.appendChild(b);
    }
    el.appendChild(row);
  }
}

function rotuloConversa(kind) {
  if (kind === 'salvas') return t('sync.kindSaved');
  if (kind === 'canal') return t('sync.kindChannel');
  if (kind === 'grupo') return t('sync.kindGroup');
  return '';
}

function tituloConversaVisivel(c) {
  return c.kind === 'salvas' ? t('sync.kindSaved') : c.title;
}

function renderEstadoListaConvVazia() {
  const lista = $('listaConv');
  lista.textContent = '';
  const p = document.createElement('p');
  p.className = 'vazio';
  if (conversasEstado === 'carregando') p.textContent = t('sync.chatsLoading');
  else if (conversasEstado === 'erro') p.textContent = t('sync.chatsLoadError');
  else p.textContent = t('sync.chatsNeedConnect');
  lista.appendChild(p);
}

function desenharConversas() {
  if (!conversas) { renderEstadoListaConvVazia(); return; }
  const lista = $('listaConv');
  const f = $('filtroConv').value.trim().toLowerCase();
  lista.textContent = '';
  const mostrarLista = conversas.filter((c) => {
    if (!f) return true;
    const vis = tituloConversaVisivel(c).toLowerCase();
    return vis.includes(f) || String(c.title || '').toLowerCase().includes(f);
  });
  if (!mostrarLista.length) {
    const p = document.createElement('p');
    p.className = 'vazio';
    p.textContent = t('sync.chatsNoMatch');
    lista.appendChild(p);
    return;
  }
  for (const c of mostrarLista) {
    const el = document.createElement('label');
    el.className = 'conv';
    el.innerHTML = '<input type="checkbox"><span class="t"></span><span class="tag"></span>';
    el.querySelector('input').checked = c.on;
    el.querySelector('input').onchange = (e) => { c.on = e.target.checked; };
    el.querySelector('.t').textContent = tituloConversaVisivel(c);
    el.querySelector('.tag').textContent = [
      rotuloConversa(c.kind),
      c.kind !== 'salvas' && c.criador ? t('sync.badgeMine') : '',
      c.jaSincronizada ? t('sync.badgeSynced') : '',
    ].filter(Boolean).join(' · ');
    lista.appendChild(el);
  }
}

async function carregarConversas() {
  conversasEstado = 'carregando';
  renderEstadoListaConvVazia();
  const r = await chamar(null, 'conversas');
  if (!r) {
    conversasEstado = 'erro';
    renderEstadoListaConvVazia();
    return;
  }
  conversas = r;
  conversasEstado = 'pronto';
  desenharConversas();
}

const escolha = () => (conversas || []).map(({ key, title, kind, ref, on }) => ({ key, title, kind, ref, on }));
$('filtroConv').addEventListener('input', () => conversas && desenharConversas());
$('btMarcarMeus').onclick = () => { if (!conversas) return; conversas.forEach((c) => { c.on = c.kind === 'salvas' || c.criador; }); desenharConversas(); };
$('btDesmarcar').onclick = () => { if (!conversas) return; conversas.forEach((c) => { c.on = false; }); desenharConversas(); };
$('btSalvarConv').onclick = async () => {
  if (conversas && await chamar($('btSalvarConv'), 'salvarSync', { conversas: escolha() })) {
    toast(t('sync.toastSelectionSaved'));
  }
};
$('optSyncAuto').onchange = () => chamar(null, 'salvarSync', { conversas: [], auto: $('optSyncAuto').checked });

let agendaMexida = false;
function atualizaAgenda() {
  $('lblIntervalo').classList.toggle('oculto', $('syncModo').value !== 'intervalo');
  $('lblHorario').classList.toggle('oculto', $('syncModo').value !== 'horario');
}
for (const id of ['syncModo', 'syncIntervalo', 'syncHorario']) {
  $(id).addEventListener('input', () => { agendaMexida = true; atualizaAgenda(); });
}
$('btSalvarAgenda').onclick = async () => {
  const r = await chamar($('btSalvarAgenda'), 'salvarSync', {
    conversas: [],
    auto: $('optSyncAuto').checked,
    modo: $('syncModo').value,
    intervaloMin: Number($('syncIntervalo').value),
    horario: $('syncHorario').value,
  });
  if (r) {
    agendaMexida = false;
    toast(
      $('syncModo').value === 'horario'
        ? t('sync.toastScheduleSavedDaily', { time: $('syncHorario').value })
        : t('sync.toastScheduleSaved'),
    );
  }
};
$('btSincronizar').onclick = async () => {
  if (conversas && !(await chamar($('btSincronizar'), 'salvarSync', { conversas: escolha() }))) return;
  if (conversas && !conversas.some((c) => c.on)) return toast(t('sync.toastNeedOneChat'), true);
  if (await chamar($('btSincronizar'), 'sincronizar')) toast(t('sync.toastSyncStarted'));
};
$('btBuscar').onclick = async () => {
  const r = await chamar($('btBuscar'), 'buscarMudancas');
  if (r !== null) toast(r === true ? t('sync.toastChangesApplied') : t('sync.toastAlreadyUpToDate'));
};

// ---------- Language switching & startup ----------
function rerenderDynamic() {
  pastasAssin = '';
  atualizaOpcoesIntervaloPersonalizado();
  previa();
  atualizaDicaCodigo();
  atualizaTextoPastaCachePendente();
  if (conversas) desenharConversas();
  else renderEstadoListaConvVazia();
  if (estado) render(estado);
}

onLocaleChange(rerenderDynamic);

bindLanguageSelectors([$('seletorIdiomaLogin'), $('seletorIdiomaOpcoes')], async (code) => {
  sincronizandoIdioma = true;
  try {
    const res = await setLocale(api, code);
    if (res) {
      ultimoIdiomaSincronizado = res.locale;
      toast(t('lang.changedToast', { label: res.label }));
    }
  } finally {
    sincronizandoIdioma = false;
  }
});

api.aoMudarEstado((s) => {
  estado = s;
  if (isI18nReady()) render(s);
});

Promise.all([
  initI18n(api),
  chamar(null, 'estado'),
]).then(([, s]) => {
  const cur = s || estado;
  if (cur) render(cur);
  else rerenderDynamic();
});
