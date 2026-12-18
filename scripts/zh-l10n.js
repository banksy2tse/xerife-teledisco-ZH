#!/usr/bin/env node
'use strict';

/**
 * Xerife TeleDisco — 中文在地化與文件翻譯腳本
 *
 * 功能：
 *   1. 安全保留原始葡萄牙文文件為 README.pt-BR.md、LEIA-ME.pt-BR.md、LICENCA.pt-BR.txt（絕不覆蓋有效原文）
 *   2. 產生完整的繁體中文（zh-TW）與簡體中文（zh-CN）文件與授權參考譯文（保留原始法律條文全文）
 *   3. 將選定語系套用至根目錄 README.md、LEIA-ME.md、LICENCA.txt
 *   4. 同步中文化輔助／建置腳本（build.bat、rodar.bat、build/definir-chave.js、build/limpar-dist.js、publicar-github.ps1）
 *   5. 提供 --verify 完整性驗證、--status 狀態檢視、--restore 還原原文與 --help 中文說明
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { SCRIPT_TEMPLATES } = require('./translations/scripts-l10n');

const ROOT = path.resolve(__dirname, '..');
const TRANSLATIONS_DIR = path.join(__dirname, 'translations');
const UTF8_BOM = Buffer.from([0xef, 0xbb, 0xbf]);
const UPSTREAM_REPO_URL = 'https://github.com/XerifeTech-code/xerife-teledisco';

const SUPPORTED_LANGS = ['zh-TW', 'zh-CN', 'pt-BR'];

const LANG_ALIASES = {
  'zh-tw': 'zh-TW',
  'zh_tw': 'zh-TW',
  'zh-hant': 'zh-TW',
  'hant': 'zh-TW',
  'tw': 'zh-TW',
  'tc': 'zh-TW',
  'zh-cn': 'zh-CN',
  'zh_cn': 'zh-CN',
  'zh-hans': 'zh-CN',
  'hans': 'zh-CN',
  'cn': 'zh-CN',
  'sc': 'zh-CN',
  'pt-br': 'pt-BR',
  'pt_br': 'pt-BR',
  'pt': 'pt-BR',
};

const LANG_LABELS = {
  'zh-TW': '繁體中文 (zh-TW)',
  'zh-CN': '简体中文 (zh-CN)',
  'pt-BR': 'Português (pt-BR)',
};

const REQUIRED_IMAGES = [
  'docs/imagens/00-capa.png',
  'docs/imagens/01-unidade-montada.png',
  'docs/imagens/02-login-qr-code.png',
  'docs/imagens/03-login-telefone.png',
  'docs/imagens/04-login-salvo.png',
  'docs/imagens/05-sincronizar-conversas.png',
  'docs/imagens/06-pastas-canais.png',
  'docs/imagens/07-opcoes-miniaturas.png',
  'docs/imagens/08-registro.png',
  'docs/imagens/09-como-funciona.png',
  'docs/imagens/10-opcoes-envio-direto.png',
  'docs/imagens/11-opcoes-criptografia.png',
  'docs/imagens/12-sincronizar-agenda.png',
];

const DOC_SPECS = [
  {
    key: 'README',
    active: 'README.md',
    pt: 'README.pt-BR.md',
    tw: 'README.zh-TW.md',
    cn: 'README.zh-CN.md',
    tplTw: 'readme.zh-TW.md',
    tplCn: 'readme.zh-CN.md',
    appendOriginal: false,
  },
  {
    key: 'LEIA-ME',
    active: 'LEIA-ME.md',
    pt: 'LEIA-ME.pt-BR.md',
    tw: 'LEIA-ME.zh-TW.md',
    cn: 'LEIA-ME.zh-CN.md',
    tplTw: 'leia-me.zh-TW.md',
    tplCn: 'leia-me.zh-CN.md',
    appendOriginal: false,
  },
  {
    key: 'LICENCA',
    active: 'LICENCA.txt',
    pt: 'LICENCA.pt-BR.txt',
    tw: 'LICENCA.zh-TW.txt',
    cn: 'LICENCA.zh-CN.txt',
    tplTw: 'licenca.zh-TW.txt',
    tplCn: 'licenca.zh-CN.txt',
    appendOriginal: true,
  },
];

const HELPER_SCRIPTS = Object.keys(SCRIPT_TEMPLATES);

function repoPath(rel) {
  return path.join(ROOT, rel);
}

function normalizeEol(text, eol = '\r\n') {
  return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n/g, eol);
}

function countCjk(text) {
  const matches = text.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g);
  return matches ? matches.length : 0;
}

function hasBom(buf) {
  return buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
}

function decodeStrictUtf8(buf) {
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const text = decoder.decode(buf);
  if (text.includes('\uFFFD')) {
    throw new Error('包含無效的 UTF-8 替代字元 (U+FFFD)');
  }
  return text.startsWith('\uFEFF') ? text.slice(1) : text;
}

function readUtf8File(filePath) {
  const buf = fs.readFileSync(filePath);
  return { buf, bom: hasBom(buf), text: decodeStrictUtf8(buf) };
}

function writeIdempotent(relPath, content, { bom = false, eol = '\r\n' } = {}) {
  const fullPath = repoPath(relPath);
  const normalized = normalizeEol(content, eol);
  const bodyBuf = Buffer.from(normalized, 'utf8');
  const nextBuf = bom ? Buffer.concat([UTF8_BOM, bodyBuf]) : bodyBuf;

  const existed = fs.existsSync(fullPath);
  if (existed) {
    const curBuf = fs.readFileSync(fullPath);
    if (curBuf.equals(nextBuf)) {
      return 'unchanged';
    }
  }
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, nextBuf);
  return existed ? 'updated' : 'created';
}

function looksLikePortugueseOriginal(text, docKey) {
  if (countCjk(text) > 10) return false;
  if (docKey === 'README') {
    return text.includes('Transforme o Telegram') && text.includes('Perguntas frequentes');
  }
  if (docKey === 'LEIA-ME') {
    return text.includes('notas de desenvolvimento') && text.includes('Regras importantes');
  }
  if (docKey === 'LICENCA') {
    return text.includes('Licença de uso') && text.includes('O Xerife TeleDisco é GRATUITO');
  }
  return false;
}

function detectDocLanguage(text, docKey) {
  if (looksLikePortugueseOriginal(text, docKey)) return 'pt-BR';
  const cjk = countCjk(text);
  if (cjk < 50) return 'unknown';

  if (docKey === 'README') {
    if (text.includes('<b>繁體中文</b>')) return 'zh-TW';
    if (text.includes('<b>简体中文</b>')) return 'zh-CN';
  } else if (docKey === 'LEIA-ME') {
    if (text.includes('**繁體中文**')) return 'zh-TW';
    if (text.includes('**简体中文**')) return 'zh-CN';
  } else if (docKey === 'LICENCA') {
    if (text.includes('繁體中文參考譯文')) return 'zh-TW';
    if (text.includes('简体中文参考译文')) return 'zh-CN';
  }

  // 後備啟發式偵測
  const twHits = (text.match(/[繁體檔案資料夾授權簡體預設]/g) || []).length;
  const cnHits = (text.match(/[简体文件夹授权默认隐藏]/g) || []).length;
  if (twHits > cnHits) return 'zh-TW';
  if (cnHits > twHits) return 'zh-CN';
  return 'unknown';
}

function detectScriptLanguage(relPath) {
  const fullPath = repoPath(relPath);
  if (!fs.existsSync(fullPath)) return 'missing';
  const { text } = readUtf8File(fullPath);
  const norm = normalizeEol(text, '\n');
  const tpl = SCRIPT_TEMPLATES[relPath];
  for (const lang of SUPPORTED_LANGS) {
    if (norm === normalizeEol(tpl[lang], '\n')) return lang;
  }
  return countCjk(text) > 0 ? 'custom-zh' : 'custom';
}

function preservePortugueseBackups() {
  const results = [];
  for (const spec of DOC_SPECS) {
    const ptFull = repoPath(spec.pt);
    const activeFull = repoPath(spec.active);

    if (fs.existsSync(ptFull)) {
      const ptData = readUtf8File(ptFull);
      if (looksLikePortugueseOriginal(ptData.text, spec.key)) {
        results.push({ file: spec.pt, status: 'preserved' });
        continue;
      }
      // 若現有 .pt-BR 檔異常，嘗試從仍是原文的主檔搶救；絕不寫入中文
      if (fs.existsSync(activeFull)) {
        const activeData = readUtf8File(activeFull);
        if (looksLikePortugueseOriginal(activeData.text, spec.key)) {
          fs.writeFileSync(ptFull, activeData.buf);
          results.push({ file: spec.pt, status: 'repaired' });
          continue;
        }
      }
      throw new Error(
        `安全中止：${spec.pt} 內容並非有效的原始葡萄牙文，且 ${spec.active} 也不是原文，拒絕以中文覆蓋備份。`
      );
    }

    // 備份尚不存在：僅當主檔為原始葡萄牙文時才建立備份
    if (!fs.existsSync(activeFull)) {
      throw new Error(`找不到原始文件 ${spec.active}，無法建立 ${spec.pt} 備份。`);
    }
    const activeData = readUtf8File(activeFull);
    if (!looksLikePortugueseOriginal(activeData.text, spec.key)) {
      throw new Error(
        `安全中止：找不到 ${spec.pt}，且目前 ${spec.active} 已非原始葡萄牙文。拒絕以中文建立原文備份。`
      );
    }
    fs.writeFileSync(ptFull, activeData.buf);
    results.push({ file: spec.pt, status: 'created' });
  }
  return results;
}

function buildDocContent(spec, lang) {
  if (lang === 'pt-BR') {
    return readUtf8File(repoPath(spec.pt)).text;
  }
  const tplFile = lang === 'zh-TW' ? spec.tplTw : spec.tplCn;
  const tplText = readUtf8File(path.join(TRANSLATIONS_DIR, tplFile)).text;
  if (!spec.appendOriginal) {
    return tplText;
  }
  const origText = readUtf8File(repoPath(spec.pt)).text;
  const trimmedTpl = tplText.replace(/[\r\n]+$/, '');
  const trimmedOrig = origText.replace(/^[\r\n]+/, '').replace(/[\r\n]+$/, '');
  return `${trimmedTpl}\n\n${trimmedOrig}\n`;
}

function statusBadge(st) {
  const map = {
    created: '已建立',
    updated: '已更新',
    unchanged: '已是最新',
    preserved: '已保留原文',
    repaired: '已自原文修復',
  };
  return map[st] || st;
}

function applyLocalization(targetLang) {
  console.log(`\n=== Xerife TeleDisco 中文在地化腳本 ===`);
  console.log(`目標語系：${LANG_LABELS[targetLang]}\n`);

  // 1. 安全保留原始葡萄牙文備份
  const backups = preservePortugueseBackups();
  console.log('[1/4] 原始葡萄牙文備份保護：');
  for (const b of backups) {
    console.log(`  - ${b.file}（${statusBadge(b.status)}）`);
  }

  // 2. 產生繁體中文與簡體中文完整變體文件
  console.log('\n[2/4] 產生繁體中文（zh-TW）與簡體中文（zh-CN）文件：');
  for (const spec of DOC_SPECS) {
    const twContent = buildDocContent(spec, 'zh-TW');
    const cnContent = buildDocContent(spec, 'zh-CN');
    const stTw = writeIdempotent(spec.tw, twContent, { bom: false, eol: '\r\n' });
    const stCn = writeIdempotent(spec.cn, cnContent, { bom: false, eol: '\r\n' });
    console.log(`  - ${spec.tw}（${statusBadge(stTw)}）`);
    console.log(`  - ${spec.cn}（${statusBadge(stCn)}）`);
  }

  // 3. 寫入選定語系至根目錄主文件（README.md、LEIA-ME.md、LICENCA.txt）
  console.log(`\n[3/4] 套用 ${targetLang} 至根目錄主文件：`);
  for (const spec of DOC_SPECS) {
    const activeContent = buildDocContent(spec, targetLang);
    const st = writeIdempotent(spec.active, activeContent, { bom: false, eol: '\r\n' });
    console.log(`  - ${spec.active}（${statusBadge(st)}）`);
  }

  // 4. 同步中文化／還原輔助與建置腳本
  console.log(`\n[4/4] 套用 ${targetLang} 至輔助與建置腳本：`);
  for (const relPath of HELPER_SCRIPTS) {
    const tpl = SCRIPT_TEMPLATES[relPath];
    const st = writeIdempotent(relPath, tpl[targetLang], { bom: tpl.bom, eol: tpl.eol });
    console.log(`  - ${relPath}（${statusBadge(st)}）`);
  }

  console.log(`\n完成！目前啟用語系：${LANG_LABELS[targetLang]}`);
  if (targetLang !== 'pt-BR') {
    console.log('提示：可執行 `node scripts/zh-l10n.js --verify` 執行完整性驗證。');
  }
}

function githubSlug(headingText) {
  return headingText
    .trim()
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
}

function collectMarkdownAnchors(mdText) {
  const anchors = new Set();
  const counts = new Map();
  let inCode = false;
  for (const rawLine of mdText.split(/\r?\n/)) {
    if (/^\s*```/.test(rawLine)) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const m = /^#{1,6}\s+(.+?)\s*$/.exec(rawLine);
    if (!m) continue;
    const base = githubSlug(m[1]);
    if (!base) continue;
    const n = counts.get(base) || 0;
    counts.set(base, n + 1);
    anchors.add(n === 0 ? base : `${base}-${n}`);
  }
  return anchors;
}

function checkMarkdownTocAnchors(mdText) {
  const anchors = collectMarkdownAnchors(mdText);
  const broken = [];
  const linkRe = /\]\(#([^)\s]+)\)/g;
  let m;
  while ((m = linkRe.exec(mdText)) !== null) {
    const target = decodeURIComponent(m[1]);
    if (!anchors.has(target)) {
      broken.push(`#${target}`);
    }
  }
  return broken;
}

function findLeakedPortugueseProse(mdText) {
  const issues = [];
  const lines = mdText.split(/\r?\n/);
  let inFence = false;

  // 常見葡萄牙文非程式碼詞彙（不會誤判英文或技術名詞）
  const ptWordRe =
    /\b(voc[eê]|n[aã]o|est[aá]|arquivos?|vers[aã]o|instala[cç][aã]o|op[cç][oõ]es|criptografia|sincroniza[cç][aã]o|port[aá]til|gr[aá]tis|transforme|perguntas|frequentes|funciona|estrutura|seguran[cç]a|privacidade|licen[cç]a|cr[eé]ditos|regras|hist[oó]rico|baixar|explorador|unidade|bandeja|atalho|usu[aá]rio|computador|celular|senha|pastas?|canais|privados?|mensagens|salvas?|enviar|envio|direto|carregamento|miniaturas|apagado|sozinho|ningu[eé]m|pr[oó]prio|tamb[eé]m|depois|quando|sempre|todos|tudo|onde|mais|menos|para|pelo|pela|entre|sobre|como|qual|quem|aqui|ainda|outro|outra|novo|nova|somente|apenas)\b/gi;

  const ptAccentRe = /[áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ]/;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (/^\s*```/.test(raw)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    // 忽略語言切換列中的 "Português (Original)"
    let line = raw
      .replace(/Português\s*\(Original\)/g, '')
      .replace(/`[^`]*`/g, ' ')
      .replace(/https?:\/\/[^\s)"'>]+/g, ' ')
      .replace(/\]\([^)]*\)/g, ']()')
      .replace(/\b(?:href|src)="[^"]*"/g, '');

    if (ptAccentRe.test(line)) {
      issues.push(`第 ${i + 1} 行疑似含未翻譯葡萄牙文重音字元：${raw.trim().slice(0, 80)}`);
      continue;
    }

    const ptWords = line.match(ptWordRe) || [];
    if (ptWords.length >= 2) {
      issues.push(
        `第 ${i + 1} 行疑似含未翻譯葡萄牙文段落（${ptWords.join(', ')}）：${raw.trim().slice(0, 80)}`
      );
    }
  }
  return issues;
}

function runVerify() {
  console.log('\n=== Xerife TeleDisco 中文在地化完整性驗證 ===\n');
  const errors = [];
  const passes = [];

  const pass = (msg) => {
    passes.push(msg);
    console.log(`  [PASS] ${msg}`);
  };
  const fail = (msg) => {
    errors.push(msg);
    console.error(`  [FAIL] ${msg}`);
  };

  // 1. 檢查所有必要檔案存在且為合法 UTF-8
  const expectedFiles = [
    'README.md',
    'README.zh-TW.md',
    'README.zh-CN.md',
    'README.pt-BR.md',
    'LEIA-ME.md',
    'LEIA-ME.zh-TW.md',
    'LEIA-ME.zh-CN.md',
    'LEIA-ME.pt-BR.md',
    'LICENCA.txt',
    'LICENCA.zh-TW.txt',
    'LICENCA.zh-CN.txt',
    'LICENCA.pt-BR.txt',
    ...HELPER_SCRIPTS,
    'scripts/zh-l10n.js',
    'scripts/zh-l10n.ps1',
  ];

  const loaded = new Map();
  let missingOrBadUtf8 = 0;
  for (const rel of expectedFiles) {
    const full = repoPath(rel);
    if (!fs.existsSync(full)) {
      fail(`缺少必要檔案：${rel}`);
      missingOrBadUtf8++;
      continue;
    }
    try {
      const data = readUtf8File(full);
      if (data.text.trim().length === 0) {
        fail(`檔案內容為空：${rel}`);
        missingOrBadUtf8++;
        continue;
      }
      loaded.set(rel, data);
    } catch (e) {
      fail(`UTF-8 編碼驗證失敗（${rel}）：${e.message}`);
      missingOrBadUtf8++;
    }
  }
  if (missingOrBadUtf8 === 0) {
    pass(`全部 ${expectedFiles.length} 個文件與腳本檔案存在且為合法 UTF-8 編碼`);
  }

  // 2. 驗證葡萄牙文原文備份未被中文覆蓋
  let backupOk = true;
  for (const spec of DOC_SPECS) {
    const pt = loaded.get(spec.pt);
    if (!pt) {
      backupOk = false;
      continue;
    }
    if (!looksLikePortugueseOriginal(pt.text, spec.key)) {
      fail(`原文備份異常：${spec.pt} 未通過原始葡萄牙文檢查（CJK 字數=${countCjk(pt.text)}）`);
      backupOk = false;
    }
  }
  if (backupOk) {
    pass('原始葡萄牙文備份（README.pt-BR.md / LEIA-ME.pt-BR.md / LICENCA.pt-BR.txt）完整無損');
  }

  // 3. 驗證 13 張 docs/imagens/*.png 實體存在且在全部 README*.md 中完整保留
  const missingImgDisk = REQUIRED_IMAGES.filter((img) => !fs.existsSync(repoPath(img)));
  if (missingImgDisk.length > 0) {
    fail(`磁碟上缺少圖片檔：${missingImgDisk.join(', ')}`);
  } else {
    pass(`磁碟上全部 ${REQUIRED_IMAGES.length} 張 docs/imagens/*.png 圖片檔均存在`);
  }

  for (const readmeRel of ['README.md', 'README.zh-TW.md', 'README.zh-CN.md', 'README.pt-BR.md']) {
    const doc = loaded.get(readmeRel);
    if (!doc) continue;
    const missingRefs = REQUIRED_IMAGES.filter((img) => !doc.text.includes(img));
    if (!doc.text.includes('assets/icon.png')) {
      missingRefs.push('assets/icon.png');
    }
    if (missingRefs.length > 0) {
      fail(`${readmeRel} 缺少圖片參照：${missingRefs.join(', ')}`);
    } else {
      pass(`${readmeRel} 完整保留全部 13 張 docs/imagens/*.png 與 assets/icon.png 參照`);
    }
  }

  // 4. 驗證主文件目前啟用語系為中文且與對應變體完全一致
  const activeLangs = {};
  for (const spec of DOC_SPECS) {
    const doc = loaded.get(spec.active);
    if (!doc) continue;
    const detected = detectDocLanguage(doc.text, spec.key);
    activeLangs[spec.key] = detected;
    if (detected !== 'zh-TW' && detected !== 'zh-CN') {
      fail(
        `${spec.active} 目前語系為 "${detected}" 而非中文（請執行 node scripts/zh-l10n.js --lang zh-TW 或 zh-CN）`
      );
      continue;
    }
    const variantRel = detected === 'zh-TW' ? spec.tw : spec.cn;
    const variantDoc = loaded.get(variantRel);
    if (variantDoc && normalizeEol(doc.text, '\n') !== normalizeEol(variantDoc.text, '\n')) {
      fail(`${spec.active} 與對應變體 ${variantRel} 內容不一致`);
    }
  }
  const activeLangSet = new Set(Object.values(activeLangs));
  const activeChineseLang =
    activeLangSet.size === 1 && (activeLangSet.has('zh-TW') || activeLangSet.has('zh-CN'))
      ? [...activeLangSet][0]
      : null;

  if (activeChineseLang) {
    pass(
      `根目錄主文件（README.md / LEIA-ME.md / LICENCA.txt）一致啟用 ${LANG_LABELS[activeChineseLang]}`
    );
  } else if (Object.keys(activeLangs).length === 3) {
    fail(`根目錄主文件語系不一致或未啟用中文：${JSON.stringify(activeLangs)}`);
  }

  // 5. 驗證語系切換列與在地化腳本說明段落 + TOC 錨點
  for (const readmeRel of ['README.md', 'README.zh-TW.md', 'README.zh-CN.md']) {
    const doc = loaded.get(readmeRel);
    if (!doc) continue;
    const hasSwitcher =
      doc.text.includes('繁體中文') &&
      doc.text.includes('简体中文') &&
      doc.text.includes('Português (Original)') &&
      doc.text.includes('README.pt-BR.md');
    if (!hasSwitcher) {
      fail(`${readmeRel} 缺少頂部語言切換列`);
    }
    if (!doc.text.includes('scripts/zh-l10n.js')) {
      fail(`${readmeRel} 缺少 scripts/zh-l10n.js 中文在地化腳本使用說明`);
    }
    const brokenAnchors = checkMarkdownTocAnchors(doc.text);
    if (brokenAnchors.length > 0) {
      fail(`${readmeRel} 含有失效的內部錨點連結：${brokenAnchors.join(', ')}`);
    } else if (hasSwitcher && doc.text.includes('scripts/zh-l10n.js')) {
      pass(`${readmeRel} 語言切換列、腳本使用說明與全部目錄錨點均有效`);
    }
  }

  // 5b. 驗證原作者原始專案網址（https://github.com/XerifeTech-code/xerife-teledisco）出現在中文說明文件
  const upstreamCheckedDocs = [
    'README.md',
    'README.zh-TW.md',
    'README.zh-CN.md',
    'LEIA-ME.md',
    'LEIA-ME.zh-TW.md',
    'LEIA-ME.zh-CN.md',
  ];
  const missingUpstreamDocs = [];
  for (const rel of upstreamCheckedDocs) {
    const doc = loaded.get(rel);
    if (!doc || !doc.text.includes(UPSTREAM_REPO_URL)) {
      missingUpstreamDocs.push(rel);
    }
  }
  if (missingUpstreamDocs.length > 0) {
    fail(`以下中文文件缺少原作者原始專案網址 (${UPSTREAM_REPO_URL})：${missingUpstreamDocs.join(', ')}`);
  } else {
    pass(`全部中文文件（README*.md / LEIA-ME*.md）均明確標註原作者原始專案網址 (${UPSTREAM_REPO_URL})`);
  }

  // 6. 驗證中文內容字數與繁簡區隔
  const cjkThresholds = [
    ['README.md', 2000],
    ['README.zh-TW.md', 2000],
    ['README.zh-CN.md', 2000],
    ['LEIA-ME.md', 1000],
    ['LEIA-ME.zh-TW.md', 1000],
    ['LEIA-ME.zh-CN.md', 1000],
    ['LICENCA.txt', 150],
    ['LICENCA.zh-TW.txt', 150],
    ['LICENCA.zh-CN.txt', 150],
  ];
  let cjkOk = true;
  for (const [rel, minCjk] of cjkThresholds) {
    const doc = loaded.get(rel);
    if (!doc) {
      cjkOk = false;
      continue;
    }
    const count = countCjk(doc.text);
    if (count < minCjk) {
      fail(`${rel} 中文內容不足（目前 ${count} 字，需至少 ${minCjk} 字）`);
      cjkOk = false;
    }
  }
  const twReadme = loaded.get('README.zh-TW.md');
  const cnReadme = loaded.get('README.zh-CN.md');
  if (twReadme && (!twReadme.text.includes('檔案') || !twReadme.text.includes('資料夾'))) {
    fail('README.zh-TW.md 未包含繁體中文詞彙特徵（檔案／資料夾）');
    cjkOk = false;
  }
  if (cnReadme && (!cnReadme.text.includes('文件') || !cnReadme.text.includes('文件夹'))) {
    fail('README.zh-CN.md 未包含簡體中文詞彙特徵（文件／文件夹）');
    cjkOk = false;
  }
  if (cjkOk) {
    pass('全部中文文件具備充足的繁體／簡體中文覆蓋量且繁簡用詞區隔正確');
  }

  // 7. 驗證 6 份中文 Markdown 文件中零殘留未翻譯葡萄牙文段落
  const zhMarkdownDocs = [
    'README.md',
    'README.zh-TW.md',
    'README.zh-CN.md',
    'LEIA-ME.md',
    'LEIA-ME.zh-TW.md',
    'LEIA-ME.zh-CN.md',
  ];
  let leakTotal = 0;
  for (const rel of zhMarkdownDocs) {
    const doc = loaded.get(rel);
    if (!doc) continue;
    const leaks = findLeakedPortugueseProse(doc.text);
    if (leaks.length > 0) {
      leakTotal += leaks.length;
      for (const item of leaks.slice(0, 5)) {
        fail(`${rel} 偵測到殘留葡萄牙文：${item}`);
      }
      if (leaks.length > 5) {
        fail(`${rel} 另有 ${leaks.length - 5} 處疑似殘留葡萄牙文`);
      }
    }
  }
  if (leakTotal === 0) {
    pass(`全部 ${zhMarkdownDocs.length} 份中文 Markdown 文件零殘留未翻譯葡萄牙文段落`);
  }

  // 8. 驗證授權檔完整保留原始法律條文全文
  const origLicense = loaded.get('LICENCA.pt-BR.txt');
  if (origLicense) {
    const origNorm = normalizeEol(origLicense.text, '\n').trim();
    let licOk = true;
    for (const rel of ['LICENCA.txt', 'LICENCA.zh-TW.txt', 'LICENCA.zh-CN.txt']) {
      const doc = loaded.get(rel);
      if (!doc) {
        licOk = false;
        continue;
      }
      const norm = normalizeEol(doc.text, '\n');
      if (!norm.includes(origNorm)) {
        fail(`${rel} 未完整保留原始 LICENCA.pt-BR.txt 法律條文全文`);
        licOk = false;
      }
    }
    if (licOk) {
      pass('LICENCA.txt / LICENCA.zh-TW.txt / LICENCA.zh-CN.txt 均附中文譯文且完整保留原始法律條文');
    }
  }

  // 9. 驗證中文化後的輔助與建置腳本（編碼、chcp 65001、BOM、JS 語法與關鍵邏輯）
  let scriptsOk = true;
  for (const batRel of ['build.bat', 'rodar.bat']) {
    const f = loaded.get(batRel);
    if (!f) {
      scriptsOk = false;
      continue;
    }
    if (f.bom) {
      fail(`${batRel} 不可包含 UTF-8 BOM（會導致 Windows CMD 無法解析 @echo off）`);
      scriptsOk = false;
    }
    if (!/chcp\s+65001\s*>nul/i.test(f.text)) {
      fail(`${batRel} 缺少 chcp 65001 >nul（CMD 顯示中文將亂碼）`);
      scriptsOk = false;
    }
    if (countCjk(f.text) < 6) {
      fail(`${batRel} 缺少中文終端機提示訊息`);
      scriptsOk = false;
    }
  }
  if (loaded.get('build.bat') && !loaded.get('build.bat').text.includes('npm run dist')) {
    fail('build.bat 缺少關鍵指令 npm run dist');
    scriptsOk = false;
  }
  if (loaded.get('rodar.bat') && !loaded.get('rodar.bat').text.includes('npx electron .')) {
    fail('rodar.bat 缺少關鍵指令 npx electron .');
    scriptsOk = false;
  }

  for (const jsRel of ['build/definir-chave.js', 'build/limpar-dist.js', 'scripts/zh-l10n.js']) {
    const f = loaded.get(jsRel);
    if (!f) {
      scriptsOk = false;
      continue;
    }
    try {
      const code = f.text.replace(/^#!.*\r?\n/, '');
      new vm.Script(code, { filename: jsRel });
    } catch (e) {
      fail(`${jsRel} JavaScript 語法錯誤：${e.message}`);
      scriptsOk = false;
    }
    if (countCjk(f.text) < 10) {
      fail(`${jsRel} 缺少中文 CLI 訊息`);
      scriptsOk = false;
    }
  }

  for (const psRel of ['publicar-github.ps1', 'scripts/zh-l10n.ps1']) {
    const f = loaded.get(psRel);
    if (!f) {
      scriptsOk = false;
      continue;
    }
    if (!f.bom) {
      fail(`${psRel} 應使用 UTF-8 with BOM 儲存，以確保 Windows PowerShell 5.1 正確解析中文`);
      scriptsOk = false;
    }
    if (countCjk(f.text) < 15) {
      fail(`${psRel} 缺少中文訊息或註解`);
      scriptsOk = false;
    }
  }
  if (scriptsOk) {
    pass('全部輔助與建置腳本（.bat / .js / .ps1）編碼、語法與中文化驗證均通過');
  }

  console.log(`\n驗證結果：${passes.length} 項通過，${errors.length} 項失敗。`);
  return errors.length === 0 ? 0 : 1;
}

function runStatus() {
  console.log('\n=== Xerife TeleDisco 文件與腳本語言狀態 ===\n');

  console.log('【根目錄主文件（目前啟用語系）】');
  for (const spec of DOC_SPECS) {
    const full = repoPath(spec.active);
    if (!fs.existsSync(full)) {
      console.log(`  - ${spec.active.padEnd(14)} : [缺少]`);
      continue;
    }
    const { text, buf } = readUtf8File(full);
    const lang = detectDocLanguage(text, spec.key);
    const label = LANG_LABELS[lang] || `未知 (${lang})`;
    console.log(
      `  - ${spec.active.padEnd(14)} : ${label}（${buf.length.toLocaleString('en-US')} B，CJK ${countCjk(text)} 字）`
    );
  }

  console.log('\n【各語系文件變體】');
  for (const spec of DOC_SPECS) {
    for (const rel of [spec.tw, spec.cn, spec.pt]) {
      const full = repoPath(rel);
      if (!fs.existsSync(full)) {
        console.log(`  - ${rel.padEnd(20)} : [尚未建立]`);
      } else {
        const { text, buf } = readUtf8File(full);
        console.log(
          `  - ${rel.padEnd(20)} : 存在（${buf.length.toLocaleString('en-US')} B，CJK ${countCjk(text)} 字）`
        );
      }
    }
  }

  console.log('\n【輔助與建置腳本】');
  for (const rel of HELPER_SCRIPTS) {
    const lang = detectScriptLanguage(rel);
    const label = LANG_LABELS[lang] || lang;
    console.log(`  - ${rel.padEnd(24)} : ${label}`);
  }
  console.log('');
}

function printHelp() {
  console.log(`
Xerife TeleDisco — 中文在地化與文件翻譯工具 (scripts/zh-l10n.js)

用法：
  node scripts/zh-l10n.js [選項]

選項：
  --lang <語系>, -l <語系>   指定目標語系並套用至主文件與輔助腳本（預設：zh-TW）
                             支援值：
                               zh-TW  繁體中文（預設）
                               zh-CN  简体中文
                               pt-BR  Português（還原原始葡萄牙文）
  --restore                  等同 --lang pt-BR，還原主文件與輔助腳本為原始葡萄牙文
  --verify                   驗證所有文件、13 張圖片參照、UTF-8 編碼、授權全文與中文完整性
                             通過回傳結束碼 0，失敗回傳非 0
  --status                   顯示目前主文件、各語系變體與輔助腳本的語言狀態
  --help, -h                 顯示本說明訊息

管理範圍：
  • 文件：README.md / LEIA-ME.md / LICENCA.txt 及其 zh-TW / zh-CN / pt-BR 變體
  • 腳本：build.bat、rodar.bat、build/definir-chave.js、build/limpar-dist.js、publicar-github.ps1

常用範例：
  node scripts/zh-l10n.js                  套用繁體中文（zh-TW）
  node scripts/zh-l10n.js --lang zh-CN     切換為簡體中文（zh-CN）
  node scripts/zh-l10n.js --verify         執行完整性驗證
  node scripts/zh-l10n.js --status         檢視目前語言狀態
  node scripts/zh-l10n.js --restore        還原為原始葡萄牙文

Windows PowerShell 包裝腳本：
  .\\scripts\\zh-l10n.ps1 [-Lang zh-TW|zh-CN|pt-BR] [-Verify] [-Status] [-Restore] [-Help]
`.trim());
}

function normalizeLangArg(raw) {
  if (!raw) return null;
  return LANG_ALIASES[String(raw).trim().toLowerCase()] || null;
}

function parseArgs(argv) {
  const opts = {
    mode: 'apply',
    lang: 'zh-TW',
    langSpecified: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.mode = 'help';
      return opts;
    }
    if (arg === '--verify') {
      opts.mode = 'verify';
      continue;
    }
    if (arg === '--status') {
      opts.mode = 'status';
      continue;
    }
    if (arg === '--restore') {
      opts.mode = 'apply';
      opts.lang = 'pt-BR';
      opts.langSpecified = true;
      continue;
    }
    if (arg === '--lang' || arg === '-l') {
      const next = argv[++i];
      const norm = normalizeLangArg(next);
      if (!norm) {
        throw new Error(`不支援的語系參數 "${next || ''}"。有效值：zh-TW、zh-CN、pt-BR`);
      }
      opts.lang = norm;
      opts.langSpecified = true;
      continue;
    }
    if (arg.startsWith('--lang=')) {
      const val = arg.slice('--lang='.length);
      const norm = normalizeLangArg(val);
      if (!norm) {
        throw new Error(`不支援的語系參數 "${val}"。有效值：zh-TW、zh-CN、pt-BR`);
      }
      opts.lang = norm;
      opts.langSpecified = true;
      continue;
    }
    throw new Error(`未知的參數：${arg}（請執行 --help 查看用法）`);
  }

  return opts;
}

function main() {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.mode === 'help') {
      printHelp();
      process.exit(0);
    }
    if (opts.mode === 'status') {
      runStatus();
      process.exit(0);
    }
    if (opts.mode === 'verify') {
      const code = runVerify();
      process.exit(code);
    }
    applyLocalization(opts.lang);
    process.exit(0);
  } catch (err) {
    console.error(`\n[錯誤] ${err.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  SUPPORTED_LANGS,
  REQUIRED_IMAGES,
  UPSTREAM_REPO_URL,
  applyLocalization,
  runVerify,
  runStatus,
  findLeakedPortugueseProse,
  checkMarkdownTocAnchors,
  detectDocLanguage,
  looksLikePortugueseOriginal,
};
