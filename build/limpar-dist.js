// 清除 dist\ 中舊版本的 .exe／.blockmap 檔案，僅保留 package.json 所指定的目前版本。
// 每次執行 "npm run dist" 前後會自動執行（建置後再清理先前被佔用的檔案）。
const fs = require('fs');
const path = require('path');
const { version } = require('../package.json');
const dist = path.join(__dirname, '..', 'dist');
if (!fs.existsSync(dist)) process.exit(0);
for (const f of fs.readdirSync(dist)) {
  const m = /^Xerife-TeleDisco-(\d+\.\d+\.\d+)-/.exec(f);
  if (!m || m[1] === version) continue;
  try { fs.rmSync(path.join(dist, f), { force: true }); console.log('已刪除舊檔：', f); }
  catch (e) { console.log('檔案使用中（請關閉應用程式後重試）：', f); }
}
