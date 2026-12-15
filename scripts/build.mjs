// 강지일보: 결과 수집(fetch) · 알림 그림(render) · 알림 보내기(push)
// 사용: node scripts/build.mjs fetch [--wait] [--date=YYYY-MM-DD]   /   node scripts/build.mjs push
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const DATA = path.join(ROOT, 'data');
const KST = 9 * 3600e3;
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

const LEAGUES = [
  { key: 'epl', slug: 'eng.1', name: '프리미어리그' },
  { key: 'laliga', slug: 'esp.1', name: '라리가' },
  { key: 'ucl', slug: 'uefa.champions', name: '챔피언스리그' },
  { key: 'uel', slug: 'uefa.europa', name: '유로파리그' },
];

// 팀 이름 한글 표기. 없는 팀은 ESPN이 주는 짧은 영문 이름을 그대로 쓴다.
const KO = {
  'arsenal': '아스널', 'afc bournemouth': '본머스', 'bournemouth': '본머스', 'brighton & hove albion': '브라이튼', 'everton': '에버턴',
  'sunderland': '선덜랜드', 'nottingham forest': '노팅엄', 'coventry city': '코번트리', 'aston villa': '애스턴 빌라', 'crystal palace': '팰리스',
  'manchester united': '맨유', 'manchester city': '맨시티', 'liverpool': '리버풀', 'chelsea': '첼시', 'tottenham hotspur': '토트넘',
  'newcastle united': '뉴캐슬', 'brentford': '브렌트퍼드', 'fulham': '풀럼', 'leeds united': '리즈', 'ipswich town': '입스위치', 'hull city': '헐 시티',
  'west ham united': '웨스트햄', 'wolverhampton wanderers': '울버햄프턴', 'burnley': '번리', 'leicester city': '레스터', 'southampton': '사우샘프턴',
  'barcelona': '바르셀로나', 'real madrid': '레알 마드리드', 'atletico madrid': '아틀레티코', 'real betis': '베티스', 'sevilla': '세비야',
  'real sociedad': '소시에다드', 'athletic club': '빌바오', 'villarreal': '비야레알', 'alaves': '알라베스', 'racing santander': '라싱',
  'deportivo la coruna': '데포르티보', 'deportivo': '데포르티보', 'rc deportivo': '데포르티보', 'athletic bilbao': '빌바오', 'atletico': '아틀레티코', 'celta': '셀타', 'psg': '파리 생제르맹', 'inter': '인테르', 'inter milan': '인테르', 'tottenham': '토트넘', 'brighton': '브라이튼', 'wolves': '울버햄프턴', 'osasuna': '오사수나', 'rayo vallecano': '라요', 'espanyol': '에스파뇰', 'valencia': '발렌시아',
  'celta vigo': '셀타', 'levante': '레반테', 'getafe': '헤타페', 'elche': '엘체', 'malaga': '말라가', 'girona': '지로나', 'mallorca': '마요르카', 'real oviedo': '오비에도',
  'bayern munich': '바이에른 뮌헨', 'borussia dortmund': '도르트문트', 'bayer leverkusen': '레버쿠젠', 'rb leipzig': '라이프치히',
  'eintracht frankfurt': '프랑크푸르트', 'vfb stuttgart': '슈투트가르트', 'tsg hoffenheim': '호펜하임', 'sc freiburg': '프라이부르크',
  'paris saint-germain': '파리 생제르맹', 'marseille': '마르세유', 'lyon': '리옹', 'lille': '릴', 'as monaco': '모나코', 'nice': '니스',
  'juventus': '유벤투스', 'internazionale': '인테르', 'ac milan': 'AC 밀란', 'napoli': '나폴리', 'as roma': 'AS 로마', 'lazio': '라치오',
  'atalanta': '아탈란타', 'bologna': '볼로냐', 'fiorentina': '피오렌티나',
  'ajax amsterdam': '아약스', 'ajax': '아약스', 'psv eindhoven': '에인트호번', 'feyenoord rotterdam': '페예노르트', 'feyenoord': '페예노르트',
  'az alkmaar': 'AZ 알크마르', 'nec nijmegen': 'NEC 네이메헌',
  'benfica': '벤피카', 'fc porto': '포르투', 'sporting cp': '스포르팅', 'braga': '브라가', 'celtic': '셀틱', 'rangers': '레인저스',
  'anderlecht': '안더레흐트', 'club brugge': '클뤼프 브뤼허', 'galatasaray': '갈라타사라이', 'fenerbahce': '페네르바체', 'besiktas': '베식타시',
  'red bull salzburg': '잘츠부르크', 'sk sturm graz': '슈투름 그라츠', 'shakhtar donetsk': '샤흐타르', 'dinamo zagreb': '디나모 자그레브',
  'olympiacos': '올림피아코스', 'paok salonika': 'PAOK', 'slavia prague': '슬라비아 프라하', 'sparta prague': '스파르타 프라하',
  'f.c. kobenhavn': '코펜하겐', 'fc midtjylland': '미트윌란', 'young boys': '영 보이스', 'fc basel': '바젤',
  'como': '코모', 'viking fk': '바이킹', 'lask linz': 'LASK 린츠', 'lens': '랑스', 'sabah': '사바흐', 'aek athens': 'AEK 아테네',
  's bratislava': '슬로반 브라티슬라바', 'slovan bratislava': '슬로반 브라티슬라바', 'union sg': '위니옹 SG', 'rb salzburg': '잘츠부르크',
  'viktoria plzen': '빅토리아 플젠', 'rennes': '렌', 'levski sofia': '레프스키 소피아', 'ofi crete': 'OFI 크레타', 'omonia': '오모니아',
  'nk celje': '첼레', 'torreense': '토레엔스', 'lech poznan': '레흐 포즈난', 'ararat-armenia': '아라라트-아르메니아', "hapoel be'er": '하포엘 베르셰바', 'lillestrom': '릴레스트룀',
  'jagiellonia bialystok': '야기엘로니아', 'ferencvaros': '페렌츠바로시', 'malmo ff': '말뫼', 'bodo/glimt': '보되/글림트', 'maccabi tel-aviv': '마카비 텔아비브',
};
// 한국 선수 표시용 명단(영문 표기 → 한글). 출전 명단에서 이름이 일치할 때만 표시된다.
const KOREANS = {
  'Lee Kang-in': '이강인', 'Kim Min-jae': '김민재', 'Son Heung-min': '손흥민', 'Hwang Hee-chan': '황희찬', 'Lee Jae-sung': '이재성',
  'Hwang In-beom': '황인범', 'Seol Young-woo': '설영우', 'Yang Hyun-jun': '양현준', 'Oh Hyeon-gyu': '오현규', 'Bae Jun-ho': '배준호',
  'Yang Min-hyeok': '양민혁', 'Kim Ji-soo': '김지수', 'Yun Do-young': '윤도영', 'Park Seung-soo': '박승수', 'Cho Gue-sung': '조규성',
  'Lee Han-beom': '이한범', 'Jens Castrop': '옌스 카스트로프', 'Jeong Woo-yeong': '정우영', 'Hong Hyun-seok': '홍현석', 'Lee Tae-seok': '이태석',
};
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ß/g, 'ss').replace(/[đð]/g, 'd').replace(/ł/g, 'l').replace(/ı/g, 'i').trim();
const nameKey = s => norm(s).split(/[^a-z]+/).filter(Boolean).sort().join(' ');
const KOREAN_KEYS = Object.fromEntries(Object.entries(KOREANS).map(([en, ko]) => [nameKey(en), ko]));
const ko = team => KO[norm(team.displayName)] || KO[norm(team.shortDisplayName)] || KO[norm(team.name)] || KO[norm(team.location)] || team.shortDisplayName || team.displayName;

const ymd = d => d.toISOString().slice(0, 10).replace(/-/g, '');
const kstParts = ms => { const d = new Date(ms + KST); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: DAYS[d.getUTCDay()], hh: String(d.getUTCHours()).padStart(2, '0'), mm: String(d.getUTCMinutes()).padStart(2, '0') }; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getJson(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'gangji-ilbo (personal app)' } });
      if (res.ok) return await res.json();
      console.log('HTTP', res.status, url);
    } catch (e) { console.log('fetch error', e.message, url); }
    await sleep(2000 * (i + 1));
  }
  return null;
}

function parseEvent(ev, lg) {
  const comp = ev.competitions?.[0];
  if (!comp) return null;
  const side = which => {
    const c = comp.competitors?.find(x => x.homeAway === which);
    if (!c) return null;
    return { id: String(c.team?.id), abbr: c.team?.abbreviation || '', name: ko(c.team || {}), logo: c.team?.logo || '', score: Number(c.score ?? 0) };
  };
  const h = side('home'), a = side('away');
  if (!h || !a) return null;
  const st = ev.status?.type || {};
  const goals = (comp.details || []).filter(d => d.scoringPlay && !d.shootout).map(d => ({
    min: d.clock?.displayValue || '',
    pid: d.athletesInvolved?.[0]?.id ? String(d.athletesInvolved[0].id) : '',
    name: d.athletesInvolved?.[0]?.shortName || d.athletesInvolved?.[0]?.displayName || '',
    tag: d.ownGoal ? '자책골' : d.penaltyKick ? 'PK' : '',
    side: d.ownGoal ? null : String(d.team?.id) === h.id ? 'h' : String(d.team?.id) === a.id ? 'a' : null,
  }));
  const ms = Date.parse(ev.date);
  const p = kstParts(ms);
  return { id: String(ev.id), lg: lg.key, ms, t: `${p.w} ${p.hh}:${p.mm}`, state: st.state || 'pre', status: st.state === 'post' ? '종료' : st.state === 'in' ? `경기 중 ${ev.status?.displayClock || ''}`.trim() : '예정', h, a, goals };
}

function parseTable(json) {
  const found = [];
  const walk = node => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node.standings?.entries)) found.push(...node.standings.entries);
    for (const c of node.children || []) walk(c);
  };
  walk(json);
  const stat = (e, n) => { const s = (e.stats || []).find(x => x.name === n); return s ? Number(s.value) : 0; };
  const rows = found.map(e => ({
    id: String(e.team?.id), abbr: e.team?.abbreviation || '', name: ko(e.team || {}), logo: e.team?.logos?.[0]?.href || '',
    rank: stat(e, 'rank'), gp: stat(e, 'gamesPlayed'), w: stat(e, 'wins'), d: stat(e, 'ties'), l: stat(e, 'losses'), pts: stat(e, 'points'), gd: stat(e, 'pointDifferential'),
  })).filter(r => r.id && r.id !== 'undefined');
  rows.sort((x, y) => (x.rank || 999) - (y.rank || 999) || y.pts - x.pts || y.gd - x.gd);
  rows.forEach((r, i) => { if (!r.rank) r.rank = i + 1; });
  return rows;
}

let KR_IDS = null;
function koreanIds() {
  if (KR_IDS) return KR_IDS;
  KR_IDS = new Map();
  try { for (const p of JSON.parse(fs.readFileSync(path.join(DATA, 'players.json'), 'utf8')).players) if (p.kr) KR_IDS.set(p.id, p.n); } catch {}
  return KR_IDS;
}
async function gameRoster(lg, game) {
  const j = await getJson(`https://site.api.espn.com/apis/site/v2/sports/soccer/${lg.slug}/summary?event=${game.id}`, 1);
  const kr = [], ids = [];
  for (const team of j?.rosters || []) for (const r of team.roster || []) {
    const id = r.athlete?.id ? String(r.athlete.id) : '';
    const played = r.starter === true || r.subbedIn === true || r.subbedIn?.didSub === true;
    if (id && played) ids.push(id);
    const dn = r.athlete?.displayName || r.athlete?.fullName;
    const koName = KOREAN_KEYS[nameKey(dn)] || (koreanIds().has(id) ? dn : null);
    if (!koName) continue;
    kr.push(`${koName} ${r.starter === true ? '선발' : played ? '교체 출전' : '명단'}`);
  }
  return { kr, ids };
}

async function doFetch(args) {
  const dateArg = args.find(a => a.startsWith('--date='))?.slice(7);
  // 기준: 한국시간 오늘(또는 지정한 날) 오전 7시
  let end;
  if (dateArg) end = Date.parse(dateArg + 'T07:00:00+09:00');
  else { const p = kstParts(Date.now() + 20 * 60e3); end = Date.UTC(p.y, p.m - 1, p.d, 7) - KST; }
  if (args.includes('--wait')) {
    const waitMs = end - 90e3 - Date.now();
    if (waitMs > 0 && waitMs < 3 * 3600e3) { console.log('waiting', Math.round(waitMs / 1000), 's until just before 07:00 KST'); await sleep(waitMs); }
  }
  const start = end - 24 * 3600e3;
  const p = kstParts(end);
  const dateStr = `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
  // ESPN은 날짜 범위를 받지 않아서 하루씩 따로 받는다(전날~다음 날)
  const dayList = [-1, 0, 1, 2].map(n => ymd(new Date(start + n * 24 * 3600e3)));

  const histFile = path.join(DATA, 'ranks.json');
  const hist = fs.existsSync(histFile) ? JSON.parse(fs.readFileSync(histFile, 'utf8')) : {};
  const prevDate = Object.keys(hist).filter(d => d < dateStr).sort().pop();
  const prev = prevDate ? hist[prevDate] : {};
  hist[dateStr] = {};

  const leagues = [], tonight = [];
  let failed = 0;
  for (const lg of LEAGUES) {
    const seen = new Map();
    let okDays = 0;
    for (const day of dayList) {
      const sb = await getJson(`https://site.api.espn.com/apis/site/v2/sports/soccer/${lg.slug}/scoreboard?dates=${day}&limit=200`);
      if (sb) okDays++;
      for (const ev of sb?.events || []) seen.set(String(ev.id), ev);
    }
    if (okDays < dayList.length) failed++;
    const all = [...seen.values()].map(ev => parseEvent(ev, lg)).filter(Boolean);
    const games = all.filter(g => g.ms >= start && g.ms < end && g.state !== 'pre').sort((x, y) => x.ms - y.ms);
    tonight.push(...all.filter(g => g.ms >= end && g.ms < end + 24 * 3600e3));
    const tj = await getJson(`https://site.api.espn.com/apis/v2/sports/soccer/${lg.slug}/standings`);
    const table = parseTable(tj);
    hist[dateStr][lg.key] = Object.fromEntries(table.map(r => [r.id, r.rank]));
    const before = prev[lg.key] || {};
    const playedIds = new Set(games.flatMap(g => [g.h.id, g.a.id]));
    table.forEach(r => { r.delta = playedIds.has(r.id) && before[r.id] ? before[r.id] - r.rank : 0; });
    for (const g of games) {
      try { const r = await gameRoster(lg, g); if (r.kr.length) g.kr = r.kr; if (r.ids.length) g.lineup = r.ids; } catch (e) { console.log('summary skipped', g.id, e.message); }
    }
    console.log(lg.key, 'games', games.length, 'table', table.length);
    leagues.push({ key: lg.key, name: lg.name, games, table });
  }
  tonight.sort((x, y) => x.ms - y.ms);
  for (const k of Object.keys(hist).sort().slice(0, -10)) delete hist[k];

  const total = leagues.reduce((n, l) => n + l.games.length, 0);
  const out = { date: dateStr, label: `${p.m}월 ${p.d}일 ${p.w}요일 아침`, generatedAt: new Date().toISOString(), ok: failed === 0, total, leagues, tonight: tonight.map(g => ({ lg: g.lg, t: g.t, h: g.h, a: g.a })), notifications: [] };
  if (!out.ok) { console.log('일부 결과를 불러오지 못했어요. 틀린 결과를 보내지 않도록 기존 파일을 그대로 둡니다.'); process.exit(1); }

  out.notifications = await renderImages(out);
  fs.mkdirSync(DATA, { recursive: true });
  fs.writeFileSync(path.join(DATA, 'latest.json'), JSON.stringify(out));
  fs.writeFileSync(histFile, JSON.stringify(hist));
  // 오래된 알림 그림 정리(최근 3일만 보관)
  const imgDir = path.join(DATA, 'img');
  for (const f of fs.existsSync(imgDir) ? fs.readdirSync(imgDir) : []) {
    const d = f.slice(0, 10);
    if (/^\d{4}-\d\d-\d\d$/.test(d) && Date.parse(dateStr) - Date.parse(d) > 3 * 86400e3) fs.unlinkSync(path.join(imgDir, f));
  }
  console.log('saved', dateStr, 'total games', total, 'notifications', out.notifications.length);
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function imageHtml(lgName, label, games, page, pages) {
  const logo = t => t.logo ? `<img src="${esc(t.logo)}">` : `<i>${esc(t.abbr)}</i>`;
  const rows = games.map(g => `<div class="r"><span class="n ${g.h.score > g.a.score ? 'w' : ''}">${esc(g.h.name)}</span>${logo(g.h)}<b>${g.h.score} - ${g.a.score}</b>${logo(g.a)}<span class="n ${g.a.score > g.h.score ? 'w' : ''}">${esc(g.a.name)}</span></div>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Dongle:wght@700&family=Gowun+Dodum&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}body{width:1200px;height:600px;background:linear-gradient(160deg,#faf5ff,#ffeef5);font-family:"Gowun Dodum","Noto Sans CJK KR",sans-serif;color:#3a2f52;padding:26px 150px 0;overflow:hidden}
.hd{display:flex;align-items:flex-end;justify-content:space-between;height:74px;padding:0 20px 8px}
.hd b{font-family:"Dongle","Gowun Dodum",sans-serif;font-size:76px;line-height:.8}.hd span{font-size:26px;color:#8a7ea0}
.r{display:grid;grid-template-columns:1fr 76px 190px 76px 1fr;align-items:center;gap:14px;height:94px;padding:0 20px;border-radius:26px}
.r:nth-child(odd){background:rgba(141,104,216,.10)}
.n{font-size:36px;color:#8a7ea0;line-height:1.1}.n:first-child{text-align:right}.n.w{color:#3a2f52;font-weight:700}
.r b{font-family:"Dongle","Gowun Dodum",sans-serif;font-size:104px;line-height:.75;text-align:center;white-space:nowrap;padding-top:14px}
img{width:76px;height:76px;object-fit:contain}i{width:76px;height:76px;border-radius:20px;background:#e3d1f4;display:grid;place-items:center;font:800 22px system-ui;font-style:normal}
</style></head><body><div class="hd"><b>${esc(lgName)}${pages > 1 ? ` ${page}/${pages}` : ''}</b><span>강지일보 · ${esc(label)}</span></div><div>${rows}</div></body></html>`;
}

async function renderImages(out) {
  const PER = 5, list = [];
  const jobs = [];
  for (const lg of out.leagues) {
    const done = lg.games;
    const pages = Math.ceil(done.length / PER);
    for (let i = 0; i < pages; i++) {
      const games = done.slice(i * PER, i * PER + PER);
      const file = `data/img/${out.date}-${lg.key}-${i + 1}.png`;
      jobs.push({ file, html: imageHtml(lg.name, out.label, games, i + 1, pages) });
      list.push({
        title: `${lg.name} ${done.length}경기 결과${pages > 1 ? ` (${i + 1}/${pages})` : ''}`,
        body: games.map(g => `${g.h.name} ${g.h.score}-${g.a.score} ${g.a.name}`).join(' · '),
        image: CONFIG.rawBase + file, tag: `gj-${out.date}-${lg.key}-${i + 1}`,
      });
    }
  }
  if (!jobs.length) return [{ title: '어젯밤엔 경기가 없었어요', body: '푹 자고 일어난 아침이길!', tag: `gj-${out.date}-none` }];
  try {
    const puppeteer = (await import('puppeteer-core')).default;
    const exe = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium-browser', '/usr/bin/chromium'].find(f => fs.existsSync(f));
    const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 600 });
    fs.mkdirSync(path.join(ROOT, 'data/img'), { recursive: true });
    for (const j of jobs) {
      await page.setContent(j.html, { waitUntil: 'networkidle2', timeout: 20000 }).catch(e => console.log('setContent', e.message));
      await page.evaluate(() => document.fonts.ready).catch(() => {});
      await page.screenshot({ path: path.join(ROOT, j.file) });
    }
    await browser.close();
  } catch (e) {
    console.log('알림 그림을 만들지 못했어요. 글자 알림만 보냅니다:', e.message);
    list.forEach(n => delete n.image);
  }
  return list;
}

const sentFile = path.join(DATA, 'sent.json');
const sentDate = () => { try { return JSON.parse(fs.readFileSync(sentFile, 'utf8')).date; } catch { return null; } };
const todayKst = () => { const p = kstParts(Date.now() + 20 * 60e3); return `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`; };

// 오늘 알림을 이미 보냈으면 예약 실행은 건너뛴다(예약을 여러 번 걸어 두기 때문)
function doCheck() {
  const skip = sentDate() === todayKst();
  console.log(skip ? '오늘 알림은 이미 보냈어요. 건너뜁니다.' : '오늘 알림을 아직 보내지 않았어요.');
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `skip=${skip}\n`);
}

async function doPush(args) {
  const latest = JSON.parse(fs.readFileSync(path.join(DATA, 'latest.json'), 'utf8'));
  if (!args.includes('--force') && sentDate() === latest.date) { console.log('이 날짜 알림은 이미 보냈어요.'); return; }
  let subs = [];
  try { const v = JSON.parse(process.env.PUSH_SUBSCRIPTIONS || '[]'); subs = Array.isArray(v) ? v : [v]; } catch { console.log('PUSH_SUBSCRIPTIONS 값을 읽지 못했어요.'); }
  // 저장소 파일(subs.json)에 등록된 폰도 함께 보낸다
  try { const f = JSON.parse(fs.readFileSync(path.join(ROOT, 'subs.json'), 'utf8')); subs.push(...(Array.isArray(f) ? f : [f])); } catch {}
  subs = subs.filter(x => x && x.endpoint && x.keys);
  if (!subs.length || !process.env.VAPID_PRIVATE) { console.log('알림 받을 폰이나 비밀 키가 아직 등록되지 않아 알림은 건너뜁니다.'); return; }
  const webpush = (await import('web-push')).default;
  webpush.setVapidDetails(CONFIG.appUrl, CONFIG.vapidPublic, process.env.VAPID_PRIVATE);
  let sent = 0, bad = 0;
  for (const n of latest.notifications) {
    const payload = JSON.stringify({ ...n, url: CONFIG.appUrl, date: latest.date, hiddenTitle: `어젯밤 ${latest.total}경기 결과 도착`, hiddenBody: '스코어는 가렸어요. 눌러서 하이라이트부터 보기' });
    for (const s of subs) {
      try { await webpush.sendNotification(s, payload, { TTL: 6 * 3600, urgency: 'high' }); sent++; }
      catch (e) { bad++; console.log('push failed', e.statusCode || '', e.body || e.message); }
    }
  }
  console.log('push sent', sent, 'failed', bad);
  if (sent > 0) fs.writeFileSync(sentFile, JSON.stringify({ date: latest.date, at: new Date().toISOString(), sent, failed: bad }));
  if (sent === 0 && bad > 0) process.exit(1);
}

// 네 대회 전체 선수 명단(최애 선수 검색용). 일주일에 한 번만 새로 받는다.
async function doPlayers(args) {
  const file = path.join(DATA, 'players.json');
  if (args.includes('--if-stale')) {
    try { const old = JSON.parse(fs.readFileSync(file, 'utf8')); if (Date.now() - Date.parse(old.updatedAt) < 7 * 86400e3 && old.players.length > 500) { console.log('선수 명단은 최근 것이라 건너뜁니다.'); return; } } catch {}
  }
  const seen = new Map();
  let teams = 0, failed = 0;
  for (const lg of LEAGUES) {
    const table = parseTable(await getJson(`https://site.api.espn.com/apis/v2/sports/soccer/${lg.slug}/standings`));
    for (let i = 0; i < table.length; i += 4) {
      await Promise.all(table.slice(i, i + 4).map(async t => {
        const j = await getJson(`https://site.api.espn.com/apis/site/v2/sports/soccer/${lg.slug}/teams/${t.id}/roster`, 2);
        if (!j?.athletes) { failed++; return; }
        teams++;
        for (const a of j.athletes) {
          const id = a.id ? String(a.id) : '';
          if (!id || seen.has(id)) continue;
          seen.set(id, { id, n: a.displayName || a.fullName || '', s: a.shortName || '', t: t.name, lg: lg.key, ...(a.citizenship === 'South Korea' ? { kr: 1 } : {}) });
        }
      }));
    }
    console.log(lg.key, 'players so far', seen.size);
  }
  if (seen.size < 500) { console.log('선수 명단을 충분히 받지 못해 기존 파일을 둡니다.', seen.size); return; }
  fs.writeFileSync(file, JSON.stringify({ updatedAt: new Date().toISOString(), players: [...seen.values()] }));
  console.log('players saved', seen.size, 'teams', teams, 'failed', failed, 'korean', [...seen.values()].filter(p => p.kr).map(p => p.n + '/' + p.t).join(', '));
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'fetch') await doFetch(rest);
else if (cmd === 'push') await doPush(rest);
else if (cmd === 'check') doCheck();
else if (cmd === 'players') await doPlayers(rest);
else console.log('usage: build.mjs fetch|push|check');
