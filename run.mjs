// 아트잡맵 공고 수집 실행기 (GitHub Actions에서 하루 네 번 돈다)
// 이전 data.json을 바탕으로 새 공고만 상세를 받아 붙이고, 결과를 data.json에 쓴다.
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

globalThis.DOMParser = new JSDOM('').window.DOMParser;
await import('./collect.js');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const jars = {};
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fetchText(url, o = {}) {
  const headers = { 'User-Agent': UA, 'Accept-Language': 'ko-KR,ko;q=0.9' };
  if (o.method === 'POST') headers['Content-Type'] = 'application/x-www-form-urlencoded; charset=UTF-8';
  if (o.ajax) headers['X-Requested-With'] = 'XMLHttpRequest';
  if (o.jar && jars[o.jar]) headers.Cookie = Object.entries(jars[o.jar]).map(([k, v]) => k + '=' + v).join('; ');
  let last;
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch(url, { method: o.method || 'GET', body: o.body, headers, signal: AbortSignal.timeout(40000) });
      if (o.jar) {
        const j = (jars[o.jar] = jars[o.jar] || {});
        for (const c of r.headers.getSetCookie?.() || []) { const [kv] = c.split(';'); const i = kv.indexOf('='); if (i > 0) j[kv.slice(0, i).trim()] = kv.slice(i + 1).trim(); }
      }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.text();
    } catch (e) { last = e; await sleep(1500 * (t + 1)); }
  }
  // 'fetch failed'만으로는 원인을 알 수 없어 연결 오류 코드(예: UND_ERR_CONNECT_TIMEOUT)를 붙인다
  const code = last?.cause?.code || last?.cause?.name;
  throw code ? new Error(last.message + ' (' + code + ')') : last;
}

const kst = () => new Date(Date.now() + 9 * 36e5).toISOString();
const prev = JSON.parse(fs.readFileSync('data.json', 'utf8'));
const alioKey = (process.env.DATA_GO_KR_KEY || '').trim();
console.log('잡알리오 인증키:', alioKey ? '있음' : '없음 (잡알리오 건너뜀)');
const r = await globalThis.ArtJobCollect.collect(fetchText, { base: prev.items || [], progress: m => console.log(m), alioKey, state: prev.state || {} });
const s = r.stat;
console.log(JSON.stringify(s));
if (r.items.length < 150 || s.am < 100) {
  console.error('받은 공고가 너무 적어 data.json을 바꾸지 않습니다.', r.items.length, s.errors);
  process.exit(1);
}
// 수집에 실패해 지난번 공고를 이어 쓴 출처도 있으니, 출처 목록과 건수는 실제로 남은 공고 수로 정한다
const have = {}; for (const x of r.items) have[x.s] = (have[x.s] || 0) + 1;
for (const k of ['jo', 'mc', 'mp']) s[k] = have[k] || 0;
const notes = {
  am: `예술경영지원센터 운영 · 마감/종료 제외 · 진행중 공고 · 최근 76일 등록 ${s.am}건`,
  ak: `한국문화예술위원회 · 마감일이 지나지 않은 공고 ${s.ak}건`,
  an: `한국문화예술위원회 운영 · 지원사업 찾기 ‘인력’ 진행중 공고 중 개인이 지원하는 일자리 ${s.an}건`,
  jo: `재정경제부 공공기관 채용정보(공공데이터포털 API) · 접수 중 공고 중 문화예술 관련 기관 ${s.jo}건`,
  mc: `문화체육관광부 누리집 채용정보(본부·소속기관·공공기관 연동) · 체육·관광·언론 기관과 합격자 발표 제외 ${s.mc}건`,
  mp: `인사혁신처 공공취업정보(공공데이터포털 API) · 국가유산청·지자체 박물관·미술관·예술단 등 문화예술 관련 공고 ${s.mp}건`
};
const srcs = (prev.sources || []).filter(x => !['jo', 'mc', 'mp'].includes(x.k) || have[x.k]);
if (s.jo > 0 && !srcs.some(x => x.k === 'jo')) srcs.push({ k: 'jo', n: '잡알리오', url: 'https://job.alio.go.kr/recruit.do', note: '' });
if (s.mp > 0 && !srcs.some(x => x.k === 'mp')) srcs.push({ k: 'mp', n: '나라일터', url: 'https://www.gojobs.go.kr', note: '' });
if (s.mc > 0 && !srcs.some(x => x.k === 'mc')) srcs.push({ k: 'mc', n: '문체부 채용정보', url: 'https://www.mcst.go.kr/site/s_notice/notice/jobList.jsp', note: '' });
const D = { v: 2, updated: kst().slice(0, 16) + '+09:00', by: 'github-actions', stat: { am: s.am, ak: s.ak, an: s.an, jo: s.jo, joAll: s.joAll, joDup: s.joDup, mc: s.mc, mcAll: s.mcAll, mcDup: s.mcDup, mp: s.mp, mpAll: s.mpAll, mpDup: s.mpDup, newAm: s.newAm, errors: s.errors },
  sources: srcs.map(x => ({ ...x, note: notes[x.k] || x.note })), items: r.items, state: r.state };
fs.writeFileSync('data.json', JSON.stringify(D));
console.log('저장:', D.updated, r.items.length + '건');
