#!/usr/bin/env node
// 정책대출·규제 변경 감시: 공식 페이지의 금리표 숫자와 보도자료 제목을 읽어 지난번과 비교하고, 달라진 게 있으면 카카오톡으로 알린다.
// 규칙표는 자동으로 바꾸지 않는다 — 감지·알림·초안(data/watch/)까지만. 확정은 사람이 규칙표에 새 버전으로 넣는다.
//   node scripts/watch-policy.mjs [--notify] [--probe]
//   --probe: 각 소스의 응답·추출 결과를 그대로 보여준다(파싱 점검용, 상태 저장 안 함)
//   --try=URL,URL: 후보 URL의 응답·제목 추출만 찍어 본다(소스 고를 때)
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/regions.mjs';
import { kakaoMemo } from './lib/kakao.mjs';
import { serviceKey, getXml } from './lib/datago.mjs';

const args = new Set(process.argv.slice(2));
const notify = args.has('--notify'), probe = args.has('--probe');
const tryUrls = [...args].find((a) => a.startsWith('--try='))?.slice(6).split(',').filter(Boolean) ?? [];   // 소스 후보 URL 점검용
const OUT = join(ROOT, 'data', 'watch');
const STATE = join(OUT, 'policy-state.json');
const today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);   // KST
const notices = [];
const note = (m) => { console.log(m); notices.push(m); };

// 감시 대상 — 공식 기관 페이지만
const PAGES = [
  // 주금공 누리집이 2026-11-30 무렵 바뀌어 금리표 화면(/ko/sub01/sub01_01_04.do)을 더는 읽을 수 없다(내용을 접속 뒤에 따로 불러온다)
  // → 공공데이터포털의 주금공 공식 API로 본다. API는 u-보금자리론 10·15·20·30년만 준다 → 규칙표도 u_t의 그 네 만기와 비교한다.
  //   아낌e(u−0.10%p)와 40·50년은 직접 보이지 않는다. src가 바뀌면 지난 기록과 비교하지 않고 기준선부터 다시 잡는다.
  { key: 'hf_bogeumjari_rate', name: '보금자리론 금리(주금공 공공데이터 API)', url: 'https://www.data.go.kr/data/15082039/openapi.do', src: 'datago-u-loan-rate', api: hfRateApi, rules: (r) => { const t = r.policy.products.bogeumjari.rate_table; return HF_API_TERMS.map((y) => t.u_t[t.terms.indexOf(y)]).filter((v) => v != null); } },
  // 디딤돌대출 금리 — 공공데이터포털의 주금공 공식 API(기금 누리집이 2026-12-08부터 자동 접속을 406으로 거절해서 추가).
  //   API는 소득 세 구간(2천·4천·6천만 원 이하로 표기) × 10·15·20·30년 12칸만 준다 → 규칙표 금리표의 아래 세 구간 12칸과 비교한다
  //   (2026-12-18 확인: 12칸 모두 규칙표와 같음. 규칙표의 맨 위 구간(7천 초과~8.5천만 원)은 여기서 보이지 않는다).
  //   신혼부부 전용·신생아 특례는 공식 API가 없다 → 이 숫자가 바뀌면 그 둘도 사람이 확인하도록 알림에 덧붙인다(also).
  { key: 'hf_didimdol_rate', name: '디딤돌대출 금리(주금공 공공데이터 API)', url: 'https://www.data.go.kr/data/15082028/openapi.do', src: 'datago-didimdol-loan-rate', api: didimdolRateApi, also: '신혼부부 전용·신생아 특례 금리표는 자동으로 읽지 못합니다 — 같이 확인이 필요합니다', rules: (r) => r.policy.products.didimdol.rate_table.rows.slice(0, DIDIMDOL_API_BANDS).flat() },
  // 기금 소개 페이지는 표 전체가 아니라 '최저~최고'만 글자로 노출한다 → 규칙표도 최저·최고 두 값으로 비교
  // 2026-12-08부터 406으로 읽지 못한다. 막힌 것이 풀리면 다시 읽도록 목록에 남겨 두되(quiet), 같은 실패 경고는 드물게만 다시 알린다(아래 failed 참고)
  { key: 'nhuf_didimdol', name: '디딤돌대출(주택도시기금)', url: 'https://nhuf.molit.go.kr/FP/FP05/FP0503/FP05030101.jsp', quiet: true, rules: (r) => minmax(r.policy.products.didimdol.rate_table.rows.flat()) },
  { key: 'nhuf_newlywed', name: '신혼부부 전용 구입자금(주택도시기금)', url: 'https://nhuf.molit.go.kr/FP/FP05/FP0503/FP05030601.jsp', quiet: true, rules: (r) => minmax(r.policy.products.newlywed_first.rate_table.rows.flat()) },
  { key: 'nhuf_newborn', name: '신생아 특례(주택도시기금)', url: 'https://nhuf.molit.go.kr/FP/FP05/FP0503/FP05030801.jsp', quiet: true, rules: (r) => minmax(r.policy.products.newborn.rate_table.rows.flat()) },
];
/** 디딤돌 API가 주는 소득 구간 수(낮은 쪽부터). 규칙표 didimdol.rate_table.rows의 앞쪽 이만큼과 비교한다 */
const DIDIMDOL_API_BANDS = 3;
/** 다시 알리는 간격(연속 실패 횟수): 보통 5번마다, quiet 소스는 14번마다(하루 2번 실행 기준 약 주 1회) */
const FAIL_REPEAT = 5, FAIL_REPEAT_QUIET = 14;
const QUIET_KEYS = new Set(PAGES.filter((p) => p.quiet).map((p) => p.key));
// 보도자료 — 국토부 누리집은 해외(GitHub) IP에서 리다이렉트 루프, 기금 공지는 406이라 뺐다. 국토부·금융위는 정책브리핑(korea.kr) 부처별 목록으로 본다.
// 주금공 보도자료 목록(/ko/sub05/sub05_04_05.do)은 2026-11-30 무렵 누리집이 바뀌며 읽을 수 없게 되어 뺐다(공식 API에 보도자료는 없다). 금리 변경은 위 API로 잡는다.
const NEWS = [
  { key: 'molit_news', name: '국토부 보도자료(정책브리핑)', url: 'https://www.korea.kr/briefing/pressReleaseList.do?repCodeType=A&repCode=A00006', parse: koreaKr },
  { key: 'fsc_news', name: '금융위 보도자료(정책브리핑)', url: 'https://www.korea.kr/briefing/pressReleaseList.do?repCodeType=A&repCode=C00003', parse: koreaKr },
];
/** 정책브리핑 보도자료 목록: <a href="/briefing/pressReleaseView.do…"><span class="text"><strong>제목</strong>… */
function koreaKr(html) {
  const out = [];
  for (const m of html.matchAll(/<a href="\/briefing\/pressReleaseView\.do[^"]*">\s*<span class="text">\s*<strong>([\s\S]*?)<\/strong>/g)) out.push(stripTags(m[1]).trim());
  return [...new Set(out)];
}
/** 주금공 u-보금자리론 금리 API가 주는 만기(년) */
const HF_API_TERMS = [10, 15, 20, 30];
/**
 * API 행들에서 '지금 적용 중인 금리'(적용일이 오늘 이전인 것 중 가장 최근)와 '적용 예정 금리'(적용일이 오늘 뒤)를 골라 한 줄 글로 만든다.
 * 지난 금리는 넣지 않는다(넣으면 규칙표가 옛 값이어도 '포함'으로 보인다). 숫자는 소수 둘째 자리로 맞춘다.
 */
function hfRateText(items, todayYmd) {
  const rows = items
    .map((o) => ({ dy: String(o.applyDy ?? '').replace(/\D/g, '').slice(0, 8), r: HF_API_TERMS.map((y) => Number(o[`interest_${y}y`])) }))
    .filter((x) => x.dy.length === 8 && x.r.every((v) => Number.isFinite(v) && v > 0))
    .sort((a, b) => a.dy.localeCompare(b.dy));
  const t = todayYmd.replace(/\D/g, '');
  const now = rows.filter((x) => x.dy <= t).at(-1), next = rows.filter((x) => x.dy > t);
  const line = (x) => `적용일 ${x.dy.slice(0, 4)}-${x.dy.slice(4, 6)}-${x.dy.slice(6)}: ${x.r.map((v, i) => `${HF_API_TERMS[i]}년 ${v.toFixed(2)}%`).join(' ')}`;
  return [now, ...next].filter(Boolean).map(line).join(' / ');
}
/** 공공데이터포털 「한국주택금융공사_u-보금자리론대출정보」. 키는 DATA_GO_KR_KEY(환경변수), 주소·키는 로그에 찍지 않는다 */
async function hfRateApi() {
  const base = `https://apis.data.go.kr/B551408/u-loan-rate/uloan-info?serviceKey=${serviceKey()}&dataType=JSON&numOfRows=100`;
  const items = [];
  for (let page = 1; page <= 30; page++) {
    const res = await getXml(`${base}&pageNo=${page}`);
    items.push(...res.items);
    if (!res.items.length || items.length >= res.totalCount) break;
  }
  if (probe) note(`주금공 API 행 ${items.length}개 · 필드: ${Object.keys(items[0] ?? {}).join(',')} · 적용일(최근 5개): ${items.map((o) => String(o.applyDy ?? '')).sort().slice(-5).join(' ')}`);
  return { status: 200, html: hfRateText(items, today) };
}
/** 디딤돌 API 한 행에서 금리 칸을 꺼낸다. 필드 이름은 interest_{만기}y_{소득 상한(만원)} 꼴(예: interest_10y_2000) */
function didimdolCells(o) {
  return Object.entries(o)
    .map(([k, v]) => { const m = /^interest_?(\d+)y_?(\d+)$/i.exec(k); return m ? { y: Number(m[1]), band: Number(m[2]), v: Number(v) } : null; })
    .filter((c) => c && Number.isFinite(c.v) && c.v > 0)
    .sort((a, b) => a.band - b.band || a.y - b.y);
}
/** 보금자리론과 같은 방식: 지금 적용 중인 행(적용일이 오늘 이전인 것 중 가장 최근)과 적용 예정 행만 한 줄 글로. 지난 금리는 넣지 않는다 */
function didimdolRateText(items, todayYmd) {
  const rows = items
    .map((o) => ({ dy: String(o.applyDy ?? '').replace(/\D/g, '').slice(0, 8), cells: didimdolCells(o) }))
    .filter((x) => x.dy.length === 8 && x.cells.length)
    .sort((a, b) => a.dy.localeCompare(b.dy));
  const t = todayYmd.replace(/\D/g, '');
  const now = rows.filter((x) => x.dy <= t).at(-1), next = rows.filter((x) => x.dy > t);
  const line = (x) => `적용일 ${x.dy.slice(0, 4)}-${x.dy.slice(4, 6)}-${x.dy.slice(6)}: ${x.cells.map((c) => `소득 ${c.band}만원 이하 ${c.y}년 ${c.v.toFixed(2)}%`).join(' ')}`;
  return [now, ...next].filter(Boolean).map(line).join(' / ');
}
/** 공공데이터포털 「한국주택금융공사_디딤돌대출금리정보」. 키는 DATA_GO_KR_KEY(환경변수), 주소·키는 로그에 찍지 않는다 */
async function didimdolRateApi() {
  const base = `https://apis.data.go.kr/B551408/didimdol-loan-rate/didimdol-info?serviceKey=${serviceKey()}&dataType=JSON&numOfRows=100`;
  const items = [];
  for (let page = 1; page <= 30; page++) {
    const res = await getXml(`${base}&pageNo=${page}`);
    items.push(...res.items);
    if (!res.items.length || items.length >= res.totalCount) break;
  }
  if (probe) {
    const byDy = [...items].sort((a, b) => String(a.applyDy ?? '').localeCompare(String(b.applyDy ?? '')));
    note(`디딤돌 API 행 ${items.length}개 · 필드: ${Object.keys(items[0] ?? {}).join(',')} · 적용일(최근 5개): ${byDy.slice(-5).map((o) => String(o.applyDy ?? '')).join(' ')}`);
    for (const o of byDy.slice(-3)) note(`디딤돌 API 행 ${String(o.applyDy ?? '')}: ${Object.entries(o).filter(([k]) => k !== 'applyDy').map(([k, v]) => `${k}=${v}`).join(' ')}`);
  }
  return { status: 200, html: didimdolRateText(items, today) };
}
const minmax = (a) => [Math.min(...a), Math.max(...a)];
// 규칙표(정책대출 금리·한도, LTV·DSR, 규제지역, 취득세)에 닿을 만한 제목만 — 공급·교통 등 일반 국토부 자료는 거른다
// 매달 나오는 통계 발표(가계대출 동향·주택통계 등)는 규칙표를 바꾸지 않는다 → 알림에서 뺀다. 이 글들은 '이달의 통계' 가이드로 따로 쓴다(docs/guide-stats.md)
const STATS = /동향|통계|\(잠정\)|현황/;
const ACTION = /방안|대책|강화|완화|시행|개정|조치|규제/;   // 제목에 '동향'이 있어도 대책이 같이 실린 글(예: 가계부채 동향 점검 및 관리방안)은 알린다
const isStats = (t) => STATS.test(t) && !ACTION.test(t);
const KEYWORDS = /보금자리|디딤돌|버팀목|신생아|신혼부부|LTV|DSR|DTI|규제지역|조정대상지역|투기과열|토지거래허가|주택담보대출|주담대|전세대출|대출 한도|금리 인상|금리 인하|가계부채|가계대출|주택도시기금|정책대출|부동산 대책|주택시장 안정|취득세|양도소득세|종합부동산세|보유세/;

async function getText(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'accept-language': 'ko-KR,ko;q=0.9', referer: new URL(url).origin + '/' }, signal: AbortSignal.timeout(30_000), redirect: 'follow' });
  if (r.status === 406) {   // 일부 공공 사이트(주택도시기금)는 accept 헤더가 길면 406을 낸다 → 단순 헤더로 한 번 더
    const r2 = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0', accept: '*/*' }, signal: AbortSignal.timeout(30_000), redirect: 'follow' });
    const b2 = Buffer.from(await r2.arrayBuffer()); let t2 = b2.toString('utf8');
    if (/charset=["']?euc-kr/i.test(t2.slice(0, 2000)) || /�/.test(t2.slice(0, 5000))) { try { t2 = new TextDecoder('euc-kr').decode(b2); } catch { /* utf8 유지 */ } }
    return { status: r2.status, html: t2, ctype: r2.headers.get('content-type') ?? '' };
  }
  const buf = Buffer.from(await r.arrayBuffer());
  let text = buf.toString('utf8');
  if (/charset=["']?euc-kr/i.test(text.slice(0, 2000)) || /�/.test(text.slice(0, 5000))) { try { text = new TextDecoder('euc-kr').decode(buf); } catch { /* utf8 유지 */ } }
  return { status: r.status, html: text, ctype: r.headers.get('content-type') ?? '' };
}
/** 접속 실패(fetch failed·시간 초과)나 5xx는 잠깐 쉬고 다시 — 한 번의 끊김으로 그날 감시를 통째로 놓치지 않게 */
async function getTextRetry(url, tries = 3) {
  let last;
  for (let i = 0; i < tries; i++) {
    if (i) await new Promise((r) => setTimeout(r, i === 1 ? 4_000 : 12_000));
    try {
      const res = await getText(url);
      if (res.status < 500) return res;
      last = new Error(`HTTP ${res.status}`);
    } catch (e) { last = e; }
  }
  throw last;
}
const stripTags = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&middot;/g, '·').replace(/\s+/g, ' ');
/** 본문에서 금리처럼 생긴 숫자(0.5~12.0, 소수 둘째 자리)만 순서대로 뽑는다 — 표 구조를 몰라도 '숫자 지문'으로 변경을 잡는다 */
function rateNumbers(text) {
  const out = [];
  for (const m of text.matchAll(/(?<![\d.])(\d{1,2}\.\d{1,2})\s*%?(?![\d.])/g)) { const v = Number(m[1]); if (v >= 0.5 && v <= 12) out.push(v); }
  return out.slice(0, 120);
}
/** 보도자료 목록에서 제목 후보 — RSS면 <title>, HTML이면 링크 글자와 title 속성 */
function titles(html, rss = false) {
  const out = [];
  if (rss) { for (const m of html.matchAll(/<item>[\s\S]*?<title>([\s\S]*?)<\/title>/gi)) out.push(stripTags(m[1]).replace(/^<!\[CDATA\[|\]\]>$/g, '').trim()); return [...new Set(out)]; }
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const t = stripTags(m[2]).trim(); if (t.length >= 8 && t.length <= 120) out.push(t);
    const tt = /title=["']([^"']{8,120})["']/i.exec(m[1]); if (tt) out.push(tt[1].trim());
  }
  return [...new Set(out)];
}
function loadRulesAll() {
  const dir = join(ROOT, 'data', 'rules');
  return readdirSync(dir).filter((f) => /^v\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
}
const uniq = (a) => [...new Set(a)];
const fmt = (a) => (a.length ? `${Math.min(...a)}~${Math.max(...a)}` : '-');

async function tryOnly() {
  for (const u of tryUrls) {
    try {
      const { status, html, ctype } = await getText(u);
      const isRss = /xml|rss/i.test(ctype) || /<rss|<feed/i.test(html.slice(0, 500));
      const all = titles(html, isRss);
      const hits = all.filter((t) => KEYWORDS.test(t));
      const longest = [...all].sort((x, y) => y.length - x.length).slice(0, 6);
      const fields = [...new Set([...html.matchAll(/<(?:select|input)\b[^>]*\bname=["']([^"']+)["']/gi)].map((m) => m[1]))].slice(0, 30);
      const links = [...new Set([...html.matchAll(/href=["']([^"']*(?:rss|\.xml)[^"']*)["']/gi)].map((m) => m[1]))].slice(0, 5);
      note(`[try] ${u} → HTTP ${status} ${ctype.split(';')[0]} ${html.length}자 · ${isRss ? 'RSS' : 'HTML'} 제목 ${all.length}개 · 키워드 ${hits.length}개 · 긴 제목: ${longest.join(' | ').slice(0, 400)} · 폼 필드: ${fields.join(',')} · rss링크: ${links.join(' ')} · 본문: ${stripTags(html).slice(0, 160)}`);
    } catch (e) { note(`[try] ${u} → 실패: ${e?.cause?.code ?? e?.cause?.message ?? e?.message ?? e}`); }
  }
  if (process.env.GITHUB_ACTIONS) notices.forEach((m, i) => console.log(`::notice title=try ${i + 1}::${m.slice(0, 3900)}`));
}

async function main() {
  if (tryUrls.length) return tryOnly();
  mkdirSync(OUT, { recursive: true });
  const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : { pages: {}, news: {} };
  state.fails ??= {};   // 소스별 연속 읽기 실패 횟수. 읽기에 성공하면 지운다
  const warns = [];
  /** 읽기 실패 기록. 2번 연속이면 알리고, 그 뒤로는 5번마다(quiet 소스는 14번마다) 다시 알린다(매일 같은 경고가 쌓이지 않게) */
  const failed = (key, name, why) => {
    note(`${name} 실패: ${why}`);
    if (probe) return;
    const n = (state.fails[key]?.n ?? 0) + 1;
    state.fails[key] = { n, since: state.fails[key]?.since ?? today, last: today, why };
    const every = QUIET_KEYS.has(key) ? FAIL_REPEAT_QUIET : FAIL_REPEAT;
    if (n >= 2 && (n - 2) % every === 0) warns.push({ name: name.replace(/\(.*?\)/g, ''), n, since: state.fails[key].since });
  };
  const ok = (key) => { if (!probe) delete state.fails[key]; };
  const rulesAll = loadRulesAll();
  const current = rulesAll.filter((r) => r.meta.effective_from <= today).at(-1);
  const future = rulesAll.filter((r) => r.meta.effective_from > today);
  const alerts = [];
  let needApply = false;   // 금리표 숫자가 실제로 달라졌을 때만 '반영' 안내를 붙인다
  const drafts = {};

  for (const p of PAGES) {
    try {
      const { status, html } = p.api ? await p.api() : await getTextRetry(p.url);
      const text = stripTags(html);
      const nums = rateNumbers(text);
      const fp = nums.join(',');
      const prev = state.pages[p.key]?.src === p.src ? state.pages[p.key] : undefined;   // 읽는 곳(src)이 바뀌었으면 지난 숫자와 비교하지 않는다
      const ruleNow = uniq(p.rules(current)), ruleFuture = future.map((r) => uniq(p.rules(r)));
      const has = (set) => set.every((v) => nums.includes(v));
      const matchNow = has(ruleNow), matchFuture = ruleFuture.some(has);
      if (probe) { note(`${p.name} HTTP ${status} 글자 ${text.length} · 숫자 ${nums.length}개: ${nums.slice(0, 40).join(' ')} · 규칙표(시행중) 포함 ${matchNow}${ruleFuture.length ? ` · 예정판 포함 ${matchFuture}` : ''}`); continue; }
      if (status !== 200 || !nums.length) { failed(p.key, p.name, `응답 이상(HTTP ${status}, 숫자 ${nums.length}개)`); continue; }
      ok(p.key);
      if (prev && prev.fp !== fp) {
        needApply = true;
        const gone = prev.nums.filter((v) => !nums.includes(v)), added = nums.filter((v) => !prev.nums.includes(v));
        alerts.push(`▶ ${p.name} 숫자 변경: 빠짐 ${uniq(gone).slice(0, 8).join(' ') || '-'} / 새로 ${uniq(added).slice(0, 8).join(' ') || '-'} · 규칙표 ${matchNow ? '일치' : matchFuture ? '예정판과 일치' : '불일치 → 확인 필요'}${p.also ? ` · ${p.also}` : ''}`);
        drafts[p.key] = { page: p.url, checked: today, numbers: nums, previous: prev.nums, rules_now: ruleNow, rules_future: ruleFuture };
      } else if (!prev && !matchNow && !matchFuture) {
        needApply = true;
        alerts.push(`▶ ${p.name}: 규칙표 금리(${fmt(ruleNow)})가 페이지에 안 보임 → 표가 바뀌었는지 확인${p.also ? ` · ${p.also}` : ''}`);
      }
      state.pages[p.key] = { fp, nums, checked: today, matchNow, matchFuture, ...(p.src ? { src: p.src } : {}) };
    } catch (e) { failed(p.key, p.name, String(e?.cause?.code ?? e.message).slice(0, 80)); }
  }

  for (const n of NEWS) {
    try {
      const { status, html } = await getTextRetry(n.url);
      const all = n.parse ? n.parse(html) : titles(html, !!n.rss);
      const hits = all.filter((t) => KEYWORDS.test(t));
      if (probe) { note(`${n.name} HTTP ${status} 제목 ${all.length}개 · 키워드 ${hits.length}개: ${hits.slice(0, 5).join(' | ').slice(0, 300)} ‖ 샘플: ${all.filter((t) => t.length > 14).slice(0, 5).join(' | ').slice(0, 300)}`); continue; }
      if (status !== 200 || !all.length) { failed(n.key, n.name, `응답 이상(HTTP ${status}, 제목 ${all.length}개)`); continue; }
      ok(n.key);
      const seen = new Set(state.news[n.key] ?? []);
      const fresh = state.news[n.key] ? hits.filter((t) => !seen.has(t) && !isStats(t)) : [];   // 첫 실행은 기준선만 저장. 통계 발표는 알리지 않는다
      if (fresh.length) alerts.push(`▶ ${n.name} 규칙 관련 새 글 ${fresh.length}건: ${fresh.slice(0, 3).map((t) => t.slice(0, 40)).join(' / ')}`);
      state.news[n.key] = uniq([...hits, ...(state.news[n.key] ?? [])]).slice(0, 200);
    } catch (e) { failed(n.key, n.name, String(e?.cause?.code ?? e.message).slice(0, 80)); }
  }

  if (probe) { finish(); return; }
  // 감시 대상에서 뺀 소스의 기록은 지운다(빠진 소스가 '못 읽음'·'보도자료 수'에 계속 잡히지 않게)
  const pageKeys = new Set(PAGES.map((p) => p.key)), newsKeys = new Set(NEWS.map((n) => n.key));
  for (const k of Object.keys(state.pages)) if (!pageKeys.has(k)) delete state.pages[k];
  for (const k of Object.keys(state.news)) if (!newsKeys.has(k)) delete state.news[k];
  for (const k of Object.keys(state.fails)) if (!pageKeys.has(k) && !newsKeys.has(k)) delete state.fails[k];
  state.lastRun = today;
  writeFileSync(STATE, JSON.stringify(state, null, 1) + '\n');
  if (Object.keys(drafts).length) writeFileSync(join(OUT, `draft-${today}.json`), JSON.stringify({ note: '감시기가 감지한 페이지 숫자. 규칙표에 넣기 전에 사람이 시행일·경과규정을 확인한다.', ...drafts }, null, 1) + '\n');

  const head = `[쏙집 정책대출 감시 ${today.slice(5).replace('-', '/')}]`;
  if (alerts.length || warns.length) {
    const lines = [head, ...alerts];
    if (alerts.length) lines.push(`규칙표: 시행중 ${current.meta.version}(${current.meta.effective_from})${future.length ? ` · 예정 ${future.map((r) => `${r.meta.version}(${r.meta.effective_from})`).join(', ')}` : ''}`, needApply ? '규칙표 수치가 달라졌을 수 있습니다. 반영은 자동으로 하지 않습니다 — 확인 후 "반영"이라고 말해 주세요.' : '금리표 숫자는 그대로입니다. 위 보도자료가 규칙(한도·LTV·DSR 등)을 바꾸는 내용인지 확인이 필요합니다.');
    // 카카오톡 글자 수 제한이 있어 한 줄로 묶는다
    if (warns.length) lines.push(`⚠ ${warns.length}곳을 ${Math.min(...warns.map((w) => w.n))}번 이상 연속 읽지 못함(${warns.map((w) => w.since).sort()[0].slice(5).replace('-', '/')}부터): ${warns.map((w) => w.name).join(', ')}`, '이 기간의 변경은 확인되지 않았습니다. 주소·구조가 바뀌었는지 확인이 필요합니다.');
    const msg = lines.join('\n').slice(0, 900);
    note(msg);
    if (notify) { const sent = await kakaoMemo(msg); console.log(sent ? '카카오톡 알림 전송' : '카카오톡 알림 안 보냄'); }
  } else note(`${head} 변경 없음 (페이지 ${Object.keys(state.pages).length} · 보도자료 ${Object.keys(state.news).length}${Object.keys(state.fails).length ? ` · 이번에 못 읽음 ${Object.keys(state.fails).length}` : ''})`);
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `alerts=${alerts.length + warns.length}\n`, { flag: 'a' });
  finish();
}
function finish() { if (process.env.GITHUB_ACTIONS) for (let i = 0; i < notices.length; i += 4) console.log(`::notice title=policy-watch ${i / 4 + 1}::${notices.slice(i, i + 4).join(' | ').slice(0, 3900)}`); }

main().catch((e) => { console.error('[policy-watch] 오류:', e.message); if (process.env.GITHUB_ACTIONS) console.log(`::error title=policy-watch::${String(e.message).slice(0, 800)}`); process.exit(1); });
