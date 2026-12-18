'use strict';
// Testes abrangentes de internacionalização (zh-TW / zh-CN / pt-BR),
// paridade de chaves e placeholders, ausência de vazamento em português,
// módulos backend localizados e validação de scripts/zh-l10n.js --verify.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const i18n = require('../src/i18n');
const cifra = require('../src/cifra');
const { categoria, nomeSeguro, importarConversas } = require('../src/sync');
const { IndexStore } = require('../src/index-store');

const LOCALES = ['zh-TW', 'zh-CN', 'pt-BR'];

function placeholdersOf(str) {
  const set = new Set();
  for (const m of String(str).matchAll(/\{([a-zA-Z0-9_]+)\}/g)) set.add(m[1]);
  return [...set].sort();
}

function readJsonStrict(relPath) {
  const full = path.join(ROOT, relPath);
  const raw = fs.readFileSync(full, 'utf8');
  assert.ok(!raw.includes('\uFFFD'), `${relPath} contém caractere inválido U+FFFD`);
  const parsed = JSON.parse(raw);
  assert.ok(parsed && typeof parsed === 'object' && !Array.isArray(parsed), `${relPath} deve ser objeto JSON`);
  return parsed;
}

function assertNoPortugueseLeak(dict, relPath) {
  const ptAccentRe = /[áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ]/;
  const ptWordRe = /\b(você|voce|não|nao|arquivo|arquivos|pasta|pastas|senha|unidade|criptografia|sincronizar|sincronização|conversa|conversas|bandeja|opções|registro|desconectado|montado|desmontado|enviando|baixando|recebendo|obrigado|erro|falha|carregando)\b/i;
  const leaks = [];
  for (const [k, v] of Object.entries(dict)) {
    const clean = String(v).replace(/\{[a-zA-Z0-9_]+\}/g, '');
    if (ptAccentRe.test(clean) || ptWordRe.test(clean)) {
      leaks.push(`${k}: ${JSON.stringify(v)}`);
    }
  }
  assert.strictEqual(leaks.length, 0, `${relPath} contém vazamento de português:\n${leaks.join('\n')}`);
}

function assertDictParity(dirRel, expectedMinKeys) {
  const dicts = {};
  for (const loc of LOCALES) {
    dicts[loc] = readJsonStrict(path.join(dirRel, `${loc}.json`));
  }
  const baseKeys = Object.keys(dicts['zh-TW']).sort();
  assert.ok(baseKeys.length >= expectedMinKeys, `${dirRel}: esperado >= ${expectedMinKeys} chaves, obtido ${baseKeys.length}`);

  for (const loc of LOCALES) {
    const keys = Object.keys(dicts[loc]).sort();
    assert.deepStrictEqual(keys, baseKeys, `${dirRel}/${loc}.json diverge em chaves de zh-TW.json`);
    for (const k of baseKeys) {
      const val = dicts[loc][k];
      assert.strictEqual(typeof val, 'string', `${dirRel}/${loc}.json:${k} não é string`);
      assert.ok(val.trim().length > 0, `${dirRel}/${loc}.json:${k} está vazio`);
      assert.deepStrictEqual(
        placeholdersOf(val),
        placeholdersOf(dicts['zh-TW'][k]),
        `${dirRel}/${loc}.json:${k} possui placeholders diferentes de zh-TW.json`
      );
    }
  }

  assertNoPortugueseLeak(dicts['zh-TW'], `${dirRel}/zh-TW.json`);
  assertNoPortugueseLeak(dicts['zh-CN'], `${dirRel}/zh-CN.json`);

  // Garante diferenciação real entre Chinês Tradicional e Simplificado
  let diffs = 0;
  for (const k of baseKeys) if (dicts['zh-TW'][k] !== dicts['zh-CN'][k]) diffs++;
  assert.ok(diffs > Math.floor(baseKeys.length * 0.4), `${dirRel}: zh-TW e zh-CN parecem pouco diferenciados (${diffs}/${baseKeys.length})`);

  return dicts;
}

(async () => {
  // 1) Core i18n: SUPPORTED_LOCALES, matchSupportedLocale, normalizeLocale, detectLocale, TELEDISCO_LANG
  assert.deepStrictEqual(
    i18n.SUPPORTED_LOCALES.map((x) => x.code),
    ['zh-TW', 'zh-CN', 'pt-BR']
  );
  assert.strictEqual(i18n.matchSupportedLocale('zh-TW'), 'zh-TW');
  assert.strictEqual(i18n.matchSupportedLocale('zh_cn'), 'zh-CN');
  assert.strictEqual(i18n.matchSupportedLocale('PT-BR'), 'pt-BR');
  assert.strictEqual(i18n.matchSupportedLocale('en-US'), null);
  assert.strictEqual(i18n.matchSupportedLocale(''), null);
  assert.strictEqual(i18n.matchSupportedLocale(null), null);

  assert.strictEqual(i18n.normalizeLocale('zh-TW'), 'zh-TW');
  assert.strictEqual(i18n.normalizeLocale('zh_TW'), 'zh-TW');
  assert.strictEqual(i18n.normalizeLocale('zh-HK'), 'zh-TW');
  assert.strictEqual(i18n.normalizeLocale('zh-MO'), 'zh-TW');
  assert.strictEqual(i18n.normalizeLocale('zh-Hant-TW'), 'zh-TW');
  assert.strictEqual(i18n.normalizeLocale('zh-CN'), 'zh-CN');
  assert.strictEqual(i18n.normalizeLocale('zh_SG'), 'zh-CN');
  assert.strictEqual(i18n.normalizeLocale('zh-Hans'), 'zh-CN');
  assert.strictEqual(i18n.normalizeLocale('zh'), 'zh-CN');
  assert.strictEqual(i18n.normalizeLocale('pt-BR'), 'pt-BR');
  assert.strictEqual(i18n.normalizeLocale('pt-PT'), 'pt-BR');
  assert.strictEqual(i18n.normalizeLocale('pt'), 'pt-BR');
  assert.strictEqual(i18n.normalizeLocale('en-US'), 'zh-TW');
  assert.strictEqual(i18n.normalizeLocale('ja-JP'), 'zh-TW');
  assert.strictEqual(i18n.normalizeLocale(''), 'zh-TW');
  assert.strictEqual(i18n.normalizeLocale(undefined), 'zh-TW');

  const prevEnv = process.env.TELEDISCO_LANG;
  const prevLocale = i18n.getLocale();
  try {
    delete process.env.TELEDISCO_LANG;
    assert.strictEqual(i18n.detectLocale('en-US'), 'zh-TW');
    assert.strictEqual(i18n.detectLocale('zh-CN'), 'zh-CN');
    assert.strictEqual(i18n.detectLocale('zh-HK'), 'zh-TW');
    assert.strictEqual(i18n.detectLocale('pt-BR'), 'pt-BR');

    process.env.TELEDISCO_LANG = 'zh-CN';
    assert.strictEqual(i18n.detectLocale('pt-BR'), 'zh-CN');
    process.env.TELEDISCO_LANG = 'pt-BR';
    assert.strictEqual(i18n.detectLocale('zh-TW'), 'pt-BR');
    process.env.TELEDISCO_LANG = 'invalid-lang';
    assert.strictEqual(i18n.detectLocale('zh-TW'), 'zh-TW');

    // Verifica inicialização em subprocesso limpo respeitando TELEDISCO_LANG
    for (const loc of LOCALES) {
      const out = execFileSync(
        process.execPath,
        ['-e', "const i = require('./src/i18n'); process.stdout.write(i.getLocale());"],
        { cwd: ROOT, env: { ...process.env, TELEDISCO_LANG: loc }, encoding: 'utf8' }
      );
      assert.strictEqual(out, loc, `subprocess TELEDISCO_LANG=${loc}`);
    }
    console.log('OK: src/i18n.js (normalizeLocale, detectLocale, TELEDISCO_LANG)');

    // 2) Paridade 100% de chaves e placeholders + ausência de vazamento em português
    const backendDicts = assertDictParity('src/locales', 160);
    const rendererDicts = assertDictParity('renderer/locales', 210);

    // Verifica getClientPayload() e formatDecimal() nos 3 idiomas
    for (const loc of LOCALES) {
      i18n.setLocale(loc);
      const payload = i18n.getClientPayload();
      assert.strictEqual(payload.locale, loc);
      assert.strictEqual(payload.locales.length, 3);
      assert.deepStrictEqual(
        Object.keys(payload.ui).sort(),
        Object.keys(rendererDicts[loc]).sort(),
        `getClientPayload().ui incompleto para ${loc}`
      );
      assert.strictEqual(i18n.formatDecimal(12.34, 1), loc === 'pt-BR' ? '12,3' : '12.3');
    }
    assert.strictEqual(i18n.t('chave.inexistente.teste'), 'chave.inexistente.teste');
    console.log(`OK: paridade de chaves/placeholders (${Object.keys(backendDicts['zh-TW']).length} backend + ${Object.keys(rendererDicts['zh-TW']).length} renderer) e zero vazamento PT`);

    // 3) Verifica que toda chave referenciada no código existe nos arquivos de tradução
    const html = fs.readFileSync(path.join(ROOT, 'renderer', 'index.html'), 'utf8');
    const appJs = fs.readFileSync(path.join(ROOT, 'renderer', 'app.js'), 'utf8');
    for (const m of html.matchAll(/data-i18n(?:-[a-z-]+)?="([^"]+)"/g)) {
      assert.ok(Object.prototype.hasOwnProperty.call(rendererDicts['zh-TW'], m[1]), `Chave ausente em renderer/locales: ${m[1]}`);
    }
    for (const m of appJs.matchAll(/\bt\(\s*['"]([^'"]+)['"]/g)) {
      assert.ok(Object.prototype.hasOwnProperty.call(rendererDicts['zh-TW'], m[1]), `Chave ausente em renderer/locales (app.js): ${m[1]}`);
    }
    const backendFiles = ['main.js', ...fs.readdirSync(path.join(ROOT, 'src')).filter((f) => f.endsWith('.js')).map((f) => path.join('src', f))];
    for (const rel of backendFiles) {
      const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      for (const m of code.matchAll(/(?:i18n\.)?\bt\(\s*['"]([^'"]+)['"]\s*[,)]/g)) {
        if (m[1] === 'chave.inexistente.teste') continue;
        assert.ok(Object.prototype.hasOwnProperty.call(backendDicts['zh-TW'], m[1]), `Chave ausente em src/locales (${rel}): ${m[1]}`);
      }
    }
    for (const k of ['PHONE_NUMBER_INVALID', 'PHONE_CODE_INVALID', 'PHONE_CODE_EXPIRED', 'PASSWORD_HASH_INVALID', 'API_ID_INVALID', 'FLOOD_WAIT', 'PHONE_NUMBER_BANNED']) {
      assert.ok(Object.prototype.hasOwnProperty.call(backendDicts['zh-TW'], `tgErr.${k}`), `Chave ausente: tgErr.${k}`);
    }
    console.log('OK: todas as chaves referenciadas em main.js, src/*.js e renderer/* existem');

    // 4) Módulos backend nos 3 idiomas: cifra.js, sync.js, index-store.js
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tdi18n-'));
    try {
      const { cofre } = cifra.criarCofre('segredo123');
      const expectedByLocale = {
        'zh-TW': {
          short: /至少需要 6 個字元/,
          wrong: /加密密碼不正確/,
          cats: ['照片', '影片', '音樂', '文件', '應用程式', '壓縮檔', '其他'],
          unnamed: '未命名',
          rootErr: /根目錄/,
          notFound: /找不到項目/,
          exists: /已存在/,
          moveSelf: /自身內部/,
          logRe: /同步完成：測試對話 -> 新增 1 個檔案/,
        },
        'zh-CN': {
          short: /至少需要 6 个字符/,
          wrong: /加密密码不正确/,
          cats: ['照片', '视频', '音乐', '文档', '应用程序', '压缩包', '其他'],
          unnamed: '未命名',
          rootErr: /根目录/,
          notFound: /找不到项目/,
          exists: /已存在/,
          moveSelf: /自身内部/,
          logRe: /同步完成：测试对话 -> 新增 1 个文件/,
        },
        'pt-BR': {
          short: /6 caracteres/,
          wrong: /incorreta/,
          cats: ['Fotos', 'Vídeos', 'Músicas', 'Documentos', 'Programas', 'Compactados', 'Outros'],
          unnamed: 'sem nome',
          rootErr: /raiz/,
          notFound: /Não encontrado/,
          exists: /Já existe/,
          moveSelf: /si mesmo/,
          logRe: /Sincronização: Teste -> 1 arquivo/,
        },
      };

      for (const loc of LOCALES) {
        i18n.setLocale(loc);
        const exp = expectedByLocale[loc];

        // cifra.js
        assert.throws(() => cifra.criarCofre('123'), exp.short);
        assert.throws(() => cifra.abrirCofre(cofre, 'errada'), (e) => e.code === 'SENHA' && exp.wrong.test(e.message));

        // sync.js
        assert.deepStrictEqual(
          [
            categoria('a.jpg'),
            categoria('a.mp4'),
            categoria('a.mp3'),
            categoria('a.pdf'),
            categoria('a.exe'),
            categoria('a.zip'),
            categoria('a.unknown'),
          ],
          exp.cats
        );
        assert.strictEqual(nomeSeguro(''), exp.unnamed);
        const idxSync = new IndexStore(path.join(tmp, `sync-${loc}.json`));
        const logs = [];
        const fakeTg = {
          async *varrerMidia() {
            yield { msg: { id: 1, date: 1700000000 }, info: { name: 'a.jpg', size: 10, mime: 'image/jpeg' } };
          },
        };
        const title = loc === 'zh-TW' ? '測試對話' : loc === 'zh-CN' ? '测试对话' : 'Teste';
        await importarConversas(fakeTg, idxSync, [{ key: 'self', title, ref: { type: 'self' }, on: true }], { log: (m) => logs.push(m) });
        assert.ok(logs.some((l) => exp.logRe.test(l)), `log de sync inesperado em ${loc}: ${logs.join('; ')}`);

        // index-store.js (mantém códigos POSIX + mensagens localizadas)
        const idx = new IndexStore(path.join(tmp, `idx-${loc}.json`));
        idx.mkdir('/Dir');
        idx.putFile('/Dir/a.txt', { size: 1, parts: [{ msgId: 1, size: 1 }] });
        assert.throws(() => idx.remove('/'), (e) => e.code === 'EPERM' && exp.rootErr.test(e.message));
        assert.throws(() => idx.remove('/nao-existe'), (e) => e.code === 'ENOENT' && exp.notFound.test(e.message));
        assert.throws(() => idx.mkdir('/Dir'), (e) => e.code === 'EEXIST' && exp.exists.test(e.message));
        assert.throws(() => idx.mkdirp('/Dir/a.txt'), (e) => e.code === 'ENOTDIR');
        assert.throws(() => idx.putFile('/Dir', { size: 1, parts: [] }), (e) => e.code === 'EISDIR');
        assert.throws(() => idx.move('/Dir', '/Dir/Sub'), (e) => e.code === 'EINVAL' && exp.moveSelf.test(e.message));
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
    console.log('OK: cifra.js, sync.js e index-store.js verificados em zh-TW, zh-CN e pt-BR');

    // 5) scripts/zh-l10n.js --verify
    const verifyOut = execFileSync(
      process.execPath,
      [path.join(ROOT, 'scripts', 'zh-l10n.js'), '--verify'],
      { cwd: ROOT, encoding: 'utf8' }
    );
    assert.ok(verifyOut.includes('0 項失敗'), `zh-l10n.js --verify falhou:\n${verifyOut}`);
    console.log('OK: scripts/zh-l10n.js --verify passou com 0 falhas');
  } finally {
    if (prevEnv === undefined) delete process.env.TELEDISCO_LANG;
    else process.env.TELEDISCO_LANG = prevEnv;
    i18n.setLocale(prevLocale);
  }

  console.log('\nTODOS OS TESTES I18N PASSARAM');
  process.exit(0);
})().catch((e) => { console.error('FALHOU:', e); process.exit(1); });
