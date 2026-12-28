// 台灣常見的兩層後綴，加上其他國家常見的寫法（com.hk、co.jp、edu.sg）
const TWO =
  /\.((com|edu|org|net|gov|idv|mil|club|ebiz|game)\.tw|(com|edu|org|net|gov|co|ac|or|ne|go|ed|idv)\.[a-z]{2})$/;

/** Google「已授權網域」要的主網域：board.myschool.tw 是 myschool.tw，免費網址是 名字.workers.dev */
export function authDomain(siteUrl) {
  const host = new URL(siteUrl).hostname;
  const three = host.endsWith('.workers.dev') || TWO.test(host);
  return host
    .split('.')
    .slice(three ? -3 : -2)
    .join('.');
}
