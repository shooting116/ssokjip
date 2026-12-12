#!/usr/bin/env node
// 새로 올라오거나 바뀐 화면의 주소를 네이버에 알린다(IndexNow 규약). 설명: docs/indexnow.md
//   node scripts/indexnow.mjs --guides=src/content/guide/a.md,src/content/guide/b.md [--wait-deploy=<커밋>]
//   node scripts/indexnow.mjs --all                 실제 사이트의 사이트맵에 있는 모든 주소
//   node scripts/indexnow.mjs --urls=https://korea-rich.com/calc/,https://korea-rich.com/find/
//   --dry 를 붙이면 보내지 않고 보낼 주소만 찍는다.
// 확인용 값은 public/{값}.txt 에 있다. 사이트에서 누구나 읽는 공개 파일이며 비밀 키가 아니다(네이버가 "이 사이트가 보낸 것"인지 확인하는 용도).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/regions.mjs';

const HOST = 'korea-rich.com', ORIGIN = `https://${HOST}`;
const ENDPOINT = 'https://searchadvisor.naver.com/indexnow';
const args = process.argv.slice(2);
const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? null;
const has = (k) => args.includes(`--${k}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const note = (s) => console.log(process.env.GITHUB_ACTIONS ? `::notice::${s}` : s);

/** public/ 안의 확인용 파일({32자리 값}.txt, 내용 = 값)을 찾는다 */
function findKey() {
  const dir = join(ROOT, 'public');
  for (const f of readdirSync(dir)) {
    const m = f.match(/^([0-9a-f]{32})\.txt$/);
    if (m && readFileSync(join(dir, f), 'utf8').trim() === m[1]) return m[1];
  }
  throw new Error('public/ 에 확인용 파일({값}.txt)이 없습니다');
}

/** 바뀐 가이드 글 파일 → 공개된 글의 주소 + 가이드 목록 + 첫 화면 */
function guideUrls(list) {
  const out = [];
  for (const p of list.split(',').map((s) => s.trim()).filter(Boolean)) {
    const m = p.match(/^src\/content\/guide\/([a-z0-9-]+)\.md$/);
    if (!m) continue;
    const file = join(ROOT, p);
    if (!existsSync(file)) continue;
    const front = readFileSync(file, 'utf8').split(/^---\s*$/m)[1] ?? '';
    if (!/^published:\s*true\s*$/m.test(front)) { console.log(`건너뜀(아직 공개 전): ${m[1]}`); continue; }
    out.push(`${ORIGIN}/guide/${m[1]}/`);
  }
  return out.length ? [...out, `${ORIGIN}/guide/`, `${ORIGIN}/`] : [];
}

async function sitemapUrls() {
  const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const index = await (await fetch(`${ORIGIN}/sitemap-index.xml`)).text();
  const out = [];
  for (const sm of locs(index)) out.push(...locs(await (await fetch(sm)).text()));
  return out;
}

/** Cloudflare 배포(커밋에 붙는 'Workers Builds' 점검)가 끝날 때까지 기다린다. 실패면 false */
async function waitDeploy(sha) {
  const repo = process.env.GITHUB_REPOSITORY, token = process.env.GH_TOKEN;
  if (!repo || !token) { console.log('배포 점검을 볼 수 없어(GITHUB_REPOSITORY·GH_TOKEN 없음) 기다리지 않습니다'); return true; }
  for (let i = 0; i < 60; i++) {   // 최대 20분
    const res = await fetch(`https://api.github.com/repos/${repo}/commits/${sha}/check-runs`, { headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' } });
    const run = res.ok ? (await res.json()).check_runs?.find((c) => /^Workers Builds/.test(c.name)) : null;
    if (run?.status === 'completed') { console.log(`배포 점검: ${run.conclusion}`); return run.conclusion === 'success'; }
    await sleep(20_000);
  }
  console.log('배포 점검이 20분 안에 끝나지 않았습니다. 주소가 열리는지만 확인하고 진행합니다');
  return true;
}

/** 실제 사이트에서 200으로 열리는 주소만 남긴다(새 글이 아직 안 올라왔으면 잠깐 기다린다) */
async function liveOnly(urls) {
  const ok = [];
  for (const u of urls) {
    let status = 0;
    for (let i = 0; i < 6; i++) {
      status = await fetch(u, { redirect: 'manual' }).then((r) => r.status).catch(() => 0);
      if (status === 200) break;
      await sleep(30_000);
    }
    if (status === 200) ok.push(u); else console.log(`건너뜀(열리지 않음 ${status}): ${u}`);
  }
  return ok;
}

async function main() {
  const key = findKey();
  let urls = [];
  if (has('all')) urls = await sitemapUrls();
  else if (opt('guides') != null) urls = guideUrls(opt('guides'));
  else if (opt('urls') != null) urls = opt('urls').split(',').map((s) => s.trim()).filter(Boolean);
  urls = [...new Set(urls)].filter((u) => u === `${ORIGIN}/` || u.startsWith(`${ORIGIN}/`));
  if (!urls.length) { note('네이버에 알릴 주소가 없습니다'); return; }

  if (opt('wait-deploy') && !(await waitDeploy(opt('wait-deploy')))) { console.error('배포가 실패해 알리지 않습니다'); process.exit(1); }
  if (!has('all')) urls = await liveOnly(urls);   // --all 은 이미 실제 사이트의 사이트맵에서 읽은 주소
  if (!urls.length) { note('열리는 주소가 없어 알리지 않았습니다'); return; }

  console.log(`보낼 주소 ${urls.length}개`); urls.slice(0, 12).forEach((u) => console.log(`  ${decodeURI(u)}`)); if (urls.length > 12) console.log(`  … 외 ${urls.length - 12}개`);
  if (has('dry')) return;

  const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: HOST, key, keyLocation: `${ORIGIN}/${key}.txt`, urlList: urls }) });
  const body = (await res.text()).replace(/\s+/g, ' ').slice(0, 200);
  // 200 = 받음, 202 = 받음(확인용 파일 확인 중), 403 = 확인용 파일 문제, 422 = 주소가 이 사이트 것이 아님, 429 = 너무 자주 보냄
  note(`네이버 응답 ${res.status} · 주소 ${urls.length}개${body ? ` · ${body}` : ''}`);
  if (res.status !== 200 && res.status !== 202) process.exit(1);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
