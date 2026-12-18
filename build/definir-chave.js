// 寫入將內嵌於 .exe 中的 Telegram 應用程式金鑰（my.telegram.org）。
// 用法：node build/definir-chave.js 1234567 0123456789abcdef0123456789abcdef
const { gravarChaveEmbutida, lerChaveEmbutida } = require('../src/chave-api');
const [apiId, apiHash] = process.argv.slice(2);
if (!/^\d{3,12}$/.test(apiId || '') || !/^[a-f0-9]{32}$/i.test(apiHash || '')) {
  console.error('用法：node build/definir-chave.js <api_id> <api_hash>');
  console.error('請提供有效的 3 至 12 位數字 api_id 與 32 位十六進位 api_hash。');
  process.exit(1);
}
console.log('已寫入至', gravarChaveEmbutida(apiId, apiHash));
console.log('驗證結果：api_id =', lerChaveEmbutida().apiId);
