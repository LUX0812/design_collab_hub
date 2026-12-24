'use strict';
{
/* ================= 기본 도구 ================= */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ds = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pd = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ds(new Date());
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const diff = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const DOW = '일월화수목금토';
const fmt = s => s ? (pd(s).getMonth() + 1) + '/' + pd(s).getDate() : '';
const fmtD = iso => iso ? fmt(String(iso).slice(0, 10)) : '';
const fmtW = s => s ? fmt(s) + ' (' + DOW[pd(s).getDay()] + ')' : '';
const monday = s => { const d = pd(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ds(d); };
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const uniq = a => [...new Set(a.filter(Boolean))];
const isUrl = u => /^https:\/\/\S+$/i.test(String(u || '').trim());
const ago = iso => { if (!iso) return ''; const m = Math.round((Date.now() - new Date(iso)) / 6e4); if (m < 1) return '방금'; if (m < 60) return m + '분 전'; const h = Math.round(m / 60); if (h < 24) return h + '시간 전'; const d = Math.round(h / 24); return d === 1 ? '어제' : d + '일 전'; };
const hm = iso => { const d = new Date(iso); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };

const ICON = {
  chat:'M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 10h8M8 13h5', home:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', bell:'M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0',
  grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', board:'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9.5 4v16M14.5 4v16',
  inbox:'M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5', eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  cal:'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4', plane:'M21 3L3 10l7 3 3 7zM10 13l11-10', mega:'M3 10v4h4l8 5V5L7 10zM18 9a3 3 0 0 1 0 6',
  folder:'M3 6h6l2 2h10v11H3z', gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4',
  flag:'M5 21V4h11l-2 4 2 4H5', lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', list:'M9 6h11M9 12h11M9 18h11M4.5 6h.5M4.5 12h.5M4.5 18h.5', link:'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  plus:'M12 5v14M5 12h14', x:'M6 6l12 12M18 6L6 18', search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4', check:'M5 12l5 5 9-10',
  clip:'M20.5 11.5l-8.4 8.4a5.2 5.2 0 0 1-7.4-7.4l8.7-8.7a3.5 3.5 0 0 1 4.9 4.9l-8.6 8.6a1.8 1.8 0 0 1-2.5-2.5l7.9-7.9', tl:'M4 6h10M8 12h12M6 18h8', repeat:'M4 9a7 7 0 0 1 12-3l3 3M20 15a7 7 0 0 1-12 3l-3-3M19 4v5h-5M5 20v-5h5'
};
const ic = (k, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

const STAGES = [['todo','할 일'],['draft','시안 진행'],['confirm','컨펌수정'],['mo','후속(MO)'],['done','완료'],['hold','보류']];
const SN = { ...Object.fromEntries(STAGES), fix: '컨펌수정' };
const OPEN = k => k !== 'done' && k !== 'hold';
const PRI = [['urgent','긴급'],['high','높음'],['normal','보통'],['low','낮음']];
const PRIN = Object.fromEntries(PRI);
const PN = Object.fromEntries(PRI); const PR = {urgent:0, high:1, normal:2, low:3};
// r: 여러 날 신청 가능(평일 수만큼 사용), p: 어느 휴가에서 빠지는지 (a 연차, c 대체휴가, s 여름휴가)
const LT = {annual:{n:'연차',v:1,r:1,p:'a'}, am:{n:'오전반차',v:.5,p:'a'}, pm:{n:'오후반차',v:.5,p:'a'}, qam:{n:'오전반반차',v:.25,p:'a'}, qpm:{n:'오후반반차',v:.25,p:'a'}, summer:{n:'여름휴가',v:1,r:1,p:'s'}, fri:{n:'놀금',v:0,p:''}, comp:{n:'대체휴가',v:1,r:1,p:'c'}, off:{n:'휴가',v:0,r:1,p:''}};
const LST = {wait:['승인 대기','info'], ok:['승인','ok'], no:['반려','bad'], cancel_wait:['취소 승인 대기','warn'], cancelled:['취소됨','']};
const LIVE = l => l.status === 'wait' || l.status === 'ok' || l.status === 'cancel_wait';
const USED = l => l.status === 'ok' || l.status === 'cancel_wait';
// 대한민국 공휴일 (한국천문연구원 월력요항 기준, 대체공휴일 포함). 팀 설정의 공휴일과 합쳐서 써요.
const KR_HOL = {'2025-01-01':'신정','2025-01-27':'임시공휴일','2025-01-28':'설날','2025-01-29':'설날','2025-01-30':'설날','2025-03-01':'3·1절','2025-03-03':'대체공휴일(3·1절)','2025-05-05':'어린이날·부처님오신날','2025-05-06':'대체공휴일(부처님오신날)','2025-06-03':'대통령선거','2025-06-06':'현충일','2025-08-15':'광복절','2025-10-03':'개천절','2025-10-05':'추석','2025-10-06':'추석','2025-10-07':'추석','2025-10-08':'대체공휴일(추석)','2025-10-09':'한글날','2025-12-25':'성탄절','2026-01-01':'신정','2026-02-16':'설날','2026-02-17':'설날','2026-02-18':'설날','2026-03-01':'3·1절','2026-03-02':'대체공휴일(3·1절)','2026-05-05':'어린이날','2026-05-24':'부처님오신날','2026-05-25':'대체공휴일(부처님오신날)','2026-06-03':'지방선거','2026-06-06':'현충일','2026-07-17':'제헌절','2026-08-15':'광복절','2026-08-17':'대체공휴일(광복절)','2026-09-24':'추석','2026-09-25':'추석','2026-09-26':'추석','2026-10-03':'개천절','2026-10-05':'대체공휴일(개천절)','2026-10-09':'한글날','2026-12-25':'성탄절',
 '2027-01-01':'신정','2027-02-06':'설날','2027-02-07':'설날','2027-02-08':'설날','2027-02-09':'대체공휴일(설날)','2027-03-01':'3·1절','2027-05-01':'노동절','2027-05-03':'대체공휴일(노동절)','2027-05-05':'어린이날','2027-05-13':'부처님오신날','2027-06-06':'현충일','2027-07-17':'제헌절','2027-07-19':'대체공휴일(제헌절)','2027-08-15':'광복절','2027-08-16':'대체공휴일(광복절)','2027-09-14':'추석','2027-09-15':'추석','2027-09-16':'추석','2027-10-03':'개천절','2027-10-04':'대체공휴일(개천절)','2027-10-09':'한글날','2027-10-11':'대체공휴일(한글날)','2027-12-25':'성탄절','2027-12-27':'대체공휴일(성탄절)'};
const DEPTC = {'고교':'hs','단추':'dc','수학':'ma','영어':'en','초등':'el','초중학':'el','입시':'ip','이솦':'ip'};
const PCMO = [['pc','PC시안'],['mo','모바일·배너']]; // v55 (12/23 LUX "PC시안 / 모바일·배너")
const KINDS = {'이벤트':PCMO, '강좌':PCMO, '교재':[], '팝업공지':[], '배너':[], '알림방':[], 'UI개선':PCMO, 'UI신규':PCMO, '기타':[]};
/* 12/23 LUX: 수정 항목 칩 9개. "기타"는 칩 없이 한 줄 칸에 적어요. 예전 이름은 새 이름으로 보여요. */
const FIXITEMS = ['문구·일정','이미지·소재','내용·혜택','컨셉·방향','색·느낌','오탈자','내용 누락','정렬·간격','가독성'];
const FXOLD = { '오타 수정': '오탈자', '문구·일정 수정': '문구·일정', '이미지·소재 교체': '이미지·소재', '내용·혜택 변경': '내용·혜택', '컨셉·키비주얼 변경': '컨셉·방향', '영역·배치 변경': '정렬·간격' };
const fxName = x => FXOLD[x] || x;
const isPC = x => x.k === 'pc' || x.t === 'PC시안', isMO = x => x.k === 'mo' || x.t === 'MO배너 후속작업' || x.t === '모바일 시안·배너' || x.t === '모바일·배너';
const ACATS = ['브랜드 가이드','로고·심볼','폰트','템플릿','아이콘·일러스트','사진·이미지','기타'];
const COLORS = ['#7C5CFA','#3E63DD','#0A6FA8','#12A594','#46A758','#9AB821','#F59E0B','#E86A33','#E5485B','#D6409F','#B84CC8','#5E5A78'];

/* ================= 상태 ================= */
const CFG = window.BOARD_CONFIG || {};
const DEMO = !CFG.supabaseUrl || !CFG.supabaseAnonKey || /[?&]demo(=|&|$)/.test(location.search);
const TABLES = ['members','settings','tasks','comments','activity','activity_seen','inbox_reads','notices','notice_reads','leaves','leave_reasons','member_allow','overtime','requests','assets','recurring','lead_notes','chat_rooms','team_msgs','task_images','att_checks'];
const D = Object.fromEntries(TABLES.map(t => [t, []]));
const S = { phase:'boot', view:'my', tab:'board', me:null, role:'none', filter:'all', q:'', tz:'week', tlStart:null, calM:null, lvM:null, calV:'all', calK:null, calW:null,
  yr: null, // 처음 열면 올해 (12/22 LUX)
  space: (() => { try { return localStorage.getItem('sp'); } catch (_) { return null; } })(), room: (() => { try { return localStorage.getItem('room'); } catch (_) { return null; } })(), chatOpen: (() => { try { return localStorage.getItem('chatOpen') !== '0'; } catch (_) { return true; } })(), open:null, modal:null, ntab:'notice', acat:'전체', rq:'new', lvType:'annual', email:'', lnb: (() => { try { return localStorage.getItem('lnb') || 'full'; } catch (_) { return 'full'; } })(), cards: (() => { try { return JSON.parse(localStorage.getItem('cards') || '{}'); } catch (_) { return {}; } })() };
let BE = null, toastT = null;

const M = id => D.members.find(m => m.user_id === id) || { user_id:id, name:'(알 수 없음)', color:'#9C98B8' };
/* 12/23 LUX "인력은 빼도 과거기록은 남아있게": 쉬는(나간) 사람도 맡았던 업무가 있으면 고르는 칸에 "(쉬는 중)"으로 남겨요 */
const offLab = m => m.left_at ? '나간 팀원' : '쉬는 중';
const pastPeople = () => D.members.filter(m => m.active === false && D.tasks.some(t => (t.assignees || []).includes(m.user_id))).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
const people = () => D.members.filter(m => m.active !== false).sort((a, b) => (a.role === 'leader' ? 0 : 1) - (b.role === 'leader' ? 0 : 1) || a.name.localeCompare(b.name, 'ko'));
const setting = () => D.settings[0] || { team_name:'공교육디자인팀', depts:Object.keys(DEPTC), holidays:{} };
const HOL = () => ({ ...KR_HOL, ...(setting().holidays || {}) });
/* 권한 5단계: owner=관리자, manager=팀장, leader=파트장, member=팀원1, member2=팀원2 (지금은 팀원1과 같아요) */
const ROLE_OPTS = [['manager', '팀장'], ['leader', '파트장'], ['member', '팀원1'], ['member2', '팀원2']];
const ROLE_N = { owner: '관리자', manager: '팀장', leader: '파트장', member: '팀원1', member2: '팀원2' };
/* 12/23 LUX "관리자 - 팀장 - 파트장 - 팀원1 - 팀원2 레벨순으로": 직급이 나오는 목록은 이 순서로 */
const ROLE_RANK = { owner: 0, manager: 1, leader: 2, member: 3, member2: 4 };
const byRank = (a, b) => ((a.user_id === S.ownerId ? 0 : ROLE_RANK[a.role] ?? 9) - (b.user_id === S.ownerId ? 0 : ROLE_RANK[b.role] ?? 9)) || String(a.name || '').localeCompare(String(b.name || ''), 'ko');
const roleOf = u => u && u === S.ownerId ? 'owner' : (M(u).role || 'member');
const isOwner = () => S.role === 'owner';
const isManager = () => S.role === 'owner' || S.role === 'manager';
const isLeader = () => S.role === 'owner' || S.role === 'manager' || S.role === 'leader';
const isRealOwner = () => (S.realRole || S.role) === 'owner';
const isRealManager = () => ['owner', 'manager'].includes(S.realRole || S.role);
const approvers = () => uniq([S.ownerId, ...D.members.filter(m => m.active !== false && m.role === 'manager').map(m => m.user_id)].filter(Boolean));
// 여름휴가: 입사한 해는 1~4월 입사 4일, 5~7월 2일, 8월 이후 0일. 그다음 해부터 4일. 팀장이 사람마다 직접 정할 수도 있어요.
const summerAuto = (m, yr) => { const h = m.hired; if (!h || h.slice(0, 4) < yr) return 4; if (h.slice(0, 4) > yr) return 0; const mo = +h.slice(5, 7); return mo <= 4 ? 4 : mo <= 7 ? 2 : 0; };
const summerAllow = (u, yr) => { const m = M(u); return m.summer != null && m.summer !== '' ? Number(m.summer) : summerAuto(m, yr); };
/* 연도 구분: 업무는 연도 칸(year_tag)이 있으면 그 연도, 없으면 마감일(없으면 시작일·만든 날) 기준. 올해를 볼 때는 지난해에서 넘어온 진행 중 업무도 함께 보여요. */
const thisYr = () => today().slice(0, 4);
const curYr = () => S.yr || thisYr();
const tYear = t => String(t.year_tag || t.due || t.start_date || t.created_at || today()).slice(0, 4); // year_tag: 연도를 따로 정한 업무 (예: 작년 12월 마감이지만 올해 업무)
const inYr = t => { const y = curYr(), ty = tYear(t); if (tSp(t) !== spId()) return false; return ty === y || (y === thisYr() && ty < y && OPEN(t.stage)); };
const yrOf = d => String(d || '').slice(0, 4);
/* 팀공간 > 연도 > 업무·휴가 (12/22 LUX, 클릭업처럼). 팀 설정 features.spaces에 저장해요.
   연도 만들기·이름 바꾸기·지우기는 관리자·팀장, 팀공간 추가·삭제·이름은 관리자만 (서버 set_spaces에서도 막아요). */
const BASE_YEARS = ['2025', '2026', '2027'];
function spaces() {
  const f = setting().features || {};
  if (Array.isArray(f.spaces) && f.spaces.length) return f.spaces;
  const ys = [...new Set([...BASE_YEARS, ...(f.years || []), thisYr()])].filter(y => /^\d{4}$/.test(y)).sort();
  return [{ id: 's1', name: '팀공간', years: ys.reverse().map(y => ({ y })) }];
}
const firstSp = () => spaces()[0].id;
const spId = () => { const l = spaces(); if (l.some(x => x.id === S.space) && canSeeSp(S.space)) return S.space; return canSeeSp(l[0].id) ? l[0].id : myPart(); };
const curSp = () => spaces().find(x => x.id === spId());
const tSp = t => t.space || firstSp();
/* v59 파트 (12/24 LUX "디자인1파트 2파트", "추천한대로", "파트장은 수정도"): 팀공간 하나가 파트 하나예요.
   팀원 소속은 members.part(비어 있으면 첫 파트, 관리자만 바꿈). 보기 방식 features.partView: 'shared' 서로 보기(기본) / 'own' 각자 보기.
   관리자·팀장은 늘 모든 파트. 각자 보기면 파트장·팀원은 자기 파트만. 서로 보기면 다른 파트도 보이고, 파트장 이상은 고칠 수도 있어요. */
const multiPart = () => spaces().length > 1;
const partOf = u => { const m = (D.members || []).find(x => x.user_id === u), p = m && m.part; return p && spaces().some(x => x.id === p) ? p : firstSp(); };
const myPart = () => partOf(S.me);
const partShared = () => (setting().features || {}).partView !== 'own';
const seeAllParts = () => !multiPart() || isManager() || partShared();
const canSeeSp = sid => seeAllParts() || sid === myPart();
const visSpaces = () => spaces().filter(x => canSeeSp(x.id));
const partPeople = sid => multiPart() ? people().filter(p => partOf(p.user_id) === sid) : people();
const lvVis = l => seeAllParts() || partOf(l.user_id) === myPart();
const spName = sid => (spaces().find(x => x.id === sid) || {}).name || '';
const yName = o => (o && o.name) || `${o ? o.y : curYr()}년`;
const curYO = () => (curSp().years || []).find(o => o.y === curYr()) || { y: curYr() };
function yearList() { return [...new Set([...(curSp().years || []).map(o => o.y), thisYr()])].sort().reverse(); }
const yearData = (sid, y) => ({ t: D.tasks.filter(t => tSp(t) === sid && tYear(t) === y).length, l: sid === firstSp() ? D.leaves.filter(l => yrOf(l.from_date) === y).length : 0 });
async function reauth(pw) { if (BE.kind !== 'sb') return !!pw; const r = await BE.sb.auth.signInWithPassword({ email: S.email, password: pw }); return !r.error && !!(r.data && r.data.user) && r.data.user.id === S.me; }
async function yMove(src, dst, after) {
  const [sid, ys] = src.split('|'), [sid2, yd] = dst.split('|'); if (sid !== sid2 || ys === yd || !isManager()) return;
  const list = spaces().map(sp => { if (sp.id !== sid) return sp; const yrs = (sp.years || []).filter(o => o.y !== ys), o = (sp.years || []).find(x => x.y === ys); yrs.splice(yrs.findIndex(x => x.y === yd) + (after ? 1 : 0), 0, o); return { ...sp, years: yrs }; });
  await saveSpaces(list, '연도 순서를 바꿨어요'); render();
}
async function saveSpaces(list, msg) { const ok = await BE.spaces(list); if (ok) toast(msg); return ok; }
function setYear(y, quiet) {
  S.yr = y === thisYr() ? null : y; try { if (S.yr) localStorage.setItem('yr', y); else localStorage.removeItem('yr'); } catch (_) {}
  // 지난 연도는 12월부터, 다음 연도는 1월부터 보여요
  const ym = y === thisYr() ? null : y < thisYr() ? y + '-12' : y + '-01';
  S.calM = ym; S.lvM = ym; S.tlStart = ym ? monday(ym + '-01') : null;
  if (!quiet) render();
}
/* v48 (12/23 LUX "팀원1 미리보기에서 어떤 업무는 되고 어떤 업무는 안 돼"): 미리보기 중엔 관리자 본인이 만든·맡은 업무도 남의 업무로 봐요.
   진짜 팀원 계정과 똑같이: 팀원은 자기가 만들었거나 담당·컨펌자인 업무만 고쳐요 (서버 규칙도 같아요) */
const previewing = () => !!BE && BE.kind !== 'demo' && S.realRole === 'owner' && S.role !== 'owner';
const meE = () => previewing() ? '\u0000preview' : S.me;
const canEdit = t => (isLeader() && (isManager() || partShared() || tSp(t) === myPart())) || t.created_by === meE() || (t.assignees || []).includes(meE()) || t.confirmer === meE();
const canDel = t => isLeader() || t.created_by === meE();
const T = id => D.tasks.find(t => t.id === id);
const myTasks = () => D.tasks.filter(t => (t.assignees || []).includes(S.me));
const confirmDays = t => t.stage === 'confirm' && t.stage_at ? diff(t.stage_at, today()) : 0;
const wkFri = (td = today()) => addD(monday(addD(td, 2)), 4);
const late = t => OPEN(t.stage) && t.due && t.due < today();

/* ================= 작은 조각 ================= */
const okImg = u => typeof u === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
const av = (id, l) => { const m = M(id); return `<span class="av${l ? ' ' + (l === 1 ? 'l' : l) : ''}" style="--a:${esc(m.color || '#9C98B8')}" title="${esc(m.name)}">${okImg(m.avatar) ? `<img src="${m.avatar}" alt="">` : esc((m.name || '?').slice(0, 1))}</span>`; };
/* 컨펌자: 팀 설정에서 켜고 끄고, UI개선·UI신규 업무에만 둬요. 담당자보다 윗사람만 고를 수 있어요.
   팀원 업무 → 팀장·파트장, 파트장 업무 → 팀장. 팀장 본인 업무는 컨펌 없이 자동 통과. */
const STAGE_HEX = { todo: '#A9A5C2', draft: '#E8A33D', confirm: '#3E86E5', mo: '#B84CC8', done: '#2FA36B', hold: '#9A98A8' };
const stageHex = k => ((setting().features || {}).stageColors || {})[k] || STAGE_HEX[k];
function stageStyle() {
  const sc = (setting().features || {}).stageColors || {};
  return Object.entries(sc).filter(([k, v]) => STAGE_HEX[k] && /^#[0-9a-f]{6}$/i.test(v)).map(([k, v]) => `.st-${k}{--d:${v};--c:color-mix(in srgb,${v} 78%,var(--t1));--b:color-mix(in srgb,${v} 14%,var(--card))}`).join('');
}
const CONF_KINDS = ['UI개선', 'UI신규'];
const rank = u => u && u === S.ownerId ? 4 : M(u).role === 'manager' ? 3 : M(u).role === 'leader' ? 2 : 1;
const needConf = kind => feat('confirm') && CONF_KINDS.includes(kind);
const topRank = (who, by) => (who && who.length ? who : [by || S.me]).reduce((r, u) => Math.max(r, rank(u)), 0);
const confOpts = (who, by) => { const r = topRank(who, by); return D.members.filter(m => m.active !== false && rank(m.user_id) > r).sort((a, b) => rank(b.user_id) - rank(a.user_id)); };
const ownerSelf = t => topRank(t.assignees, t.created_by) >= 4;
/* 놀금: 팀장이 첫 날짜와 간격(격주)을 정하면 회차가 자동으로 생겨요. 두 회차가 한 묶음이고, 묶음마다 한 번만 쓸 수 있어요. */
const ngCfg = () => { const n = (setting().features || {}).nolgeum; if (!n || (!n.rounds && !n.start)) return null;
  const weeks = Number(n.weeks) || 2; let rounds = Array.isArray(n.rounds) ? n.rounds.filter(Boolean).slice().sort() : null;
  if (!rounds && n.start) { rounds = []; const end = n.end || addD(today(), 365); for (let d = n.start; d <= end; d = addD(d, 7 * weeks)) rounds.push(d); }
  return rounds && rounds.length ? { rounds, weeks } : null; };
const ngDate = (c, i) => c && c.rounds[i - 1];
const ngRound = (c, d) => c ? c.rounds.indexOf(d) + 1 : 0;
const ngMake = (st, weeks, end, n) => { const out = []; if (end) { for (let d = st; d <= end && out.length < 200; d = addD(d, 7 * weeks)) out.push(d); } else for (let i = 0; i < n; i++) out.push(addD(st, i * 7 * weeks)); return out; };
const ngEvery = w => w === 2 ? '격주' : w === 1 ? '매주' : w + '주마다';
const ngGroups = () => { const g = ((setting().features || {}).nolgeum || {}).groups; return Array.isArray(g) ? g.filter(x => Array.isArray(x)) : []; };
const ngSave = async (rounds, weeks, msg) => { const g = ngGroups(); const ok = await BE.upd('settings', { id: 1 }, { features: { ...(setting().features || {}), nolgeum: rounds ? { rounds: uniq(rounds).sort(), weeks, ...(g.length ? { groups: g } : {}) } : (g.length ? { groups: g } : null) } }); if (ok && msg) toast(msg); return ok; };
/* 놀금 그룹 (12/22 LUX): 화면에는 그룹이 안 보이고, 한 회차에 같은 그룹은 절반(홀수면 올림)까지만 */
const ngFull = d => { const g = ngGroups().find(x => x.includes(S.me)); if (!g || g.length < 2) return false; return ngWho(d).filter(l => g.includes(l.user_id)).length >= Math.ceil(g.length / 2); };
const ngWho = d => D.leaves.filter(l => l.type === 'fri' && l.from_date === d && LIVE(l));
const ACAT_ETC = '기타';
const acats = () => { const l = ((setting().features || {}).acats || ACATS).filter(c => c && c !== ACAT_ETC); return [...l, ACAT_ETC]; };
const feat = k => ((setting().features || {})[k] ?? (k === 'autoLeave' ? false : true)) !== false;
const stamp = iso => { const d = new Date(iso), h = d.getHours(); return `${String(d.getFullYear()).slice(2)}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${h < 12 ? 'am' : 'pm'}${h % 12 || 12}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
// 알림 시각: 오늘은 "n분 전", 어제는 "어제 오후 2:30", 그 전은 "26.12.08 pm2:30:24"
const when = iso => { if (!iso) return ''; const d = new Date(iso), dd = diff(ds(d), today()); if (dd <= 0) return ago(iso); if (dd === 1) { const h = d.getHours(); return `어제 ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${pad(d.getMinutes())}`; } return stamp(iso); };
const avs = ids => `<span class="avs">${(ids || []).map(i => av(i)).join('')}</span>`;
/* v56 (12/23 LUX): 오른쪽 위 "접속 중 (n/전체)" + 누르면 접속 중·자리 비움·꺼짐 목록. 수파베이스 실시간 접속(presence)만 써서 서버 표는 바꾸지 않아요 */
/* v56 정리 (12/23 LUX "네가 추천하는 방식으로"): 접속 중·꺼짐 두 가지. 꺼짐이면 오늘 휴가 종류나 마지막 접속 시각을 보여요 */
const onState = id => { if (!S.online && typeof BE !== 'undefined' && BE.kind !== 'sb') { S.online = {}; S.seen = {}; people().forEach((p, i) => { if (i % 4 !== 3) S.online[p.user_id] = 'on'; else S.seen[p.user_id] = new Date(Date.now() - (i + 1) * 3600e3).toISOString(); }); } if (id === S.me) return 'on'; return (S.online || {})[id] ? 'on' : 'off'; };
const agoTxt = iso => { const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000); if (!(m >= 0)) return ''; if (m < 5) return '방금 전'; if (m < 60) return `${m}분 전`; const h = Math.floor(m / 60); if (h < 24) return `${h}시간 전`; const d = Math.floor(h / 24); return d === 1 ? '어제' : `${d}일 전`; };
const offNote = id => { const td = today(), l = D.leaves.find(x => x.user_id === id && LIVE(x) && x.from_date <= td && x.to_date >= td); if (l) return `<span class="pill onlv">${esc((LTx(l.type) || {}).n || '휴가')}</span>`; const at = (S.seen || {})[id]; return at ? `<span class="note">${agoTxt(at)} 접속</span>` : ''; };
function onlineBtn() {
  const ps = people(), on = ps.filter(p => onState(p.user_id) === 'on'), off = ps.filter(p => onState(p.user_id) === 'off');
  const grp = (n, l, c, note) => l.length ? `<div class="onlg"><div class="onlh"><i class="ond ${c}"></i>${n} ${l.length}</div>${l.map(p => `<div class="onlr">${pchip(p.user_id)}${note ? note(p.user_id) : ''}</div>`).join('')}</div>` : '';
  return `<span class="onl" id="onl"><button type="button" class="btn s onlb" data-a="onltog" aria-expanded="${!!S.onOpen}"><i class="ond on"></i>접속 중 <b>(${on.length}/${ps.length})</b></button>${S.onOpen ? `<div class="onlm" role="menu">${grp('접속 중', on, 'on')}${grp('꺼짐', off, 'off', offNote)}</div>` : ''}</span>`;
}
const onlinePaint = () => { const el = document.getElementById('onl'); if (el) el.outerHTML = onlineBtn(); };
const stChip = k => `<span class="chip st-${k}"><i></i>${SN[k]}</span>`;
/* 요청 부서 색·담당자·업무 대체자와 업무 칩은 업무현황 > 요청 부서·업무 칩에서 고쳐요 (팀 설정 features에 저장, 관리자만) */
const TAGC = [['hs', '파랑'], ['dc', '빨강'], ['ma', '청록'], ['en', '주황'], ['el', '자주'], ['ip', '보라'], ['gy', '회색']];
/* 요청 부서 2단 분류: settings.depts 한 줄 목록에 사이트는 "고교", 하위 부서는 "고교/LMS"로 저장.
   업무에는 고른 값 그대로 저장(사이트만 고르면 "고교"). 예전 업무의 "입시"처럼 하위 이름만 있는 값은 그 이름이 한 곳에만 있으면 그 사이트 아래로 보여요(기록은 그대로).
   색·담당자·업무 대체자는 사이트별(features.deptInfo[사이트]) */
const dList = () => setting().depts || [];
const dTree = (L = dList()) => { const out = []; L.forEach(v => { const i = v.indexOf('/'), s = i < 0 ? v : v.slice(0, i); let p = out.find(x => x.n === s); if (!p) { p = { n: s, subs: [] }; out.push(p); } if (i >= 0) p.subs.push(v.slice(i + 1)); }); return out; };
const dRes = v => { if (!v) return null; const L = dList(); if (L.includes(v)) { const i = v.indexOf('/'); return i < 0 ? { s: v, b: null, v } : { s: v.slice(0, i), b: v.slice(i + 1), v }; } if (v.includes('/')) return null; const m = L.filter(x => x.endsWith('/' + v)); return m.length === 1 ? { s: m[0].slice(0, m[0].indexOf('/')), b: v, v: m[0] } : null; };
const dSite = v => (dRes(v) || {}).s || null;
const dName = v => { const r = dRes(v); return r ? (r.b ? r.s + '·' + r.b : r.s) : (v || ''); };
const dInfo = n => ((setting().features || {}).deptInfo || {})[n] || {};
const dOwners = x => Array.isArray(x.owners) ? x.owners : x.owner ? [x.owner] : [];
const dBacks = x => Array.isArray(x.backups) ? x.backups : x.backup ? [x.backup] : [];
/* 이름 붙은 사람 아이콘은 모두 이 칩 하나로 (놀금 나눠 쓰기와 같은 알약 모양) */
const pchip = (id, nm) => `<span class="wch">${av(id, 's')}<span class="wn">${esc(nm ?? M(id).name)}</span></span>`;
const dAvs = l => l.length ? `<span class="dchips">${l.map(u => pchip(u)).join('')}</span>` : '<span class="note">-</span>';
const tag = n => { if (!n) return ''; const r = dRes(n), s = r ? r.s : n; return `<span class="tag tg-${r ? (dInfo(s).c || DEPTC[s] || 'gy') : 'gy'}"${r ? '' : ' title="지금 분류에 없는 이름이에요"'}>${esc(dName(n))}</span>`; };
const kindList = () => { const k = (setting().features || {}).kinds; return Array.isArray(k) && k.length ? k : Object.entries(KINDS).map(([n, v]) => ({ n, pcmo: !!v.length })); };
const kindNames = () => kindList().map(k => k.n);
const kindSubs = n => { const k = kindList().find(x => x.n === n); return k && k.pcmo ? PCMO : []; };
const flag = p => `<span class="fl pr-${p}">${ic('flag')}${p === 'urgent' || p === 'high' ? `<b>${PN[p]}</b>` : ''}</span>`;
function dateChip(t, long) {
  if (t.stage === 'done') return `<span class="dt ok">${ic('cal')}${fmt(t.done_at || t.due)}</span>`;
  if (!t.due) return `<span class="dt">${ic('cal')}마감 미정</span>`;
  const d = diff(today(), t.due);
  if (d < 0) return `<span class="dt bad">${ic('cal')}${long ? `${-d}일 지남` : fmt(t.due)}</span>`;
  if (d === 0) return `<span class="dt warn">${ic('cal')}오늘</span>`;
  if (d === 1) return `<span class="dt warn">${ic('cal')}내일</span>`;
  return `<span class="dt">${ic('cal')}${long ? fmtW(t.due) : fmt(t.due)}</span>`;
}
/* v55 (12/23 LUX "하위 업무 앞에 업무성격명"): UI개선·UI신규는 "UI"로 줄여요 */
const kShort = k => !k ? '' : /^UI/.test(k) ? 'UI' : k;
const subLab = t => `${kShort(t.kind) ? kShort(t.kind) + ' ' : ''}하위 업무`;
const subProg = t => { const s = t.subtasks || []; if (!s.length) return ''; const d = s.filter(x => x.done).length; return `<div class="prog"><span class="b"><i style="width:${Math.round(d / s.length * 100)}%"></i></span>하위 업무 ${d}/${s.length}</div>`; };
const opts = (list, v) => list.map(([k, n]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('');
/* v63 12/24 LUX "업무성격 선택항목에 긴급", "1번 함께 고르는 칩", "긴급은 업무성격 항목만 고르는건데": 업무 성격 옆 "긴급" 칩. 우선순위 '긴급'과 같은 값이에요. 업무를 고칠 수 있는 사람이면 누구나 골라요 */
const urgChip = (id, v, lock) => `<button type="button" class="urgk${v === 'urgent' ? ' on' : ''}" data-urg="${id}" aria-pressed="${v === 'urgent'}"${lock ? ' disabled' : ''}>긴급</button>`;
const pOpts = (v, none = '없음') => `<option value="">${none}</option>` + people().map(p => `<option value="${esc(p.user_id)}"${p.user_id === v ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
/* v59 파트별 요청 부서 (12/24 LUX "팀에 사용되는 부서명도 나눌수 있어?"): features.partDepts[파트] = 사이트 이름 목록. 비어 있으면 모든 사이트.
   다른 파트 부서는 목록 아래 "다른 파트 부서 (업무 지원)"에서 골라요. */
const partSites = sid => { const m = (setting().features || {}).partDepts || {}; return Array.isArray(m[sid]) && m[sid].length ? m[sid] : null; };
const dOpts = (v, sid) => { const r = dRes(v), cur = r ? r.v : null, o = (val, label) => `<option value="${esc(val === cur && v !== cur ? v : val)}"${val === cur ? ' selected' : ''}>${esc(label)}</option>`;
  const tr = dTree(), ps = sid && multiPart() ? partSites(sid) : null, own = ps ? tr.filter(t => ps.includes(t.n)) : tr, oth = ps ? tr.filter(t => !ps.includes(t.n)) : [];
  return `<option value="">없음</option>` + (v && !r ? `<option value="${esc(v)}" selected>${esc(v)} (지금 분류에 없음)</option>` : '') + own.map(t => t.subs.length ? `<optgroup label="${esc(t.n)}">${o(t.n, t.n + ' 전체')}${t.subs.map(b => o(t.n + '/' + b, b)).join('')}</optgroup>` : o(t.n, t.n)).join('')
    + (oth.length ? `<optgroup label="다른 파트 부서 (업무 지원)">${oth.map(t => o(t.n, t.n) + t.subs.map(b => o(t.n + '/' + b, t.n + ' · ' + b)).join('')).join('')}</optgroup>` : ''); };
const workdays = (a, b) => { let n = 0; for (let d = a; d <= b; d = addD(d, 1)) { const w = pd(d).getDay(); if (w && w < 6 && !HOL()[d]) n++; } return n; };
const isWork = d => { const w = pd(d).getDay(); return w > 0 && w < 6 && !HOL()[d]; };
const LTx = k => LT[k] || { n: k, v: 0, p: '' };
const leaveDays = l => LTx(l.type).r ? workdays(l.from_date, l.to_date) : LTx(l.type).v;
const leaveDaysIn = (l, ym) => { if (!LTx(l.type).r) return l.from_date.startsWith(ym) ? LTx(l.type).v : 0; let n = 0; for (let d = l.from_date; d <= l.to_date; d = addD(d, 1)) if (d.startsWith(ym) && isWork(d)) n++; return n; };
const onLeave = (u, d) => D.leaves.some(l => l.user_id === u && LIVE(l) && l.from_date <= d && l.to_date >= d);
const addM = (s, n) => { const d = pd(s), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return ds(d); };
const num = x => String(Math.round((Number(x) || 0) * 100) / 100);
const stepWork = (d, k) => { let x = d; for (let i = 0; i < 15; i++) { x = addD(x, k); if (isWork(x)) return x; } return x; };
const lvRange = l => fmtW(l.from_date) + (l.to_date !== l.from_date ? ' ~ ' + fmtW(l.to_date) : '');
const lvTag = (k, sm) => `<span class="tag${sm ? ' sm' : ''} lv-${esc(k)}">${esc(LTx(k).n)}</span>`;
const lvPill = st => `<span class="pill ${(LST[st] || ['', ''])[1]}">${(LST[st] || [st])[0]}</span>`;
/* 야근·특근 → 대체휴가 (서버 트리거와 같은 계산)
   1시간 단위. 심야 = 22시~다음날 6시. 평일: 연장 1배, 심야 1.5배. 휴일(주말·공휴일): 주간·야간 1.5배, 심야 2배. 4시간 = 0.5일 비율(8시간 = 1일). */
function otCalc(date, sh, eh) {
  const out = { h: 0, w: 0, bands: {} }; if (!date || sh === '' || eh === '' || sh == null || eh == null) return out;
  sh = +sh; eh = +eh; const end = eh <= sh ? eh + 24 : eh;
  for (let h = sh; h < end; h++) { const d = h >= 24 ? addD(date, 1) : date, hh = h % 24, hol = !isWork(d) , night = hh >= 22 || hh < 6;
    const rate = hol ? (night ? 2 : 1.5) : (night ? 1.5 : 1), key = (hol ? '휴일 ' : '평일 ') + (night ? '심야' : hol ? '주간·야간' : '연장');
    out.h++; out.w += rate; out.bands[key] = (out.bands[key] || 0) + 1; }
  out.days = out.w / 8; return out;
}
const otLabel = o => Object.entries(o.bands).map(([k, v]) => `${k} ${v}시간`).join(' · ');
/* 내 휴가 계산: 연차 + 대체휴가(발생 후 6개월 안에 써야 함, 만료가 가까운 것부터 차감) */
function balance(u, yr = today().slice(0, 4)) {
  const td = today(), lv = D.leaves.filter(l => l.user_id === u);
  const sum = f => lv.filter(f).reduce((s, l) => s + leaveDays(l), 0);
  const total = Number(M(u).annual ?? 12);
  const aUsed = sum(l => LTx(l.type).p === 'a' && USED(l) && l.from_date.startsWith(yr)), aWait = sum(l => LTx(l.type).p === 'a' && l.status === 'wait');
  const sUsed = sum(l => l.type === 'summer' && USED(l) && l.from_date.startsWith(yr));
  const grants = D.overtime.filter(o => o.user_id === u && o.status === 'ok').map(o => ({ d: o.work_date, exp: addM(o.work_date, 6), left: Number(o.comp_days) || 0 })).sort((a, b) => a.exp.localeCompare(b.exp));
  const uses = []; lv.filter(l => l.type === 'comp' && USED(l)).forEach(l => { for (let d = l.from_date; d <= l.to_date; d = addD(d, 1)) if (isWork(d)) uses.push(d); }); uses.sort();
  let short = 0;
  for (const d of uses) { let need = 1; for (const g of grants) { if (need <= 1e-9) break; if (g.d <= d && d < g.exp && g.left > 1e-9) { const x = Math.min(g.left, need); g.left -= x; need -= x; } } short += need; }
  const cLeft = grants.filter(g => g.exp > td).reduce((s, g) => s + g.left, 0), cExp = grants.filter(g => g.exp <= td).reduce((s, g) => s + g.left, 0);
  const cWait = sum(l => l.type === 'comp' && l.status === 'wait');
  const soon = grants.filter(g => g.exp > td && g.left > 1e-9 && g.exp <= addD(td, 30));
  const sAllow = summerAllow(u, yr), sLeft = Math.max(0, sAllow - sUsed);
  return { total, aUsed, aWait, aLeft: total - aUsed, sUsed, sAllow, sLeft, cLeft, cExp, cWait, soon, short, all: total - aUsed + sLeft + cLeft };
}
/* 대체휴가 규칙 점검: 남은 일수, 연속 5일, 정기휴가와 합쳐 월 5일 */
function compCheck(u, from, to, exclude) {
  const out = [], days = []; for (let d = from; d <= to; d = addD(d, 1)) if (isWork(d)) days.push(d);
  if (!days.length) return ['평일이 들어 있지 않아요'];
  const b = balance(u), avail = b.cLeft - b.cWait + (exclude ? days.length : 0);
  if (days.length > avail + 1e-9) out.push(`쓸 수 있는 대체휴가가 ${num(Math.max(0, avail))}일이라 ${days.length}일을 쓸 수 없어요`);
  const set = new Set(days); D.leaves.filter(l => l.user_id === u && l.type === 'comp' && LIVE(l) && l.id !== exclude).forEach(l => { for (let d = l.from_date; d <= l.to_date; d = addD(d, 1)) if (isWork(d)) set.add(d); });
  let s0 = days[0]; while (set.has(stepWork(s0, -1))) s0 = stepWork(s0, -1);
  let run = 0; for (let x = s0; set.has(x); x = stepWork(x, 1)) run++;
  if (run > 5) out.push(`대체휴가를 이어서 ${run}일 쓰게 돼요. 연속 5일까지만 쓸 수 있어요`);
  for (const ym of uniq(days.map(d => d.slice(0, 7)))) {
    const other = D.leaves.filter(l => l.user_id === u && LIVE(l) && l.id !== exclude && LTx(l.type).p).reduce((s, l) => s + leaveDaysIn(l, ym), 0);
    const mine = days.filter(d => d.startsWith(ym)).length;
    if (other + mine > 5 + 1e-9) out.push(`${+ym.slice(5)}월 휴가가 대체휴가와 합쳐 ${num(other + mine)}일이 돼요. 정기휴가와 합쳐 월 5일까지만 쓸 수 있어요`);
  }
  return out;
}

function toast(msg, undo) {
  clearTimeout(toastT);
  $('#toast').innerHTML = `<div class="toast" role="status"><span>${esc(msg)}</span>${undo ? '<button data-a="undo">되돌리기</button>' : ''}</div>`;
  S.undo = undo || null;
  toastT = setTimeout(() => { $('#toast').innerHTML = ''; S.undo = null; }, undo ? 8500 : 4000);
}

/* ================= 저장소 (예시 / Supabase) ================= */
const matchR = (r, m) => Object.entries(m).every(([k, v]) => r[k] === v);
function demoBackend() {
  Object.assign(D, makeDemo());
  const done = () => render();
  return { kind:'demo',
    async imgAdd(row, main, thumb) { S.demoImg = S.demoImg || {}; S.demoImg[row.path] = URL.createObjectURL(main); if (thumb) S.demoImg[row.thumb_path] = URL.createObjectURL(thumb); D.task_images.push({ ...row, created_by: S.me, created_at: new Date().toISOString(), task_title: (T(row.task_id) || {}).title }); done(); },
    async imgDel(rows) { const ids = rows.map(x => x.id); D.task_images = D.task_images.filter(x => !ids.includes(x.id)); done(); return rows.length; },
    async ins(t, row) { const r = { id: uid(), created_at: new Date().toISOString(), ...row }; if (t === 'tasks' && !r.created_by) r.created_by = S.me; D[t].push(r); done(); return r; },
    async upd(t, m, p) { D[t] = D[t].map(r => matchR(r, m) ? { ...r, ...p } : r); done(); return true; },
    async del(t, m) { D[t] = D[t].filter(r => !matchR(r, m)); done(); return true; },
    async log(rows) { D.task_log = [...(D.task_log || []), ...rows.map(r => ({ id: uid(), created_at: new Date().toISOString(), ...r }))]; },
    async spaces(v) { const s0 = D.settings[0]; s0.features = { ...(s0.features || {}), spaces: v }; done(); return true; },
    async teamIcons(l, c) { const s0 = D.settings[0]; s0.features = { ...(s0.features || {}), teamIcons: l, teamIcon: c }; done(); return true; },
    async logs(id) { return (D.task_log || []).filter(r => r.task_id === id).sort((a, b) => a.created_at < b.created_at ? -1 : 1); },
    async ups(t, row, keys) { const m = Object.fromEntries(keys.map(k => [k, row[k]])); const i = D[t].findIndex(r => matchR(r, m)); if (i < 0) D[t].push(row); else D[t][i] = { ...D[t][i], ...row }; done(); return true; },
    async upsMany(t, rows, keys) { for (const row of rows) { const m = Object.fromEntries(keys.map(k => [k, row[k]])); const i = D[t].findIndex(r => matchR(r, m)); if (i < 0) D[t].push(row); else D[t][i] = { ...D[t][i], ...row }; } done(); return true; },
    async invite(b) { let m = D.members.find(x => (x.email || '').toLowerCase() === b.email) || D.members.find(x => x.pending && x.name === b.name); const st = m && m.email && S.authSt && S.authSt[m.user_id] && S.authSt[m.user_id].confirmed_at ? 'joined' : m && m.email ? 'resent' : 'invited'; if (!m) { m = { user_id: 'u_' + uid().slice(0, 6), active: true, annual: 15, color: b.color }; D.members.push(m); } Object.assign(m, { email: b.email, name: b.name, role: b.role, pending: false }); S.authSt = { ...(S.authSt || {}), [m.user_id]: { invited_at: new Date().toISOString(), confirmed_at: st === 'joined' ? new Date().toISOString() : null } }; done(); return { ok: true, status: st }; },
    async authStatus() { return S.authSt || {}; },
    async clearAct(ids) { D.activity.forEach(a => { if ((a.targets || []).includes(S.me) && (!ids || ids.includes(a.id))) a.targets = a.targets.filter(u => u !== S.me); }); D.activity = D.activity.filter(a => (a.targets || []).length || a.actor === S.me); D.activity_seen = D.activity_seen.filter(x => x.user_id !== S.me || D.activity.some(a => a.id === x.activity_id && a.targets.includes(S.me))); done(); return true; },
    async rpc(n, a) { if (n === 'link_member') { const id = 'u_' + uid().slice(0, 6); D.members.push({ user_id:id, email:a.p_email, name:a.p_name, role:a.p_role, color:a.p_color, annual:15, active:true }); done(); return id; } }
  };
}
function sbBackend() {
  const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
  const timers = {};
  // 수파베이스는 한 번에 1000줄까지만 줘서, 1000줄씩 나눠 끝까지 받아요
  const PK = t => ({ activity_seen: ['activity_id', 'user_id'], inbox_reads: ['user_id'], leave_reasons: ['leave_id'], member_allow: ['user_id'], members: ['user_id'], notice_reads: ['notice_id', 'user_id'] })[t] || ['id'];
  const fetchAll = async t => { const out = []; for (let from = 0; from < 100000; from += 1000) { const r = await PK(t).reduce((q, k) => q.order(k), sb.from(t).select('*')).range(from, from + 999); if (r.error) return { error: r.error }; out.push(...(r.data || [])); if (!r.data || r.data.length < 1000) break; } return { data: out }; };
  const fetchT = async t => { const { data, error } = await fetchAll(t); if (error) return; if (t === 'member_allow') S.allowOk = true; if (t === 'task_images') S.imgOk = true;
    let rows = (data || []).map(r => t === 'tasks' && r.stage === 'fix' ? { ...r, stage: 'confirm' } : r);
    if (t === 'leaves') { // 팀원은 자기 휴가만 읽고, 다른 사람 휴가는 팀 달력용 이름·날짜만 받아요. 파트장 이상은 종류(연차·반차·반반차 등)도 받아요 (v44, 12/23 LUX)
      const tl = await sb.rpc('team_leaves'); if (!tl.error && tl.data) rows = rows.concat(tl.data.filter(x => !rows.some(r => r.id === x.id)).map(x => ({ id: x.id, user_id: x.user_id, type: x.kind && LT[x.kind] ? x.kind : x.fri ? 'fri' : 'off', from_date: x.from_date, to_date: x.to_date, status: x.status || 'ok', hidden: true }))); }
    D[t] = rows; };
  const bad = (r, what) => { if (r.error) { toast(what + ' 못했어요: ' + (r.error.message || '권한이 없어요')); return true; } return false; };
  const after = async t => { await fetchT(t); render(); };
  return { kind:'sb', sb,
    async loadAll() { await Promise.all(TABLES.map(fetchT)); },
    /* v32 이미지: 먼저 기록 줄을 예약(서버가 장수·용량 점검)하고, 그다음 파일을 올려요. 실패하면 예약을 지워요 */
    async imgAdd(row, main, thumb) {
      const r = await sb.from('task_images').insert(row); if (r.error) throw new Error((row.name || '이미지') + ': ' + (/row-level|policy/i.test(r.error.message) ? '이 업무에 이미지를 붙일 권한이 없어요' : r.error.message.replace('첨부 이미지 화면에서', '시안 리뷰의 "업무 이미지"에서')));
      const st = sb.storage.from(IMG_BUCKET), opt = ct => ({ contentType: ct, upsert: false, cacheControl: '31536000' });
      const u1 = await st.upload(row.path, main, opt(row.mime)); let u2 = { error: null };
      if (!u1.error && thumb) u2 = await st.upload(row.thumb_path, thumb, opt(thumb.type || 'image/webp'));
      if (u1.error || u2.error) { if (!u1.error) await st.remove([row.path]); await sb.from('task_images').delete().eq('id', row.id); const m = (u1.error || u2.error).message || ''; throw new Error((row.name || '이미지') + ': ' + (/size|exceed/i.test(m) ? '3MB를 넘어 올리지 못했어요' : '파일을 올리지 못했어요 (' + m + ')')); }
      await after('task_images');
    },
    async imgDel(rows) {
      const st = sb.storage.from(IMG_BUCKET), paths = rows.flatMap(x => [x.path, x.thumb_path]).filter(Boolean);
      for (let i = 0; i < paths.length; i += 500) { const r = await st.remove(paths.slice(i, i + 500)); if (r.error) { toast('지우지 못했어요: ' + r.error.message); await after('task_images'); return 0; } }
      let n = 0; for (let i = 0; i < rows.length; i += 200) { const r = await sb.from('task_images').delete().in('id', rows.slice(i, i + 200).map(x => x.id)).select('id'); if (bad(r, '지우지')) break; n += (r.data || []).length; }
      await after('task_images'); return n;
    },
    live() {
      const ch = sb.channel('board');
      // v25: 실시간 목록(publication)에 없는 표까지 구독하면 채널 전체가 실패해서 새 알림·변경이 아예 안 왔어요.
      // inbox_reads·leave_reasons·lead_notes는 빼고, 이 셋은 1분마다 다시 받는 것으로 대신해요.
      const RT_OFF = ['inbox_reads', 'leave_reasons', 'lead_notes', 'att_checks'];
      TABLES.filter(t => !RT_OFF.includes(t) && (t !== 'task_images' || S.imgOk)).forEach(t => ch.on('postgres_changes', { event:'*', schema:'public', table:t }, () => { clearTimeout(timers[t]); timers[t] = setTimeout(() => after(t), 250); }));
      ch.subscribe(st => { S.rt = st; }); // 실시간 연결 상태 (내 정보 > PC 알림에 보여요)
      try { // v56 접속 표시: 창이 열려 있으면 접속 중, 다른 탭·창을 보고 있으면 자리 비움, 없으면 꺼짐
        const pc = sb.channel('online', { config: { presence: { key: S.me } } });
        pc.on('presence', { event: 'sync' }, () => { const st = pc.presenceState(), o = {}; Object.keys(st).forEach(k => { o[k] = 'on'; }); S.online = o; onlinePaint(); });
        pc.subscribe(st => { if (st === 'SUBSCRIBED') pc.track({ at: Date.now() }).catch(() => {}); });
        // 마지막 접속 시각: 보드가 열려 있는 동안 5분마다 내 시각만 남기고, 2분마다 팀 시각을 받아요 (시각만 저장)
        const seen = async () => { const r = await sb.from('member_seen').select('user_id,seen_at'); if (!r.error && r.data) { S.seen = Object.fromEntries(r.data.map(x => [x.user_id, x.seen_at])); if (S.onOpen) onlinePaint(); } };
        const touch = () => sb.rpc('touch_seen').then(() => {}, () => {});
        touch(); seen(); setInterval(touch, 300000); setInterval(seen, 120000);
        window.addEventListener('pagehide', touch);
      } catch (_) {}
      setInterval(() => { after('activity'); RT_OFF.forEach(t => fetchT(t)); }, 60000); // 실시간 연결이 끊겨도 1분마다 새 알림을 다시 받아요 (v25)
      document.addEventListener('visibilitychange', () => { if (!document.hidden) after('activity'); });
      setInterval(() => after('leaves'), 120000); // 다른 사람 휴가는 실시간 알림이 오지 않아 2분마다 새로 받아요
    },
    async ins(t, row) { const r = await sb.from(t).insert(row).select().single(); if (bad(r, '저장하지')) return null; await after(t); return r.data; },
    async upd(t, m, p) { let q = sb.from(t).update(p); for (const [k, v] of Object.entries(m)) q = q.eq(k, v); const r = await q.select(); if (bad(r, '바꾸지')) return false; if (!r.data || !r.data.length) { toast('권한이 없어 바뀌지 않았어요'); return false; } await after(t); return true; },
    async del(t, m) { let q = sb.from(t).delete(); for (const [k, v] of Object.entries(m)) q = q.eq(k, v); const r = await q.select(); if (bad(r, '지우지')) return false; if (!r.data || !r.data.length) toast('권한이 없어 지워지지 않았어요'); await after(t); return true; },
    async ups(t, row, keys) { const r = await sb.from(t).upsert(row, { onConflict: keys.join(',') }); if (bad(r, '저장하지')) return false; await after(t); return true; },
    async upsMany(t, rows, keys) { if (!rows.length) return true; const r = await sb.from(t).upsert(rows, { onConflict: keys.join(','), ignoreDuplicates: true }); if (bad(r, '저장하지')) return false; await after(t); return true; },
    async invite(b) { const r = await sb.functions.invoke('invite-member', { body: b }); let out = r.data; if (r.error) { try { out = await r.error.context.json(); } catch (_) { out = { error: '초대하지 못했어요. 잠시 뒤 다시 해 주세요' }; } } await fetchT('members'); await fetchT('member_allow'); return out || { error: '초대하지 못했어요' }; }, // v31: 초대 메일은 서버 함수가 보내요 (서비스 키는 서버에만)
    async authStatus() { const r = await sb.rpc('member_auth_status'); if (r.error) return null; const o = {}; (r.data || []).forEach(x => { o[x.user_id] = x; }); return o; },
    async clearAct(ids) { const r = await sb.rpc('clear_my_activity', { p_ids: ids || null }); if (bad(r, '지우지')) return false; await fetchT('activity_seen'); await after('activity'); return true; }, // v27: 내 알림만 지워요 (서버 함수)
    async rpc(n, a) { const r = await sb.rpc(n, a); if (bad(r, '처리하지')) return null; await after('members'); return r.data; },
    async teamIcons(l, c) { const r = await sb.rpc('set_team_icons', { p_list: l, p_cur: c }); if (bad(r, '팀 아이콘을 바꾸지')) return false; await after('settings'); return true; },
    async log(rows) { const r = await sb.from('task_log').insert(rows); return !r.error; },
    async spaces(v) { const r = await sb.rpc('set_spaces', { p_spaces: v }); if (bad(r, '저장하지')) return false; await after('settings'); return true; },
    async logs(id) { const r = await sb.from('task_log').select('*').eq('task_id', id).order('created_at').limit(300); return r.error ? null : (r.data || []); }
  };
}

/* ================= 쓰기 동작 ================= */
async function notify(kind, taskId, targets, text) {
  const to = uniq(targets).filter(x => x !== S.me);
  if (!to.length) return;
  await BE.ins('activity', { kind, task_id: taskId || null, actor: S.me, targets: to, text });
}
async function patchTask(id, p, quiet) {
  const t = T(id); if (!t) return;
  if (!canEdit(t)) { toast('이 업무는 담당자·만든 사람·컨펌자·팀장·파트장만 바꿀 수 있어요'); return; }
  const before = { ...t };
  const ok = await BE.upd('tasks', { id }, { ...p, updated_at: new Date().toISOString() });
  if (ok) logTask(id, before, p);
  if (ok && !quiet && p.assignees) { const added = p.assignees.filter(x => !(t.assignees || []).includes(x)); if (added.length) notify('assign', id, added, `${M(S.me).name}님이 업무를 맡겼어요 · ${t.title}`); }
  return ok;
}
/* 업무 활동 로그 (12/22 LUX): 누가·언제·무엇을 바꿨는지 업무 상세 맨 아래에 보여요 */
const nm = ids => (ids || []).map(x => M(x).name).join(', ') || '없음';
function logLines(b, p) {
  const L = [];
  if ('stage' in p && p.stage !== b.stage) L.push(`단계 ${SN[b.stage] || b.stage || '-'} → ${SN[p.stage] || p.stage}`);
  if ('assignees' in p && nm(p.assignees) !== nm(b.assignees)) L.push(`담당자 ${nm(b.assignees)} → ${nm(p.assignees)}`);
  if ('confirmer' in p && (p.confirmer || null) !== (b.confirmer || null)) L.push(`컨펌자 ${b.confirmer ? M(b.confirmer).name : '없음'} → ${p.confirmer ? M(p.confirmer).name : '없음'}`);
  if ('due' in p && (p.due || null) !== (b.due || null)) L.push(`마감일 ${b.due ? fmtD(b.due) : '없음'} → ${p.due ? fmtD(p.due) : '없음'}`);
  if ('start_date' in p && (p.start_date || null) !== (b.start_date || null)) L.push(`시작일 ${b.start_date ? fmtD(b.start_date) : '없음'} → ${p.start_date ? fmtD(p.start_date) : '없음'}`);
  if ('pri' in p && p.pri !== b.pri) L.push(`우선순위 ${PRIN[b.pri] || '-'} → ${PRIN[p.pri] || '-'}`);
  if ('title' in p && p.title !== b.title) L.push('업무명을 바꿨어요');
  if ('versions' in p) {
    const ov = b.versions || [], v = p.versions || [];
    if (v.length > ov.length) L.push(`시안 v${v[v.length - 1].n || v.length}을 올렸어요`);
    else v.forEach((x, i) => { const o = ov[i] || {}; if (x.result !== o.result && x.result) L.push(`시안 v${x.n || i + 1} ${x.result === 'ok' ? '컨펌 통과' : '수정 요청'}`); });
  }
  if ('fixes' in p && (p.fixes || []).length > (b.fixes || []).length) L.push(`${(p.fixes || []).length}회 수정 요청을 남겼어요`);
  if ('fixes' in p && (p.fixes || []).length < (b.fixes || []).length) L.push('수정 요청 기록 하나를 지웠어요');
  if ('block' in p && (p.block || null) !== (b.block || null)) L.push(p.block ? '지연 사유를 적었어요' : '지연 사유를 지웠어요');
  return L;
}
function logTask(id, b, p, extra) {
  const L = extra ? [extra] : logLines(b, p); if (!L.length || !BE.log) return;
  const rows = L.map(text => ({ task_id: id, actor: S.me, text: text.slice(0, 300) }));
  BE.log(rows).then(() => { if (S.tlog && S.tlog.id === id) { S.tlog = null; if (S.open === id) render(); } });
}
function logBlock(t) {
  if (!S.tlog || S.tlog.id !== t.id) { if (!S.tlogBusy) { S.tlogBusy = t.id; BE.logs && BE.logs(t.id).then(r => { S.tlogBusy = null; S.tlog = { id: t.id, rows: r }; if (S.open === t.id) render(); }); } return '<div class="h3">활동 기록</div><p class="note">불러오는 중이에요…</p>'; }
  const rows = S.tlog.rows;
  if (rows === null) return '<div class="h3">활동 기록</div><p class="note">활동 기록을 불러오지 못했어요.</p>';
  return `<div class="h3">활동 기록 <span class="m">${rows.length}</span></div>${rows.length ? `<ol class="tlog">${rows.slice().reverse().map(r => `<li><b>${esc(M(r.actor).name)}</b> ${esc(r.text)}<span class="note"> · ${stamp(r.created_at)}</span></li>`).join('')}</ol>` : '<p class="note">12월 22일 이후 바뀐 내용부터 남아요.</p>'}`;
}
/* v63 12/24 LUX "업무 평가 대상 업무는 시안 이미지 첨부 안하고 컨펌 수정단계로 넘길 경우 첨부등록하라는 메세지로 알려줘", "잘보이는 중간 위치에" */
const SIAN_OFF = ['팝업공지', '배너', '기타'];
const sianNeed = t => { const l = (setting().features || {}).sianKinds; return !!t.kind && (Array.isArray(l) ? l.includes(t.kind) : !SIAN_OFF.includes(t.kind)); };
const hasSian = t => (t.versions || []).some(v => v && (v.u || v.n > 0)) || (imgOn() && taskImgs(t.id).length > 0);
async function setStage(id, k, undo = true, force = false) {
  const t = T(id); if (!t || t.stage === k) return;
  if (!force && k === 'confirm' && (t.stage === 'todo' || t.stage === 'draft') && sianNeed(t) && !hasSian(t)) { S.modal = { k: 'sianneed', id, title: '대표 시안을 첨부해 주세요', sub: `"${t.title}" 업무는 컨펌수정으로 넘기기 전에 대표 시안 이미지나 링크를 올려 주세요. 시안 섹션에서 올리면 컨펌수정으로 함께 넘어가요.`, fn: () => setStage(id, k, undo, true) }; return render(); }
  const prev = { stage: t.stage, stage_at: t.stage_at, done_at: t.done_at || null, subtasks: t.subtasks || [], confirm_at: t.confirm_at || null };
  // 시안 진행 → 컨펌수정: PC시안 자동 체크 / 완료: MO배너 후속작업 자동 체크 (손으로도 체크·해제 가능)
  let subs = t.subtasks || [], auto = '';
  if (k === 'confirm' && subs.some(x => isPC(x) && !x.done)) { subs = subs.map(x => isPC(x) ? { ...x, done: true } : x); auto = ' · PC시안 체크'; }
  if (k === 'done' && subs.some(x => isMO(x) && !x.done)) { subs = subs.map(x => isMO(x) ? { ...x, done: true } : x); auto = ' · MO배너 후속작업 체크'; }
  const extra = k === 'confirm' && !t.confirm_at ? { confirm_at: today() } : {};
  const ok = await patchTask(id, { stage: k, stage_at: today(), done_at: k === 'done' ? today() : null, subtasks: subs, ...extra }, true);
  if (!ok) return;
  notify('stage', id, [...(t.assignees || []), t.confirmer], `${M(S.me).name}님이 단계를 바꿨어요 · ${t.title} → ${SN[k]}`);
  if (undo) toast(`${t.title} → ${SN[k]}${auto}`, () => patchTask(id, prev, true));
}
const linkName = u => /figma\.com/i.test(u) ? '피그마' : /drive\.google|docs\.google/i.test(u) ? '드라이브' : /^\\\\|^[a-z]:\\/i.test(u) ? '사내 서버' : isUrl(u) ? '링크' : '경로';
async function createTask(f) {
  const subs = kindSubs(f.kind).map(([k, x]) => ({ id: uid(), k, t: x, done: false, who: f.assignees[0] || null, due: k === 'pc' ? (f.due || null) : null }));
  const row = { title: f.title, dept: f.dept || null, stage: 'todo', pri: f.pri, assignees: f.assignees, start_date: f.start_date || null, due: f.due || null,
    confirmer: f.confirmer || null, links: (f.link || '').trim() ? [{ l: linkName(f.link.trim()), u: f.link.trim() }] : [], subtasks: subs, kind: f.kind || null, has_plan: !!f.has_plan, memo: f.memo || null,
    request_id: f.request_id || null, ...(f.year_tag ? { year_tag: f.year_tag } : {}), created_by: S.me, stage_at: today(), rework: 0, fixes: [], versions: [], block: null, ...(spId() !== firstSp() ? { space: spId() } : {}) };
  const r = await BE.ins('tasks', row);
  if (r) logTask(r.id, {}, {}, '업무를 만들었어요');
  if (r) { if (f.assignees.length) notify('assign', r.id, f.assignees, `${M(S.me).name}님이 업무를 맡겼어요 · ${f.title}`); toast((f.assignees.length ? '새 업무를 만들었어요' : '새 업무를 만들었어요. 담당자는 아직 미지정이에요') + (f.year_tag ? ` · ${f.year_tag}년 폴더` : '')); }
  return r;
}
async function makeRecurring() {
  const mon = monday(today()); let n = 0;
  for (const r of D.recurring.filter(x => x.active && (!x.last_made || x.last_made < mon))) {
    const due = addD(mon, r.weekday || 0);
    const t = await createTask({ title: r.title, dept: r.dept, pri: r.pri, assignees: r.assignees || [], due, start_date: addD(due, -(r.lead_days || 0)), kind: null });
    if (t && (r.subtasks || []).length) await BE.upd('tasks', { id: t.id }, { subtasks: r.subtasks.map(s => ({ id: uid(), t: s, done: false, who: (r.assignees || [])[0] || null, due })) });
    await BE.upd('recurring', { id: r.id }, { last_made: mon }); n++;
  }
  toast(n ? `이번 주 반복 업무 ${n}건을 만들었어요` : '이번 주에 만들 반복 업무가 없어요');
}
const pendingRec = () => D.recurring.filter(x => x.active && (!x.last_made || x.last_made < monday(today()))).length;

/* ================= 화면 틀 ================= */
// 진한 레일: 업무 주요 메뉴만 (홈·업무·일정·휴가·공지). 나머지는 펼친 상세 메뉴에서.
function railItems() {
  const unread = inbox().filter(a => a.new).length, w = S.view === 'work', cal = w && S.tab === 'calendar';
  const lvq = isManager() ? D.leaves.filter(l => l.status === 'wait' || l.status === 'cancel_wait').length + D.overtime.filter(o => o.status === 'wait').length : 0;
  return [['my','home','홈',unread,S.view === 'my' || S.view === 'inbox'],['work','board','업무',0,w && !cal],['cal','cal','일정',0,cal],['leave','plane','휴가',lvq,S.view === 'leave'],['notice','mega','공지',0,S.view === 'notice'],['msg','chat','채팅',0,S.view === 'msg']];
}
/* 팀원 초대 (12/22 LUX "팀원 초대 메뉴를 통해 팀원을 초대하는 기능"): 관리자만. 상태는 Supabase 계정 기록에서 읽어요 */
async function authLoad(force) { if (!isOwner() || (S.authSt && !force) || S.authBusy) return; S.authBusy = true; const o = await BE.authStatus(); S.authBusy = false; if (o) { S.authSt = o; render(); } }
const mDay = iso => { if (!iso) return ''; const d = new Date(iso); return (d.getMonth() + 1) + '/' + d.getDate(); };
function invCell(m) {
  if (m.user_id === S.ownerId) return `<span class="note">${esc(m.email || '')}</span>`;
  if (!m.email) return `<span class="invr"><button type="button" class="btn s pr" data-inv="${esc(m.user_id)}">초대</button></span>`;
  const a = (S.authSt || {})[m.user_id];
  const st = !a ? '' : a.confirmed_at || a.last_sign_in_at ? `<span class="pill ok">가입 완료</span>` : `<span class="pill warn">초대함${a.invited_at ? ' · ' + mDay(a.invited_at) : ''}</span><button type="button" class="btn s so" data-invre="${esc(m.user_id)}">다시 보내기</button>`;
  return `<span class="invr"><span class="note">${esc(m.email)}</span>${st}</span>`;
}
async function doInvite(b, btn) { if (!isOwner()) return; if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email || '')) return toast('이메일을 확인해 주세요'); if (!b.name) return toast('이름을 적어 주세요'); if (btn) { btn.disabled = true; btn.textContent = '보내는 중…'; }
  const r = await BE.invite(b); if (!r || r.error) { toast(r && r.error ? r.error : '초대하지 못했어요'); await authLoad(true); return render(); }
  S.modal = null; toast(r.status === 'joined' ? `${b.name}님은 이미 가입했어요. 팀원으로 연결했어요` : r.status === 'resent' ? '초대 메일을 다시 보냈어요' : '초대 메일을 보냈어요'); await authLoad(true); render(); }
/* 왼쪽 메뉴 이름 바꾸기 (12/22 LUX "LNB 메뉴명 직접 수정할수 있게 해줘"): 관리자가 바꾸고 팀 전체에 같게 보여요.
   팀 설정(features.navNames)에 저장해요. 비우면 기본 이름으로 돌아가요. */
const NAVDEF = { my: '내 작업', dash: '업무현황', inbox: '알림함', notice: '공지·회의록', assets: '자료실', req: '요청 접수함', review: '시안 리뷰', team: '팀 설정', perf: '활동 내역' };
const navN = (k, d) => { const v = (((setting().features || {}).navNames) || {})[k]; return v && String(v).trim() ? String(v).trim() : (NAVDEF[k] || d || ''); };
const canReview = () => feat('review') && !!S.canScore && !previewing(); // v58: 시안 리뷰 = 평가 공간, 관리자와 지정 평가자만 (서버 can_score)
const NAVLIST = () => [['my', 1], ['dash', 1], ['inbox', 1], ['notice', 1], ['assets', 1], ['req', feat('req')], ['review', canReview()], ['team', 1], ...(EXT.nav.length ? [['perf', 1]] : [])].filter(x => x[1]).map(x => x[0]);
async function navSave(names) { const f = setting().features || {}; const clean = {}; Object.entries(names).forEach(([k, v]) => { v = String(v || '').trim().slice(0, 20); if (v && v !== NAVDEF[k]) clean[k] = v; }); const ok = await BE.upd('settings', { id: 1 }, { features: { ...f, navNames: clean } }); if (ok) toast('메뉴 이름을 저장했어요'); return ok; }
function navItems() {
  const unread = inbox().filter(a => a.new).length;
  const items = [['my','home','내 작업','내 작업'],['dash','grid','업무현황','현황',0,!isLeader()],['tree'],['inbox','bell','알림함','알림',unread],['notice','mega','공지·회의록','공지'],['assets','assets','자료실','자료실'],
    ['req','inbox','요청 접수함','요청',D.requests.filter(r => r.status === 'new').length,!feat('req')],['review','eye','시안 리뷰','리뷰',0,!canReview()],['chat'],isOwner() ? ['team','gear','팀 설정','설정',0,false] : ['team','repeat','반복 업무','반복',0,!isLeader()], ...(isOwner() ? EXT.nav : [])];
  return items.filter(x => !x[5]).map(x => x.length > 2 && (NAVDEF[x[0]] && !(x[0] === 'team' && !isOwner())) ? [x[0], x[1], navN(x[0], x[2]), ...x.slice(3)] : x);
}
/* 연차·여름휴가·입사일은 member_allow(본인과 팀장만 읽음)에서 가져와 팀원 정보에 붙여요 */
function mergeAllow() {
  const al = D.member_allow || []; if (BE && BE.kind === 'sb' ? !S.allowOk : !al.length) return;
  for (const m of D.members) { const a = al.find(x => x.user_id === m.user_id); if (a) { m.annual = a.annual; m.summer = a.summer; m.hired = a.hired; } else if (BE && BE.kind === 'sb') { delete m.annual; delete m.summer; delete m.hired; } }
}
/* 확장 화면: 관리자 계정일 때만 서버의 관리자 전용 칸에서 받아 붙여요. 다른 계정에는 코드가 오지 않아요. */
const EXT = { nav: [], titles: {}, own: [], ready: false, busy: false };
/* 왼쪽 메뉴·아이콘 줄: 선 아이콘 대신 이모지 */
/* 메뉴 목록 아이콘: 토스 느낌의 2톤 평면 아이콘 (LUX 참고 스타일, 직접 그림). 폴더·아이콘 줄은 선 아이콘 */
const EMO = {"home": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"3\" r=\"1.5\" fill=\"#3182F6\"/><rect x=\"1.8\" y=\"10\" width=\"3\" height=\"6.5\" rx=\"1.2\" fill=\"#3182F6\"/><rect x=\"19.2\" y=\"10\" width=\"3\" height=\"6.5\" rx=\"1.2\" fill=\"#3182F6\"/><rect x=\"4\" y=\"4.5\" width=\"16\" height=\"16\" rx=\"3.6\" fill=\"#90C2FF\"/><circle cx=\"9\" cy=\"11.3\" r=\"1.35\" fill=\"#191F28\"/><circle cx=\"15\" cy=\"11.3\" r=\"1.35\" fill=\"#191F28\"/><rect x=\"9.6\" y=\"15\" width=\"4.8\" height=\"1.8\" rx=\".9\" fill=\"#fff\"/></svg>", "grid": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><g transform=\"rotate(-38 12 12.5)\"><path d=\"M3.2 12.5l2.2-1.6v3.2z\" fill=\"#2E3648\"/><ellipse cx=\"11\" cy=\"12.5\" rx=\"7\" ry=\"5\" fill=\"#FFC342\"/><path d=\"M8.2 8.1h2.4v8.8H8.2zM12.4 7.6h2.4v9.8h-2.4z\" fill=\"#2E3648\"/><circle cx=\"18.6\" cy=\"12.5\" r=\"3.1\" fill=\"#2E3648\"/><path d=\"M19.6 9.8l1.6-3M20.8 10.6l2.4-1.6\" stroke=\"#2E3648\" stroke-width=\"1.3\" stroke-linecap=\"round\"/><ellipse cx=\"10.5\" cy=\"6.2\" rx=\"4.3\" ry=\"2.7\" fill=\"#D1D6DB\"/><ellipse cx=\"10.5\" cy=\"18.8\" rx=\"4.3\" ry=\"2.7\" fill=\"#D1D6DB\"/></g></svg>", "bell": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"19.2\" r=\"2.1\" fill=\"#F59E1B\"/><path d=\"M12 3.5c-3.6 0-6.2 2.8-6.2 6.4v3.7L4 17.2h16l-1.8-3.6V9.9c0-3.6-2.6-6.4-6.2-6.4z\" fill=\"#FFC342\" stroke=\"#FFC342\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>", "mega": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"8.5\" width=\"4\" height=\"7\" rx=\"1\" fill=\"#E5484D\"/><path d=\"M7 8.5L18.5 3.8v16.4L7 15.5z\" fill=\"#F2B8BF\" stroke=\"#F2B8BF\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"18.5\" y=\"10\" width=\"2.5\" height=\"4\" rx=\".8\" fill=\"#E5484D\"/></svg>", "assets": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"17\" rx=\"2.5\" fill=\"#FFA41B\"/><rect x=\"6\" y=\"5.5\" width=\"12\" height=\"6\" rx=\"1\" fill=\"#D1D6DB\"/><rect x=\"5\" y=\"7.5\" width=\"14\" height=\"5\" rx=\"1\" fill=\"#F2F4F6\"/><path d=\"M3 11.5h18v7A2.5 2.5 0 0 1 18.5 21h-13A2.5 2.5 0 0 1 3 18.5z\" fill=\"#FFC342\"/></svg>", "list": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path d=\"M10.5 13.5L19.8 4.2\" stroke=\"#C9A27E\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><g transform=\"rotate(45 8 16)\"><path d=\"M3.2 18a4.8 4.8 0 0 1 9.6 0z\" fill=\"#F04452\"/><rect x=\"2.2\" y=\"17.6\" width=\"11.6\" height=\"2.2\" rx=\"1.1\" fill=\"#B8283A\"/></g></svg>", "plane": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><ellipse cx=\"12\" cy=\"18.6\" rx=\"9\" ry=\"3.9\" fill=\"#FFC342\"/><path d=\"M3.3 19.6q2.17-1 4.34 0t4.34 0t4.34 0t4.34 0A9 3.9 0 0 1 3.3 19.6z\" fill=\"#4A90F5\"/><path d=\"M12.4 8.2c-.4 3.4-.2 6.8.6 10.2\" stroke=\"#8B5E3C\" stroke-width=\"2.2\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M12.5 7.6C10 5 6 5.6 3.8 8.4c3-1.1 5.6-.8 8.7-.8z\" fill=\"#2FBF71\"/><path d=\"M12.5 7.6C15 5 19 5.6 21.2 8.4c-3-1.1-5.6-.8-8.7-.8z\" fill=\"#2FBF71\"/><path d=\"M12.5 7.6C11.2 4.4 8.3 2.8 5.6 3.2c2.6.8 4.6 2.2 6.9 4.4z\" fill=\"#6FD18F\"/><path d=\"M12.5 7.6C13.8 4.4 16.7 2.8 19.4 3.2c-2.6.8-4.6 2.2-6.9 4.4z\" fill=\"#6FD18F\"/><circle cx=\"12.5\" cy=\"8.4\" r=\"1.3\" fill=\"#FFC342\"/></svg>", "inbox": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9.5\" fill=\"#3182F6\"/><path d=\"M12 7v8.5M8.3 12l3.7 3.7 3.7-3.7\" stroke=\"#fff\" stroke-width=\"2.3\" fill=\"none\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>", "eye": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><circle cx=\"3.2\" cy=\"10.8\" r=\"1.3\" fill=\"#A9B4FF\"/><path d=\"M14.6 3.4l1.1-1.9 1.1 2z\" fill=\"#A9B4FF\"/><path d=\"M14 4.6A1.6 1.6 0 0 1 15.6 3H19a2 2 0 0 1 2 2v1.4a1 1 0 0 1-1 1h-2.4V12H14z\" fill=\"#A9B4FF\"/><rect x=\"3\" y=\"9.5\" width=\"15\" height=\"7.5\" rx=\"2\" fill=\"#A9B4FF\"/><path d=\"M3 14l1.5-1.2L6 14l1.5-1.2L9 14l1.5-1.2L12 14l1.5-1.2L15 14l1.5-1.2L18 14v2a1 1 0 0 1-1 1h-.5v4h-3v-4h-6v4h-3v-4H4a1 1 0 0 1-1-1z\" fill=\"#FFB3C1\"/><circle cx=\"18.3\" cy=\"5.2\" r=\".85\" fill=\"#333D4B\"/></svg>", "chat": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><rect x=\"1.5\" y=\"2.5\" width=\"14.5\" height=\"10.5\" rx=\"4\" fill=\"#D6E4FB\"/><path d=\"M9.5 7.5h10a3 3 0 0 1 3 3v6.2a3 3 0 0 1-3 3h-6.3l-3.2 2.6v-2.6h-.5a3 3 0 0 1-3-3v-6.2a3 3 0 0 1 3-3z\" fill=\"#3182F6\"/><circle cx=\"11.8\" cy=\"13.6\" r=\"1.25\" fill=\"#fff\"/><circle cx=\"15.3\" cy=\"13.6\" r=\"1.25\" fill=\"#fff\"/><circle cx=\"18.8\" cy=\"13.6\" r=\"1.25\" fill=\"#fff\"/></svg>", "gear": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path d=\"M10.3 2.8h3.4l.6 2.5 1.7.9 2.4-1 2.4 2.4-1 2.4.8 1.7 2.6.7v3.4l-2.6.6-.8 1.7 1 2.4-2.4 2.4-2.4-1-1.7.8-.6 2.6h-3.4l-.6-2.6-1.7-.8-2.4 1-2.4-2.4 1-2.4-.8-1.7-2.6-.6v-3.4l2.6-.7.8-1.7-1-2.4 2.4-2.4 2.4 1 1.7-.9z\" fill=\"#B0B8C1\" stroke=\"#B0B8C1\" stroke-width=\"1.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"#4E5968\"/><circle cx=\"12\" cy=\"12\" r=\"2.2\" fill=\"#B0B8C1\"/></svg>", "repeat": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path d=\"M18.4 9A7 7 0 0 0 5.8 8.2M5.6 15a7 7 0 0 0 12.6.8\" stroke=\"#3182F6\" stroke-width=\"2.4\" fill=\"none\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M19.6 4.8v4.7h-4.7z\" fill=\"#3182F6\" stroke=\"#3182F6\" stroke-width=\"1.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M4.4 19.2v-4.7h4.7z\" fill=\"#3182F6\" stroke=\"#3182F6\" stroke-width=\"1.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>", "trend": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path d=\"M3.5 20.5V14l5-4.5 4 3.5L20.5 6v14.5z\" fill=\"#F2B8BF\"/><path d=\"M3.5 14l5-4.5 4 3.5L20.5 6\" stroke=\"#E5484D\" stroke-width=\"2.4\" fill=\"none\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>", "board": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><rect x=\"4.5\" y=\"4.5\" width=\"15\" height=\"16\" rx=\"2\" fill=\"#D1D6DB\"/><rect x=\"8.5\" y=\"3\" width=\"7\" height=\"3.5\" rx=\"1\" fill=\"#4E5968\"/><path d=\"M8 11h8M8 14.5h5\" stroke=\"#B0B8C1\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>", "cal": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><rect x=\"4\" y=\"5\" width=\"16\" height=\"15.5\" rx=\"2\" fill=\"#D1D6DB\"/><path d=\"M8.5 3.5v3M15.5 3.5v3\" stroke=\"#4E5968\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"7.5\" y=\"11\" width=\"3\" height=\"3\" rx=\".6\" fill=\"#3182F6\"/></svg>"};
EMO.img = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="16" rx="3" fill="#90C2FF"/><circle cx="8.3" cy="9.3" r="2" fill="#FFC342"/><path d="M2.5 16.5l5.2-4.8 3.6 3.2 4.4-4.6 5.8 5.6v1.1A3 3 0 0 1 18.5 20h-13a3 3 0 0 1-3-3z" fill="#3182F6"/></svg>'; // v32 첨부 이미지 메뉴
const emo = i => EMO[i] ? `<img class="emo" src="${svgUrl(EMO[i])}" alt="" aria-hidden="true">` : ic(i);
async function loadExt() {
  if (EXT.ready || EXT.busy) return; EXT.busy = true; // v38: 서버가 계정마다 받을 수 있는 칸만 줘요(없으면 빈 목록)
  try {
    let list = [];
    if (BE && BE.kind === 'sb') { const c = await BE.sb.rpc('score_setup'); S.canScore = !c.error && !!(c.data && c.data.can); } else S.canScore = isRealOwner();
    if (BE && BE.kind === 'sb') { const r = await BE.sb.from('ext_module').select('id,code').order('id'); list = (r.data || []).map(x => x.code).filter(Boolean); }
    else if (window.__EXT_SRC && isRealOwner()) list = [window.__EXT_SRC];
    for (const src of list) { try { new Function('X', src)({ D, S, EXT, VIEWS, ICON, render, esc, toast, M, HOL, today, addD, BE, isOwner, setting, LT, h: { taskImgs, iurl, imgBox, imgOn, imgsPanel, pchip, previewing } }); } catch (err) { console.warn('ext', err); } }
    if (list.length) { EXT.ready = true; render(); }
  } catch (err) { console.warn('ext', err); } finally { EXT.busy = false; }
}
/* 왼쪽 메뉴의 팀공간 트리 */
const treeSt = () => { if (!S.tree) { try { S.tree = JSON.parse(localStorage.getItem('tree') || '{}'); } catch (_) { S.tree = {}; } Object.keys(S.tree).forEach(k => { if (k.includes('|')) delete S.tree[k]; }); } return S.tree; }; // 처음 열면 연도 폴더는 올해만 펼쳐요
const treeSet = (k, v) => { treeSt()[k] = v; try { localStorage.setItem('tree', JSON.stringify(S.tree)); } catch (_) {} };
function spTree() {
  const T0 = treeSt(), car = o => `<svg class="i car${o ? ' o' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;
  return `<div class="tree">${visSpaces().map(sp => {
    const so = T0[sp.id] !== false;
    return `<div class="trow"><button class="nav tsp" data-sptog="${esc(sp.id)}" aria-expanded="${so}">${car(so)}${ic('board')}<span class="tn">${esc(sp.name)}</span>${dot(sp.id === spId() && (dotOn('work') || dotOn('leave')))}</button>${isManager() ? `<button class="tbtn" data-ymenu="${esc(sp.id)}" title="연도 이름 바꾸기·지우기" aria-label="${esc(sp.name)} 연도 편집">…</button><button class="tbtn" data-yadd="${esc(sp.id)}" title="연도 만들기" aria-label="${esc(sp.name)}에 연도 만들기">+</button>` : ''}</div>
    ${so ? (sp.years || []).map(o => {
      const k = sp.id + '|' + o.y; if (T0[k] === undefined && sp.id === spId() && o.y === curYr()) T0[k] = true; const yo = !!T0[k];
      const cur = v => S.view === v && spId() === sp.id && curYr() === o.y;
      return `<div class="trow"><button class="nav ty" data-ytog="${esc(k)}" aria-expanded="${yo}"${isManager() ? ` draggable="true" data-rd="y|${esc(k)}" title="두 번 누르면 이름 바꾸기 · 끌어서 순서 바꾸기"` : ''}>${car(yo)}${ic('folder')}<span class="tn">${esc(yName(o))}</span></button>${isManager() ? `<button class="tbtn ty1" data-y1="${esc(k)}" title="이름 바꾸기·지우기" aria-label="${esc(yName(o))} 메뉴">…</button>` : ''}</div>${yo ? `<button class="nav tl" data-spgo="${esc(k)}|work" aria-current="${cur('work')}">${emo('list')}<span class="tn">${esc(o.work || '업무')}</span>${dot(sp.id === spId() && o.y === curYr() && dotOn('work'))}</button><button class="nav tl" data-spgo="${esc(k)}|leave" aria-current="${cur('leave')}">${emo('plane')}<span class="tn">${esc(o.leave || '휴가')}</span>${dot(sp.id === spId() && o.y === curYr() && dotOn('leave'))}</button>` : ''}`;
    }).join('') : ''}`; }).join('')}</div>`;
}
/* PC 알림 (12/22 LUX): 보드 탭이 열려 있을 때 윈도우 오른쪽 아래로 알려요. 각자 한 번 알림을 허용해야 해요. */
const PCN = { seen: null, notes: null, ok: () => pcGranted() && PCK.some(([k]) => pcPref()[k]) };
const pcGranted = () => typeof Notification !== 'undefined' && Notification.permission === 'granted';
/* PC 알림 켜고 끄기 (12/22 LUX): 종류별 스위치 + 모두 켜기·끄기, 이 브라우저에 저장. 브라우저 허용은 처음 켤 때만 물어요 */
const PCK = [['notice', '공지', '새 공지가 올라오면 알려요'], ['work', '업무', '내게 업무가 배정되거나, 내 업무가 완료로 바뀌면 알려요'], ['confirm', '컨펌', '컨펌 요청이 오거나, 내 시안의 컨펌·수정 결과가 나오면 알려요'], ['leave', '휴가·놀금', '휴가가 승인·반려되거나, 놀금 배치가 끝나면 알려요'], ['chat', '팀 채팅', '내가 들어간 대화방에 새 메시지가 오면 알려요']];
function pcPref() { let v = null; try { v = JSON.parse(localStorage.getItem('pcpref') || 'null'); } catch (_) {} const d = { on: true, notice: true, work: true, confirm: true, leave: true, chat: true }; return v && typeof v === 'object' ? { ...d, ...v } : d; }
const pcSet = (k, v) => { const p = pcPref(); p[k] = v; try { localStorage.setItem('pcpref', JSON.stringify(p)); } catch (_) {} };
const pcKind = a => a.kind === 'leave' || a.kind === 'ngdone' ? 'leave' : ['review', 'confirm', 'fix'].includes(a.kind) ? 'confirm' : 'work';
const pcWant = a => (a.targets || []).includes(S.me) && a.kind === 'ngdone' || (a.targets || []).includes(S.me) && a.actor !== S.me && (
  ['assign', 'review', 'confirm', 'fix'].includes(a.kind) || (a.kind === 'stage' && /→ 완료/.test(a.text || '')) || (a.kind === 'leave' && /승인|반려/.test(a.text || '')));
function pcCheck() {
  if (!S.me || !D.activity || S.phase !== 'app') return;
  if (!PCN.seen) { PCN.seen = new Set(D.activity.map(a => a.id)); PCN.notes = new Set(D.notices.map(n => n.id)); PCN.msgs = new Set((D.team_msgs || []).map(m => m.id)); return; }
  const nm = (D.team_msgs || []).filter(m => !PCN.msgs.has(m.id)); nm.forEach(m => PCN.msgs.add(m.id));
  const fresh = D.activity.filter(a => !PCN.seen.has(a.id)), nn = D.notices.filter(n => !PCN.notes.has(n.id));
  fresh.forEach(a => PCN.seen.add(a.id)); nn.forEach(n => PCN.notes.add(n.id));
  if (!PCN.ok()) return;
  const show = (title, body, tag, fn) => { try { const n = new Notification(title, { body: String(body || '').slice(0, 140), tag }); n.onclick = () => { window.focus(); fn && fn(); n.close(); }; } catch (_) {} };
  const pf = pcPref();
  fresh.filter(a => pcWant(a) && pf[pcKind(a)]).slice(0, 3).forEach(a => show(actEmo(a) + ' ' + (a.kind === 'ngdone' ? '놀금 배치가 끝났어요' : setting().team_name || '덕분에'), a.kind === 'ngdone' ? String(a.text || '').split('\n\n')[0].split('\n').slice(1).join(' ') : a.text, a.id, () => { if (a.task_id && T(a.task_id)) { S.open = a.task_id; render(); } else go('inbox'); }));
  if (pf.notice) nn.filter(n => n.kind === 'notice' && n.author !== S.me).slice(0, 2).forEach(n => show('📢 새 공지 · ' + (setting().team_name || ''), n.title, 'n' + n.id, () => go('notice')));
  if (pf.chat) nm.filter(m => m.author !== S.me && (S.view !== 'msg' || document.hidden || (curRoom() || {}).id !== m.room_id)).slice(-2).forEach(m => { const rm = (D.chat_rooms || []).find(x => x.id === m.room_id); show('💬 ' + (rm ? rm.name : '팀 채팅') + ' · ' + M(m.author).name, m.body, 'm' + m.id, () => { S.room = m.room_id; go('msg'); }); });
}
async function pcAsk(after) {
  if (typeof Notification === 'undefined') return toast('이 브라우저는 PC 알림을 지원하지 않아요');
  const r = await Notification.requestPermission(); try { localStorage.setItem('pcn', '1'); } catch (_) {} if (r === 'granted') { pcSet('on', true); if (after) after(); }
  toast(r === 'granted' ? 'PC 알림을 켰어요. 보드 탭이 열려 있으면 알려 드려요' : '알림이 꺼져 있어요. 브라우저 주소창 왼쪽 자물쇠에서 알림을 허용해 주세요'); render();
}
/* PC 알림 사용법 (12/22 LUX "알림 메세지 설정 사용법 넣어줘") */
const pcGuide = () => `<div class="pcg">
  <h3 class="h3">켜는 법</h3><ol><li>보드 위쪽 안내의 <b>알림 켜기</b>를 누르거나, 내 정보 &gt; PC 알림에서 <b>일괄 설정</b>이나 받고 싶은 종류의 스위치를 켜요.</li><li>브라우저가 알림을 보내도 되는지 물으면 <b>허용</b>을 눌러요.</li><li>윈도우에서는 화면 오른쪽 아래에 알림이 떠요. 알림을 누르면 그 화면으로 바로 가요.</li></ol>
  <h3 class="h3">이런 때 알려 드려요</h3><ul><li>새 공지가 올라왔을 때</li><li>내게 업무가 배정됐을 때</li><li>컨펌 요청이 오거나 컨펌 결과가 나왔을 때</li><li>휴가가 승인·반려됐을 때, 놀금 배치가 끝났을 때</li><li>팀 채팅에 새 메시지가 왔을 때 (내가 들어간 방만)</li></ul>
  <h3 class="h3">끄거나 골라 받기</h3><ul><li>내 정보 &gt; PC 알림에 공지·업무·컨펌·휴가·놀금·팀 채팅 스위치가 따로 있어서, 받고 싶은 것만 켜 둘 수 있어요.</li><li>맨 위 <b>일괄 설정</b> 스위치로 모든 알림을 한 번에 켜고 꺼요. 모두 끄면 이 브라우저에서는 알림이 뜨지 않아요.</li><li>설정은 쓰는 컴퓨터의 브라우저마다 따로 저장돼요.</li></ul>
  <h3 class="h3">꼭 알아 두세요</h3><ul><li>보드 탭이 열려 있을 때만 알림이 와요. 탭을 닫으면 오지 않아요. 다른 탭을 보고 있어도 보드 탭만 열려 있으면 돼요.</li><li>알림을 못 봤어도 왼쪽 메뉴 빨간 점과 알림함에 그대로 남아 있어요.</li></ul>
  <h3 class="h3">알림이 안 뜰 때</h3><ol><li>브라우저 주소창 왼쪽 자물쇠(또는 설정 아이콘)를 눌러 <b>알림</b>을 <b>허용</b>으로 바꾸고 새로고침해요.</li><li>윈도우 <b>설정 &gt; 시스템 &gt; 알림</b>에서 알림이 켜져 있고, 쓰는 브라우저(크롬·엣지)도 켜져 있는지 봐요.</li><li>윈도우 <b>방해 금지</b>(집중 지원)가 켜져 있으면 꺼요.</li><li>맥은 <b>시스템 설정 &gt; 알림</b>에서 브라우저 알림을 허용해요.</li></ol></div>`;
const pcBanner = () => typeof Notification !== 'undefined' && Notification.permission === 'default' && !(() => { try { return localStorage.getItem('pcn'); } catch (_) { return '1'; } })()
  ? `<div class="banner">PC 알림을 켜면 보드 탭이 열려 있을 때 새 공지, 내게 배정된 업무, 컨펌 요청·결과, 휴가·놀금 결과, 팀 채팅 새 메시지를 윈도우 알림으로 알려 드려요. <button class="btn s pr" data-a="pcnoti">알림 켜기</button> <button class="btn s so" data-a="pcguide">사용법</button> <button class="btn s gh" data-a="pcnlater">다음에</button></div>` : '';
function msgScroll() { const l = document.getElementById('mlist'); if (l) l.scrollTop = l.scrollHeight; }
function render() {
  if (typeof tipHide === 'function') tipHide();
  mergeAllow(); pcCheck(); if (S.phase === 'app') dotVisit(S.view);
  favUpdate();
  if (S.phase !== 'app') return;
  const a = document.activeElement, keep = a && a.id && /INPUT|TEXTAREA|SELECT/.test(a.tagName) ? { id: a.id, v: a.value, s: a.selectionStart, e: a.selectionEnd } : null;
  const kept = [...document.querySelectorAll('form [id]')].filter(x => x.form && x.form.id !== S.skip && /INPUT|TEXTAREA|SELECT/.test(x.tagName) && x.type !== 'password').map(x => [x.id, x.type === 'checkbox' ? x.checked : x.value, x.type === 'checkbox']);
  const st = setting(), me = M(S.me);
  if ((S.view === 'dash' || S.view === 'team') && !isLeader()) S.view = 'my';
  if ((EXT.own.includes(S.view) && !isOwner()) || !VIEWS[S.view]) S.view = 'my';
  if ((S.view === 'req' && !feat('req')) || (S.view === 'review' && !canReview())) S.view = 'my';
  const simple = S.lnb === 'simple';
  const roleName = ROLE_N[S.role] || '팀원1';
  $('#app').className = 'app' + (simple ? ' simple' : '') + (S.mnav ? ' mopen' : '');
  { let st = document.getElementById('stcStyle'); if (!st) { st = document.createElement('style'); st.id = 'stcStyle'; document.head.appendChild(st); } const css = stageStyle(); if (st.textContent !== css) st.textContent = css; }
  $('#app').innerHTML = `
  <nav class="rail" aria-label="메뉴"><button type="button" class="logo logoed" data-a="ticon" title="팀 아이콘 바꾸기" aria-label="팀 아이콘 바꾸기">${tIconImg()}<span class="lgchg">변경</span></button>${evLogoTxt()}
    <button class="lnbt" data-a="lnb" aria-label="${simple ? '메뉴 자세히 펼치기' : '메뉴 접기'}" title="${simple ? '메뉴 펼치기' : '메뉴 접기'}" aria-expanded="${!simple}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${simple ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'}"/></svg></button>
    ${railItems().map(([k, i, n, c, cur]) => `<button data-go="${k}" aria-current="${cur}" aria-label="${n}">${ic(i)}${n}${c ? `<span class="rcnt">${c}</span>` : dot(dotOn(k === 'cal' ? '' : k))}</button>`).join('')}
    <button class="me" data-a="me" title="내 정보" aria-label="내 정보">${av(S.me)}</button></nav>
  <div class="mscrim" data-a="mnav" aria-hidden="true"></div>
  <aside class="side"${simple ? ' hidden' : ''} aria-label="메뉴">
    <div class="team">${esc(st.team_name)} ${BE.kind === 'demo' ? `<button class="rolechip" data-a="role" title="예시 화면에서 팀장·파트장·팀원 화면을 바꿔 봐요">${roleName} ▾</button>` : S.realRole === 'owner' ? `<button class="rolechip" data-a="viewas" title="파트장·팀원에게 보이는 화면으로 바꿔 봐요">${roleName}${S.role !== 'owner' ? ' 화면' : ''} ▾</button>` : ''}</div>
    <label class="search">${ic('search')}<input id="q" placeholder="업무·사람 검색" value="${esc(S.q)}" aria-label="업무 검색"></label>
    ${navItems().map(([k, i, n, sn, c]) => k === 'tree' ? spTree() : k === 'chat' ? chatNav() : `${k === 'req' ? '<div class="sec sp">디자인 요청</div>' : k === 'team' ? '<div class="sec sp">관리</div>' : ''}${isOwner() && NAVDEF[k] ? '<div class="trow navrow">' : ''}<button class="nav" data-go="${k}" aria-current="${S.view === k}">${emo(i)}${esc(n)}${c ? `<span class="cnt">${c}</span>` : dot(dotOn(k))}</button>${isOwner() && NAVDEF[k] ? `<button type="button" class="tbtn nvm" data-navm="${k}" title="메뉴 이름 바꾸기" aria-label="${esc(n)} 메뉴 이름 바꾸기">…</button></div>` : ''}`).join('')}
    <div class="sec sp">내 정보</div>
    <div class="sbmerow sp"><button class="nav" data-a="me">${av(S.me)}${esc(me.name)}</button>${BE.kind === 'sb' ? `<button type="button" class="btn s sbout" data-a="logout">로그아웃</button>` : ''}</div>
    ${instBtn()}
  </aside>
  <main>
    <header class="top"><button type="button" class="mbtn" data-a="mnav" aria-label="메뉴 열기" aria-expanded="${!!S.mnav}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="tw"><div class="crumb">${esc(st.team_name)} / ${crumb()}</div><h1>${(() => { const ed = (S.view === 'work' || S.view === 'leave') && isManager() ? 'leaf' : isOwner() && NAVDEF[S.view] && !(S.view === 'team' && !isOwner()) ? S.view : ''; return ed ? `<button type="button" class="h1ed" data-h1ed="${ed}" title="눌러서 메뉴 이름 바꾸기">${title()}<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg></button>` : title(); })()}${S.view === 'team' ? (() => { const n = D.members.length, off = D.members.filter(m => m.active === false).length; return `<span class="hcnt">총 ${n}명${off ? ` · 활동 ${n - off}명 · 쉬는 중 ${off}명` : ''}</span>`; })() : ''}</h1></div>
      <div class="r">${onlineBtn()}<button class="btn pr" data-a="new">${ic('plus')}새 업무</button></div></header>
    ${S.view === 'work' ? `<div class="tabs" role="tablist">${[['list','리스트'],['board','보드'],['timeline','타임라인'],['calendar','캘린더']].map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${n}</button>`).join('')}</div>` : ''}
    <section class="view">${evBanner()}${imgBanner()}${banner()}${VIEWS[S.view]()}</section>
  </main>`;
  renderDrawer(); renderModal();
  if (!S.tourChk && S.phase === 'app') { S.tourChk = 1; setTimeout(tourCheck, 900); } else if (S.tour) setTimeout(tourDraw, 0);
  if (S.view === 'team' && isOwner() && !S.authSt) authLoad();
  if (S.view === 'perf') { const h = document.querySelector('.evlock .ph h2'); if (h) h.textContent = navN('perf'); } // 활동 내역 잠금 화면 제목도 메뉴 이름을 따라가요
  for (const [id, v, cb] of kept) { const x = document.getElementById(id); if (x && x.form) { if (cb) x.checked = v; else if (x.value !== v) x.value = v; } }
  if (keep) { const e = document.getElementById(keep.id); if (e) { e.value = keep.v; e.focus(); try { e.setSelectionRange(keep.s, keep.e); } catch (_) {} } }
}
const crumb = () => ({ my: esc(M(S.me).name), work: `${esc(curSp().name)} / ${esc(yName(curYO()))}`, leave: `${esc(curSp().name)} / ${esc(yName(curYO()))}`, dash: esc(M(S.me).name), team: '설정' })[S.view] || title();
const title = () => ({ my: esc(navN('my')), inbox: esc(navN('inbox')), dash: esc(navN('dash')), work: esc(curYO().work || '업무'), req: esc(navN('req')), review: esc(navN('review')), leave: esc(curYO().leave || '휴가'), notice: esc(navN('notice')), assets: esc(navN('assets')), team: isOwner() ? esc(navN('team')) : '반복 업무', perf: esc(navN('perf')) })[S.view] || EXT.titles[S.view] || '';
function banner() {
  if (BE.kind !== 'demo' && S.realRole === 'owner' && S.role !== 'owner') return `<div class="banner w viewas">${ROLE_N[S.role]} 화면으로 보는 중이에요. 화면만 바뀌고 권한과 데이터는 관리자 그대로라, 여기서 바꾼 내용도 관리자으로 저장돼요. <button class="btn s pr" data-vas="owner">팀장 화면으로 돌아가기</button></div>`;
  if (BE.kind !== 'demo') return '';
  return `<div class="banner">예시 화면이에요. 이름·업무는 모두 가짜이고, 바꾼 내용은 이 창을 닫으면 사라져요. <button class="btn s so" data-a="role">${isLeader() ? '팀원 화면 보기' : '팀장 화면 보기'}</button></div>`;
}

/* ================= 내 작업 ================= */
function taskRow(t) {
  return `<div class="lrow" data-open="${t.id}"><button class="ck${t.stage === 'done' ? ' on' : ''}" data-done="${t.id}" aria-label="완료로 표시">${t.stage === 'done' ? ic('check') : ''}</button>
    ${flag(t.pri)}<span class="t">${esc(t.title)}${clip(t)}</span><span class="meta">${tag(t.dept)}${stChip(t.stage)}${dateChip(t, true)}</span></div>`;
}
function inbox() {
  const seen = new Set(D.activity_seen.filter(x => x.user_id === S.me).map(x => x.activity_id));
  return D.activity.filter(a => (a.targets || []).includes(S.me)).sort((a, b) => b.created_at.localeCompare(a.created_at)).map(a => ({ ...a, new: !seen.has(a.id) }));
}
const goOf = a => a.task_id && T(a.task_id) ? `data-open="${a.task_id}"` : `data-go="${a.kind === 'leave' || a.kind === 'ngdone' ? 'leave' : a.kind === 'notice' ? 'notice' : a.kind === 'chat' ? 'msg' : a.kind === 'request' ? (feat('req') ? 'req' : 'my') : a.kind === 'score_ready' ? (canReview() ? 'review' : 'inbox') : 'inbox'}"`; // v58: 평가가 다 모이면 관리자에게 오는 알림은 시안 리뷰로
/* 알림 이모지 (12/22 LUX "텍스트 뜨니까 너무 밋밋해"): 알림함과 PC 알림창 문구 앞에 종류에 맞게 붙여요 */
function actEmo(a) {
  const x = String(a.text || ''), k = a.kind;
  if (/테스트 알림/.test(x)) return '🔔';
  if (k === 'ngdone') return '🎈';
  if (k === 'notice' || k === 'minutes') return '📢';
  if (k === 'chat') return /불렀어요/.test(x) ? '📣' : '💬';
  if (k === 'mention') return '🙋';
  if (k === 'comment') return '🗨️';
  if (k === 'assign') return /더는 맡지/.test(x) ? '🔄' : '📋';
  if (k === 'stage') return /→ 완료/.test(x) ? '🎉' : '🚦';
  if (k === 'review') return '👀';
  if (k === 'confirm') return '📌';
  if (k === 'fix') return '✏️';
  if (k === 'ask') return '⏰';
  if (k === 'nudge') return '⏳';
  if (k === 'request') return /반려/.test(x) ? '❌' : /업무가 됐/.test(x) ? '✅' : '📥';
  if (k === 'leave') return /반려/.test(x) ? '❌' : /취소/.test(x) ? '↩️' : /야근|특근/.test(x) ? '🌙' : /놀금/.test(x) ? (/바뀌었/.test(x) ? '🔁' : '🎈') : /승인/.test(x) ? '🏝️' : '📅';
  return '🔔';
}
const inbItem = (a, btn = true) => `<div class="inb${a.new ? ' new' : ''}"><span class="it" data-seen="${a.id}" ${goOf(a)}>${av(a.actor, 's')}<span class="tx${a.kind === 'ngdone' ? ' ml' : ''}"><span class="aemo" aria-hidden="true">${actEmo(a)}</span>${esc(a.text)}</span><span class="w">${when(a.created_at)}</span></span>${btn && a.new ? `<button class="btn s so" data-ack="${a.id}">확인</button>` : ''}${!btn ? `<button type="button" class="tbtn adel" data-adel="${a.id}" title="이 알림 지우기" aria-label="이 알림 지우기">${ic('x')}</button>` : ''}</div>`;
/* 왼쪽 메뉴 알림 점 (12/22 LUX): 그 메뉴에 안 읽은 알림이 있으면 오른쪽 위에 작은 빨간 점. 메뉴를 열면 사라져요. */
const DOTK = { work: a => !!a.task_id || ['assign', 'stage', 'fix', 'review', 'confirm', 'comment', 'mention', 'ask', 'nudge'].includes(a.kind), leave: a => a.kind === 'leave' || a.kind === 'ngdone', notice: a => a.kind === 'notice', msg: a => a.kind === 'chat' };
const dotSeen = () => { if (!S.dotSeen) { try { S.dotSeen = JSON.parse(localStorage.getItem('dots') || '{}'); } catch (_) { S.dotSeen = {}; } } return S.dotSeen; };
function dotOn(k) {
  const f = DOTK[k]; if (!f) return false; const since = dotSeen()[k] || '';
  if (inbox().some(a => a.new && f(a) && a.created_at > since)) return true;
  if (k === 'msg') return rooms().some(r => roomNew(r.id));
  if (k === 'notice') { const rd = new Set(D.notice_reads.filter(r => r.user_id === S.me).map(r => r.notice_id)); return D.notices.some(n => n.author !== S.me && !rd.has(n.id) && (n.created_at || '') > since); }
  return false;
}
function dotVisit(k) { if (k === 'msg') { const r = curRoom(); if (r && roomNew(r.id)) { dotSeen()['room:' + r.id] = new Date().toISOString(); try { localStorage.setItem('dots', JSON.stringify(S.dotSeen)); } catch (_) {} } return; } if (!DOTK[k] || !dotOn(k)) return; dotSeen()[k] = new Date().toISOString(); try { localStorage.setItem('dots', JSON.stringify(S.dotSeen)); } catch (_) {} }
const dot = on => on ? '<i class="ndot" aria-label="새 알림"></i>' : '';
const VIEWS = {};

/* ================= 내 작업: 오늘 챙길 일 · 업무 브리핑 · 단계별 분포 (내 업무만, 평가 자료 없음) ================= */
const num1 = x => (Math.round(x * 2) / 2).toString();
const dTag = (t, td = today()) => { if (!t.due) return ''; const n = Math.round((pd(t.due) - pd(td)) / 864e5); return n < 0 ? `D+${-n} 지연` : n === 0 ? 'D-DAY' : `D-${n}`; };
function myStats() {
  const td = today(), all = myTasks(), open = all.filter(t => OPEN(t.stage)), soonEnd = addD(td, 3);
  const lateL = open.filter(t => t.due && t.due < td), todayL = open.filter(t => t.due === td), issueL = open.filter(t => t.block), soonL = open.filter(t => t.due > td && t.due <= soonEnd);
  const care = [...new Set([...lateL, ...todayL, ...issueL, ...soonL])].sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9')) || PR[a.pri] - PR[b.pri]);
  const per = S.myPer || 'week', mon = monday(td), wEnd = addD(mon, 6), mo = td.slice(0, 7);
  const inPer = t => { if (per === 'all') return true; const d = t.stage === 'done' ? (t.done_at || t.due) : t.due; if (!d) return false; return per === 'week' ? d >= mon && d <= wEnd : d.slice(0, 7) === mo; };
  const pl = all.filter(inPer), done = pl.filter(t => t.stage === 'done');
  const subs = open.flatMap(t => (t.subtasks || []).filter(x => !x.done).map(x => x.t || x.n || '').filter(Boolean));
  const wDone = all.filter(t => t.stage === 'done' && t.done_at && t.done_at >= mon && t.done_at <= wEnd);
  const hold = all.filter(t => t.stage === 'hold');
  return { td, all, open, lateL, todayL, issueL, soonL, care, per, pl, done, subs, wDone, hold, mon, wEnd };
}
const brText = (x, b) => [
  `먼저 챙길 일: ${x.care.slice(0, 2).map(t => `${t.title} ${dTag(t)}`).join(', ') || '없어요'}`,
  `미완료 하위업무 ${x.subs.length}개${x.subs.length ? `: ${x.subs.slice(0, 2).join(', ')}${x.subs.length > 2 ? ` 외 ${x.subs.length - 2}개` : ''}` : ''}`,
  `내 연차: 잔여 ${num1(b.aLeft)}일 / 총 ${num1(b.total)}일 · 사용 ${num1(b.aUsed)}일`,
  `이번 주 완료 ${x.wDone.length}건 (${fmt(x.mon)}~${fmt(x.wEnd)})`];
function brAnswer(x, b, k) {
  const list = l => l.slice(0, 3).map(t => `<button class="lnk" data-open="${t.id}">${esc(t.title)}${clip(t)}</button>`).join(', ') + (l.length > 3 ? ` 외 ${l.length - 3}건` : '');
  if (k === 'today') return x.todayL.length ? `오늘 마감 ${x.todayL.length}건이에요: ${list(x.todayL)}` : '오늘 마감인 업무는 없어요.';
  if (k === 'late') { const l = [...x.lateL, ...x.issueL.filter(t => !x.lateL.includes(t)), ...x.hold]; return l.length ? `지연 ${x.lateL.length}건 · 이슈 ${x.issueL.length}건 · 보류 ${x.hold.length}건이에요: ${list(l)}` : '지연·이슈·보류 업무는 없어요.'; }
  if (k === 'subs') return x.subs.length ? `남은 하위업무는 ${x.subs.length}개예요: ${esc(x.subs.slice(0, 5).join(', '))}${x.subs.length > 5 ? ` 외 ${x.subs.length - 5}개` : ''}` : '남은 하위업무가 없어요.';
  if (k === 'leave') return `연차는 ${num1(b.aLeft)}일 남았어요 (총 ${num1(b.total)}일, 사용 ${num1(b.aUsed)}일${b.aWait ? `, 승인 대기 ${num1(b.aWait)}일` : ''}).${b.sAllow ? ` 여름휴가는 ${num1(b.sLeft)}일 남았어요.` : ''}`;
  return '';
}
function myTop() {
  const x = myStats(), b = balance(S.me), me = M(S.me), td = x.td;
  const chips = [['지연', x.lateL.length, 'bad'], ['오늘 마감', x.todayL.length, 'warn'], ['이슈', x.issueL.length, 'bad'], ['마감 임박', x.soonL.length, 'warn']].filter(c => c[1]);
  const rate = x.pl.length ? Math.round(x.done.length / x.pl.length * 100) : 0;
  const perB = [['week', '이번 주'], ['month', '이번 달'], ['all', '전체']];
  const perN = { week: '이번 주', month: '이번 달', all: '전체' }[x.per];
  const care = `<div class="panel mycare"><div class="mch"><span class="mci ${x.care.length ? 'w' : 'ok'}">${ic(x.care.length ? 'flag' : 'check')}</span><h2>${x.care.length ? `오늘 챙길 일 ${x.care.length}건` : '오늘 챙길 일이 없어요'}</h2><span class="m">${x.care.length ? '지연·오늘 마감·이슈·마감 임박(3일 안)을 먼저 챙겨 주세요.' : '지연·오늘 마감·이슈·마감 임박 업무가 없어요.'}</span></div>
    ${chips.length ? `<div class="mcc">${chips.map(([n, c, t]) => `<span class="mcchip ${t}">${n} ${c}건</span>`).join('')}</div>` : ''}
    <div class="mcs"><span>전체 <b>${x.pl.length}건</b></span><span>진행 중 <b class="wt">${x.pl.filter(t => OPEN(t.stage)).length}건</b></span><span>완료 <b class="okt">${x.done.length}건</b></span><span>완료율 (${perN}) <b>${rate}%</b> <small>${x.done.length}/${x.pl.length}건</small></span>
    <div class="myper" role="group" aria-label="기간">${perB.map(([k, n]) => `<button type="button" data-myper="${k}" aria-pressed="${x.per === k}">${n}</button>`).join('')}</div></div></div>`;
  const q = S.brq, ans = q ? brAnswer(x, b, q) : '';
  const brief = `<div class="panel mybr"><div class="mbh"><span class="mbi">${ic('list')}</span><div><h2>업무 브리핑 <span class="mbt">내 업무 맞춤</span></h2><p class="note">${fmtW(td)} · ${esc(me.name)}님 · 보드 데이터로 바로 계산해요</p></div></div>
    <ul class="mbl"><li>먼저 챙길 일: ${x.care.slice(0, 2).map(t => `<button class="lnk" data-open="${t.id}">${esc(t.title)}${clip(t)}</button> <span class="dtag${t.due && t.due < td ? ' late' : ''}">${dTag(t)}</span>`).join(', ') || '없어요'}</li>
    <li>미완료 하위업무 ${x.subs.length}개${x.subs.length ? `: ${esc(x.subs.slice(0, 2).join(', '))}${x.subs.length > 2 ? ` 외 ${x.subs.length - 2}개` : ''}` : ''}</li>
    <li>내 연차: 잔여 ${num1(b.aLeft)}일 / 총 ${num1(b.total)}일 · 사용 ${num1(b.aUsed)}일</li>
    <li>이번 주 완료 ${x.wDone.length}건 (${fmt(x.mon)}~${fmt(x.wEnd)})</li></ul>
    <div class="mba"><button type="button" class="btn s so" data-myf="soon" aria-pressed="${S.myF === 'soon'}">마감 임박 바로 보기</button><button type="button" class="btn s so" data-myf="late" aria-pressed="${S.myF === 'late'}">지연·이슈만 보기</button><button type="button" class="btn s so" data-a="brcopy">브리핑 문구 복사</button></div>
    <div class="mbq">${[['today', '오늘 마감?'], ['late', '지연·보류 건?'], ['subs', '남은 하위업무?'], ['leave', '내 연차?']].map(([k, n]) => `<button type="button" data-brq="${k}" aria-pressed="${q === k}">${n}</button>`).join('')}</div>
    ${ans ? `<p class="mbans" role="status">${ans}</p>` : ''}</div>`;
  const cnt = STAGES.map(([k, n]) => [k, n, x.pl.filter(t => t.stage === k).length]).filter(([k, , c]) => c || k !== 'hold');
  const tot = x.pl.length;
  const dist = `<div class="panel mydist"><div class="ph"><h2>단계별 업무 분포</h2><span class="m">내 업무 ${tot}건 · ${perN}</span></div>
    <div class="mdbar">${tot ? cnt.filter(c => c[2]).map(([k, n, c]) => `<i style="flex:${c};background:${stageHex(k)}" title="${esc(n)} ${c}건"></i>`).join('') : '<i class="none"></i>'}</div>
    <div class="mdl">${cnt.map(([k, n, c]) => `<span class="mdc"><i style="background:${stageHex(k)}"></i>${esc(n)} <b>${c}건</b> <small>${tot ? Math.round(c / tot * 100) : 0}%</small></span>`).join('')}</div></div>`;
  return care + brief + dist;
}

VIEWS.my = () => pcBanner() + myView();
function myView() {
  const td = today(), we = addD(wkFri(td), 2), mine = myTasks().filter(t => OPEN(t.stage) && (!S.myF || (S.myF === 'soon' ? t.due && t.due >= td && t.due <= addD(td, 3) : (t.due && t.due < td) || t.block)));
  const g = { 지연: mine.filter(t => t.due && t.due < td), 오늘: mine.filter(t => t.due === td), '이번 주': mine.filter(t => t.due > td && t.due <= we), 다음: mine.filter(t => t.due > we), '마감 미정': mine.filter(t => !t.due) };
  const col = { 지연: 'bad-t', 오늘: '', '이번 주': '' };
  const waiting = mine.filter(t => t.stage === 'confirm');
  const wmax = waiting.reduce((m, t) => Math.max(m, confirmDays(t)), 0);
  const ib = inbox(), up = D.leaves.filter(l => LIVE(l) && lvVis(l) && l.to_date >= td && l.from_date <= addD(td, 14)).sort((a, b) => a.from_date.localeCompare(b.from_date));
  const h = new Date().getHours(), hi = h < 11 ? '좋은 아침이에요' : h < 18 ? '안녕하세요' : '오늘도 수고했어요';
  const nw = ib.filter(a => a.new);
  return `<p class="lede">${hi}, ${esc(M(S.me).name)}님. 오늘 할 일 ${g.오늘.length}건${g.지연.length ? `, 지연 ${g.지연.length}건` : ''}이 있어요.</p>
  ${nw.length ? `<div class="panel mini"><div class="ph"><h2>새 알림</h2><span class="m">업무·휴가 알림 ${nw.length}건 중 2건 · 확인하면 다음 알림이 보여요</span>${nw.length > 2 ? `<button class="btn gh a" data-go="inbox">전체 ${nw.length}건</button>` : ''}</div><div class="inbl">${nw.slice(0, 2).map(a => inbItem(a)).join('')}</div></div>` : ''}
  <div class="grid gside"><div>${myTop()}
  ${S.myF ? `<div class="myfbar"><span>${S.myF === 'soon' ? '마감 임박(3일 안)과 오늘 마감' : '지연·이슈'} 업무만 보고 있어요</span><button type="button" class="btn s gh" data-myf="">전체 보기</button></div>` : ''}${Object.entries(g).map(([k, l]) => l.length ? `<div class="grp ${col[k] || ''}">${k} <span>${l.length}</span></div>${l.sort((a, b) => PR[a.pri] - PR[b.pri] || String(a.due).localeCompare(String(b.due))).map(taskRow).join('')}` : '').join('') || (S.myF ? '<div class="empty">해당하는 업무가 없어요.</div>' : '<div class="empty">맡은 업무가 없어요. 위의 "새 업무"로 등록해 보세요.</div>')}</div>
  <div class="grid">
    <div class="panel"><div class="ph"><h2>다가오는 팀 휴가</h2><span class="m">2주</span></div>${up.slice().sort((x, y) => String(x.from_date).localeCompare(String(y.from_date)) || String(x.to_date).localeCompare(String(y.to_date))).slice(0, 6).map(l => `<div class="srow uplv"><span class="uld">${fmtW(l.from_date)}${l.from_date === l.to_date ? '' : ` ~ ${fmtW(l.to_date)}`}</span><span class="ulw">${pchip(l.user_id)}</span><span class="tag lv-${l.type}">${LTx(l.type).n}</span></div>`).join('') || '<p class="note">2주 안에 잡힌 휴가가 없어요.</p>'}</div>
    ${(() => { /* v56 (12/23 LUX "컨펌 기다리는 내 업무는 필요없지"): 마감 임박 내 업무(3일 안)로 바꿨어요 */ const soon = myTasks().filter(t => OPEN(t.stage) && t.due && t.due >= td && t.due <= addD(td, 3)).sort((a, b) => a.due.localeCompare(b.due)); return `<div class="panel cwait"><div class="ph"><h2>마감 임박 내 업무</h2><span class="m">3일 안</span></div>${soon.length ? `<div class="v">${soon.length}건 <small>· 가장 가까운 마감 ${fmtW(soon[0].due)}</small></div>${soon.slice(0, 3).map(t => `<div class="srow click" data-open="${t.id}" style="cursor:pointer"><b class="sx">${esc(t.title)}</b><span class="note">${t.due === td ? '오늘' : fmtW(t.due)}</span></div>`).join('')}<button class="btn so s" style="margin-top:10px" data-myf="soon">마감 임박만 보기</button>` : '<p class="note">3일 안에 마감되는 업무가 없어요.</p>'}</div>`; })()}
  </div></div>`;
};
VIEWS.inbox = () => { const ib = inbox(), nw = ib.filter(a => a.new);
  return `<div class="panel"><div class="ph"><h2>확인할 알림</h2><span class="m">${nw.length}건 · "확인"을 누르거나 열어 봐야 사라져요</span>${nw.length ? '<button class="btn so s a" data-a="readall">모두 확인</button>' : ''}</div><div class="inbl">${nw.map(a => inbItem(a)).join('') || '<p class="note">확인할 알림이 없어요.</p>'}</div></div>
  <div class="panel"><div class="ph"><h2>알림 기록</h2><span class="m">${ib.length}건 · 최근 20개까지 남고 오래된 것부터 저절로 지워져요</span>${ib.length ? '<button class="btn s so a" data-a="aclear">전체 지우기</button>' : ''}</div><div class="inbl log">${ib.slice(0, 200).map(a => inbItem(a, false)).join('') || '<p class="note">알림이 없어요.</p>'}</div></div>`; };

/* ================= 상황판 (파트장) ================= */
VIEWS.dash = () => {
  const td = today(), ws = monday(td), we = addD(ws, 6), open = D.tasks.filter(t => OPEN(t.stage));
  const lates = open.filter(late), dueT = open.filter(t => t.due === td), dueW = open.filter(t => t.due >= td && t.due <= wkFri(td));
  const c3 = open.filter(t => confirmDays(t) >= 3), lw = [...D.leaves.filter(l => l.status === 'wait' || l.status === 'cancel_wait').map(l => l.from_date), ...D.overtime.filter(o => o.status === 'wait').map(o => o.work_date)].sort();
  const avgLate = lates.length ? (lates.reduce((s, t) => s + diff(t.due, td), 0) / lates.length).toFixed(1) : 0;
  const by = (l, f) => { const o = {}; l.forEach(t => { const k = f(t); o[k] = (o[k] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => k + ' ' + v).join(' · '); };
  const kpis = [['지연', lates.length, `평균 ${avgLate}일 지남`, 'var(--badd)', 'late', 1], ['오늘 마감', dueT.length, by(dueT, t => SN[t.stage]) || '없어요', 'var(--warnd)', 'today'], ['이번 주 마감', dueW.length, '평일 기준', 'var(--p5)', 'week'], ['컨펌 3일+', c3.length, by(c3, t => dSite(t.dept) || t.dept || '부서 없음') || '없어요', 'var(--infod)', 'c3'], ['휴가·야근 승인 대기', lw.length, lw.length ? fmt(lw[0]) + ' 부터' : '없어요', 'var(--okd)', 'leave']];
  const issues = open.filter(t => late(t) || t.block).sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9'))).slice(0, 8);
  const days = [0, 1, 2, 3, 4].map(i => addD(wkFri(td), i - 4));
  const unassigned = open.filter(t => !(t.assignees || []).length).length;
  const wl = people().map(p => ({ p, n: open.filter(t => (t.assignees || []).includes(p.user_id) && (!t.start_date || t.start_date <= days[4])).length, lv: days.map(d => onLeave(p.user_id, d)) }));
  const stages = STAGES.filter(([k]) => OPEN(k)).map(([k, n]) => ({ k, n, c: open.filter(t => t.stage === k).length }));
  const tot = stages.reduce((s, x) => s + x.c, 0) || 1;
  const depts = dTree().map(x => x.n).map(d => { const l = D.tasks.filter(t => dSite(t.dept) === d && (OPEN(t.stage) || (t.done_at || '') >= addD(td, -30))); return { d, c: l.filter(t => OPEN(t.stage)).length, r: l.length ? (l.reduce((s, t) => s + (t.rework || 0), 0) / l.length) : 0 }; }).filter(x => x.c || x.r);
  const dmax = Math.max(1, ...depts.map(x => x.c));
  const rep = weekly();
  const memo = D.lead_notes[0];
  return `<p class="lede">${fmt(td)} ${DOW[pd(td).getDay()]}요일 · 이번 주 위험 신호</p>
  ${pendingRec() ? `<div class="banner w">이번 주 반복 업무 ${pendingRec()}건이 아직 만들어지지 않았어요. <button class="btn s pr" data-a="mkrec">지금 만들기</button></div>` : ''}
  <div class="grid g5">${kpis.map(([n, v, s, c, f, bad]) => `<button class="panel kpi${bad && v ? ' bad' : ''}" data-kpi="${f}" style="--d:${c}"><span class="k"><i></i>${n}</span><div class="v">${v}<small>건</small></div><div class="s">${esc(s)}</div></button>`).join('')}</div>
  <div class="grid g2w">
    <div class="panel"><div class="ph"><h2>지연·이슈 업무</h2><span class="m">${lates.length}건 지연 · ${open.filter(t => t.block).length}건 지연 사유 있음${unassigned ? ` · 미배정 ${unassigned}건` : ''}</span><button class="btn gh a" data-kpi="late">전체 보기</button></div>
      <div class="scroll"><table><thead><tr><th>업무</th><th>담당</th><th>단계</th><th>지남</th><th>지연 사유</th></tr></thead><tbody>
      ${issues.map(t => `<tr class="click" data-open="${t.id}"><td>${esc(t.title)}${clip(t)}</td><td>${(t.assignees || []).length ? `<span class="chipx">${pchip(t.assignees[0])}${t.assignees.length > 1 ? `<span class="note">외 ${t.assignees.length - 1}</span>` : ''}</span>` : '<span class="pill bad">미배정</span>'}</td><td>${stChip(t.stage)}</td><td class="bad-t"><b>${late(t) ? 'D+' + diff(t.due, td) : t.stage === 'hold' ? '보류' : '-'}</b></td><td>${t.block ? esc(t.block) : late(t) ? `<button class="btn s so" data-ask="${t.id}">사유요청</button>` : '<span class="note">-</span>'}</td></tr>`).join('') || '<tr><td colspan="5" class="note">지연되거나 막힌 업무가 없어요.</td></tr>'}
      </tbody></table></div></div>
    <div class="panel"><div class="ph"><h2>팀원별 업무</h2><span class="m">이번 주 진행 중 · 빗금은 휴가</span></div>
      ${wl.map(({ p, n, lv }) => `<div class="wl"><span class="n">${pchip(p.user_id, p.name)}</span><div class="track"><span class="f${n >= 6 ? ' hi' : ''}" style="width:${Math.min(100, n / 6 * 100)}%"></span>${lv.map((x, i) => x ? `<span class="h" style="left:${i * 20}%"></span>` : '').join('')}</div><span class="c${n >= 6 ? ' hi' : ''}">${n}건</span></div>`).join('')}
      <p class="note">6건 이상이면 빨강으로 보여요.</p></div>
  </div>
  <div class="grid g3">
    <div class="panel"><div class="ph"><h2>단계 흐름</h2><span class="m">진행 중 ${open.length}건</span></div>
      <div class="stack">${stages.filter(s => s.c).map(s => `<i class="st-${s.k}" style="flex:${s.c}"></i>`).join('')}</div>
      ${stages.map(s => `<div class="srow">${stChip(s.k)}${s.k === 'confirm' && c3.length ? `<b class="bad-t" style="margin-left:auto;margin-right:16px">3일+ ${c3.length}건</b>` : ''}<b>${s.c}건</b></div>`).join('')}</div>
    <div class="panel"><div class="ph"><h2>요청 사이트별</h2><span class="m">진행 중 · 평균 수정 회차(최근 30일) · 하위 부서 포함</span></div>
      ${depts.map(x => `<div class="dbar">${tag(x.d)}<div class="track"><span class="f" style="width:${x.c / dmax * 100}%"></span></div><b>${x.c}건</b><span class="${x.r >= 2.5 ? 'bad-t' : 'note'}" style="font-weight:700">${x.r.toFixed(1)}회</span></div>`).join('') || '<p class="note">부서가 붙은 업무가 없어요.</p>'}</div>
    <div class="panel"><div class="ph"><h2>이번 주 리포트</h2><button class="btn s gh a" data-a="repview">상세보기</button><button class="btn s so" data-a="copyrep">리포트 복사</button></div>
      <p class="note">금요일 기준 완료·지연·다음 주 예정·휴가를 한 장으로 정리해 보고 메일에 붙여요.</p>
      ${[['완료', rep.done.length + '건', 'ok-t'], ['지연', rep.late.length + '건', 'bad-t'], ['다음 주 예정', rep.next.length + '건', ''], ['휴가', rep.lvP + '명 · ' + rep.lvD + '일', '']].map(([k, v, c]) => `<div class="rep"><span>${k}</span><b class="${c}">${v}</b></div>`).join('')}
      ${isOwner() ? `<div class="lock"><div class="h">${ic('lock')}관리자 메모 · 관리자 전용</div><p class="note">서버 권한으로 관리자만 읽고 써요. 팀장·파트장·팀원에게는 데이터가 오지 않아요.</p><textarea id="memo" placeholder="면담 메모, 다음 주 배정 계획 등">${esc(memo ? memo.body : '')}</textarea><div class="mact" style="margin-top:6px"><button class="btn s so" data-a="memo">메모 저장</button></div></div>` : ''}
    </div>
  </div>
  <div class="panel"><div class="ph"><h2>요청 부서·업무 칩</h2><span class="m">${isOwner() ? '관리자만 고칠 수 있어요' : '관리자가 정해요'}</span>${isOwner() ? '<button class="btn s so a" data-a="deptedit">편집</button>' : ''}</div>
    <div class="scroll"><table><thead><tr><th>요청 사이트</th><th>하위 부서</th><th>담당자</th><th>업무 대체자</th><th>진행 중</th></tr></thead><tbody>
    ${dTree().map(s => { const x = dInfo(s.n); return `<tr><td>${tag(s.n)}</td><td>${s.subs.length ? `<span class="dsubs">${s.subs.map(b => esc(b)).join(' · ')}</span>` : '<span class="note">-</span>'}</td><td>${dAvs(dOwners(x))}</td><td>${dAvs(dBacks(x))}</td><td>${open.filter(t => dSite(t.dept) === s.n).length}건</td></tr>`; }).join('') || '<tr><td colspan="5" class="note">요청 부서가 없어요.</td></tr>'}
    </tbody></table></div>
    <div class="kchips"><span class="note">업무 칩</span>${kindList().map(k => `<span class="pill">${esc(k.n)}${k.pcmo ? ' <span class="note">PC·모바일</span>' : ''}</span>`).join('')}</div></div>`;
};
function weekly() {
  const td = today(), ws = monday(td), we = addD(ws, 6), nws = addD(ws, 7), nwe = addD(ws, 11);
  const done = D.tasks.filter(t => t.stage === 'done' && t.done_at >= ws && t.done_at <= we);
  const lateL = D.tasks.filter(late), next = D.tasks.filter(t => OPEN(t.stage) && t.due >= nws && t.due <= nwe);
  const lv = D.leaves.filter(l => USED(l) && lvVis(l) && l.to_date >= ws && l.from_date <= we);
  return { ws, we, done, late: lateL, next, lv, lvP: uniq(lv.map(l => l.user_id)).length, lvD: lv.reduce((s, l) => s + leaveDays({ ...l, from_date: l.from_date < ws ? ws : l.from_date, to_date: l.to_date > we ? we : l.to_date }), 0) };
}
function weeklyText() {
  const r = weekly(), nm = t => `${t.title}${(t.assignees || []).length ? ' (' + t.assignees.map(i => M(i).name).join(', ') + ')' : ''}`;
  return [`[${setting().team_name}] 주간 현황 ${fmt(r.ws)}~${fmt(r.we)}`, '', `■ 완료 ${r.done.length}건`, ...r.done.map(t => '- ' + nm(t)), '', `■ 지연 ${r.late.length}건`, ...r.late.map(t => `- ${nm(t)} · ${fmt(t.due)} 마감, ${diff(t.due, today())}일 지남${t.block ? ' · ' + t.block : ''}`), '', `■ 다음 주 예정 ${r.next.length}건`, ...r.next.map(t => `- ${nm(t)} · ${fmtW(t.due)}`), '', `■ 휴가`, ...r.lv.map(l => `- ${M(l.user_id).name} ${LTx(l.type).n} ${fmt(l.from_date)}${l.to_date !== l.from_date ? '~' + fmt(l.to_date) : ''}`)].join('\n');
}

/* ================= 업무: 리스트·보드·타임라인·캘린더 ================= */
function filtered() {
  const td = today(), q = S.q.trim().toLowerCase();
  return D.tasks.filter(t => {
    if (!inYr(t)) return false;
    if (q && !(t.title + ' ' + (t.dept || '') + ' ' + dName(t.dept) + ' ' + (t.assignees || []).map(i => M(i).name).join(' ')).toLowerCase().includes(q)) return false;
    switch (S.filter) {
      case 'mine': return (t.assignees || []).includes(S.me);
      case 'late': return late(t);
      case 'hot': return t.pri === 'urgent' || t.pri === 'high';
      case 'c3': return confirmDays(t) >= 3;
      case 'today': return t.due === td && OPEN(t.stage);
      case 'week': return OPEN(t.stage) && t.due >= td && t.due <= wkFri(td);
      case 'none': return !(t.assignees || []).length && OPEN(t.stage);
      default: return true;
    }
  });
}
const fbar = () => `<div class="fbar">${[['all','전체'],['mine','내 업무'],['late','지연'],['hot','긴급·높음'],['c3','컨펌 3일+'],['none','미배정']].map(([k, n]) => `<button class="fc" data-f="${k}" aria-pressed="${S.filter === k}">${n}</button>`).join('')}${S.q ? `<span class="pill p">검색: ${esc(S.q)} <button class="x" data-a="clearq" aria-label="검색 지우기">${ic('x')}</button></span>` : ''}${S.tab === 'list' ? viewPlus() : viewPlusB()}</div>`;
VIEWS.work = () => {
  if (S.tab === 'list') return fbar() + listView();
  if (S.tab === 'timeline') return timeline();
  if (S.tab === 'calendar') return workCal();
  return fbar() + boardView();
};
// 기획서 유무: 동그란 라디오. 누르면 있음/없음이 바뀌어요.
/* v50 (12/23 LUX "기획서 있음을 문서 아이콘 흑백과 컬러로"): 동그라미 대신 문서 아이콘. 없음 = 회색, 있음 = 보라색 */
/* v51 (12/23 LUX 시안 확정): 기획서 있음 = 열린 보라 봉투, 없음 = 닫힌 회색 봉투 */
const ENV_OPEN = '<svg class="pico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" fill="#9B5DE5"/><path d="M6 8.5h12v8H6z" fill="#fff"/><path d="M9 11h6M9 13.5h4" stroke="#C084FC" stroke-width="1.3" stroke-linecap="round"/><path d="M3 10.5 12 16l9-5.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" fill="#C084FC"/></svg>';
const ENV_SHUT = '<svg class="pico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="1.5" fill="#B3B3B3"/><path d="M4 7l8 6 8-6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PDOC = ''; // 예전 이름 유지
const planDot = t => `<button type="button" class="pdot${t.has_plan ? ' on' : ''}" data-plan="${t.id}" role="radio" aria-checked="${!!t.has_plan}" title="기획서 ${t.has_plan ? '있음' : '없음'}" aria-label="기획서 ${t.has_plan ? '있음' : '없음'}" ${canEdit(t) ? '' : 'disabled'}>${t.has_plan ? ENV_OPEN : ENV_SHUT}</button>`;
/* 보드 카드에 보일 항목 (12/22 LUX): View+에서 켜고 끔, 이 브라우저에 저장 */
const BCOLS = [['dept', '요청 부서'], ['warn', '컨펌·수정·지연 표시'], ['plan', '기획서 표시'], ['sub', '하위 업무 진행'], ['who', '담당'], ['start', '시작일'], ['due', '마감'], ['pri', '우선순위'], ['rw', '수정 횟수']];
const BDEF = ['dept', 'warn', 'plan', 'sub', 'who', 'due', 'pri'];
const bcfg = () => { let v = null; try { v = JSON.parse(localStorage.getItem('bcols') || 'null'); } catch (_) {} return Array.isArray(v) ? v.filter(k => BCOLS.some(([x]) => x === k)) : BDEF.slice(); };
function card(t) {
  const c = confirmDays(t), sub = t.subtasks || [], on = bcfg(), has = k => on.includes(k);
  const w = !has('warn') ? '' : c >= 3 ? `<span class="warnt">컨펌 ${c}일째</span>` : t.rework && !has('rw') ? `<span class="warnt m">수정 ${t.rework}회</span>` : late(t) ? `<span class="warnt">${diff(t.due, today())}일 지남</span>` : '';
  const top = (has('dept') ? tag(t.dept) : '') + w;
  const bot = (has('who') ? ((t.assignees || []).length ? avs(t.assignees) : '<span class="pill bad">미배정</span>') : '') + (has('start') && t.start_date ? `<span class="dt">시작 ${fmt(t.start_date)}</span>` : '') + (has('due') ? dateChip(t) : '') + (has('rw') ? `<span class="pill${t.rework ? ' bad' : ''}">수정 ${t.rework || 0}회</span>` : '') + (has('pri') ? flag(t.pri) : '');
  return `<div class="card" draggable="${canEdit(t)}" data-open="${t.id}" data-drag="${t.id}">${top ? `<div class="row">${top}</div>` : ''}<div class="t">${has('plan') ? planDot(t) : ''}${esc(t.title)}${clip(t)}</div>${has('sub') && sub.length ? subProg(t) : ''}
    ${bot ? `<div class="row">${bot}</div>` : ''}</div>`;
}
function viewPlusB() {
  const on = bcfg();
  return `<span class="vplus"><button class="fc" data-a="vplus" aria-expanded="${!!S.vmenu}">View+</button>${S.vmenu ? `<div class="vmenu" role="menu"><div class="note">카드에 보일 항목 고르기</div>
    <label class="vmi dis"><input type="checkbox" class="tg" checked disabled> 업무명</label>
    ${BCOLS.map(([k, n]) => `<label class="vmi"><input type="checkbox" class="tg" data-bcol="${k}"${on.includes(k) ? ' checked' : ''}> ${n}</label>`).join('')}
    <button class="btn s gh" data-a="breset">처음 설정으로</button></div>` : ''}</span>`;
}
function boardView() {
  const l = filtered().sort((a, b) => PR[a.pri] - PR[b.pri] || String(a.due || '9').localeCompare(String(b.due || '9')));
  return `<div class="board">${STAGES.map(([k, n]) => { const c = l.filter(t => t.stage === k); const shown = k === 'done' ? c.sort((a, b) => String(b.done_at).localeCompare(String(a.done_at))).slice(0, 12) : c;
    return `<div class="col st-${k}" data-col="${k}"><div class="colh">${stChip(k)}<span class="n">${c.length}</span><button class="btn gh s" data-a="new" data-stage="${k}" aria-label="${n}에 업무 추가">${ic('plus')}</button></div>${shown.map(card).join('')}${k === 'done' && c.length > 12 ? `<p class="note">최근 12건만 보여요 · 리스트에서 전체 보기</p>` : ''}<button class="addt" data-a="new" data-stage="${k}">+ 업무 추가</button></div>`; }).join('')}</div>`;
}
/* 리스트 열 (12/22 LUX): 맨 위 공통 머리줄 하나, View+에서 보일 열을 고르고, 업무·담당 뒤 열은 끌어서 순서를 바꿔요.
   바꾼 순서와 보이기는 모든 단계 표에 같이 적용돼요 (이 브라우저에 저장). */
const LCOLS = { who: ['담당', 120], start: ['시작일', 96], due: ['마감', 130], done: ['완료', 84], rw: ['수정 횟수', 84], dept: ['요청 부서', 110], pri: ['우선순위', 96], conf: ['컨펌일', 84] };
const LDEF = { order: ['start', 'due', 'done', 'rw', 'dept', 'pri', 'conf'], on: ['who', 'start', 'due', 'done', 'dept'] };
function lcfg() {
  let v = null; try { v = JSON.parse(localStorage.getItem('lcols2') || 'null'); } catch (_) {}
  const order = (v && Array.isArray(v.order) ? v.order.filter(k => LDEF.order.includes(k)) : []);
  LDEF.order.forEach(k => { if (!order.includes(k)) order.push(k); });
  const on = v && Array.isArray(v.on) ? v.on.filter(k => LCOLS[k]) : LDEF.on.slice();
  return { order, on, sel: !(v && v.sel === false) }; // v64 12/24 LUX "view+ 에서 삭제 체크박스 온오프"
}
const lsave = c => { try { localStorage.setItem('lcols2', JSON.stringify(c)); } catch (_) {} };
const lcolsOn = () => { const c = lcfg(); return ['who', ...c.order].filter(k => c.on.includes(k)); };
function viewPlus() {
  const c = lcfg();
  return `<span class="vplus"><button class="fc" data-a="vplus" aria-expanded="${!!S.vmenu}">View+</button>${S.vmenu ? `<div class="vmenu" role="menu"><div class="note">보일 열 고르기</div>
    <label class="vmi dis"><input type="checkbox" class="tg" checked disabled> 업무명</label>
    ${['who', ...c.order].map(k => `<label class="vmi"><input type="checkbox" class="tg" data-lcol="${k}"${c.on.includes(k) ? ' checked' : ''}> ${LCOLS[k][0]}</label>`).join('')}
    <div class="note" style="margin-top:6px">줄 앞</div><label class="vmi"><input type="checkbox" class="tg" data-lcol="__sel"${c.sel ? ' checked' : ''}> 선택 체크박스</label>
    <div class="note">머리줄에서 열 이름을 끌어 순서를 바꿔요. 업무명·담당은 맨 앞에 고정돼요.</div><button class="btn s gh" data-a="lreset">처음 설정으로</button></div>` : ''}</span>`;
}
function lcell(k, t) {
  if (k === 'who') { const l = t.assignees || []; return l.length === 1 ? `<span class="who1">${pchip(l[0])}</span>` : l.length ? avs(l) : '<span class="pill bad">미배정</span>'; }
  if (k === 'start') return t.start_date ? `<span class="note">${fmt(t.start_date)}</span>` : '<span class="note">-</span>';
  if (k === 'pri') return `${flag(t.pri)}${t.pri === 'normal' || t.pri === 'low' ? ' <span class="note">' + PN[t.pri] + '</span>' : ''}`;
  if (k === 'due') return dateChip(t, true);
  if (k === 'conf') return t.confirm_at ? `<span class="note">${fmt(t.confirm_at)}</span>` : '<span class="note">-</span>';
  if (k === 'done') return t.done_at ? `<span class="note ok-t">${fmt(t.done_at)}</span>` : '<span class="note">-</span>';
  if (k === 'rw') { const n = (t.fixes || []).length || +t.rework || 0; return n ? `<span class="note">${n}회</span>` : '<span class="note">-</span>'; }
  if (k === 'dept') return tag(t.dept);
  return '';
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-tsel],[data-tsela],[data-tselclr],[data-tseldel],[data-tselon]'); if (!b) return;
  e.preventDefault(); e.stopPropagation(); const d = b.dataset; S.tsel = S.tsel || {};
  if (d.tsel) { const t = T(d.tsel); if (!t || !canDel(t)) return; if (S.tsel[t.id]) delete S.tsel[t.id]; else S.tsel[t.id] = true; return render(); }
  if (d.tsela) { const [k, on] = d.tsela.split('|'); filtered().filter(t => t.stage === k && canDel(t)).forEach(t => { if (on === '1') S.tsel[t.id] = true; else delete S.tsel[t.id]; }); return render(); }
  if (d.tselon) { S.tselMode = true; S.tsel = {}; return render(); }
  if (d.tselclr) { S.tsel = {}; S.tselMode = false; return render(); }
  if (d.tseldel) return tDelMany(Object.keys(S.tsel));
}, true);
/* v49 (12/23 LUX "미배정인 업무도 본인이 알아서 지정, 시작할 수 있게"): 담당자 없는 업무는 누구나 "내가 맡기"로 담당자가 돼요.
   서버 claim_task가 담당자가 비어 있을 때만 자기 자신을 넣어 줘요. 파트장 이상에게 알림이 가요. */
document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('[data-claim]'); if (!b) return;
  e.preventDefault(); e.stopPropagation(); const t = T(b.dataset.claim); if (!t) return;
  if ((t.assignees || []).length) return toast('이미 담당자가 있는 업무예요');
  if (previewing()) return toast('미리보기 중에는 맡을 수 없어요. 진짜 팀원 계정에서 눌러 주세요');
  if (BE.kind === 'sb') { const r = await BE.sb.rpc('claim_task', { p: t.id }); if (r.error) return toast('맡지 못했어요: ' + (r.error.message || '')); t.assignees = [S.me]; }
  else if (!(await BE.upd('tasks', { id: t.id }, { assignees: [S.me] }))) return;
  logTask(t.id, {}, {}, '이 업무를 맡았어요');
  notify('assign', t.id, [S.ownerId, ...D.members.filter(m => m.active !== false && ['manager', 'leader'].includes(m.role)).map(m => m.user_id)].filter(Boolean), `${M(S.me).name}님이 업무를 맡았어요 · ${t.title}`);
  toast('이 업무를 맡았어요. 이제 일정을 정할 수 있어요'); render();
}, true);
function tDelMany(ids) {
  const l = ids.map(T).filter(t => t && canDel(t)); if (!l.length) return;
  const ni = l.reduce((s, t) => s + taskImgs(t.id).length, 0), nm = l.slice(0, 8).map(t => `"${t.title}"`).join(', ') + (l.length > 8 ? ` 외 ${l.length - 8}건` : '');
  S.modal = { k: 'text', title: `업무 ${l.length}건을 지울까요?`, sub: `${nm}과 그 댓글${ni ? `, 첨부 이미지 ${ni}장이` : '이'} 모두 지워지고 되돌릴 수 없어요. 확인하려면 "지우기"라고 적어 주세요.`, ok: '지우기', ph: '지우기',
    fn: async x => { if (x.trim() !== '지우기') return toast('지우지 않았어요'); let n = 0;
      for (const t of l) { const di = taskImgs(t.id).filter(canImgDel); if (di.length) await BE.imgDel(di); if (await BE.del('tasks', { id: t.id })) n++; }
      S.tsel = {}; S.tselMode = false; if (S.open && !T(S.open)) S.open = null; toast(`업무 ${n}건을 지웠어요`); render(); } };
  render();
}
function lMove(src, dst, after) {
  const c = lcfg(); if (src === dst || !c.order.includes(src) || !c.order.includes(dst)) return;
  c.order = c.order.filter(k => k !== src); c.order.splice(c.order.indexOf(dst) + (after ? 1 : 0), 0, src); lsave(c); render();
}
function listView() {
  const l = filtered(), cols = lcolsOn();
  const cg = `<colgroup><col>${cols.map(k => `<col style="width:${LCOLS[k][1]}px">`).join('')}</colgroup>`;
  const lmw = 240 + cols.reduce((a, k) => a + LCOLS[k][1], 0); // 좁은 화면: 업무명이 찌그러지지 않게 표 최소 폭, 머리줄과 표는 가로 스크롤을 같이 움직여요
  const withSub = l.filter(t => (t.subtasks || []).length), anyOpen = withSub.some(t => (S.lx || {})[t.id]);
  const head = `<div class="scroll lhwrap lsc"><table class="ltbl lhead" style="min-width:${lmw}px">${cg}<thead><tr><th>업무</th>${cols.map(k => k === 'who' ? `<th>${LCOLS[k][0]}</th>` : `<th draggable="true" data-rd="c|${k}" class="lth" title="끌어서 순서 바꾸기">${LCOLS[k][0]}</th>`).join('')}</tr></thead></table></div>`;
  /* v47 (12/23 LUX "리스트에서 업무 다중선택 지우기"): 지울 수 있는 업무만 체크 칸이 보여요. 하나 고르면 단계마다 "모두 선택"과 위쪽 지우기 줄이 나와요 */
  S.tsel = Object.fromEntries(Object.entries(S.tsel || {}).filter(([id, v]) => v && T(id) && canDel(T(id))));
  const nsel = Object.keys(S.tsel).length, sm = lcfg().sel; // v51: LUX "기획서 표시만 바꿔 달라" → 체크 칸은 v47처럼 늘 보임 // 12/23 LUX "삭제 선택이랑 기획서 표시가 혼동": 체크 칸은 "여러 개 지우기"를 눌렀을 때만
  const canAnyDel = l.some(canDel);
  const bar = nsel ? `<div class="tselbar"><b>${nsel}건 선택</b><button type="button" class="btn s gh" data-tselclr="1">선택 풀기</button><button type="button" class="btn s tdel" data-tseldel="1"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>선택 지우기 (${nsel})</button></div>` : '';
  return bar + head + STAGES.map(([k, n]) => { const c = l.filter(t => t.stage === k).sort((a, b) => k === 'done' ? String(b.done_at || '').localeCompare(String(a.done_at || '')) : PR[a.pri] - PR[b.pri] || String(a.due || '9').localeCompare(String(b.due || '9')));
    return `<details class="panel lgrp st-${k}" data-col="${k}" ${c.length && k !== 'done' && k !== 'hold' ? 'open' : ''}><summary class="ph" style="cursor:pointer;margin:0">${stChip(k)}<span class="m">${c.length}건</span>${nsel && c.some(canDel) ? (() => { const all = c.filter(canDel).every(t => S.tsel[t.id]); return `<button type="button" class="btn s gh a" data-tsela="${k}|${all ? 0 : 1}">${all ? '이 단계 선택 풀기' : '이 단계 모두 선택'}</button>`; })() : ''}</summary>
    ${c.length ? `<div class="scroll lsc" style="margin-top:8px"><table class="ltbl" style="min-width:${lmw}px">${cg}<tbody>
    ${c.map(t => { const sb = t.subtasks || [], ox = !!(S.lx && S.lx[t.id]);
      const ts = !!(S.tsel || {})[t.id];
      return `<tr class="click${ts ? ' tsel-on' : ''}" data-open="${t.id}" draggable="${canEdit(t)}" data-drag="${t.id}"><td><span class="tt${sb.length ? ' has' : ''}">${sm && canDel(t) ? `<button type="button" class="ck tsel${ts ? ' on' : ''}" data-tsel="${t.id}" aria-pressed="${ts}" aria-label="${esc(t.title)} 선택" title="여러 개 골라 지우기">${ts ? ic('check') : ''}</button>` : ''}${planDot(t)}<b>${esc(t.title)}</b>${clip(t)}${sb.length ? `<button type="button" class="lsx" data-lsx="${t.id}" aria-expanded="${ox}" aria-label="하위업무 ${ox ? '접기' : '펼치기'}" title="하위업무 ${ox ? '접기' : '펼치기'}"><svg class="tri" viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1.5L8 5L3 8.5Z"/></svg>하위 업무 ${sb.filter(s => s.done).length}/${sb.length}</button>` : ''}</span></td>${cols.map(x => `<td>${lcell(x, t)}</td>`).join('')}</tr>`
      + (ox ? sb.map((s, i) => `<tr class="click lsub${s.done ? ' done' : ''}" data-open="${t.id}" data-subfocus="${i}"><td><span class="lsi"><button type="button" class="ck${s.done ? ' on' : ''}" data-lsdone="${t.id}|${i}" ${canEdit(t) ? '' : 'disabled'} aria-label="하위 업무 완료">${s.done ? ic('check') : ''}</button><span class="lst">${esc(s.t || '')}</span></span></td>${cols.map(x => `<td>${x === 'who' ? (s.who ? `<span class="who1">${pchip(s.who)}</span>` : '<span class="note">-</span>') : x === 'due' ? (s.due ? `<span class="note${!s.done && s.due < today() ? ' bad-t' : ''}">${fmt(s.due)}</span>` : '<span class="note">-</span>') : ''}</td>`).join('')}</tr>`).join('') : ''); }).join('')}</tbody></table></div>` : '<p class="note ldrop">여기로 끌어 놓으면 이 단계로 옮겨져요.</p>'}
    <button class="addt" data-a="new" data-stage="${k}">+ ${esc(n)}에 업무 추가</button></details>`; }).join('') + '<p class="note">업무를 끌어서 다른 단계에 놓으면 단계가 바뀌어요. 컨펌일은 시안 진행에서 컨펌수정으로 처음 넘어간 날, 완료는 완료한 날이에요.</p>';
}
function timeline() {
  const Z = { day: [46, 21], week: [26, 42], month: [12, 91] }[S.tz], dw = Z[0], N = Z[1];
  const start = S.tlStart || addD(monday(today()), -7), end = addD(start, N - 1), td = today();
  const W = dw * N, x = d => diff(start, d) * dw;
  const dates = Array.from({ length: N }, (_, i) => addD(start, i));
  const bg = dates.map((d, i) => { const w = pd(d).getDay(); return HOL()[d] ? `<span class="bgc hol" style="left:${i * dw}px;width:${dw}px"></span>` : w === 0 || w === 6 ? `<span class="bgc we" style="left:${i * dw}px;width:${dw}px"></span>` : ''; }).join('');
  const hd = dates.map((d, i) => { const dd = pd(d), w = dd.getDay(); return (dw >= 20 || w === 1) ? `<span class="dh${w === 0 || w === 6 || HOL()[d] ? ' we' : ''}${d === td ? ' td' : ''}" style="left:${i * dw}px;width:${dw}px">${dd.getDate()}</span>` : ''; }).join('')
    + dates.map((d, i) => pd(d).getDate() === 1 || i === 0 ? `<span class="mh" style="left:${i * dw + 4}px">${pd(d).getMonth() + 1}월</span>` : '').join('');
  const rowsFor = (uidv, name, list) => {
    const lv = uidv ? D.leaves.filter(l => l.user_id === uidv && LIVE(l) && l.to_date >= start && l.from_date <= end) : [];
    const hatch = lv.map(l => { const a = l.from_date < start ? start : l.from_date, b = l.to_date > end ? end : l.to_date; return `<span class="bgc lv" style="left:${x(a)}px;width:${(diff(a, b) + 1) * dw}px" title="${esc(LTx(l.type).n)}"></span>`; }).join('');
    const h = 46 + list.length * 40;
    return `<div style="position:relative">${hatch ? `<div style="position:absolute;left:220px;top:0;height:${h}px;width:${W}px" class="tlhatch">${hatch}</div>` : ''}
      <div class="tlrow p"><span class="nm">${uidv ? av(uidv) : ''}${esc(name)}<span class="c">${list.length}건</span></span><span class="days" style="width:${W}px"></span></div>
      ${list.map(t => { const sp = tSpan(t), s = sp.s, e = sp.e, a = s < start ? start : s, b = e > end ? end : e, vis = e >= start && s <= end, pg = tPct(t, s, e);
        return `<div class="tlrow"><span class="nm" title="${esc(t.title)}">${esc(t.title)}${clip(t)}</span><span class="days" style="width:${W}px">${vis ? `<span class="bar prog st-${t.stage}" data-open="${t.id}" style="left:${x(a)}px;width:${Math.max(dw, (diff(a, b) + 1) * dw - 4)}px;--pg:${Math.max(0, Math.min(100, Math.round((pg / 100 * (diff(s, e) + 1) - diff(s, a)) / (diff(a, b) + 1) * 100)))}%" title="${esc(t.title)} · ${fmt(s)}~${fmt(e)} · ${SN[t.stage]}${t.stage === 'done' ? '' : ' · 진행 ' + pg + '%'}">${esc(t.title)}</span>` : ''}${late(t) && t.due >= start && t.due < td ? `<span class="late" style="left:${x(t.due) + dw}px;width:${Math.max(0, diff(t.due, td) * dw - dw / 2)}px"></span>` : ''}</span></div>`; }).join('')}</div>`;
  };
  const open = D.tasks.filter(t => t.due && inYr(t) && (OPEN(t.stage) || (t.done_at || '') >= start) && (!S.q || t.title.includes(S.q)));
  const groups = people().map(p => [p.user_id, p.name, open.filter(t => (t.assignees || []).includes(p.user_id))]).filter(g => g[2].length);
  const na = open.filter(t => !(t.assignees || []).length); if (na.length) groups.push(['', '미배정', na]);
  const noDue = D.tasks.filter(t => OPEN(t.stage) && !t.due).length;
  return `<div class="fbar">${[['day','일'],['week','주'],['month','월']].map(([k, n]) => `<button class="fc" data-tz="${k}" aria-pressed="${S.tz === k}">${n}</button>`).join('')}<button class="btn s" data-tlm="-7" aria-label="앞으로">‹</button><button class="btn s" data-a="tltoday">오늘로 이동</button><button class="btn s" data-tlm="7" aria-label="뒤로">›</button><span class="note" style="margin-left:auto">묶기: 담당자 · 막대: 시작일~마감일(완료일) · 진한 부분: 오늘까지 지난 기간 · 점선: 지난 마감${noDue ? ` · 마감 미정 ${noDue}건은 빠져요` : ''}</span></div>
  <div class="tlwrap"><div class="tlgrid" style="width:${220 + W}px">
    <div class="tlhd"><span class="nm">담당 · 업무</span><span class="days" style="width:${W}px;height:46px">${hd}</span></div>
    <div style="position:relative"><div style="position:absolute;left:220px;top:0;bottom:0;width:${W}px">${bg}${td >= start && td <= end ? `<span class="today" style="left:${x(td) + dw / 2}px"></span><span class="todayl" style="left:${x(td) + dw / 2}px">오늘</span>` : ''}</div>
    ${groups.map(g => rowsFor(...g)).join('') || '<div class="empty" style="margin:16px">이 기간에 마감이 잡힌 업무가 없어요.</div>'}</div>
  </div></div>`;
}
/* 업무 기간: 시작일부터 마감일(완료됐으면 완료일)까지. 진행률 = 오늘까지 지난 날 */
function tSpan(t) {
  const end0 = t.stage === 'done' && t.done_at ? (t.done_at > (t.due || t.done_at) ? t.done_at : (t.due || t.done_at)) : t.due;
  if (!end0) return null;
  let s0 = t.start_date || (t.created_at ? t.created_at.slice(0, 10) : end0); if (s0 > end0) s0 = end0;
  return { s: s0, e: end0 };
}
const tPct = (t, a, b) => { if (t.stage === 'done') return 100; const td = today(); if (td < a) return 0; if (td > b) return 100; return Math.round((diff(a, td) + 1) / (diff(a, b) + 1) * 100); };
/* 달력: 일요일부터, 여러 날 일정은 한 줄로 이어진 막대 */
function monthCal(ym, items, att) {
  const [y, m] = ym.split('-').map(Number), first = new Date(y, m - 1, 1), s0 = addD(ds(first), -first.getDay());
  const last = ds(new Date(y, m, 0)), weeks = []; for (let w = s0; w <= last; w = addD(w, 7)) weeks.push(w);
  const td = today(), H = HOL();
  const head = `<div class="hd">${'일월화수목금토'.split('').map((d, i) => `<div class="${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${d}</div>`).join('')}</div>`;
  return `<div class="mcal">${head}${weeks.map(ws => {
    const we = addD(ws, 6), segs = items.filter(it => it.from <= we && it.to >= ws).map(it => { const a = it.from < ws ? ws : it.from, b = it.to > we ? we : it.to; return { ...it, c: diff(ws, a) + 1, n: diff(a, b) + 1, cs: it.from < ws, ce: it.to > we }; })
      .sort((p, q) => p.c - q.c || q.n - p.n || (p.o || 0) - (q.o || 0));
    const lanes = []; for (const g of segs) { let i = 0; while ((lanes[i] || []).some(x => x.c <= g.c + g.n - 1 && g.c <= x.c + x.n - 1)) i++; (lanes[i] = lanes[i] || []).push(g); g.lane = i; }
    const days = Array.from({ length: 7 }, (_, i) => addD(ws, i));
    return `<div class="wk" style="grid-template-rows:24px repeat(${lanes.length},21px) minmax(10px,1fr)">${days.map((d, i) => { const dd = pd(d), out = dd.getMonth() !== m - 1, hol = H[d];
      return `<div class="dc${out ? ' out' : (i === 0 || i === 6) ? ' we' : ''}${hol && !out ? ' hol' : ''}" style="grid-column:${i + 1}"><span class="dn${i === 0 || hol ? ' red' : i === 6 ? ' blue' : ''}">${d === td ? `<b class="tdn">${dd.getDate()}</b>` : dd.getDate()}</span>${hol ? `<span class="hn" title="${esc(hol)}">${esc(hol)}</span>` : ''}${att && !out ? (() => { const n = (D.att_checks || []).filter(c => c.day === d).length; return `<button type="button" class="attb${n ? ' on' : ''}" data-attday="${d}" title="근태 체크" aria-label="${dd.getMonth() + 1}월 ${dd.getDate()}일 근태 체크${n ? ' ' + n + '건' : ''}">${n || '+'}</button>`; })() : ''}</div>`; }).join('')}
      ${segs.map(g => g.pat ? patBar(g, ws) : `<${g.open ? 'button' : 'span'} class="bev ${g.cls}${g.cs ? ' cs' : ''}${g.ce ? ' ce' : ''}" style="grid-column:${g.c} / span ${g.n};grid-row:${g.lane + 2}${g.task ? `;--pg:${segPct(g, ws)}%` : ''}" title="${esc(g.title || g.label)}"${g.open ? ` data-open="${g.open}"` : ''}>${esc(g.label)}</${g.open ? 'button' : 'span'}>`).join('')}</div>`; }).join('')}</div>`;
}
function segPct(g, ws) {
  if (g.task.stage === 'done') return 100;
  const a = addD(ws, g.c - 1), td = today(); if (td < a) return 0;
  return Math.min(100, Math.round((diff(a, td) + 1) / g.n * 100));
}
function patBar(g, ws) {
  const ds0 = Array.from({ length: g.n }, (_, i) => addD(ws, g.c - 1 + i)), on = ds0.map(isWork), first = on.indexOf(true);
  const td = today(), past = d => g.task && (g.task.stage === 'done' || d <= td);
  const cells = on.map((w, i) => w ? `<i class="on${!on[i - 1] && !(i === 0 && g.cs) ? ' l' : ''}${!on[i + 1] && !(i === g.n - 1 && g.ce) ? ' r' : ''}${past(ds0[i]) ? ' pd' : ''}"></i>` : '<i class="off"></i>').join('');
  const tag = g.open ? 'button' : 'span';
  return `<${tag} class="lvbar ${g.cls}${g.task ? ' tk' : ''}" style="grid-column:${g.c} / span ${g.n};grid-row:${g.lane + 2};grid-template-columns:repeat(${g.n},minmax(0,1fr))" title="${esc(g.title)}"${g.open ? ` data-open="${g.open}"` : ''}>${cells}${first >= 0 ? `<em style="left:calc(${first} * 100% / ${g.n})">${esc(g.label)}</em>` : ''}</${tag}>`;
}
// 휴가 막대: 근무일은 진한 막대, 토·일·공휴일은 연한 점선으로만 이어져요
const leaveItems = (u = null) => D.leaves.filter(LIVE).filter(lvVis).filter(l => !u || l.user_id === u).filter(l => workdays(l.from_date, l.to_date) || !LTx(l.type).v).map(l => ({ from: l.from_date, to: l.to_date, pat: 1, label: `${M(l.user_id).name} ${LTx(l.type).n}${l.status === 'wait' ? ' (대기)' : l.status === 'cancel_wait' ? ' (취소 요청)' : ''}`, cls: `lv-${l.type}${l.status === 'wait' ? ' dim' : ''}`, title: `${M(l.user_id).name} · ${LTx(l.type).n} · ${lvRange(l)} · ${LST[l.status][0]}`, o: 1 }));
const ymOf = d => d.slice(0, 7), ymAdd = (ym, n) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const calHead = (key, ym, extra = '') => `<div class="ph"><h2>${ym.slice(0, 4)}년 ${+ym.slice(5)}월</h2><button class="btn s" data-cm="${key}|-1" aria-label="이전 달">‹</button><button class="btn s" data-cm="${key}|0">오늘</button><button class="btn s" data-cm="${key}|1" aria-label="다음 달">›</button>${extra}</div>`;
function workCal() {
  const ym = S.calM || ymOf(today()), lead = isLeader();
  if (!lead && (S.calV === 'kind' || S.calV === 'who')) S.calV = 'all';
  const v = S.calV || 'all', kinds = kindNames(), kd = S.calK || kinds[0], wh = S.calW || (people()[0] || {}).user_id;
  const pick = t => v === 'mine' ? (t.assignees || []).includes(S.me) : v === 'kind' ? t.kind === kd : v === 'who' ? (t.assignees || []).includes(wh) : true;
  const ts = D.tasks.filter(t => tSpan(t) && inYr(t) && pick(t)).map(t => { const sp = tSpan(t); return { from: sp.s, to: sp.e, label: t.title, cls: `st-${t.stage}${t.stage === 'done' ? ' dim' : ''}`, open: t.id, o: 0, task: t, pat: 1, title: `${t.title} · ${fmt(sp.s)}~${fmt(sp.e)} · ${SN[t.stage]}${t.stage === 'done' ? '' : ' · 진행 ' + tPct(t, sp.s, sp.e) + '%'}` }; });
  const lvWho = v === 'mine' ? S.me : v === 'who' ? wh : null, lvs = leaveItems(lvWho);
  const sel = `<div class="fbar calv" style="margin:0 0 10px">${[['all', '전체'], ['mine', '내 업무'], ...(lead ? [['kind', '업무별'], ['who', '담당자별']] : [])].map(([k, n]) => `<button class="fc" data-calv="${k}" aria-pressed="${v === k}">${n}</button>`).join('')}
    ${v === 'kind' ? `<select class="f" id="calK" aria-label="업무 성격">${kinds.map(k => `<option${k === kd ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select>` : ''}
    ${v === 'who' ? `<select class="f" id="calW" aria-label="담당자">${[...people(), ...pastPeople()].map(p => `<option value="${esc(p.user_id)}"${p.user_id === wh ? ' selected' : ''}>${esc(p.name)}${p.active === false ? ` (${offLab(p)})` : ''}</option>`).join('')}</select>` : ''}
    <span class="note" style="margin-left:auto">이번 달 ${ts.filter(it => it.from <= ym + '-31' && it.to >= ym + '-01').length}건</span></div>`;
  return `<div class="panel">${calHead('calM', ym)}${sel}
    ${monthCal(ym, [...ts, ...lvs])}<p class="note">업무는 시작일부터 마감일(완료하면 완료일)까지 근무일에만 보이고, 진한 부분이 오늘까지 지난 기간이에요.${lead ? ' 업무별은 업무 성격(이벤트·배너 등)으로 골라 봐요.' : ''}</p></div>`;
}

/* ================= 요청 접수함 ================= */
VIEWS.req = () => {
  const RQ = D.requests.slice(); // 상단 연도 선택을 없애서 모든 연도를 보여요
  const l = RQ.filter(r => S.rq === 'all' || r.status === S.rq).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const cnt = k => RQ.filter(r => r.status === k).length;
  return `<div class="banner">다른 부서의 디자인 요청을 한곳에 받아요. 누구나 접수할 수 있고, 팀장·파트장이 업무로 만들면서 담당자를 정해요.</div>
  <div class="grid gside"><div><div class="fbar" style="margin-bottom:12px">${[['new','새 요청',cnt('new')],['task','업무로 만듦',cnt('task')],['no','반려',cnt('no')],['all','전체',D.requests.length]].map(([k, n, c]) => `<button class="fc" data-rq="${k}" aria-pressed="${S.rq === k}">${n} ${c}</button>`).join('')}</div>
    ${l.map(r => `<div class="ri"><div><div class="h">${tag(r.dept)}<b>${esc(r.title)}</b>${r.status === 'new' ? '<span class="pill info">새 요청</span>' : r.status === 'task' ? '<span class="pill ok">업무로 만듦</span>' : '<span class="pill bad">반려</span>'}</div>
      <div class="note" style="margin-top:4px">${esc(r.requester || '요청자 미기재')} · 접수 ${esc(M(r.created_by).name)} · ${ago(r.created_at)}${r.want_due ? ' · 희망 마감 ' + fmtW(r.want_due) : ''}</div>
      ${r.body ? `<div class="nt body" style="box-shadow:none;padding:0;margin:8px 0 0">${esc(r.body)}</div>` : ''}${isUrl(r.link) ? `<a href="${esc(r.link)}" target="_blank" rel="noopener">${ic('link')} 참고 링크</a>` : ''}
      ${r.reply ? `<div class="note" style="margin-top:6px">답변: ${esc(r.reply)}</div>` : ''}</div>
      <div class="a">${r.status === 'new' && isLeader() ? `<button class="btn s pr" data-rtask="${r.id}">업무로 만들기</button><button class="btn s dg" data-rno="${r.id}">반려</button>` : ''}${r.task_id && T(r.task_id) ? `<button class="btn s so" data-open="${r.task_id}">업무 보기</button>` : ''}${r.status === 'new' && (isLeader() || r.created_by === S.me) ? `<button class="btn s gh" data-rdel="${r.id}">지우기</button>` : ''}</div></div>`).join('') || '<div class="empty">요청이 없어요.</div>'}</div>
    <form class="panel" id="reqForm"><div class="ph"><h2>요청 접수</h2></div>
      <label class="l" for="rqT">요청 제목</label><input class="f" id="rqT" required placeholder="예: 3월 모의고사 안내 배너">
      <div class="fields"><div><label class="l" for="rqD">요청 부서</label><select class="f" id="rqD">${dOpts('')}</select></div><div><label class="l" for="rqP">요청자</label><input class="f" id="rqP" placeholder="이름·직함"></div></div>
      <label class="l" for="rqW">희망 마감</label><input class="f" type="date" id="rqW">
      <label class="l" for="rqB">내용</label><textarea id="rqB" placeholder="크기, 문구, 노출 위치, 참고 자료"></textarea>
      <label class="l" for="rqL">참고 링크 (https)</label><input class="f" id="rqL" placeholder="https://">
      <div class="mact"><button class="btn pr">접수하기</button></div></form></div>`;
};

/* ================= 시안 리뷰 ================= */
VIEWS.review = () => {
  const lastV = t => (t.versions || []).slice(-1)[0];
  /* v37 (12/23 LUX "시안리뷰에 올려진 이미지도 구분"): 팀공간 탭·내 담당 필터, 업무 첨부 이미지 썸네일(대표 1장 + +N) */
  const sps = spaces(); if (S.rvSp && S.rvSp !== 'all' && !sps.some(x => x.id === S.rvSp)) S.rvSp = 'all';
  const rvOk = t => (!S.rvSp || S.rvSp === 'all' || tSp(t) === S.rvSp) && (!S.rvMine || (t.assignees || []).includes(S.me));
  const wait = D.tasks.filter(t => t.stage === 'confirm' && (lastV(t) || {}).result !== 'fix' && rvOk(t)).sort((a, b) => confirmDays(b) - confirmDays(a));
  const fixing = D.tasks.filter(t => t.stage === 'confirm' && (lastV(t) || {}).result === 'fix' && rvOk(t));
  const rvTabs = `<div class="fbar">${sps.length > 1 ? [['all', '전체'], ...sps.map(x => [x.id, x.name])].map(([k, n]) => `<button class="fc" data-rvsp="${esc(k)}" aria-pressed="${(S.rvSp || 'all') === k}">${esc(n)}</button>`).join('') : ''}<button class="fc" data-rvmine="1" aria-pressed="${!!S.rvMine}" style="${sps.length > 1 ? 'margin-left:auto' : ''}">내 담당</button></div>`;
  const can = t => isLeader() || t.confirmer === S.me;
  const imgTab = imgOn() && S.rvTab !== 'review'; // 기본은 업무 이미지 보기
  const top = imgOn() ? `<div class="seg rvtabs" role="tablist" aria-label="시안 리뷰 보기"><button role="tab" data-rvtab="imgs" aria-pressed="${imgTab}" aria-selected="${imgTab}">업무 이미지 ${imgRows().length}</button><button role="tab" data-rvtab="review" aria-pressed="${!imgTab}" aria-selected="${!imgTab}">컨펌 기다리는 시안 ${wait.length}</button></div>` : '';
  if (imgTab) return `${top}${rvTabs}${imgsPanel()}`;
  return `${top}<div class="banner">컨펌수정 단계 업무의 최신 시안을 모아 봐요. 업무에 붙인 이미지는 왼쪽 작은 그림을 누르면 크게 보여요.</div>
  ${rvTabs}
  <div class="panel"><div class="ph"><h2>올라온 시안</h2><span class="m">${wait.length}건 · 오래된 순</span></div>
  ${wait.map(t => { const v = lastV(t), c = confirmDays(t); return `<div class="ri" style="box-shadow:none;border:1px solid var(--line)">${rvThumb(t)}<div style="flex:1;min-width:0"><div class="h">${tag(t.dept)}<b class="click" data-open="${t.id}" style="cursor:pointer">${esc(t.title)}</b>${clip(t)}${c >= 3 ? `<span class="pill bad">${c}일째</span>` : `<span class="pill">${c}일째</span>`}${t.rework ? `<span class="pill">수정 ${t.rework}회</span>` : ''}</div>
    <div class="note" style="margin:4px 0">담당 ${(t.assignees || []).map(i => esc(M(i).name)).join(', ') || '미배정'} · 컨펌자 ${t.confirmer ? esc(M(t.confirmer).name) : '미정'}</div>
    ${v ? `<div>${isUrl(v.u) ? `<a href="${esc(v.u)}" target="_blank" rel="noopener">${ic('link')} v${v.n} 시안 열기</a>` : `<b>v${v.n}</b>`}${v.note ? ` <span class="note">· ${esc(v.note)}</span>` : ''}</div>` : '<span class="note">올린 시안 버전이 없어요. 업무 상세에서 시안 링크를 버전으로 올려 주세요.</span>'}${EXT.rvCard ? EXT.rvCard(t) : ''}</div>
    </div>`; }).join('') || '<p class="note">올라온 시안이 없어요.</p>'}</div>
  <div class="panel"><div class="ph"><h2>수정 중</h2><span class="m">${fixing.length}건</span></div>${fixing.map(t => { const v = lastV(t); return `<div class="srow click" data-open="${t.id}" style="cursor:pointer"><span class="rvfix">${rvThumb(t, 1)}<b>${esc(t.title)}</b>${clip(t)} <span class="note">수정 ${t.rework || 0}회</span></span><span class="note">${v && v.fb ? '수정 요청: ' + esc(v.fb) : ''}</span></div>`; }).join('') || '<p class="note">없어요.</p>'}<p class="note">담당자가 고친 시안을 새 버전으로 올리면 다시 "컨펌 기다리는 시안"으로 올라와요.</p></div>`;
};

/* ================= 휴가 · 야근 ================= */
const lvOrder = () => { try { return JSON.parse(localStorage.getItem('lvOrder') || '[]'); } catch (_) { return []; } };
const fold = (id, title, body, extra = '', closed) => `<details class="panel cardx" data-card="${id}"${(S.cards[id] ?? !closed) ? ' open' : ''}><summary><h2>${title}</h2>${extra}</summary>${body}</details>`;
const hourOpts = (v, next) => Array.from({ length: 24 }, (_, h) => `<option value="${h}"${String(v) === String(h) ? ' selected' : ''}>${h}시${next && h === 0 ? '' : ''}</option>`).join('');
VIEWS.leave = () => {
  if (ngCfg() && S.lvType === 'fri') S.lvType = 'annual';
  const Y = curYr(), past = Y !== thisYr(), ym = S.lvM || (past ? (Y < thisYr() ? Y + '-12' : Y + '-01') : ymOf(today())), td = today(), b = balance(S.me, Y);
  const mine = D.leaves.filter(l => l.user_id === S.me && yrOf(l.from_date) === Y).sort((a, b) => b.from_date.localeCompare(a.from_date));
  const myOt = D.overtime.filter(o => o.user_id === S.me && yrOf(o.work_date) === Y).sort((a, b) => b.work_date.localeCompare(a.work_date));
  const rr = id => D.leave_reasons.find(r => r.leave_id === id) || {};
  const range = LTx(S.lvType).r;
  const warns = l => { const o = D.leaves.filter(x => x.id !== l.id && LIVE(x) && x.from_date <= l.to_date && x.to_date >= l.from_date).map(x => M(x.user_id).name);
    const t = D.tasks.filter(t => OPEN(t.stage) && (t.assignees || []).includes(l.user_id) && t.due >= l.from_date && t.due <= l.to_date).map(t => t.title);
    return [o.length ? '같은 날 휴가: ' + uniq(o).join(' · ') : '', ...t.map(x => '마감 겹침: ' + x), ...(l.type === 'comp' ? compCheck(l.user_id, l.from_date, l.to_date, l.id) : [])].filter(Boolean); };
  const qLv = D.leaves.filter(l => l.status === 'wait').sort((a, b) => a.from_date.localeCompare(b.from_date));
  const qCancel = D.leaves.filter(l => l.status === 'cancel_wait');
  const qOt = D.overtime.filter(o => o.status === 'wait').sort((a, b) => a.work_date.localeCompare(b.work_date));
  const qN = qLv.length + qCancel.length + qOt.length;
  const upLv = mine.filter(l => LIVE(l) && l.to_date >= td).sort((a, b) => a.from_date.localeCompare(b.from_date)), nextLv = upLv[0];
  const lvShort = l => `${l.from_date === l.to_date ? fmtW(l.from_date) : fmtW(l.from_date) + '~' + fmtW(l.to_date)} ${LTx(l.type).n}${l.status === 'wait' ? '(대기)' : ''}`;
  const otPrev = otCalc(S.ot?.d || '', S.ot?.s ?? '', S.ot?.e ?? '');
  const balBody = `<div class="bal"><div><span class="note">총 휴가</span><b class="big">${num(b.all)}</b><span class="note">일 남음</span></div>
      <div class="balr"><span>연차</span><b>${num(b.aLeft)}일</b><span class="note">${num(b.total)}일 중 ${num(b.aUsed)}일 사용${b.aWait ? ` · 대기 ${num(b.aWait)}일` : ''}</span></div>
      <div class="balr"><span>대체휴가</span><b>${num(b.cLeft)}일</b><span class="note">${b.cWait ? `대기 ${num(b.cWait)}일 · ` : ''}${b.soon.length ? `${fmt(b.soon[0].exp)}에 ${num(b.soon[0].left)}일 사라져요` : '발생 후 6개월 안에 써요'}${b.cExp > 1e-9 ? ` · 만료 ${num(b.cExp)}일` : ''}</span></div>
      <div class="balr"><span>여름휴가</span><b>${num(b.sLeft)}일</b><span class="note">${num(b.sAllow)}일 중 ${num(b.sUsed)}일 사용${M(S.me).hired && M(S.me).hired.slice(0, 4) === Y ? ' · 입사한 해 기준' : ''}</span></div></div>
    <div class="meter"><i style="width:${Math.max(0, Math.min(100, b.all / ((b.total + b.sAllow + b.cLeft) || 1) * 100))}%"></i></div>
    <p class="note">총 휴가 ${num(b.all)}일 = 남은 연차 ${num(b.aLeft)}일 + 남은 여름휴가 ${num(b.sLeft)}일 + 남은 대체휴가 ${num(b.cLeft)}일 · 반차 0.5일 · 반반차 0.25일(2시간) · 놀금은 빠지지 않아요 · 휴가는 평일만 신청돼요</p>`;
  const reqBody = `<form id="lvForm"><div class="seg" role="group" aria-label="휴가 종류"> ${Object.entries(LT).filter(([k]) => !(k === 'fri' && ngCfg())).map(([k, v]) => `<button type="button" data-lt="${k}" aria-pressed="${S.lvType === k}">${v.n}</button>`).join('')}</div>
      <div class="fields"><div><label class="l" for="lvF">${range ? '시작' : '날짜'}</label><input class="f" type="date" id="lvF" required></div>${range ? `<div><label class="l" for="lvT">끝</label><input class="f" type="date" id="lvT"></div>` : ''}</div>
      ${S.lvType === 'comp' ? `<p class="note">쓸 수 있는 대체휴가 ${num(Math.max(0, b.cLeft - b.cWait))}일 · 연속 5일까지 · 정기휴가와 합쳐 월 5일까지</p>` : ''}
      <label class="l" for="lvR">사유 (본인과 팀장만 봐요)</label><input class="f" id="lvR" placeholder="개인 일정">
      <div class="mact"><button class="btn pr">신청하기</button></div></form>`;
  const otBody = `<form id="otForm"><div class="fields"><div><label class="l" for="otD">근무한 날</label><input class="f" type="date" id="otD" value="${esc(S.ot?.d || '')}" required></div><div></div>
      <div><label class="l" for="otS">시작</label><select class="f" id="otS"><option value="">선택</option>${hourOpts(S.ot?.s ?? '')}</select></div><div><label class="l" for="otE">끝 (시작보다 이르면 다음 날)</label><select class="f" id="otE"><option value="">선택</option>${hourOpts(S.ot?.e ?? '')}</select></div></div>
      <label class="l" for="otN">한 일</label><input class="f" id="otN" placeholder="예: 1월 프로모션 배너 오픈 대응">
      <div class="otp" id="otPrev">${otPrev.h ? `${otPrev.h}시간 (${esc(otLabel(otPrev))}) → 대체휴가 <b>${num(otPrev.days)}일</b>` : '날짜와 시간을 고르면 대체휴가가 계산돼요'}</div>
      <p class="note">1시간 단위 · 4시간당 0.5일 · 평일 심야(22~6시) 1.5배 · 휴일 주간·야간 1.5배, 심야 2배 · 발생일부터 6개월 안에 써요</p>
      <div class="mact"><button class="btn pr">야근·특근 신청</button></div></form>`;
  const ng = ngCfg();
  const ngBody = (() => {
    const wkSel = (id, w) => `<select class="f" id="${id}" style="flex:0 0 92px">${[1, 2, 3, 4].map(x => `<option value="${x}" ${w === x ? 'selected' : ''}>${ngEvery(x)}</option>`).join('')}</select>`;
    const rangeIn = (pre, lab) => `<div class="ngrg"><select class="f" id="${pre}N" style="flex:0 0 120px"><option value="4">4회차씩</option><option value="8">8회차</option><option value="end">끝 날짜까지</option></select><input class="f" type="date" id="${pre}E" aria-label="끝 날짜"><button class="btn">${lab}</button></div>`;
    if (!ng) return isOwner() ? `<form id="ngForm" class="ngset first"><label class="l" for="ngS">첫 놀금 날짜</label><div class="addrow"><input class="f" type="date" id="ngS">${wkSel('ngW', 2)}</div>
      <label class="l">만들 범위</label>${rangeIn('ng', '회차 만들기')}<p class="note">4회차씩 만들거나 끝 날짜를 정해요. 만든 뒤에 날짜를 하나씩 고칠 수 있어요.</p></form>` : '<p class="note">팀장이 놀금 일정을 등록하면 여기서 신청할 수 있어요.</p>';
    let k = 1; while (ngDate(ng, 2 * k) && ngDate(ng, 2 * k) < td) k++;
    const a = ngDate(ng, 2 * k - 1), z = ngDate(ng, 2 * k);
    const mineIn = D.leaves.find(l => l.user_id === S.me && l.type === 'fri' && LIVE(l) && (l.from_date === a || l.from_date === z));
    const opt = (d, n) => { if (!d) return ''; const who = ngWho(d), past = d < td, hol = !isWork(d), me = mineIn && mineIn.from_date === d;
      return `<div class="ngo${me ? ' on' : ''}${hol ? ' hol' : ''}"><div class="ngh"><b>${n}회차</b><span class="dt2">${fmtW(d)}</span><span class="sp"></span>${me ? lvPill(mineIn.status) : ''}</div>
        ${isOwner() && d >= td ? `<label class="ngmv"><span>날짜 바꾸기</span><input class="f" type="date" data-ngmv="${n - 1}" value="${esc(d)}" aria-label="${n}회차 날짜 바꾸기"></label>` : ''}
        <div class="ngw">${who.length ? who.map(l => pchip(l.user_id)).join('') : '<span class="note">아직 신청한 사람이 없어요</span>'}</div>
        <div class="mact">${hol ? `<span class="note">공휴일이에요${isOwner() ? '. 아래 회차 일정에서 날짜를 바꿔 주세요' : '. 팀장이 날짜를 바꾸면 신청할 수 있어요'}</span>` : past ? '<span class="note">지난 날짜예요</span>' : me ? `<button class="btn s gh" data-ngcan="${mineIn.id}">놀금 취소</button>` : mineIn ? '<span class="note">이번 묶음은 이미 신청했어요</span>' : ngFull(d) ? '<span class="note">이 회차는 정원이 찼어요. 다른 회차를 골라 주세요</span>' : `<button class="btn s pr" data-ngap="${d}">이 날 쓰기</button>`}</div></div>`; };
    const card = a ? `<p class="note">${ngEvery(ng.weeks)} · 두 회차 중 하루만 쓸 수 있어요. 두 회차가 지나면 다음 묶음이 열려요.</p><div class="ngc">${opt(a, 2 * k - 1)}${opt(z, 2 * k)}</div>`
      : `<p class="note">등록된 놀금 회차가 모두 지났어요.${isOwner() ? ' 아래에서 이어서 만들어 주세요.' : ''}</p>`;
    // 사용기록: 지난 회차를 한 줄씩 (회차 · 날짜 · 쓴 사람)
    const lines = []; ng.rounds.forEach((d, i) => { if (d >= td || yrOf(d) !== Y) return; const who = ngWho(d).filter(USED); lines.push({ d, t: `${i + 1}회차 · ${fmtW(d)} · ${who.length ? who.map(l => M(l.user_id).name).join(', ') : (isWork(d) ? '쓴 사람 없음' : '공휴일')}` }); });
    const off = uniq(D.leaves.filter(l => l.type === 'fri' && USED(l) && yrOf(l.from_date) === Y && l.from_date < td && !ngRound(ng, l.from_date)).map(l => l.from_date));
    off.forEach(d => lines.push({ d, t: `회차 밖 · ${fmtW(d)} · ${ngWho(d).filter(USED).map(l => M(l.user_id).name).join(', ')}` }));
    lines.sort((x, y) => y.d.localeCompare(x.d));
    const log = `<div class="nglog"><div class="l">놀금 사용기록 · ${Y}년</div>${lines.length ? lines.map(x => `<div class="nglr">${esc(x.t)}</div>`).join('') : '<p class="note">아직 지난 놀금이 없어요.</p>'}</div>`;
    // 팀장: 회차 일정 (날짜 하나씩 고치기, 이어서 만들기, 지우기)
    const own = isOwner() ? (() => { const show = ng.rounds.map((d, i) => ({ d, i })).filter(x => x.d >= addD(td, -28));
      return `<div class="ngset"><div class="ngsh"><b>회차별 날짜 바꾸기</b><span class="note">${ngEvery(ng.weeks)} · ${ng.rounds.length}회차 · ${fmt(ng.rounds[0])}~${fmt(ng.rounds[ng.rounds.length - 1])}</span></div>
      <div class="ngl">${(() => { /* v55 (12/23 LUX "1줄(2회차씩) 옆에 삭제 버튼"): 두 회차를 한 줄로, 줄마다 지우기 */
        const pairs = []; for (let p = 0; p < ng.rounds.length; p += 2) pairs.push([p, p + 1].filter(q => q < ng.rounds.length));
        const vis = pairs.filter(pr => ng.rounds[pr[pr.length - 1]] >= addD(td, -28));
        const cell = q => { const d = ng.rounds[q], n = ngWho(d).length, hol = !isWork(d); return `<span class="ngc1${hol ? ' hol' : ''}"><span class="ngi">${q + 1}회차</span><input class="f" type="date" data-ngmv="${q}" value="${esc(d)}" aria-label="${q + 1}회차 날짜"${d < td ? ' disabled' : ''}><span class="note">${hol ? '<b class="bad-t">공휴일</b>' : n ? `신청 ${n}명` : ''}</span></span>`; };
        return vis.map(pr => { const past = ng.rounds[pr[pr.length - 1]] < td; return `<div class="ngr ngpair">${pr.map(cell).join('')}${past ? '' : `<button type="button" class="btn s gh ngpdel" data-ngpdel="${pr[0]}" aria-label="${pr.map(q => q + 1).join('·')}회차 지우기">${ic('x')}지우기</button>`}</div>`; }).join('') || '<p class="note">다가오는 회차가 없어요.</p>'; })()}
      ${(() => { const nx = addD(ng.rounds[ng.rounds.length - 1], 7 * ng.weeks); return `<button type="button" class="ngadd1" data-a="ngadd1">${ic('plus')}회차 더 만들기 <span class="note">${ng.rounds.length + 1}회차 · ${fmtW(nx)}</span></button>`; })()}</div>
      <p class="note">회차 옆 날짜를 눌러 바꿔요. 위 신청 카드의 "날짜 바꾸기"로도 바꿀 수 있어요. 그날 신청한 놀금도 함께 옮겨지고 신청한 사람에게 알림이 가요.</p>
      <details class="ngbulk"><summary>여러 회차 한 번에 만들기</summary><form id="ngMore"><label class="l">이어서 만들기 (${fmt(addD(ng.rounds[ng.rounds.length - 1], 7 * ng.weeks))}부터)</label>${rangeIn('ngm', '더 만들기')}</form></details>
</div>`; })() : '';
    return `${card}${own}${log}`; })(); // v54 (12/23 LUX): 사용기록은 맨 아래로
  const lvAct = l => l.type === 'fri' && LIVE(l) && l.from_date >= td ? `<button class="btn gh s" data-ngcan="${l.id}">놀금 취소</button>` : l.status === 'wait' ? `<button class="btn gh s" data-lvdel="${l.id}">신청 철회</button>` : l.status === 'ok' && l.to_date >= td ? `<button class="btn gh s" data-lvcan="${l.id}">${isRealManager() ? '휴가 취소' : '취소 요청'}</button>` : '';
  const mineBody = mine.length ? mine.slice(0, 12).map(l => { const r = rr(l.id); return `<div class="lrq"><div class="lrh"><span class="dt2">${lvRange(l)}</span>${lvTag(l.type, 1)}<span class="sp"></span>${lvPill(l.status)}${lvAct(l)}</div>
      ${l.status === 'no' && r.reject_reason ? `<div class="why bad-t">반려 사유: ${esc(r.reject_reason)}</div>` : ''}${(l.status === 'cancel_wait' || l.status === 'cancelled') && r.cancel_reason ? `<div class="why">취소 사유: ${esc(r.cancel_reason)}</div>` : ''}</div>`; }).join('') + '<p class="note">승인 전에는 바로 철회돼요. 승인된 휴가는 취소 사유를 적어 팀장 승인을 다시 받아요.</p>' : '<p class="note">신청한 휴가가 없어요.</p>';
  const otRow = (o, who) => { const c = otCalc(o.work_date, o.start_hour, o.end_hour); return `<div class="lrq"><div class="lrh">${who ? pchip(o.user_id) : ''}<span class="dt2">${fmtW(o.work_date)} ${o.start_hour}시~${o.end_hour <= o.start_hour ? '다음 날 ' : ''}${o.end_hour}시</span><span class="sp"></span>${who ? '' : lvPill(o.status)}${!who && o.status === 'wait' ? `<button class="btn gh s" data-otdel="${o.id}">신청 철회</button>` : ''}</div>
      <div class="why">${esc(otLabel(c))} → 대체휴가 <b>${num(o.comp_days ?? c.days)}일</b>${o.status === 'ok' ? ` · ${fmt(addM(o.work_date, 6))}까지 써요` : ''}</div>${o.note ? `<div class="why">${esc(o.note)}</div>` : ''}${o.status === 'no' && o.reject_reason ? `<div class="why bad-t">반려 사유: ${esc(o.reject_reason)}</div>` : ''}</div>`; };
  const myOtBody = myOt.length ? myOt.slice(0, 10).map(o => otRow(o)).join('') : '<p class="note">신청한 야근·특근이 없어요.</p>';
  // 승인 카드: 위쪽 색 칩(같은 크기·같은 자리) → 신청자·날짜 한 줄 → 사유 → 겹침 안내(글자만)
  const qCard = (chip, cls, uid, type, when, body, btns) => `<div class="lvq"><div class="qtop"><span class="qk ${cls}">${chip}</span>${type ? lvTag(type, 1) : ''}</div><div class="qwho">${pchip(uid)}<span class="qd">${when}</span></div>${body}<div class="mact">${btns}</div></div>`;
  const apprBody = qLv.map(l => qCard('휴가 신청', '', l.user_id, l.type, `${lvRange(l)} · ${num(leaveDays(l))}일`, `${rr(l.id).reason ? `<div class="rs">사유: ${esc(rr(l.id).reason)}</div>` : ''}${warns(l).map(w => `<div class="wtxt">${esc(w)}</div>`).join('')}`, `<button class="btn s" data-lvno="${l.id}">반려</button><button class="btn s pr" data-lvok="${l.id}">승인</button>`)).join('')
    + qCancel.map(l => qCard('취소 요청', 'warn', l.user_id, l.type, `${lvRange(l)} · 승인됐던 휴가`, `${rr(l.id).cancel_reason ? `<div class="rs">취소 사유: ${esc(rr(l.id).cancel_reason)}</div>` : ''}`, `<button class="btn s" data-lvcno="${l.id}">취소 반려</button><button class="btn s pr" data-lvcok="${l.id}">취소 승인</button>`)).join('')
    + qOt.map(o => { const c = otCalc(o.work_date, o.start_hour, o.end_hour); return qCard('야근·특근', 'ot', o.user_id, null, `${fmtW(o.work_date)} ${o.start_hour}시~${o.end_hour <= o.start_hour ? '다음 날 ' : ''}${o.end_hour}시`, `<div class="rs">${esc(otLabel(c))} → 대체휴가 <b>${num(o.comp_days ?? c.days)}일</b></div>${o.note ? `<div class="rs">${esc(o.note)}</div>` : ''}`, `<button class="btn s" data-otno="${o.id}">반려</button><button class="btn s pr" data-otok="${o.id}">승인</button>`); }).join('');
  const autoSw = `<label class="autosw" title="켜면 팀원·파트장의 새 휴가 신청이 바로 승인돼요. 취소 요청과 야근·특근은 지금처럼 승인해요."><input type="checkbox" class="tg" id="autoLv" ${feat('autoLeave') ? 'checked' : ''}><span>휴가 자동 승인</span></label>`;
  const strip = isManager() ? (qN ? `<div class="panel qpanel"><div class="ph"><h2>승인 기다리는 신청</h2><span class="pill bad">${qN}건</span><span class="m">관리자·팀장만 보여요</span>${isOwner() ? autoSw : ''}</div><div class="qrow">${apprBody}</div></div>` : `<div class="panel qpanel slim"><div class="ph"><h2>승인 기다리는 신청</h2><span class="m">없어요</span>${isOwner() ? autoSw : ''}</div></div>`) : '';
  // 팀장 전용: 팀원별 남은 휴가와 쓴 날짜 (사유·대체휴가는 서버에서도 팀장만 읽어요)
  const teamUse = isManager() ? (() => {
    /* 12/23 LUX "쉬게하기 누르면 과거 휴가 내역이 모두 안보이는데": 쉬는 사람도 그해 휴가 기록이 있으면 "쉬는 중"으로 함께 보여요 */
    const ppl = [...people(), ...D.members.filter(m => m.active === false).sort((a, b) => a.name.localeCompare(b.name, 'ko'))]; // 12/23 LUX: 비활성도 늘 보여요(흐리게)
    const row = p => { const u = p.user_id, bb = balance(u, Y);
      const used = D.leaves.filter(l => l.user_id === u && yrOf(l.from_date) === Y && l.status !== 'no' && l.status !== 'cancelled').sort((a, b) => b.from_date.localeCompare(a.from_date));
      const last = used.filter(l => USED(l) && LTx(l.type).v > 0 && l.from_date <= td)[0];
      const wait = used.filter(l => l.status === 'wait').reduce((s2, l) => s2 + leaveDays(l), 0);
      const low = bb.aLeft <= 2;
      return `<details class="tlv${p.active === false ? ' moff' : ''}"><summary><span class="tn">${pchip(u, p.name)}${p.active === false ? ` <span class="pill">비활성 · ${offLab(p)}</span>` : ''}</span>
        <span class="tc"><b class="${low ? 'bad-t' : ''}">${num(bb.aLeft)}</b><span class="note">/${num(bb.total)}</span></span>
        <span class="tc"><b>${num(bb.sLeft)}</b><span class="note">/${num(bb.sAllow)}</span></span>
        <span class="tc"><b>${num(bb.cLeft)}</b></span>
        <span class="tc">${wait ? `<span class="pill info">${num(wait)}일</span>` : '<span class="note">-</span>'}</span>
        <span class="tc"><b>${num(bb.all)}</b><span class="note">일</span></span>
        <span class="tl note">${last ? `${esc(lvRange(last))} ${esc(LTx(last.type).n)}` : '아직 없어요'}</span></summary>
        <div class="tlb">${used.length ? used.map(l => `<div class="tlr"><span class="dt2">${lvRange(l)}</span>${lvTag(l.type, 1)}<span class="note">${num(leaveDays(l))}일</span>${lvPill(l.status)}<span class="note tlrs">${esc(rr(l.id).reason || '')}</span></div>`).join('') : `<p class="note">${Y}년에 쓴 휴가가 없어요.</p>`}</div></details>`; };
    return `<div class="panel tlvp"><div class="ph"><h2>팀원 휴가 사용내역 · ${Y}년</h2><span class="m">관리자·팀장만 보여요 · 이름을 누르면 쓴 날짜가 펼쳐져요</span></div>
      <div class="tlv th"><div class="tsum"><span class="tn">팀원</span><span class="tc">연차 남음</span><span class="tc">여름 남음</span><span class="tc">대체 남음</span><span class="tc">승인 대기</span><span class="tc">총 남음</span><span class="tl">최근 사용</span></div></div>
      ${ppl.map(row).join('') || '<p class="note">팀원이 없어요.</p>'}</div>`; })() : '';
  const ngCard = fold('ng', '놀금', ngBody, ng ? (() => { const m = D.leaves.filter(l => l.user_id === S.me && l.type === 'fri' && LIVE(l) && l.from_date >= td).sort((a, b) => a.from_date.localeCompare(b.from_date))[0]; return `<span class="sx">${m ? '내 다음 놀금 ' + esc(fmtW(m.from_date)) : '이번 묶음 신청 가능'}</span>`; })() : '');
  // 오른쪽 카드: '내 휴가'는 맨 위 고정, 나머지는 끌어서 순서를 바꿀 수 있어요 (이 브라우저에 저장)
  const movable = { req: () => fold('req', '휴가 신청', reqBody), ot: () => fold('ot', '야근·특근 신청', otBody),
    mine: () => fold('mine', `내 휴가 신청 · ${Y}년`, mineBody, upLv.length ? `<span class="sx">${upLv.slice(0, 2).map(l => esc(lvShort(l))).join(' · ')}${upLv.length > 2 ? ` 외 ${upLv.length - 2}건` : ''}</span>` : ''),
    myot: () => fold('myot', `내 야근·특근 · ${Y}년`, myOtBody, myOt.filter(o => o.status === 'wait').length ? `<span class="pill info">대기 ${myOt.filter(o => o.status === 'wait').length}</span>` : '', true) };
  const order = lvOrder().filter(k => movable[k]); Object.keys(movable).forEach(k => { if (!order.includes(k)) order.push(k); });
  return `${strip}${teamUse}<div class="grid gside"><div class="grid"><div class="panel">${calHead('lvM', ym)}
    ${monthCal(ym, leaveItems(), isLeader())}
    <p class="note">흐린 막대는 승인 대기예요. ${isManager() ? '팀원에게는 다른 사람 휴가가 이름과 날짜로만 보여요.' : '다른 사람 휴가는 이름과 날짜만 보여요.'} 사유는 본인과 관리자·팀장만 봐요.</p></div>
    ${ngCard}</div>
  <div class="grid lvside">
    ${fold('bal', `내 휴가 · ${Y}년`, balBody, `<span class="sx">${num(b.all)}일 남음${nextLv ? ` · 다음 ${esc(lvShort(nextLv))}` : ''}</span>`)}
    ${order.map(k => `<div class="mvc" data-mv="${k}"><span class="mvh" draggable="true" title="끌어서 순서 바꾸기">⠿</span>${movable[k]()}</div>`).join('')}
  </div></div>`;
};

/* ================= 공지·회의록 ================= */
VIEWS.notice = () => {
  const min = S.ntab === 'minutes', NMAX = 10;
  const mp = S.mpart && canSeeSp(S.mpart) ? S.mpart : myPart();
  const all = D.notices.filter(n => n.kind === S.ntab && (!min || !multiPart() || (n.space || firstSp()) === mp));
  const l = all.slice().sort((a, b) => min ? String(b.meet_date || b.created_at).localeCompare(String(a.meet_date || a.created_at)) : (b.must ? 1 : 0) - (a.must ? 1 : 0) || b.created_at.localeCompare(a.created_at));
  const nCount = D.notices.filter(n => n.kind === 'notice').length;
  const readers = id => D.notice_reads.filter(r => r.notice_id === id).map(r => r.user_id);
  const ed = S.nedit ? D.notices.find(n => n.id === S.nedit) : null;
  const att = S.natt || [];
  const notCard = n => { const rd = readers(n.id), mine = rd.includes(S.me);
    return `<article class="nt"><div class="h">${n.must ? '<span class="must">필독</span>' : ''}<b>${esc(n.title)}</b><span class="note">${esc(M(n.author).name)} · ${fmtD(n.created_at)}</span><span class="nact"><button class="btn gh s" data-nedit="${n.id}">수정</button><button class="btn gh s" data-ndel="${n.id}">삭제</button></span></div>
    <div class="body">${esc(n.body)}</div>
    <div class="srow"><span class="note">확인 ${rd.length}/${people().length}명 ${rd.length ? '· ' + rd.map(i => esc(M(i).name)).join(', ') : ''}</span>${mine ? '<span class="pill ok">확인했어요</span>' : `<button class="btn s pr" data-nread="${n.id}">확인했어요</button>`}</div></article>`; };
  const minRow = n => `<details class="mrow"><summary><span class="mt">${esc(n.title)}</span><span class="note">${fmt(n.meet_date || n.created_at.slice(0, 10))} · ${esc(M(n.author).name)}</span></summary>
    <div class="mbody">${n.attendees ? (() => { const nm = n.attendees.split(/[,\s·]+/).filter(Boolean), ids = people().filter(p => nm.includes(p.name)).map(p => p.user_id), rest = nm.filter(x => !people().some(p => p.name === x)); return `<div class="matt"><span class="note">참석자</span>${whoChips(ids, 'mrow', false)}${rest.length ? `<span class="note">${esc(rest.join(', '))}</span>` : ''}</div>`; })() : ''}<div class="body">${esc(n.body)}</div>
    ${n.decisions ? `<div class="lvq"><b>결정·할 일</b><div class="body" style="margin:4px 0 0">${esc(n.decisions)}</div><div class="mact" style="margin-top:8px"><button class="btn s so" data-mtask="${n.id}">할 일을 업무로 만들기</button></div></div>` : ''}
    <div class="mact" style="margin-top:8px"><button class="btn gh s" data-nedit="${n.id}">수정</button><button class="btn gh s" data-ndel="${n.id}">삭제</button></div></div></details>`;
  const full = !min && !ed && nCount >= NMAX;
  const dock = `<form class="panel nform" id="ntForm"><div class="ph"><h2>${ed ? (min ? '회의록 수정' : '공지 수정') : (min ? '회의록 쓰기' : '공지 쓰기')}</h2>${min ? '' : `<span class="m">${nCount}/${NMAX}</span>`}</div>
    ${full ? `<p class="note">공지는 최대 ${NMAX}개까지 올릴 수 있어요. 오래된 공지를 지운 뒤 써 주세요.</p>` : `
    <label class="l" for="nT">제목</label><input class="f" id="nT" required placeholder="${min ? '예: 주간 디자인 회의' : '예: 1월 배너 마감 일정'}" value="${esc(ed ? ed.title : '')}">
    ${min ? `<label class="l" for="nD">회의 날짜</label><input class="f" type="date" id="nD" value="${esc(ed ? ed.meet_date || '' : today())}">
    <label class="l">참석자</label>${whoChips(att, 'natt', true)}${pickerHtml('natt', att)}` : ''}
    <label class="l" for="nB">내용</label><textarea class="f" id="nB" rows="4" placeholder="${min ? '회의에서 나눈 이야기' : '팀원에게 알릴 내용'}">${esc(ed ? ed.body || '' : '')}</textarea>
    ${min ? `<label class="l" for="nX">결정·할 일</label><textarea class="f" id="nX" rows="3" placeholder="한 줄에 하나씩">${esc(ed ? ed.decisions || '' : '')}</textarea>` : `<label class="note" style="display:flex;gap:6px;align-items:center;margin-top:10px"><input type="checkbox" id="nM" ${ed && ed.must ? 'checked' : ''}> 필독 공지 (모두에게 알림)</label>`}
    <div class="mact">${ed ? '<button type="button" class="btn" data-a="nedx">수정 그만</button>' : ''}<button class="btn pr">${ed ? '저장' : (min ? '기록하기' : '올리기')}</button></div>`}</form>`;
  return `<div class="fbar"><button class="fc" data-nt="notice" aria-pressed="${!min}">공지</button><button class="fc" data-nt="minutes" aria-pressed="${min}">회의록</button>${min && multiPart() && visSpaces().length > 1 ? `<select class="f" id="mpartSel" aria-label="회의록 파트" style="width:auto;height:32px;margin-left:8px">${visSpaces().map(x => `<option value="${esc(x.id)}"${x.id === mp ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : min && multiPart() ? `<span class="pill" style="margin-left:8px">${esc(spName(mp))}</span>` : ''}<span class="note" style="margin-left:auto">팀원 누구나 쓰고 고치고 지울 수 있어요</span></div>
  <div class="grid gside"><div class="nwrap">${min ? (l.length ? `<div class="panel mlist">${l.map(minRow).join('')}</div>` : '<div class="empty">회의록이 없어요.</div>') : (l.map(notCard).join('') || '<div class="empty">공지가 없어요.</div>')}</div>
  ${dock}</div>`;
};

/* ================= 자료실 ================= */
/* 팀 채팅 (12/22 LUX): 왼쪽 메뉴 '팀 채팅' 영역(접었다 펼치기). 대화방은 누구나 만들고, 만든 사람이 방 관리자예요.
   방 관리자가 초대한 사람만 그 방이 보이고 채팅할 수 있어요(서버 권한 chat_rooms·team_msgs). 앱 관리자도 초대받지 않으면 안 보여요.
   방 관리자: 이름·초대 바꾸기, 방 지우기(메시지도 지워짐), 아무 메시지 지우기. 초대된 사람: 내 메시지 지우기, 방 나가기.
   @이름을 쓰면 그 방 사람에게 알림함으로 알려요. 평가 자료는 여기 오지 않아요. */
const MSG_MAX = 2000;
const EMOJI = {
  '표정': '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 😉 😊 😇 🥰 😍 🤩 😘 😋 😛 😜 🤪 😝 🤗 🤭 🫢 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 🫥 😏 😒 🙄 😬 😮‍💨 😌 😔 😪 😴 😷 🤒 🥵 🥶 🥴 😵 🤯 🥳 😎 🤓 🧐 😕 🫤 😟 🙁 😮 😯 😲 😳 🥺 🥹 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 💀 🤡 👻 👽 🤖 💩'.split(' '),
  '손·사람': '👍 👎 👏 🙌 🫶 👐 🤲 🙏 🤝 💪 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ ✋ 🤚 🖐️ 🖖 👋 ✍️ 💅 🙋 🙆 🙅 🤷 🤦 🙇 💁 🏃 🚶 🧑‍💻 🧑‍🎨 👀 👁️ 🧠'.split(' '),
  '하트': '❤️ 🧡 💛 💚 💙 💜 🤎 🖤 🤍 🩷 🩵 💕 💞 💓 💗 💖 💘 💝 💟 ❣️ 💔 ❤️‍🔥 ❤️‍🩹 💋 💯 💢 💥 💫 💦 💨 💬 💭 💤'.split(' '),
  '축하·사물': '🎉 🎊 🥳 🎁 🎈 🎂 🏆 🥇 🏅 🎯 ✨ ⭐ 🌟 🔥 ⚡ 🌈 ☀️ 🌙 ☁️ ❄️ ☔ 📌 📎 ✏️ 🖌️ 🎨 🖼️ 💻 🖥️ 📱 ⌨️ 🖱️ 📷 📅 📆 ⏰ ⏳ 📝 📄 📁 📊 📈 📉 🔍 🔑 🔒 💡 📢 📣 🔔 💰 ☕ 🍵 🧋 🍺 🍻 🥂 🍕 🍔 🍟 🍗 🍜 🍣 🍰 🍩 🍪 🍫 🍎 🍓'.split(' '),
  '동물': '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🐤 🦆 🦉 🐺 🐴 🦄 🐝 🦋 🐌 🐢 🐍 🐙 🐬 🐳 🐟 🦀 🌸 🌷 🌹 🌻 🌼 🍀 🌿 🌵 🌳'.split(' '),
  '기호': '✅ ☑️ ✔️ ❌ ❎ ⭕ ❗ ❓ ‼️ ⁉️ ⚠️ 🚫 ⛔ 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🔺 🔻 ➡️ ⬅️ ⬆️ ⬇️ 🔄 🔁 ➕ ➖ ✖️ 🆗 🆕 🆙 🔝 🆘 ℹ️ 🔟 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣'.split(' ') };
const EMOJI_T = Object.keys(EMOJI);
const emGrid = k => EMOJI[k].map(x => `<button type="button" class="emb" data-emo="${x}" aria-label="${x}">${x}</button>`).join('');
/* @부르기: 입력칸에서 @(또는 ＠) 뒤 글자로 그 방 사람을 찾아 띄워요. 화면 전체를 다시 그리지 않고 상자만 바꿔요. */
function mentState(ta) { const pre = ta.value.slice(0, ta.selectionStart), m = pre.match(/(^|\s)[@＠]([^\s@＠]{0,12})$/); if (!m) return null; const r = curRoom(); if (!r) return null; const q = m[2]; const l = roomPeople(r).filter(u => u !== S.me).map(u => M(u)).filter(p => p && p.name && (!q || p.name.includes(q))); return { q, start: pre.length - q.length - 1, l }; }
function mentShow(ta) { const box = document.getElementById('mentBox'); if (!box) return; const st = mentState(ta); if (!st || !st.l.length) { box.hidden = true; S.ment = null; return; } S.ment = st; S.mentI = Math.min(S.mentI || 0, st.l.length - 1);
  box.innerHTML = `<div class="note" style="margin-bottom:6px">이 방 사람 부르기</div><div class="pkgrid">${st.l.map((p, i) => `<button type="button" class="pkc" data-ment="${esc(p.name)}" aria-pressed="${i === S.mentI}">${av(p.user_id, 's')}<span class="wn">${esc(p.name)}</span></button>`).join('')}</div>`; box.hidden = false; }
function mentPick(name) { const ta = document.getElementById('msgT'), st = S.ment; if (!ta || !st) return; const a = ta.value.slice(0, st.start), b = ta.value.slice(ta.selectionStart); ta.value = a + '@' + name + ' ' + b; const c = (a + '@' + name + ' ').length; ta.focus(); ta.setSelectionRange(c, c); S.ment = null; S.mentI = 0; const box = document.getElementById('mentBox'); if (box) box.hidden = true; }
function insAt(ta, t) { const s0 = ta.selectionStart ?? ta.value.length, e0 = ta.selectionEnd ?? s0; ta.value = ta.value.slice(0, s0) + t + ta.value.slice(e0); const c = s0 + t.length; ta.focus(); ta.setSelectionRange(c, c); }
const linkify = t => esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
const rooms = () => (D.chat_rooms || []).filter(r => r.created_by === S.me || (r.members || []).includes(S.me)).sort((a, b) => (a.sort || 0) - (b.sort || 0) || String(a.created_at).localeCompare(String(b.created_at)));
const curRoom = () => { const l = rooms(); return l.find(r => r.id === S.room) || l[0] || null; };
/* 업무 카드: 업무 표에서 지금 값을 읽어 보여요 (업무명·담당·마감·단계). 평가 자료는 담지 않아요 */
const mtCard = id => { const t = T(id); if (!t) return '<div class="mtc gone">지워졌거나 볼 수 없는 업무예요</div>';
  const who = t.assignees || [];
  return `<button type="button" class="mtc" data-open="${t.id}" title="업무 상세 열기"><span class="mtt">${tag(t.dept)}<b>${esc(t.title)}</b>${clip(t)}</span><span class="mtm2">${stChip(t.stage)}${who.length ? (who.length === 1 ? pchip(who[0]) : avs(who)) : '<span class="pill bad">미배정</span>'}${dateChip(t)}</span></button>`; };
function mtPick() {
  const q = (S.mtq || '').trim().toLowerCase(), all = D.tasks.filter(t => canSeeSp(tSp(t))).filter(t => !q || (t.title + ' ' + dName(t.dept) + ' ' + (t.assignees || []).map(i => M(i).name).join(' ')).toLowerCase().includes(q));
  const l = all.sort((a, b) => (OPEN(b.stage) - OPEN(a.stage)) || String(b.created_at || '').localeCompare(String(a.created_at || ''))).slice(0, 30);
  return `<div class="picker pop mtpop" role="dialog" aria-label="업무 불러오기"><input class="f" id="mtq" placeholder="업무 이름·부서·담당자로 찾기" value="${esc(S.mtq || '')}" autocomplete="off">
    <div class="mtl">${l.map(t => `<button type="button" class="mtli" data-mtpick="${t.id}">${stChip(t.stage)}<span class="mtn">${esc(t.title)}${clip(t)}</span><span class="note">${esc(dName(t.dept))}</span></button>`).join('') || '<p class="note">찾는 업무가 없어요.</p>'}</div>
    <div class="mact" style="margin-top:8px"><button type="button" class="btn s" data-a="mtclose">닫기</button></div></div>`;
}
const roomPeople = r => uniq([r.created_by, ...(r.members || [])]);
const roomNew = id => { const sd = dotSeen(), since = sd['room:' + id] || sd.msg || ''; return (D.team_msgs || []).some(m => m.room_id === id && m.author !== S.me && (m.created_at || '') > since); };
const car = o => `<svg class="i car${o ? ' o' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;
function roomEdit(r) { if (!r || r.created_by !== S.me) return; S.modal = { k: 'room', id: r.id, name: r.name, mem: (r.members || []).filter(u => u !== S.me) }; render(); setTimeout(() => { const i = document.getElementById('rmN'); if (i) { i.focus(); i.select(); } }, 0); }
function chatNav() {
  const open = S.chatOpen !== false;
  return `<div class="sec sp csec"><button class="ctog" data-a="chattog" aria-expanded="${open}">${car(open)}팀 채팅</button><button class="tbtn" data-a="roomnew" title="대화방 만들기" aria-label="대화방 만들기">${ic('plus')}</button></div>
  ${open ? rooms().map(r => `<div class="trow"><button class="nav croom" data-room="${r.id}" aria-current="${S.view === 'msg' && curRoom() && curRoom().id === r.id}"${r.created_by === S.me ? ' title="두 번 누르면 이름 바꾸기"' : ''}>${emo('chat')}<span class="tn">${esc(r.name)}</span>${dot(roomNew(r.id))}</button>${r.created_by === S.me ? `<button class="tbtn" data-roomed="${r.id}" title="이름 바꾸기·초대" aria-label="${esc(r.name)} 이름 바꾸기·초대">…</button>` : ''}</div>`).join('') || '<p class="note cempty">대화방이 없어요. + 로 만들어요.</p>' : ''}`;
}
VIEWS.msg = () => {
  const r = curRoom();
  if (!r) return `<div class="panel"><div class="empty">아직 들어간 대화방이 없어요. 대화방을 만들고 함께 이야기할 사람을 초대해 보세요.<div class="mact" style="justify-content:center;margin-top:12px"><button class="btn pr" data-a="roomnew">대화방 만들기</button></div></div></div>`;
  const adm = r.created_by === S.me;
  const all = (D.team_msgs || []).filter(m => m.room_id === r.id).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
  const lim = S.msgMore || 150, l = all.slice(-lim);
  let last = '', prevA = '', prevT = 0;
  const rows = l.map(m => { const dd = ds(new Date(m.created_at)), mine = m.author === S.me, t = +new Date(m.created_at);
    const sep = dd !== last ? `<div class="msep"><span>${fmtW(dd)}${dd === today() ? ' · 오늘' : ''}</span></div>` : '';
    const cont = !sep && prevA === m.author && t - prevT < 5 * 60000; last = dd; prevA = m.author; prevT = t;
    const h = new Date(m.created_at), tm = `${h.getHours() < 12 ? '오전' : '오후'} ${h.getHours() % 12 || 12}:${pad(h.getMinutes())}`;
    const body = (m.task_id ? mtCard(m.task_id) : '') + (m.body ? `<div>${linkify(m.body).replace(/@([^\s@<]{1,12})/g, (x, n) => people().some(p => p.name === n) ? `<b class="mmen">@${n}</b>` : x)}</div>` : '');
    return `${sep}<div class="msg${mine ? ' me' : ''}${cont ? ' cont' : ''}">${mine || cont ? '' : `<div class="mhd">${pchip(m.author)}</div>`}<div class="mrow"><div class="mbub">${body}</div><span class="mtm">${tm}</span>${mine || adm ? `<button class="x mdel" data-msgdel="${m.id}" aria-label="메시지 지우기" title="지우기">${ic('x')}</button>` : ''}</div></div>`; }).join('');
  const ppl = roomPeople(r);
  return `<div class="panel mchat"><div class="ph mhead"><h2>${esc(r.name)}</h2><span class="davs" title="${esc(ppl.map(u => M(u).name).join(', '))}">${ppl.slice(0, 8).map(u => av(u)).join('')}</span><span class="m">${ppl.length}명 · 방 관리자 ${esc(M(r.created_by).name)}</span>
      <span class="a">${adm ? `<button class="btn s so" data-a="roomedit">이름·초대 바꾸기</button><button class="btn s gh dgt" data-a="roomdel">방 지우기</button>` : `<button class="btn s gh" data-a="roomleave">나가기</button>`}</span></div>
    <div class="mlist" id="mlist">${all.length > lim ? `<div class="mmore"><button class="btn s gh" data-a="msgmore">이전 메시지 더 보기</button></div>` : ''}${rows || '<div class="empty">아직 메시지가 없어요. 첫 메시지를 남겨 보세요.</div>'}</div>
    ${S.msgTask && T(S.msgTask) ? `<div class="mtatt"><span class="note">보낼 업무</span>${mtCard(S.msgTask)}<button type="button" class="x" data-a="mtclear" aria-label="업무 빼기">${ic('x')}</button></div>` : ''}
    <form id="msgForm" class="mcomp"><span class="pkin"><button type="button" class="btn so mtbtn" data-a="mtopen" aria-expanded="${!!S.mtOpen}" title="업무를 골라 카드로 보내요">${ic('list')}업무 불러오기</button>${S.mtOpen ? mtPick() : ''}</span><span class="pkin mtin"><textarea id="msgT" rows="1" maxlength="${MSG_MAX}" placeholder="메시지 입력 · Enter 보내기, Shift+Enter 줄바꿈 · @이름으로 부르기" autocomplete="off"></textarea><div class="picker pop mentbox" id="mentBox" hidden></div></span><span class="pkin"><button type="button" class="btn so embtn" data-a="emopen" title="표정 이모티콘" aria-label="표정 이모티콘 넣기">😊</button><div class="picker pop embox" id="emBox" hidden><div class="emtabs" role="tablist">${EMOJI_T.map((k, i) => `<button type="button" class="emt" data-emt="${esc(k)}" aria-selected="${i === 0}">${EMOJI[k][0]} ${esc(k)}</button>`).join('')}</div><div class="emgrid" id="emGrid">${emGrid(EMOJI_T[0])}</div></div></span><button class="btn pr">보내기</button></form></div>`;
};
VIEWS.assets = () => {
  if (S.acat !== '전체' && !acats().includes(S.acat)) S.acat = '전체';
  const cs = acats(), ci = c => { const i = cs.indexOf(c); return i < 0 ? 999 : i; };
  const l = D.assets.filter(a => S.acat === '전체' || a.cat === S.acat).sort((a, b) => ci(a.cat) - ci(b.cat) || aPos(a) - aPos(b) || a.title.localeCompare(b.title, 'ko'));
  const canMv = isOwner() && S.acat !== '전체';
  return `<div class="banner">브랜드 가이드, 로고, 폰트, 템플릿 같은 자주 쓰는 자료의 위치를 모아 둬요. 파일은 원래 있던 드라이브·피그마·사내 서버에 두고 링크만 걸어요.</div>
  <div class="fbar">${['전체', ...acats()].map(c => `<button class="fc" data-ac="${esc(c)}" aria-pressed="${S.acat === c}">${esc(c)}</button>`).join('')}${isOwner() ? `<button class="btn s gh" data-a="acedit" style="margin-left:auto">${ic('gear')}분류 편집</button>` : ''}</div>
  <div class="grid gside"><div class="asset">${l.map(a => `<div class="ac click" data-aopen="${a.id}"${canMv ? ` draggable="true" data-rd="a|${a.id}"` : ''} role="button" tabindex="0" aria-label="${esc(a.title)} 상세보기"><span class="pill p" style="align-self:flex-start">${esc(a.cat)}</span><b class="act">${esc(a.title)}</b>${a.note ? `<span class="note acn">${esc(a.note)}</span>` : ''}<span class="note">${esc(M(a.created_by).name)} · ${ago(a.created_at)}</span>${isLeader() || a.created_by === S.me ? `<button class="x" data-adel="${a.id}" aria-label="지우기">${ic('x')}</button>` : ''}</div>`).join('') || '<div class="empty">자료가 없어요.</div>'}</div>
  <form class="panel" id="asForm"><div class="ph"><h2>자료 추가</h2></div>
    <label class="l" for="aC">분류</label><select class="f" id="aC">${acats().map(c => `<option>${esc(c)}</option>`).join('')}</select>
    <label class="l" for="aT">이름</label><input class="f" id="aT" required placeholder="예: EBSi 로고 세트">
    <label class="l" for="aU">링크 또는 사내 경로</label><input class="f" id="aU" placeholder="https:// 또는 \\\\서버\\폴더">
    <label class="l" for="aN">메모</label><textarea class="f" id="aN" rows="5" placeholder="언제 쓰는지, 주의할 점, 계정 안내 등 여러 줄로 적어도 돼요"></textarea>
    <div class="mact"><button class="btn pr">추가하기</button></div></form></div>`;
};

/* ================= 팀 설정 ================= */
function partPanel() {
  const pv = partShared(), tr = dTree();
  return `<div class="panel"><div class="ph"><h2>파트</h2><span class="m">관리자만 보고 바꿔요</span></div>
    <label class="l">보기 방식</label>
    <div class="feat pvw"><label><input type="radio" name="pview" value="shared" ${pv ? 'checked' : ''}> 파트 서로 보기</label><label><input type="radio" name="pview" value="own" ${pv ? '' : 'checked'}> 파트 각자 보기</label></div>
    <ul class="tsdesc">
      <li><b>서로 보기</b> 다른 파트 업무·휴가도 볼 수 있어요. 파트장 이상은 다른 파트 업무도 고칠 수 있고, 팀원은 보기만 해요.</li>
      <li><b>각자 보기</b> 파트장·팀원에게는 자기 파트만 보여요. 관리자·팀장은 언제나 모든 파트를 봐요.</li>
      <li><b>담당자 고르기</b> 업무 담당자는 그 업무가 있는 파트 사람 중에서 골라요.</li>
      <li><b>회의록</b> 파트마다 따로 써요. 공지는 팀 전체에 하나예요.</li>
      <li><b>팀 채팅</b> 대화방을 만들 때 "디자인1파트 모두"처럼 파트 사람을 한 번에 초대할 수 있어요.</li>
    </ul>
    <label class="l">파트별 요청 부서</label>
    <ul class="tsdesc">
      <li><b>사이트 고르기</b> 파트가 주로 받는 사이트를 눌러 골라요. 아무것도 안 고르면 모든 사이트가 나와요.</li>
      <li><b>편집</b> 누르면 이 칸 안에서 바로 사이트 추가, 이름·색, 하위 부서, 담당자·업무 대체자를 고쳐요. X는 이 파트에서만 빼요.</li>
      <li><b>업무 지원</b> 다른 파트 일을 할 때는 요청 부서 목록 아래 "다른 파트 부서"에서 골라요.</li>
    </ul>
    ${spaces().map(x => { const ed = S.modal && S.modal.k === 'depts' && S.modal.part === x.id, ps = partSites(x.id) || [], n = partPeople(x.id).length, mine = ps.length ? tr.filter(t => ps.includes(t.n)) : tr; return `<div class="prow"><div class="prh"><b>${esc(x.name)}</b><span class="note">${n}명${ps.length ? ` · 사이트 ${ps.length}개` : ' · 모든 사이트'}</span>${ed ? '' : `<button type="button" class="btn s so" data-a="deptedit" data-dpart="${esc(x.id)}" style="margin-left:auto">편집</button>`}</div>${ed ? `<div class="pedit">${deptCompact(S.modal)}</div>` : `<div class="pchips">${tr.map(t => `<button type="button" class="fc" data-psite="${esc(x.id + '|' + t.n)}" aria-pressed="${ps.includes(t.n)}">${esc(t.n)}</button>`).join('')}</div>
      <div class="dsum" style="margin-top:8px"><div class="dsumr dsumh note"><span></span><span>사이트</span><span>하위 부서</span><span>담당자</span><span>업무 대체자</span></div>${mine.map(s0 => { const xi = dInfo(s0.n); return `<div class="dsumr" draggable="true" data-rd="d|${esc(s0.n)}" title="끌어서 순서 바꾸기"><span class="dgrip" aria-hidden="true">⋮⋮</span><span>${tag(s0.n)}</span><span>${s0.subs.length ? `<span class="dsubs">${s0.subs.map(b => esc(b)).join(' · ')}</span>` : '<span class="note">-</span>'}</span><span>${dAvs(dOwners(xi))}</span><span>${dAvs(dBacks(xi))}</span></div>`; }).join('') || '<p class="note">사이트가 없어요.</p>'}</div>`}</div>`; }).join('')}
  </div>`;
}
VIEWS.team = () => {
  const st = setting(), hol = Object.entries(st.holidays || {}).filter(([d, n]) => KR_HOL[d] !== n).sort().map(([d, n]) => d + ' ' + n).join('\n');
  const own = isOwner();
  return `${own ? `<div class="panel"><div class="ph"><h2>팀원 <span class="hcnt s">${D.members.length}명</span></h2><span class="m">관리자만 보고 바꿔요</span><button type="button" class="btn s pr a" data-a="invnew">${ic('plus')}팀원 초대</button></div>
    <div class="scroll"><table class="rtbl"><thead><tr><th>이름</th><th>이메일</th><th>역할</th>${multiPart() ? '<th>파트</th>' : ''}<th>입사일</th><th>연차</th><th>여름휴가</th><th>색</th><th>상태</th></tr></thead><tbody>
    ${[...D.members].sort(byRank).map(m => `<tr data-mrow="${esc(m.user_id)}"${m.active === false ? ' class="moff"' : ''}><td><span class="mname">${av(m.user_id)}<input value="${esc(m.name)}" data-mf="name" aria-label="이름">${m.active === false ? `<span class="pill">비활성 · ${offLab(m)}${m.left_at ? ' ' + esc(m.left_at) : ''}</span>` : ''}</span></td><td>${invCell(m)}</td><td>${m.user_id === S.ownerId ? '<span class="pill p">관리자</span>' : `<select data-mf="role" aria-label="권한">${opts(ROLE_OPTS, m.role)}</select>`}</td>${multiPart() ? `<td><select data-mf="part" aria-label="소속 파트">${spaces().map(x => `<option value="${esc(x.id)}"${x.id === partOf(m.user_id) ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></td>` : ''}<td><input type="date" value="${esc(m.hired || '')}" data-mf="hired" aria-label="입사일" style="width:140px"></td><td><input type="number" step=".5" min="0" value="${esc(m.annual ?? 12)}" data-mf="annual" aria-label="연차 일수" style="width:70px"></td><td><input type="number" step=".5" min="0" value="${m.summer != null ? esc(m.summer) : ''}" placeholder="자동 ${summerAuto(m, curYr())}" data-mf="summer" aria-label="여름휴가 일수" style="width:80px"></td><td><span class="swp"><button type="button" class="swb cur" style="--sw:${esc(m.color || '#7C5CFA')}" data-swopen="${esc(m.user_id)}" aria-label="색 고르기" aria-expanded="${S.swOpen === m.user_id}"></button>${S.swOpen === m.user_id ? `<span class="swpop" role="group" aria-label="색 고르기">${COLORS.map(c => `<button type="button" class="swb${c === m.color ? ' on' : ''}" style="--sw:${c}" data-mcol="${esc(m.user_id)}|${c}" aria-label="색 ${c}" aria-pressed="${c === m.color}"></button>`).join('')}</span>` : ''}</span></td><td>${m.user_id === S.me ? '<span class="note">나</span>' : `<span class="mst"><button class="btn s ${m.active === false ? 'so' : ''}" data-mact="${esc(m.user_id)}">${m.active === false ? '다시 켜기' : '쉬게 하기'}</button><button class="btn s gh dgt" data-mdel="${esc(m.user_id)}"${m.left_at ? ' disabled title="이미 내보낸 팀원이에요"' : ''}>내보내기</button></span>`}</td></tr>`).join('')}</tbody></table></div>
    <ul class="tsdesc">
      <li><b>역할</b> 할 수 있는 일을 정해요. 아래 "권한 요약"에 정리돼 있어요.</li>
      ${multiPart() ? '<li><b>파트</b> 이 사람이 속한 파트예요. 그 파트 업무에 담당자로 나와요.</li>' : ''}
      <li><b>입사일</b> 여름휴가 일수를 자동으로 정할 때 써요.</li>
      <li><b>연차·여름휴가</b> 1년 동안 쓸 수 있는 휴가 일수예요.</li>
      <li><b>색</b> 달력과 이름 아이콘에 쓰는 그 사람 색이에요.</li>
      <li><b>쉬게 하기</b> 잠시 보드를 못 쓰게 해요. 휴가·업무 기록은 그대로 남고 흐리게 보여요.</li>
      <li><b>내보내기</b> 팀을 떠난 사람으로 바꿔요. 기록은 지우지 않고 남겨요.</li>
      <li><b>다시 켜기</b> 쉬던 사람이나 내보낸 사람을 다시 쓰게 해요.</li>
    </ul>
    <p class="note">총 휴가 = 연차 + 여름휴가 + 대체휴가(야근·특근으로 받은 것 중 남은 일수). 여름휴가는 비워 두면 입사일로 정해져요: 입사한 해 1~4월 입사 4일, 5~7월 2일, 8월 이후 0일, 그다음 해부터 4일.</p>
</div>
  ${own ? `<div class="panel"><div class="ph"><h2>메뉴 이름</h2><span class="m">왼쪽 메뉴 이름을 팀에 맞게 바꿔요 · 메뉴 옆 … 나 화면 제목을 눌러도 돼요</span><button class="btn s so a" data-a="navn">메뉴 이름 바꾸기</button></div><div class="navchips">${NAVLIST().map(k => `<span class="navchip${navN(k) !== NAVDEF[k] ? ' on' : ''}">${esc(navN(k))}${navN(k) !== NAVDEF[k] ? `<small>기본: ${esc(NAVDEF[k])}</small>` : ''}</span>`).join('')}</div></div>` : ''}
  <div class="panel"><div class="ph"><h2>팀 아이콘</h2><span class="m">팀원 누구나 바꿀 수 있어요</span></div><div class="tinote">${tIconImg(null, 'tibig')}<p class="note">팀 아이콘은 왼쪽 메뉴 맨 위 로고를 눌러 바꿔요. 고르기·올리기·지우기 모두 거기서 해요.</p><button type="button" class="btn s so" data-a="ticon">팀 아이콘 바꾸기</button></div></div>
  <div class="panel"><div class="ph"><h2>팀공간</h2><span class="m">관리자만 추가·삭제·이름 변경</span><button class="btn s so a" data-a="spedit">팀공간 편집</button></div>
    ${spaces().map(sp => `<div class="rep"><span>${esc(sp.name)}</span><b class="note">${(sp.years || []).map(o => esc(yName(o))).join(' · ')}</b></div>`).join('')}
    <p class="note">팀공간 하나가 파트 하나예요(예: 디자인1파트, 디자인2파트). 연도는 왼쪽 메뉴에서 팀공간 이름 옆 + 와 … 로 만들고 이름을 바꿔요 (관리자·팀장).</p></div>
  ${own && multiPart() ? partPanel() : ''}
  <form class="panel" id="setForm"><div class="ph"><h2>팀 정보</h2><label class="autosw" title="켜면 메뉴와 버튼에 마우스를 올렸을 때 사용법 말풍선이 떠요. 직급마다 자기에게 맞는 설명만 보여요."><input type="checkbox" class="tg" id="tipsSw" ${tipsOn() ? 'checked' : ''}><span>사용법 툴팁</span></label></div>
    <div class="sblk"><label class="l" for="sN">팀 이름</label><input class="f" id="sN" value="${esc(st.team_name)}"><p class="note">왼쪽 메뉴 맨 위와 알림에 보이는 이름이에요.</p></div>
    ${multiPart() ? `<div class="sblk"><span class="l">요청 부서·업무 칩</span><p class="note">요청 부서는 위 "파트" 칸에서 파트마다 편집해요. 업무 칩(업무 성격)과, 사이트를 모든 파트에서 완전히 지우는 건 여기서 해요.</p><button type="button" class="btn s so" data-a="deptedit">업무 칩·전체 사이트 편집</button></div>
` : `    <div class="sblk dsec"><div class="dsech"><span class="l">요청 부서</span><span class="note">업무를 맡긴 사이트·부서 목록이에요. 줄을 끌어서 순서를 바꿔요</span><button type="button" class="btn s so" data-a="deptedit">사이트·하위 부서 편집</button></div>
    <div class="dsum"><div class="dsumr dsumh note"><span></span><span>사이트</span><span>하위 부서</span><span>담당자</span><span>업무 대체자</span></div>
    ${dTree().map(s => { const x = dInfo(s.n); return `<div class="dsumr" draggable="true" data-rd="d|${esc(s.n)}" title="끌어서 순서 바꾸기"><span class="dgrip" aria-hidden="true">⋮⋮</span><span>${tag(s.n)}</span><span>${s.subs.length ? `<span class="dsubs">${s.subs.map(b => esc(b)).join(' · ')}</span>` : '<span class="note">-</span>'}</span><span>${dAvs(dOwners(x))}</span><span>${dAvs(dBacks(x))}</span></div>`; }).join('') || '<p class="note">요청 부서가 없어요.</p>'}</div></div>`}
    <div class="sblk">
    <label class="l">메뉴 보이기</label><div class="feat"><label><input type="checkbox" class="tg" id="fReq" ${feat('req') ? 'checked' : ''}> 요청 접수함</label><label><input type="checkbox" class="tg" id="fRev" ${feat('review') ? 'checked' : ''}> 시안 리뷰</label></div><p class="note">끄면 모든 사람의 왼쪽 메뉴에서 숨겨져요. 기존 기록은 그대로 남아요.</p>
    <label class="l">컨펌자</label><div class="feat"><label><input type="checkbox" class="tg" id="fConf" ${feat('confirm') ? 'checked' : ''}> 컨펌자 쓰기 (UI개선·UI신규 업무만)</label></div><p class="note">켜면 UI개선·UI신규 업무에서만 컨펌자를 고르고, 담당자보다 윗사람만 고를 수 있어요(팀원 → 팀장·파트장, 파트장 → 팀장). 팀장 본인 업무는 자동 통과예요.</p>
    <label class="l">휴가 자동 승인</label><div class="feat"><label><input type="checkbox" class="tg" id="fAuto" ${feat('autoLeave') ? 'checked' : ''}> 팀원·파트장의 새 휴가 신청을 바로 승인</label></div><p class="note">기본은 꺼짐이에요. 취소 요청과 야근·특근은 켜져 있어도 팀장이 승인해요.</p>
    <label class="l">업무 상태 색</label><div class="stc">${STAGES.map(([k, n]) => `<label class="stcl st-${k}"><input type="color" id="stc_${k}" value="${esc(stageHex(k))}" aria-label="${esc(n)} 색"><span>${esc(n)}</span></label>`).join('')}<button type="button" class="btn s gh" data-a="stcreset">기본 색으로</button></div><p class="note">업무 목록과 달력에서 단계마다 보이는 색이에요.</p>
    <label class="l" for="sH">회사 휴무일 (한 줄에 "YYYY-MM-DD 이름")</label><p class="note">2026~2027년 법정 공휴일과 대체공휴일은 이미 들어 있어요. 창립기념일 같은 회사 휴무일만 더해 주세요.</p><textarea id="sH" rows="5">${esc(hol)}</textarea></div>
    <div class="mact"><button class="btn pr">저장</button></div></form>
  <div class="panel"><div class="ph"><h2>놀금 나눠 쓰기</h2><span class="m">관리자만 보고 고쳐요 · 팀원 화면과 알림에는 나오지 않아요</span><button class="btn s so a" data-a="nggedit">편집</button></div>
    ${ngGroups().length ? ngGroups().map(g => `<div class="nggrp">${g.map(u => pchip(u)).join('')}<span class="note">· 한 회차에 ${Math.ceil(g.length / 2)}명까지</span></div>`).join('') : '<p class="note">아직 정하지 않았어요. 정하면 같은 줄 사람끼리 두 회차를 반반 나눠 쓰고, 한 회차가 차면 남은 사람은 다른 회차로 자동 배치돼요.</p>'}</div>` : ''}
  <div class="panel"><div class="ph"><h2>반복 업무</h2><span class="m">매주 같은 요일에 자동으로 업무 초안을 만들어요</span>${isLeader() && pendingRec() ? `<button class="btn s pr a" data-a="mkrec">이번 주 ${pendingRec()}건 만들기</button>` : ''}</div>
    ${D.recurring.map(r => `<div class="srow"><span><b>${esc(r.title)}</b> <span class="note">매주 ${'월화수목금'[r.weekday || 0]}요일 마감 · ${r.lead_days || 0}일 전 시작 · ${(r.assignees || []).map(i => esc(M(i).name)).join(', ') || '미배정'}${r.last_made ? ' · 마지막 ' + fmt(r.last_made) : ''}</span></span>${isLeader() ? `<span><button class="btn s gh" data-rect="${r.id}">${r.active ? '끄기' : '켜기'}</button><button class="btn s gh" data-recd="${r.id}">지우기</button></span>` : `<span class="pill">${r.active ? '켜짐' : '꺼짐'}</span>`}</div>`).join('') || '<p class="note">반복 업무가 없어요.</p>'}
    ${isLeader() ? `<form id="recForm" class="addrow"><input class="f" id="rcT" required placeholder="예: 주간 메인 배너 교체"><select class="f" id="rcW" style="flex:0 0 100px">${'월화수목금'.split('').map((d, i) => `<option value="${i}">${d}요일</option>`).join('')}</select><select class="f" id="rcP" style="flex:0 0 120px">${pOpts('', '담당 미정')}</select><input class="f" id="rcS" placeholder="하위 업무 (쉼표로 구분)"><button class="btn pr">추가</button></form>` : ''}</div>
  ${own ? `<div class="panel"><div class="ph"><h2>권한 요약</h2><span class="m">팀원2는 지금 팀원1과 같아요. 나중에 직급을 나눌 때 써요</span></div><div class="scroll"><table><thead><tr><th>할 수 있는 일</th><th>관리자</th><th>팀장</th><th>파트장</th><th>팀원1·2</th></tr></thead><tbody>
    ${[['팀 설정 · 권한 바꾸기 · 팀원 초대·삭제 · 연차 일수','O','X','X','X'],['휴가·야근 승인 · 팀원 휴가 사용내역','O','O','X','X'],['업무 배정 · 다른 사람 업무 수정 · 컨펌','O','O','O','자기 업무만'],...(multiPart() ? [['다른 파트 보기','O','O','서로 보기일 때','서로 보기일 때'],['다른 파트 업무 수정','O','O','서로 보기일 때','X']] : []),['요청을 업무로 만들기 · 반복 업무','O','O','O','접수만'],['공지 · 회의록 쓰기','O','O','O','O'],['업무 등록 · 휴가 신청 · 팀 휴가 달력','O','O','O','O']].map(r => `<tr>${r.map((c, i) => `<td${i ? ' style="text-align:center"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="note">모든 칸은 화면이 아니라 Supabase 데이터베이스 권한 규칙(RLS)으로 막혀 있어요.</p></div>` : ''}`;
};


/* ================= 팀 아이콘 ================= */
/* 왼쪽 메뉴 로고와 브라우저 탭 아이콘이 같은 값(settings.features.teamIcon)을 써요.
   값은 시안 번호 '1'~'6' 또는 올린 이미지(data:image/...). 안 읽은 알림이 있으면 탭 아이콘에 빨간 원, 제목 앞에 (N). */
const TICON = {"cat": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFD9A8\"/><stop offset=\"1\" stop-color=\"#F5A54A\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFC8D6\"/><stop offset=\"1\" stop-color=\"#F59AB5\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><path d=\"M6 17L7.5 7.5L13 13Z\" fill=\"url(#f)\"/><path d=\"M26 17L24.5 7.5L19 13Z\" fill=\"url(#f)\"/><path d=\"M7.6 10.2L8.4 14L11 13Z\" fill=\"url(#e)\"/><path d=\"M24.4 10.2L23.6 14L21 13Z\" fill=\"url(#e)\"/><ellipse cx=\"16\" cy=\"23\" rx=\"12.5\" ry=\"11\" fill=\"url(#f)\"/><ellipse cx=\"11.6\" cy=\"21.3\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"12.049999999999999\" cy=\"20.7\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"20.4\" cy=\"21.3\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"20.849999999999998\" cy=\"20.7\" r=\"0.5890000000000001\" fill=\"#fff\"/><path d=\"M15 24.2h2l-1 1.1z\" fill=\"#F07CA0\"/><path d=\"M16 25.3q-1.3 1.3-2.6.5M16 25.3q1.3 1.3 2.6.5\" stroke=\"#8A4B1F\" stroke-width=\".7\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M5.5 23.5l4 .4M5.8 25.8l3.8-.6M26.5 23.5l-4 .4M26.2 25.8l-3.8-.6\" stroke=\"#8A4B1F\" stroke-width=\".55\" stroke-linecap=\"round\" opacity=\".7\"/></g></svg>", "dog": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFF1DC\"/><stop offset=\"1\" stop-color=\"#E9C79A\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#B57A47\"/><stop offset=\"1\" stop-color=\"#7E4E27\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><ellipse cx=\"16\" cy=\"23\" rx=\"12\" ry=\"11\" fill=\"url(#f)\"/><path d=\"M5.2 13.5c-3 2-2.5 8 0 10.5c2.2-1.2 3.6-6.6 2.6-10.2z\" fill=\"url(#e)\"/><path d=\"M26.8 13.5c3 2 2.5 8 0 10.5c-2.2-1.2-3.6-6.6-2.6-10.2z\" fill=\"url(#e)\"/><ellipse cx=\"16\" cy=\"26.2\" rx=\"5.2\" ry=\"3.8\" fill=\"#FFF8EE\"/><ellipse cx=\"11.8\" cy=\"20.8\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"12.25\" cy=\"20.2\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"20.2\" cy=\"20.8\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"20.65\" cy=\"20.2\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"16\" cy=\"24.4\" rx=\"1.9\" ry=\"1.3\" fill=\"#2A1E16\"/><circle cx=\"15.4\" cy=\"24\" r=\".4\" fill=\"#fff\" opacity=\".8\"/><path d=\"M16 25.7v1.2M16 26.9q-1.2 1-2.3.2M16 26.9q1.2 1 2.3.2\" stroke=\"#2A1E16\" stroke-width=\".6\" fill=\"none\" stroke-linecap=\"round\"/></g></svg>", "bear": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#C99266\"/><stop offset=\"1\" stop-color=\"#8A5732\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#F2D7BC\"/><stop offset=\"1\" stop-color=\"#D9B48E\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><circle cx=\"7.3\" cy=\"13\" r=\"3.7\" fill=\"url(#f)\"/><circle cx=\"24.7\" cy=\"13\" r=\"3.7\" fill=\"url(#f)\"/><circle cx=\"7.3\" cy=\"13\" r=\"1.8\" fill=\"#6A3F21\"/><circle cx=\"24.7\" cy=\"13\" r=\"1.8\" fill=\"#6A3F21\"/><ellipse cx=\"16\" cy=\"23\" rx=\"12.5\" ry=\"11\" fill=\"url(#f)\"/><ellipse cx=\"16\" cy=\"25.6\" rx=\"5\" ry=\"3.9\" fill=\"url(#e)\"/><ellipse cx=\"11.4\" cy=\"20.6\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"11.85\" cy=\"20.0\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"20.6\" cy=\"20.6\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"21.05\" cy=\"20.0\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"16\" cy=\"24\" rx=\"1.8\" ry=\"1.25\" fill=\"#2A1A10\"/><path d=\"M16 25.2v1.1M16 26.3q-1.1.9-2.1.2M16 26.3q1.1.9 2.1.2\" stroke=\"#2A1A10\" stroke-width=\".6\" fill=\"none\" stroke-linecap=\"round\"/></g></svg>", "rabbit": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#E6E1F2\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFD3E2\"/><stop offset=\"1\" stop-color=\"#F7A8C4\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><ellipse cx=\"11\" cy=\"8.5\" rx=\"2.6\" ry=\"7.5\" fill=\"url(#f)\" transform=\"rotate(-10 11 8.5)\"/><ellipse cx=\"21\" cy=\"8.5\" rx=\"2.6\" ry=\"7.5\" fill=\"url(#f)\" transform=\"rotate(10 21 8.5)\"/><ellipse cx=\"11\" cy=\"9\" rx=\"1.2\" ry=\"5.5\" fill=\"url(#e)\" transform=\"rotate(-10 11 9)\"/><ellipse cx=\"21\" cy=\"9\" rx=\"1.2\" ry=\"5.5\" fill=\"url(#e)\" transform=\"rotate(10 21 9)\"/><ellipse cx=\"16\" cy=\"24\" rx=\"12\" ry=\"10.5\" fill=\"url(#f)\"/><ellipse cx=\"11.8\" cy=\"22\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"12.25\" cy=\"21.4\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"20.2\" cy=\"22\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"20.65\" cy=\"21.4\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"9.2\" cy=\"25.3\" rx=\"1.8\" ry=\"1.1\" fill=\"#FFB3CC\" opacity=\".7\"/><ellipse cx=\"22.8\" cy=\"25.3\" rx=\"1.8\" ry=\"1.1\" fill=\"#FFB3CC\" opacity=\".7\"/><path d=\"M15.1 24.6h1.8l-.9 1z\" fill=\"#F27BA2\"/><path d=\"M16 25.6q-1 1-2 .3M16 25.6q1 1 2 .3\" stroke=\"#9A6B7E\" stroke-width=\".55\" fill=\"none\" stroke-linecap=\"round\"/></g></svg>", "panda": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#E4E2EC\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#3A3644\"/><stop offset=\"1\" stop-color=\"#15131C\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><circle cx=\"7.4\" cy=\"13\" r=\"3.6\" fill=\"url(#e)\"/><circle cx=\"24.6\" cy=\"13\" r=\"3.6\" fill=\"url(#e)\"/><ellipse cx=\"16\" cy=\"23\" rx=\"12.5\" ry=\"11\" fill=\"url(#f)\"/><ellipse cx=\"11.2\" cy=\"21\" rx=\"3\" ry=\"3.6\" fill=\"url(#e)\" transform=\"rotate(25 11.2 21)\"/><ellipse cx=\"20.8\" cy=\"21\" rx=\"3\" ry=\"3.6\" fill=\"url(#e)\" transform=\"rotate(-25 20.8 21)\"/><circle cx=\"11.5\" cy=\"20.8\" r=\"1.3\" fill=\"#fff\"/><circle cx=\"20.5\" cy=\"20.8\" r=\"1.3\" fill=\"#fff\"/><circle cx=\"11.7\" cy=\"21\" r=\".8\" fill=\"#111\"/><circle cx=\"20.3\" cy=\"21\" r=\".8\" fill=\"#111\"/><ellipse cx=\"16\" cy=\"25\" rx=\"1.7\" ry=\"1.15\" fill=\"#1A1820\"/><path d=\"M16 26.1v1M16 27.1q-1 .8-1.9.2M16 27.1q1 .8 1.9.2\" stroke=\"#1A1820\" stroke-width=\".55\" fill=\"none\" stroke-linecap=\"round\"/></g></svg>", "frog": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#B6F28A\"/><stop offset=\"1\" stop-color=\"#4FBF3A\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><circle cx=\"10\" cy=\"15\" r=\"4.6\" fill=\"url(#f)\"/><circle cx=\"22\" cy=\"15\" r=\"4.6\" fill=\"url(#f)\"/><ellipse cx=\"16\" cy=\"24\" rx=\"13\" ry=\"10\" fill=\"url(#f)\"/><circle cx=\"10\" cy=\"14.6\" r=\"2.9\" fill=\"#fff\"/><circle cx=\"22\" cy=\"14.6\" r=\"2.9\" fill=\"#fff\"/><ellipse cx=\"10.3\" cy=\"14.9\" rx=\"1.4\" ry=\"1.68\" fill=\"#16131F\"/><circle cx=\"10.75\" cy=\"14.3\" r=\"0.5319999999999999\" fill=\"#fff\"/><ellipse cx=\"21.7\" cy=\"14.9\" rx=\"1.4\" ry=\"1.68\" fill=\"#16131F\"/><circle cx=\"22.15\" cy=\"14.3\" r=\"0.5319999999999999\" fill=\"#fff\"/><path d=\"M9.5 24.5q6.5 4.5 13 0\" stroke=\"#24631A\" stroke-width=\".9\" fill=\"none\" stroke-linecap=\"round\"/><ellipse cx=\"8\" cy=\"22.5\" rx=\"1.8\" ry=\"1\" fill=\"#FF9FB8\" opacity=\".55\"/><ellipse cx=\"24\" cy=\"22.5\" rx=\"1.8\" ry=\"1\" fill=\"#FF9FB8\" opacity=\".55\"/></g></svg>", "pig": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFD7E3\"/><stop offset=\"1\" stop-color=\"#F49AB7\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFB7CC\"/><stop offset=\"1\" stop-color=\"#EE7FA4\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><path d=\"M6.5 16L6 8.5L12.5 12.5Z\" fill=\"url(#e)\"/><path d=\"M25.5 16L26 8.5L19.5 12.5Z\" fill=\"url(#e)\"/><ellipse cx=\"16\" cy=\"23\" rx=\"12.5\" ry=\"11\" fill=\"url(#f)\"/><ellipse cx=\"11\" cy=\"20.5\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"11.45\" cy=\"19.9\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"21\" cy=\"20.5\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"21.45\" cy=\"19.9\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"16\" cy=\"25\" rx=\"4\" ry=\"2.9\" fill=\"url(#e)\"/><ellipse cx=\"14.6\" cy=\"25\" rx=\".75\" ry=\"1.05\" fill=\"#B24A6E\"/><ellipse cx=\"17.4\" cy=\"25\" rx=\".75\" ry=\"1.05\" fill=\"#B24A6E\"/></g></svg>"};
const TICON_IMG = { duck: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAAGYktHRAD/AP8A/6C9p5MAAAAHdElNRQfqDBYOAh4JLgXtAAApqklEQVR42n19abBl11Xet9be59x739Dd6tbQsq3BljVZthVs5JE4LowHsBMwxsbEGCcBDFSwISYEElwolaSKIpVKJYSQFD/AlQKSEApCCENsY1zYZRwJI8XGI5I1tdRPre433umcs/da+bHH87rFq9u3zrvv3HP2Xmetb31r2LvpH32HEABAAUpHivRDoPILQCAAoHAKEfKpFP/9dT/hHM3f/2vOG/+ZKHxZ0y2IwlVAgCooX5XSfdId4j3LN9NcNR2Hr2uZQX0Miyyd8VXjQR5oHEwYQvxUNd8Sms6hdBxuiyz3NNJ48li4I4Eck076kIhU6vtRdfl4rFRLMr7VE4ZqPCfehwBoEqxqGHh8kABseQRKBCUayShPFcdEVs1JUYaZJEiAaj4hzUPrmWu88fHPr6R05QEAkNGDVqr+lB5zHlD+U7ESpfAtio9Ki+anM6uPYOPgFIQo2upaUWWBclAUdPyjqHTnSgaklS7kwRCOS4eOnUxjkx9fqxZNeHjZ3kafJyUolyqCGU2M6vkD0MrE8teA+Fzr86KV49glR4PW+tLjk6iSWbgO1b8UUVx2fJmow3e9VpZbT77Sx2xKojj+JPT4eDBWN016YK/wsKkyj3yJpM902XXzt6jIsxhmPLmS9vGvV+pQXxxjq6T0SZgwMPqTVtOtr3xF282IfWXLVkhlc1Yve2rRwClrYDIpqm5Px6Vz7Lcy+GfzWHS5jJ990OkbBEhQ1b/GxrNHrjSr/LUeuR6/73EfBbDqcWXW4MGju1INeKtjVB59AGhBpfpR51Mut8qCr1eSTsbm2qjD+XSZdMJvPL6aJi0bmVJCd9UrSGf03XSCDehwHDc0X44gRaqaGUgaePb0tRkiy6i+bvZlYx2qVfiYidU0Is/2igiYnMMVFHB0u1oozzIejC2do0Hmq2sx3UrMlVFm/cFIp46PrFZ3BRRcubl6TEzplcVKlwlr7EOLUowHoFciDLVAy/ArcyFklw8kV6hRzWBRaSNqPSx6kjUq6dRYGpl6ZEpOBFKQQuj4Y8n4RWMpRHeD4qRrG2QAFLEZCk7H2WTCJTJdHhHU5IIv47yVlC/3pEThIjY7rIxh2VcVfo5E1wuNTGB9jIZVD6uQWkpfSDyLKFri+FaagTXYAxEV69Qy4aCMkpUxPQYaqRWpauFE5dLHlb0OITJg5Ava42ahUChVAz8esRCgVMsiq2i4PQdNzhBLUS5MAMc7hziBCBz+SlFdNQqtKAU0KrsqaZJ6JOEJkspB8jDRmGrYHjODY4RjbBVZh6CApUqCWq6t2SyLHWjRozgdSjhNIMAAQpGVBUDhDChBBESWFQwCqZJ4iIdIxSF0JFYQGESkzDAWICKoCMKrDC2GYTEAFVW5XAzHIp5jJPpy0hAnBxsfWppvllxyOpVXpcqwqZCtYjVBKJwExHGebKIByYCuZ5CahiZTv3WV39jym9v95kmdbWg79dYqkYqQd6Zbm/WSFwc0P7SLI7Ne8tCx90xQa9BYgCCiIqRaBh8Qqky5djj1QR0bjN1YjcIIJhZViI7rGVWYmsQ/OqeKq6NNGUpaw8pGiUmEBscAJlN/+tr+uhvWz33++uwN3elr++1Tw3TmuHEKnxA235ahpMSkxg92NW8O9ye7z7Q7j7fnHm52Hpsc7FnnyFiyDYigTr2HKmVboIwPYxdbE5ErqE4d4gWl+eBbpUDcCNyDZgXMifqR+dtImxBxhAnEIFZjIJ6GHgqcuma4+Y7VrS9e3XjL/Oqz82a2UvREXsWTVxVR8apSKEYWEBGImQzIkLFqLMhCDcGujqZPP7n52F9tPvylybmH28NdY4iaiQJRTApAkMCrCGIUh+PZf+pQ4INvk+N/yMKP4JIcVkajyFgSKiegZaPM5BwpdPuUu+nWxV3fuH/rSw5OnFkp9ZAew6CuU+0BRyQBsgr1qqBfKRAjhhqQURioUViQJWq4adROgSlkeul8+6XPbXz+vs2nHp64wTQTMKt38EJZRtmyLgPiZ4OgZxPQldWtkITIX3jsnhhsAKBbERu56c7Vy//m/K6XH5y8Zk9xQG4t/aDiCANhAAbAAQ6Q+JTHShuvq+E2DDBgosMlA2qARjFRNEDL3KBtiCfiNs49fOqBz2598f7J3tNNY8kYdQ4ikQKJoiC3ZgOqjC7fXEdIlASkNaIU3CFSomKyheYmgzJWidCtyVp/y4vnr33z7h3fsGvalbql9kuVJWFJ6IEB4qNoVEACFcCP6Xa+EafbZAEFYRlQA2qBBrAgG4WlU7YbaDeINg93N+/7k43Pfmx7b6edzJQNvIMqSW1xV4zCRrF6GQ594G2CmhBWstDknsqHnLwvgY0ag6Fn0/oXfePidd928ebbLygdoluKWxI6whraxRccNIjGQ7PuJPtKtCWNlKAE4vgOBhmAQBbUQC3IggxgQS1oApqBZqJT0IzbKZnZfH/zsx8/9X8/sX1w0bYTgsINUEliwhVkdCwMLCD9gbfKCOQr/lcHB0hyIQIxrFXvaBj0trvnb3rn7i0v3lM90PWh+kOmOXQF7aBDeWEAPOCBoDs5cvK1m9HIsKjSIKrUxwImviiIqQUm4Gk8oIliQ3WT2xk124d7J//090/c98cb64VtW/UO3idgqkLfUYqjQqnABEYCKlFYUKBAqKlYFhOMVWZar/Tq67s3v/PCy153nu1clkvInGgBnUOW0DW0hw5QB3joAHJQgfoIPdACQIT0CVUMOjmy+G6KrWXpRA0Kr2B6U9AMtKnYAm1SOyO79eTXt//3r5382oObk4YQLC6bWyWRy6QTrSiaWDG5St8iAHE8lxi2UeeIjX/tmw++5R07mycvyPJA/RHTArKMiiPBsvqEOB7wSTRBXjqyrCisY2BAIBPxKIgJGY8MyERzIwu0gAU14CCgKWgTvAGaKjYUG2a6IXrisx8789HfPLk8tO0UboB4UoXoFTA7VD1CNoyUrCaGXjv/4tiTdIxRtlgtcPbm5Xf9wIVb735Guj1/eMB0QHoEWUKWUS7ZpjRBMnxEHyQAKv5Lr4TTWZNN4qCcRJb0KCJRE6WjDbQFdfGFJWhGWBBvyGoLpnvNW4bb7+5/51dPfuUvZpMJEal3xFl1tQ5QM1kkVdA//FaJuMMl7IzCYYDBADdKROuVvOINl97+D85tbO/6oyPCAekRdA5dQlbQNXStOlBUGReBGVku2b4kiQkjAeXnSFlM0cRUmSgpEQUl4uj4kWRELdCCg7lNwVNgBt4EbYBOiJ7g6QnFyU/8z5Mf/c0TrJaNugGipLV9pzgthyaWsmWNoZpTvsa06j3ZiXv3j+68+k2PS7frDw+ZDiFzyAK6gPbQYFYD6VCkg2xcLknEF4SODy/dOESHkhMZACU+qkyRMYYQxCgxBVtTAxoAC21APaiBNKAW1EM7UA8MoAHkmHvtOpj1t7xj9Zyb+9/8pasW+207heshCKFvyt9UhEgB84pb783wTCloCIhDBNtK1/Hp69bf/1PnXvzKJ/z8GXKXGLuQfegBZA5dQpfQNRDsqwfC+wA41YGirQ1jqTnAKzwFkamv1MoX2FIpJlnMs/pWUUwXz4FTOMo6qz5rMZEDnAz+upv8Xffoo19r956x7QQqKJaTUn0Zb8w9t95bB6VRNAZE2rRYLujm249+6MNfP3vjk/7oIuMi6R70AHIEXUATMOtx6agOBEfqoUMcfRxogm0ElyvF/aOG86xlOV6QSHJH/CBINr+ny9ZXI58fDMETiwy6dUrvfq3unDNPPdZMpil5MvZh4cC88tZ7M0EjgBjMYEYzwXKJF9+z/wP/9OHt7Sf9/BLTJcge5LDy5evk0TtghM2UNUUdNA20TD6JRh0gQZU0ZpMKThEwlsuYQ40IpyiEkJlylnvlJZK4iVQHbSby0lfL3jP86FfbyTTG5se6DYhyRjElQwMVtI2uVnj53zp4zwe/bvCULPcY+/D7kEACg1yGpDiuePFIfHwcd3jU6mMqPLNEVcCrapW9Ku8JrFk1JKmlcmHhGxw5pBLIQwkwBAP1gAU5UAMyIBcACBKImAd8iHKIVXvPdvi7Hxxsq5/5o5ObWxiy5KuR2CqtHmm9bXQxp1e8Yfc9P/YYhqe13yXswh9Aj6AryCpaU7QpV+xcpcJjrVCg2IuGx6QC0iqfnVO2MRkL5HxpnVYN2MyJN4SghBNy+Eprgow8yIGziSm8ggQsgJIZ1DlRedePgI35zB9uzWboJeTFivOwwX1QoIVMTaOLOb3sm3bf88GHaLiow8UoHTmELqArSAf0kKEQZWQNynFWRZqDdDRAhqSMllTBddLh0NuSE/11WKlMYM2NHeWhcvJ8CmVAlTypBUlCKA/xIAEAligyCMhDBiKvXqXj7/rBZujovo9vzjYwdFTKAQpbonOGbbFa0YtefvDen3iI/I72u6R7UXdkCV2MYgj1lU1drjWS6w4Unp6mtAEuixeLpGpWWxOz8GQp1OUpMIDUw6KKXN4kKDBAFSQgCwogrSCBOrCAJeYVVMBKzOobHcy7fhjzfXzpvs3ppvQ9B8mTwrzq1ntD4sK2GHp+3guXP/gzj0ybp7S7RHoJsg+ZA/PoyyW4c5fUJwUTGmxbq3A0SEcoc8JRSYFTQjcQWY1RX0XF8gkFn+rwuc4xZCAr50tFSo+lDfyomBUrAWqMvOgefO0vp3vPNE2r6uNJ5pW33UukpoH3tHWy/6EPP37V6Sf9MpEdn7hycVgD0Cf1SaIpGOyroWiSjh6fEzRnPUNfUq4RVPOuaWRO2nERAiX8VKgTEVFRoipLWUwbxXtmmp5yyCAhgnpqN3HrS/kL9027pWUDEQJgXnn7vWzATN679/3jx59/5xP+KElHgnQWJf4sPitRvsxWIvTIyOnmyKUu8RZimrIGuUJY61HRGh4dpHMIgIoMChHTemqcMQqBH4QoQ20Vj0ah17knpFwCiEgGs3XaXHeDfeDTU2YmhYLMq27/2aal1RJv/d7zr3nzo/7wYuE7MZhYQTvVjrJ0Kn9ZsTvNyqwQ0lxYqBAnl9BGpZZEVIlzkS7E04XexqxrpGqpiiTSedP6YSmff8A98ICef3y1aVbb1zUyqErss6jKAZXxopZX5MfERgZ77Q0GsF+6fzKZkXhY09J6TS99zf5b3vWULC4x7cLtQY4gmSivVXpCn7DNJTz2xcKTx9FoUClFHoxHgnJBs61xSjVpjTQ5Ero8wZnVIZVtRHznrO3/5OP8M//JffERPZqvz1539YtvO/Oa2x7+0A9vnbhq5gdlqyCGmqjgLNHZ8zENNUAbktyytm98h33ky+2XP7c5mQiLpxOnu+/6wR34XfjD6NFDJCEryBrSkWa/PlRhgeRwSaGBAZMKqU+yUojCizrvOid9T65XN/jeS+8pB4hRjlxYWsAKyWmgSgUkcmgZ1Lb97/+RvOUDqwcfArO8/nX3PPjAfb/30T+/5fW/8f4PTy9cGEwL9QJxJQMjHaSHdpAOuoauoMuYq5EjyBHkAP6AsP+O9++fONOLEndL+bZ3Xzhz3Xm/3CM9hITU1xKSOWGdNk0mFpFIAVFVqET6F2t+YUYeMkjvIa6ZeSaPhZCQ3VIzgwyqHql4lLirMimRcrpIwgvS0iahqg7G+N0d82P/xtvWnDnZOue/+Q1vvPbasxD33u9527e/7z+89ycW/VqJXAxKxEEGqI+BUZCRrCHrGG/7Bfwh5Ihw5Ffzq88evvm7j/pO+O7X7r36W57Q+UXGPvwR/AK6DIoDyajsxq59UPVQUVGoEFL1NzsdAlTgve+8McN8H7/8K3jXj9Or/r5843defP8H9z71x4dmRipBRij2GCVblfsUVR42nibeo5WP/K4+cp5ObTde+cTW9rlzTyyXc+fcYrl859tff2H50p/4F5doBu99TGOqJAY3RKcsXbQSv4yaIUvInGmu3dGr33B41z1L8yu/9r6tjfPaXyTZgwROuIKsVNeENaRP4bivDCpghVKdGKTkrcK7937wthnuvx/f8SH/kT8yDz/Fh930u9/3Uy9//Y/994+az/zJA296/UbkY6SXQWn1U5OgmAn1tPL/7Bfc0/s8mTSGeWtr62D/4KYbnnf27NmDg/2dnac/+2ef/J0/ePTbXjt57g0kfc0xtPYMKGgUXEFIVFoFc2Oee0tjfv7nvgfdRZJLUTohntA1xXA0mVU0roANY2zOoslORyDOW9t/8Qt4ywf0/L658TlbrO5DP/6Bf37vh1905wve+c7v/OM/t7/x6x97+9/Z0sGBqFRVx1WYGJpo9bsqG//UOf35j3hl2xhj2DS2mTSTxx573Plhb3fvTz/16Qf+4nOX9vuuc3/7WxvplYM7j/Rg7ENzRjXWJg2IiVnFbp5sLYaQvlgk3FlDumJZgZLnGB0+cP2qShKC7SqwVIJ4hmDNH/p3OFzzc66ZMk+2tuzzn/8CEen7npn/5c/+6O13/bd//e8f/ScfmrkDGMvxglRVZEoXSikeqxAmdOkIh0u0rYqIGngR592FCxd+63/89mw6Ozg88E5PnWg/ed/i0pN85oyXwRMTJBNFD3CACyhDGaYD1tAJZAG2kIYwU7/JMTEYIXldZb+GKKZQ0oqRuq84YapUUnBq2UTIO9BEfvcT/OnP89mrp8TtpG1Pnznz6KNf39/b9d4dHR0ezY/uvuuGf/FLy4f+UuxUJUZPiXZSTpWl62qVoiV4tZlZQVVEVqvV4eHh4eHhhYsX5ovFuu/bhs4/Q3/xRYcJxCcPmDiK1tga8nwS/NoKsgwaQ7pg+MPMBpNQsueSKsXn0jOklFDWAqglsUNQJRWs/a//obdNY4yxTdNYu7219dWvPvTZz/7Z0zvnd84/ef/99x8cXOp1+z/+hqAl9cnB52A1RikeInXCJDi92cS1NnQqqqp65/thWK6WBwcHBweH8/l86HtV6Xp98It9UXCV/CJ1GqYpDuqS+18lM4rCslWo1UdI1qE4rJwtlszWJaYjcpVGE86Rgki9GisXnsDnvoKNKSvIMBGzc26xWHz0Yx//0he/DNIvf/krq1V33TVbH/uz5eHT5sRJLy41W2oFSDH615I2h8DpmVM4uUm7cwDwKvAOpKri2DOTijrnVEShjz6pEAUpOD1R+NRJKCAHGOgAMtA2kgDpQGvICrSwlXH1FSqHpHrIfnsVIWT9z74AFa4SEq9XMBp6dId253Rii0RVFCI6DMP86OipJ3Xn/NPOu8ViAdDGzD5xAQ9+xb/udapDCA4qunCMRSMuVvKDXn01br2RPvX/aDpREUHooRIx7IlYVcV7wCtksVKIjdUSopA5gTqwBTkoV9FSD22TGXWQJXjBkNRfICnRIwKIqicJ0vGU46+6HBryXjE2kGoiBGP25q33xhgiEERVxTk3Xyz2dvf2D/aPDo+Wi6VzzjL3PX3+Kw4mLdrKYBbRRyquiPCrKLBJb3h1MwyhZU+8eOe9eO+d985557x4L6KiGxNTIrycyc7NFNHQKjySIQHxGrLkqDgyJA3ygFN1FL4vnmKBRUeQGQzqWCM3UtqU0HsVVSYCICpe/ODcer1aLBZHh0dHR0fr1coNTkSI6Nx5qRaQpGaefEdN2CE+YA4zwdG3f7M5fRLDoF6cFy8iXsSJH5xzzjnvRbwq3fQ8gqk6X8pBdDhUAgOfaGQISjrImpPuuPpFuSYVAwvEYEtT0SFMI8uHqKJiCtGtqQIiAiYOIOqGYeiHddetV6v1et11nRucqhLTchVcjItZxxhQ1Noa/SaJhwhD/Bq33+Xf+jraPXCGVLyIBAVyzvvB+yCjptGX3WUhlB6norZirasdPqJ1KM+kpLutnHoqFquHBJXJVZo08+owATNVzXmEkNISeu61ujXVbnAb1gJwzoUJEDMTVODFqygB3vvpxINYRUChr10JoTlYR3FGJKUcV64499Pfj//1CV33aC2CMgavFtqoF0t9wfPotS9jrMUQVZabS8xcklkRiYbRSwZO0NMX5xWTPuFYUT/JSmdi/46SVrQXICaC5xfcaG+5wax7Xa9XgxsABAGJ885555148eK7vvfev/AmG4MuDYXTVMzKPdHi4T1E4IPmKsEPS9x2h/u3P0lHcxUlw1CRkFgEqWGslu5H3mU2zgxukOLF8pMWVCZS1R3gKjkM9rj6xJgr0x9U0RbnSCbRfg4p3bikQKOnd8r2jH3Dq/Dg12TW6tF83jZN206axoYEtHNucEPf9yJ+Y4qX3clwniIcpMKZhgx9YKqqWXEgIAZPDLXuCN/3LhmGyQd/3q0H2d4IdT1yXvf29Hvf1vzo90KO1HDVX1cvjC7FW4l1zeyONFTTBltBj1fNQwxhF8bGpUgp0iSiagFFSdyA2ED03W81v/xbw+CgKqv1uh8GY0ywAuedeE+EVYe7buG77xCsPIchSkozSdDfLfXPI38asgFq1Rq0HfgpyBPQfWOmbtV+/3v6l7yAP/yL+pkv6LKDMXT9Gf7pv2d/8v0UF1WQlDpbYaK5IqfgcdaYcn2ttyXBrKlYHk8at6WRVis8kGK8cR4+ljqVDVyHF71E3vVm/OJ/9dedQTcQoM65fLIqrNHlXN79Rm1OOHcIE7rQZIB4eFXZRncbHc1oMUd/SLoPbmA3dXYa26/Q7W/C9AngQaOX/GL6invwh/9ZvvJVfnQHswlecgddc7P4tSEYIlGlFGEkPxvX0oQHnmv/qd5fmR7JE2+HVB1QgXHrAA1GqxCJBCTyFJMaOW1q/8pckWKHCkNVWd2lXfnm71t++RGcOcX9gOiYiAhoLC7uy9236Kc+IhsbXsAUCLEf1AP9C3HwPFw6R6sn4DsQwAbcgFrYGZpNTM7q6Tv09FVoHyT3afEd8dRMSS0RSAf23hrLFCtK9eJXzu2HpdOYG1CjPCWagWagDfAmzBZ4mxNfEs01iZSvCrCJYk5XzBfHSmjsl6HYaEykTs2Za/m3fmH7jpvNzkWvqszKpExCpBf25MZr+b/8K2yc8E5A6uAH+AHeYPEN9NRpOnc/HT4E11U6qoDAe7geqx3a+Qw/8gA9c7vKe8ncTlj7rvdL41aNijEGgNcwo9zdKgQf3kOmPCdStPCY7PXVQ52598dvC3EG1fXS6FA1LqFQhLVFRNmyUvtATtCH0k3uowGYIYO5+iy/443t/iX3ha8N+0e6WutqpSJ466v5139Ob7/TuzUMeYiH8/At9u+m80vsfx6+T1c7VghJKV0Q/IKW52ndwLxMZ7eDB9aLpHPSLvEVBxkgPaSDX8Ov4buEbjYqVLQDIjRgm3ogG5AFtySPviU2isXi1wDpY/lRUgdf4CYBiCl3eZskI9LChxIwURSa90pGGMNXHuw/9YA+s+u2JnrPHf4V94AnkIGZPHwP5zHMcOmF2HkG652Rqpa+4NDimvrsuAFb2BamRXsCW8+XU9djYwF6CHoOekgYAAFYqQFNCROQhYr6Bbld0gWaTdgNkAVbkAFPwdPYvseb4C3wNskjb0oVnhzQd4lTaTKxsI6NlJD0JK7OyGNXDiVzLQKK/9SrqFPberUC7+EHGgbfE0KPqAzwvfYnceEmevoxrA+OlaDLiwloQA2oAad2cjawU5gJTKNmSrNrsX29zrYxaWGbuB4gUgSr3MK0MI3SSrvP09HvM/ZhT4IamBbcxJZrnkUBmW0bjU1GNfVS5is0NtYVNPe+KlKCLjBGxDWqpEnLIpAxESx5x9qL+tiAbdhDBb6HDNo/B0+fpYsPwR2CqbQwVAJSBlFakxAqjCSxIU4dhKNlr86hf5qaGZoNmBbMacWuB4SIQBa8Qe0pbN6qGx+Qo19l2dHmJOWckdHi78XbqkOl7q+upTOORFWrFZs5BkhLJesWghDuJxrFwYOyqhJ5hfTqO/WWVnfi4ibtfw1yWMrTx3qqGMQmJ4zLK6yXJq36XQASyIDhCO7Y5j6h/uPhHXwPITrxN7D1BqHfJu5BNtaKc8cfBBA7WkVfcalYtACiBCn271DehSETyJhMSBV0qa9WtZSF4E4cSQ8dVKy6m2j+XLp0gMVXocvc9nsFAGKOBkUGzGUFVtSm1CgTAlFxEctz/AVABSLwPXyHYYW+h3M4XNCZ1+iJG9T8FXhCnBiy5nYMtek5l75J1ez9cn4gBxyxXaRsZaQps17C7pxjlxTmDIlMkOoUehb+LNZX8dESR4+hfwYYUo/TZegTHA1X0ikHHK2bq9XUMTM1QOLq4lj4lsAh1hhW6BboPHzApadhWFvP1sMoNLVdJCuzFfEpGZ9kVnX+MLBkSu04wagE4PiNslpZSADtISsIKbZB10FPQqbqWhpa6hTrJVaPw12CXwKh6wswtSuvHaIF2dTWHlSJi8csKK4gDwppbIq17+zpXQe3xrDG0KOT6N+Mo/VC1nvihL0nEXDGmVg4sFXOJWbAozaE2KK0hQUvm0tfXpUVhBDupPiGYu18rb2F3AK+CXICg9B6gf6QhmfglvAhvetTH4SPwyo3Ajitji4Le5Knr+WClMwM6eBSRNBoU+LgO7g1XI/exQV9A+AIopiq9PuD7rAgUEoqyhGx1RbbUU30sNIdreAGPtojcWw+1dSGlOscIuoHrG4k/1I4YP2Urr9Gbg7tx3ml3MfoUxUgTzhZC6U4ICJ38Ec+esmiQdnPBTYcnKOPYOwGOIdB4aA9KBaJCU5hiGir1x3XLCayUchngQgFYEdZyJBHKl1PFf7HBTkEZeQFMJRWVwfF8QrXYe9GDHeiexxHD8HNiTxYYWjUQBV/pIBo7IQp9CneN/jynJY2DLYweZsuJFMKGOzgPZzACZzGTEnqFKTYv63witZg6zrX9etrnmG2oYUrxg4VtQHBFoGlrXAShUltlyPvphRTBzkm1qhH3sP3cmlKO1eRfBGHj0M7sMJWK72KmlTeKkON1i1oPuYo8smZl/oBPTB4OIEXiMYsWmxsK8uuSjd5fqnCEE6eUnNSd+era3dlCw0zmQT5ZboxvrFVogTVbjeVpAI1SOKNG1dk5dEkIOfVOewYunRR+x0aOrCGboC8SjBNdXxwuciCvnCyu5ScQe/RD+gVvcYVjFqYVk13sgcunxtgOsXGCeVNf2lp5hf7GzFcpw0TN4YNg6hOdCH5KhvLfiGFqlQYYLyNFISigonIbWShVO9FvVMvuup1uUbn4C6TDo9lZCoB1Qyotj8BBqAHOqAHBsWgZVVVZQjJR4yvZgiG0TRopspTdVYvdLr3uJ2Y7oUn51fvNkZNa6OAeBwSpx2SbBly3o8FqZaZKspXgCSt5qGRhqlAmw7rNewmeg/nMYRRahRQWoJaXvUk64qzwwhBqjUese86+MDCeBPAMwLkKQOGlSyE1HXo5+wdN+CzW6ubThzNnm6stxPmCXPDsKa2sKQTgMKm1FE1TM1RlByH64JQ+cO8mlLVwZ/x+PqRWU203Sbt4dYYBMNYKJQ2BKry/blEWPCirLkjeCD0FqwhnWpPOmguuBTvZzQuTAgkgT3Yh7XkPAGdAF1/zeIaO7c7zUSaGZkpmYmhhlOGYtyKO9agLMDIJRLiVDadCyaxwplOzCMV6ATDTR4PLtiwTqY0PYGpJ+nhBngpXisDzbNABoUW6wGySp05a9UhE6WQ+R7JXVN8FpcjxkWJRBbUKm9bOXv1wfbQ2fOTGcyMzJTshLkhMhSW7BFRemg5YxF9DI99TPYqqZBEx1Cwrj4XmycDFh2uQXcHTb7sebEQS2hb2mhpNqOZgAOv9dH7SNHkokQ9RRK+TD2STjUwxDaS+ZJxyUtZqcglLtxkokZhlaag01v96e0DeyBmOdmAnZGZwk6ZJ4YaA0PRS1L28pTnbcfAkE+pHd7le5rVfdmRDBCBLaQFO3XX66LlyUNo9wSrDqtOiGAMGouGYZlMkH9w0gKn6BWlM0nzngzcQtvkc2tuyEVMQX3y6vqkO0pT0ImZXLV9NBkWeNq0Mt0gM4OZwk6YG0MNU4HnXJLI7eoA2Baxq4kReQ4ndOT3UaoB+SQqNVYGDLiF8VAhPSXLF1N/nqdPabNWJhU4dE6XVT++VlRRkxdi8CRprSZwSSijVYgWATNlw2FIWckCDWhCtD3Vk1vLKeZ6INxNprBTMjM1EzITMg2joSydtL9rmlnJJcS9DCoPHL1+bVDFso4n7CUG94hJMGKrOoFNZT/3XD08Rc1Fml5Cs1ZqiCehUB6XuZCv4G6EQeW9CGu8V1ncCSublVVqQTND2xt+c7JudalHTtfNBJMpTAueqJnCNKCWYABLcTMoSq1Hsf6BVDcmKNuKpaQdo4Rj2JWLYpnjKsfQqUoEJTxQMMgilF9tyDx2cNB+gu4MzAFNDzBZwwqIoY0WvVYdqxKVT1DWV6BWqMAkTdzwBC3RRqNbk2FiV8av9UB1MC1mE/AEpoFJB7BcWVbaISRbb8qu5zSdjevOwYBJ6dSgSrkTvoJqKviDtANdqnggyIhDVz/S4mAD7uEYrtWjqzBfo5lTu6J2QCPKYZlAbgqVxC6utP1AVJwEzGop7JEjEzO0pmvQUecxZ1IzQTMBtWALbmFa4lbZgizDEgynvBIlSVOdNyk7qpDNO6kYgGOLO5JQQaOdAjU5di0J11hAI46cm4CQ3iJIEhA14B42Vb2GqXYO1McPG49GYDWlTyt9RU6lptISoGBSVmfJNTxYDFYdD970YBiLtoVtiRvlFmxT7aMJpkIwBObLCjCU8sV54wKOu8vAWNQRARlIFSYFbK2Jk+bsRoVKlLhimBwnCwCEYQzIQixkgHHwoUjlIA1kikHQpSXRxoMVLMWtEmWukfKmDGH1DLGq7IOSsoG1sQjEDdgqN6UsFBWACcaMOEJxPKqUnPwxcgWTtggJl9GE2crF3yspKVIiLeF9UvoKSSISKZSIWEOdRoOVBRk5sIU2EE/iVPLCDw1tf7G/RStsLhiYtztgEKOhpJ4GnHJq4YAbIEjKgA2pAUymTIEM5qybFr5AnC0pXdqCjAW3kCbtpGKKKsW1YFQrfNGetOE+SBVcUaSESZRCGIU20DD0AdpAHIxXCQ1dZcVQiosrij5ympn+cJogg3OZw8TyX26WZ5MXSUfpEFcoo/VFKWFbuhDKtim27L+DAkZlI5rYRk+kWgG0VpFt3poP4xmpcmwqJSGwUsi1CbiyqdCEJFVLQMlBHZNOkRERIVww+wGYolCpmEwpSxc8+bOlDpLUR/sTlQ1TLHgCnkCCjBpQAx0AAxIIA0TKMVmdUHKEOBpYTRRcppFlP/wwmRSCUQiaTFl2G5e5pe4USLWFX70NOuU4QzMhiQplyhyDrihpSvsHEM6VvIrnlo2fQySWd5RJe1txC5pY8BQ0Sa8OsIBNATVDWaEU06y+BszSPRg3TS3JpkjzZASFkVOG1aScBFTvJZEQExUG5WdRZyCJK+OgFKZS2hqVNO2lk2hTreBFy4nCHoR5L5mgh3kHOWrBEwuagidRfXLlW118HMEqFABD8jYatUFpWi+YQbraTiq2JlfSy5rFaffccEkTZZ4Kq1Tx1GJiSDyuqGdUK0oplKRsFXGrKHjW4aTJgdwEK1UbRRMakWgCmlrwLKoPt9AJdIgnqYNmGAq6k8s+x8hinn/ijnXaaNSXhrTySWPtscoT5FWFWeVQ/48hQVNr+VFqKYn2nhcvZjtKLWUU6/JKRJKMs45uy85fTfUKJkYz8BQ8gUxAXdqdaEiGVlfzQn1Zkgiq7QLq/4KjYFGJ+TCeeFL9Mh1NjaDHtDMfK1B2AM+qdNxqcKWrBEUuYXrOHimScQXPhTbLJTbB0MSqmZDMwDNwWMTRg1qQjx0BpdBR+GxKBlEBiuN52ep/0xmpWJGQptUdUVOKV6zOrwykCrdz2ZtQ6yBVsBhkHhdWV6CTA3JigEkDR7Blm7iEzTAz0Iaaqe3l5NQu1W/C5EWqfdl7jIS0zmtpCtMym6g38tTxo69+rf+nh2PyrCZZS2GkaOW92Fz8Kb3544M66I9lHFKlmDoEa/TrKZaozAo8A22S3VgNp/iT/+cOzLaUN8Ab4Bk4dDFO025pTcJvg1wCqUP/FBVAKfJvRWFJJbU0ChlGVH+smnVgM1K7COd1dvy4fNOZdcKzMvOwnlpDWB6EYpTSBnEUGqgmoc9MMcV08xO/dwt/7A9uPf/Y9TydKM1gptGpcfD6QUaWUuSGkj+iWMgOke0x6cQMRiWUOvFcq2OaSOkoSWhNVzghv8ZX1qTOmkYlFJOMcWBxu8GwqzA0TMcqGkILtDF4oyQd2uDZ9KlHr/3kH9zw/wFGCU0kvVhpiwAAAABJRU5ErkJggg==' };
const TICON_N = {"duck": "오리", "cat": "고양이", "dog": "강아지", "bear": "곰", "rabbit": "토끼", "panda": "판다", "frog": "개구리", "pig": "돼지"};
const TICON_DEF = ["duck", "cat", "dog", "bear", "rabbit", "panda", "frog", "pig"];
const TI_MAX = 20; // v64 12/24 LUX "최대 20개까지"
const tiList = () => { const l = (setting().features || {}).teamIcons; return Array.isArray(l) ? l.slice(0, TI_MAX) : TICON_DEF.slice(); };
const tiName = (v, i) => TICON_N[v] || `올린 이미지 ${i + 1}`;
const tIcon = () => evIconFor(0) || baseIcon();
const baseIcon = () => { const f = (D.settings[0] && D.settings[0].features) || null; const v = f ? f.teamIcon : null; if (v) return v; if (f) return 'duck'; try { return localStorage.getItem('tIcon') || 'duck'; } catch (_) { return 'duck'; } };
const svgUrl = x => 'data:image/svg+xml,' + encodeURIComponent(x);
function tIconSvg(v, badge) {
  const b = badge ? '<circle cx="26" cy="6" r="5.2" fill="#E5485B" stroke="#fff" stroke-width="1.5"/>' : '';
  if (TICON_IMG[v]) v = TICON_IMG[v];
  if (/^data:image\//.test(v || '')) return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32"><defs><clipPath id="c"><rect width="32" height="32" rx="8"/></clipPath></defs><image href="${v}" xlink:href="${v}" width="32" height="32" preserveAspectRatio="xMidYMid slice" clip-path="url(#c)"/>${b}</svg>`;
  return TICON[v] ? TICON[v].replace(/<\/svg>$/, b + '</svg>') : tIconSvg('duck', badge);
}
/* v64 12/24 LUX "시안대로+GIF도": 움직이는 GIF는 보드 안에서 그대로 움직여요. 탭·설치 앱 아이콘은 첫 장면으로 */
const isGif = v => /^data:image\/gif;/.test(v || '');
const TI_GIF_MAX = 300 * 1024, TI_GIF_N = 3;
const tIconImg = (v, cls) => { const x = v || tIcon(); return isGif(x) ? `<img class="${cls || ''} tigif" src="${esc(x)}" alt="">` : `<img class="${cls || ''}" src="${esc(svgUrl(tIconSvg(x, false)))}" alt="">`; };
function favUpdate() {
  appIconApply();
  /* v64 12/24 LUX "앱 보드상단에 타이틀 -- [아이콘]덕분에_공교육디자인팀 업무 협업 보드": 창 제목 = 덕분에_팀 이름 업무 협업 보드 (팀 이름은 팀 설정을 따라가요) */
  const tn = ((D.settings && D.settings[0]) || {}).team_name || '', base = `덕분에_${tn ? tn + ' ' : ''}업무 협업 보드`;
  const v = tIcon(), n = S.phase === 'app' ? inbox().filter(a => a.new).length : 0, key = v.length + '|' + v.slice(-40) + '|' + n + '|' + base;
  try { if (D.settings[0]) localStorage.setItem('tIcon', v); } catch (_) {}
  if (favUpdate.k === key) return; favUpdate.k = key;
  document.querySelectorAll('link[rel~="icon"]').forEach(l => l.remove());
  const l = document.createElement('link'); l.rel = 'icon'; l.type = 'image/svg+xml'; l.href = svgUrl(tIconSvg(v, n > 0)); document.head.appendChild(l);
  favUpdate.t = base;
  document.title = (n ? `(${n > 99 ? '99+' : n}) ` : '') + favUpdate.t;
}
/* v64 12/24 LUX "이벤트 성으로 바뀌었으면", "특별한 날에 따라(생일자-생일축하이미지, 크리스마스 눈사람)", "2번도 시험해줘": 아이콘마다 사용 기간을 넣으면 그 기간에 보드·탭 아이콘이 바뀌고, 설치 앱 아이콘도 같은 그림 세트로 바꿔요 */
function hash32(x) { let h = 2166136261; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
const ICK = v => /^data:/.test(v || '') ? 'u' + hash32(v) : String(v || '');
const iconEv = () => (setting().features || {}).iconEv || {};
const kstDay = (off = 0) => new Date(Date.now() + 9 * 36e5 + off * 864e5).toISOString().slice(0, 10);
const mdIn = (md, a, b) => a <= b ? md >= a && md <= b : md >= a || md <= b;
const MD_RE = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
function evIconFor(off) { const it = evItemFor(off); return it ? it.v : null; }
/* v64 12/24 LUX "생일인경우 생일 날짜를 넣는게 아님", "생일, 추석, 설날 이런식으로": 아이콘마다 이벤트 종류를 골라요. 생일은 팀원 생일, 설날·추석은 해마다 양력 날짜를 계산(당일 앞뒤 하루), 직접 기간은 월-일 */
const EVT = [['', '없음'], ['bday', '생일'], ['seol', '설날'], ['chu', '추석'], ['range', '직접 기간']], EVN = Object.fromEntries(EVT);
const CHIPP = [['tl', '왼쪽 위'], ['tr', '오른쪽 위'], ['bl', '왼쪽 아래'], ['br', '오른쪽 아래']]; // LUX "칩은 검은색 테두리 라인없고", "글씨 넣는 위치도 선택할 수 있게"
const lunarCache = {};
function lunarDay(y, lm, ld) { const key = y + '-' + lm + '-' + ld; if (key in lunarCache) return lunarCache[key];
  let out = null; try { const f = new Intl.DateTimeFormat('ko-KR-u-ca-dangi', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
    for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y + 1, 0, 1); t += 864e5) { const pt = f.formatToParts(new Date(t)), g = k => (pt.find(x => x.type === k) || {}).value || '', ms = g('month'); if (/윤|bis/.test(ms)) continue; if (parseInt(ms.replace(/\D/g, ''), 10) === lm && parseInt(g('day'), 10) === ld) { out = new Date(t).toISOString().slice(0, 10); break; } } } catch (_) {}
  return (lunarCache[key] = out); }
const dayAdd = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
function holWin(type, y) { const c = type === 'seol' ? lunarDay(y, 1, 1) : lunarDay(y, 8, 15); return c ? [dayAdd(c, -1), dayAdd(c, 1)] : null; }
/* 예전(기간 칩) 저장 모양도 읽어요 */
function evItems() { const e = iconEv(); if (e.items) return e.items; const o = {}; (e.sched || []).forEach(x => { if (x && x.k) o[x.k] = { type: 'range', from: x.from, to: x.to }; }); if (e.bday) o[e.bday] = { ...(o[e.bday] || {}), type: 'bday' }; return o; }
function evItemFor(off) {
  const f = (D.settings && D.settings[0] && D.settings[0].features) || null; if (!f || !f.iconEv) return null;
  const day = kstDay(off), md = day.slice(5), y = +day.slice(0, 4), L = Array.isArray(f.teamIcons) ? f.teamIcons : TICON_DEF, find = k => L.find(x => ICK(x) === k) || null, items = evItems(), ent = Object.entries(items);
  const hit = pred => { for (const [k, it] of ent) if (it && pred(it)) { const v = find(k); if (v) return { k, v, it }; } return null; };
  return (S.bday && (off ? S.bday.tomorrow : S.bday.today) && hit(it => it.type === 'bday'))
    || hit(it => (it.type === 'seol' || it.type === 'chu') && [y - 1, y, y + 1].some(yy => { const w = holWin(it.type, yy); return w && day >= w[0] && day <= w[1]; }))
    || hit(it => it.type === 'range' && MD_RE.test(it.from || '') && MD_RE.test(it.to || '') && mdIn(md, it.from, it.to));
}
const mdTxt = x => `${+x.slice(0, 2)}/${+x.slice(3)}`;
const evLabel = it => !it || !it.type ? '' : it.type === 'range' ? (MD_RE.test(it.from || '') ? `${mdTxt(it.from)}~${mdTxt(it.to)}` : '직접 기간') : EVN[it.type];
function tiEvTag(v, i) { const it = evItems()[ICK(v)], lb = evLabel(it); return `<button type="button" class="tiev${lb ? ' on' : ''}${it && it.type === 'range' ? ' rg' : ''}" data-tiev="${i}" title="이 아이콘을 쓸 이벤트 정하기">${lb || '이벤트'}</button>`; }
function tiEvPanel(l, ev) {
  const i = S.tiEv; if (i == null || !l[i]) return `<label class="tgrow s tiearly"><span class="tgt"><b>설치 앱 아이콘은 하루 일찍 바꾸기</b><span class="note">설치한 앱은 크롬이 확인하는 데 하루쯤 걸려서, 이벤트 하루 전에 미리 바꿔요</span></span><input type="checkbox" class="tg" data-tiearly="1" ${ev.early !== false ? 'checked' : ''} aria-label="설치 앱 아이콘 하루 일찍 바꾸기"></label>`;
  const v = l[i], k = ICK(v), saved = evItems()[k] || {}, d = S.tiEvD && S.tiEvD.k === k ? S.tiEvD : (S.tiEvD = { k, ...saved, type: saved.type || '' }), t = d.type || '', y = +kstDay().slice(0, 4);
  const hw = (t === 'seol' || t === 'chu') ? (holWin(t, y) && kstDay() <= holWin(t, y)[1] ? holWin(t, y) : holWin(t, y + 1)) : null, cp = d.chipPos || 'tr';
  return `<div class="tievp"><div class="tievh">${tIconImg(v)}<b>${esc(tiName(v, i))} · 이벤트</b></div>
    <div class="evtch" role="radiogroup" aria-label="이벤트 종류">${EVT.map(([x, n]) => `<button type="button" class="evt${t === x ? ' on' : ''}" data-evt="${x}" role="radio" aria-checked="${t === x}">${n}</button>`).join('')}</div>
    ${t === 'range' ? `<div class="tievr"><label>시작 <input class="f" id="tiF" maxlength="5" placeholder="12-20" value="${esc(d.from || '')}"></label><label>끝 <input class="f" id="tiT" maxlength="5" placeholder="12-26" value="${esc(d.to || '')}"></label><span class="note">월-일로 적어요. 해마다 같은 기간에 바뀌어요.</span></div>` : ''}
    ${t === 'bday' ? `<p class="note evx">내 정보에 생일을 넣은 팀원의 생일날 자동으로 바뀌어요. 날짜는 넣지 않아요. 누구 생일인지는 보이지 않아요.</p>` : ''}
    ${hw ? `<p class="note evx">음력이라 해마다 양력 날짜를 자동으로 계산해요. 다음은 ${mdTxt(hw[0].slice(5))}~${mdTxt(hw[1].slice(5))} (당일 앞뒤 하루 포함)이에요.</p>` : ''}
    ${t ? `<label class="tgrow s"><span class="tgt"><b>띄울 문구 (선택)</b><span class="note">켜면 그날 보드 맨 위에 한 줄로 띄워요. 끄면 아이콘만 바뀌어요</span></span><input type="checkbox" class="tg" id="tiMo" ${d.msgOn ? 'checked' : ''} aria-label="띄울 문구 켜기"></label>
    ${d.msgOn ? `<input class="f evmsg" id="tiMs" maxlength="60" placeholder="예: 오늘은 우리 팀원의 생일이에요. 함께 축하해 주세요!" value="${esc(d.msg || '')}">` : ''}
    <label class="tgrow s"><span class="tgt"><b>아이콘 안 문구 입력 (선택)</b><span class="note">설치 앱·바로가기 아이콘 모서리에 검은 칩으로 2~3자를 얹어요. 작업 표시줄·탭처럼 작은 아이콘에는 넣지 않아요</span></span><input type="checkbox" class="tg" id="tiCo" ${d.chipOn ? 'checked' : ''} aria-label="아이콘 칩 글자 켜기"></label>
    ${d.chipOn ? `<div class="tievr"><label>문구 <input class="f" id="tiCh" maxlength="3" placeholder="2~3자" value="${esc(d.chip || '')}"></label><span class="evcc" role="radiogroup" aria-label="칩 위치">${CHIPP.map(([c, n]) => `<button type="button" class="evt s${cp === c ? ' on' : ''}" data-evc="${c}" role="radio" aria-checked="${cp === c}">${n}</button>`).join('')}</span></div>${cp === 'bl' ? '<p class="note evx">윈도우 바탕화면 바로가기는 왼쪽 아래에 화살표가 붙어서 칩이 가려질 수 있어요.</p>' : ''}` : ''}` : ''}
    <div class="mact" style="justify-content:flex-start"><button type="button" class="btn s pr" data-a="tievsave">저장</button><button type="button" class="btn s gh" data-a="tievclear">이벤트 지우기</button><button type="button" class="btn s gh" data-a="tievclose">닫기</button></div>
    <p class="note">저장하면 설치 앱 아이콘 세트도 이 그림으로 만들어 둬요. 이벤트가 끝나면 보드·탭·설치 앱 모두 기본 아이콘으로 돌아와요.</p></div>`;
}
function evDraft() { const d = { ...(S.tiEvD || {}) }, g = id => $('#' + id); if (g('tiF')) d.from = g('tiF').value.trim(); if (g('tiT')) d.to = g('tiT').value.trim(); if (g('tiMo')) d.msgOn = g('tiMo').checked; if (g('tiMs')) d.msg = g('tiMs').value; if (g('tiCo')) d.chipOn = g('tiCo').checked; if (g('tiCh')) d.chip = g('tiCh').value; return (S.tiEvD = d); }
async function iconEvSave(ev, msg) { const f = setting().features || {}; const ok = await BE.upd('settings', { id: 1 }, { features: { ...f, iconEv: ev } }); if (ok && msg) toast(msg); return ok; }
/* 설치 앱 아이콘 세트: 그림 하나로 512·192·마스커블 512·아이폰 180을 만들어 수파베이스 공개 저장소 app-icons/<키>/ 에 올리고, 그 그림을 쓰는 manifest도 같이 올려요 */
function iconSrcUrl(v) { if (TICON_IMG[v]) return TICON_IMG[v]; if (/^data:image\//.test(v || '')) return v; return TICON[v] ? svgUrl(TICON[v]) : TICON_IMG.duck; }
function loadImgUrl(u) { return new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = u; }); }
function iconBlob(im, sz, round, chip) { const c = document.createElement('canvas'); c.width = c.height = sz; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.save(); if (round) { const r = sz * 8 / 32; x.beginPath(); x.moveTo(r, 0); x.arcTo(sz, 0, sz, sz, r); x.arcTo(sz, sz, 0, sz, r); x.arcTo(0, sz, 0, 0, r); x.arcTo(0, 0, sz, 0, r); x.closePath(); x.clip(); } x.drawImage(im, 0, 0, sz, sz); x.restore(); // LUX "검은 바탕색이 라운드 바깥으로 안나가져?": 칩은 둥근 모서리 밖 그림 끝까지 직각으로 채워요
  /* LUX "올려줘", "글자가 들어간 예시 빨간점 옆에", "검은 바탕에 흰글씨": 칩을 모서리 끝에 붙이고 안쪽 모서리만 둥글게, 바깥은 아이콘 모양대로 잘라요 */
  if (chip && chip.t) { const t = chip.t, p = chip.p || 'tr', fs = Math.round(sz * 0.13); x.font = `700 ${fs}px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif`; const h = Math.round(fs * 1.75), w = Math.round(x.measureText(t).width + fs * 1.1), L = p[1] === 'l', T = p[0] === 't', x0 = L ? 0 : sz - w, y0 = T ? 0 : sz - h, x1 = x0 + w, y1 = y0 + h, r = h / 2;
    const rr = {}; // 안쪽(아이콘 가운데 쪽) 모서리 하나만 둥글게
    rr.tl = !L && !T ? r : 0; rr.tr = L && !T ? r : 0; rr.br = L && T ? r : 0; rr.bl = !L && T ? r : 0;
    x.beginPath(); x.moveTo(x0 + rr.tl, y0); x.lineTo(x1 - rr.tr, y0); x.arcTo(x1, y0, x1, y0 + rr.tr, rr.tr); x.lineTo(x1, y1 - rr.br); x.arcTo(x1, y1, x1 - rr.br, y1, rr.br); x.lineTo(x0 + rr.bl, y1); x.arcTo(x0, y1, x0, y1 - rr.bl, rr.bl); x.lineTo(x0, y0 + rr.tl); x.arcTo(x0, y0, x0 + rr.tl, y0, rr.tl); x.closePath();
    x.fillStyle = 'rgba(20,20,24,.94)'; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, (x0 + x1) / 2 + (L ? fs * 0.12 : -fs * 0.12), (y0 + y1) / 2 + (T ? fs * 0.12 : -fs * 0.08)); }
  return new Promise(ok => c.toBlob(ok, 'image/png')); }
const appIconUrl = path => BE.sb.storage.from('app-icons').getPublicUrl(path).data.publicUrl;
/* v64 12/24 LUX "2-3자 글씨정도만 제한하고 윈도우 아래 표시줄 같은곳에 넣어도 잘 안보이는 아이콘에는 제외": 16·24·32px는 칩 없이 따로 만들어 manifest에 넣고, 48px 이상에만 칩을 그려요 */
async function appIconBuild(v, chip) {
  if (BE.kind !== 'sb') return Date.now();
  const k = ICK(v), im = await loadImgUrl(iconSrcUrl(v)), st = Date.now(), up = async (n, b, ct) => { const r = await BE.sb.storage.from('app-icons').upload(`${k}/${n}`, b, { upsert: true, contentType: ct, cacheControl: '300' }); if (r.error) throw r.error; };
  const files = [['icon-16.png', 16, true, 0], ['icon-24.png', 24, true, 0], ['icon-32.png', 32, true, 0], ['icon-48.png', 48, true, 1], ['icon-192.png', 192, true, 1], ['icon-512.png', 512, true, 1], ['icon-maskable-512.png', 512, false, 0], ['apple-touch-icon.png', 180, false, 1]];
  for (const [n, sz, rd, wc] of files) await up(n, await iconBlob(im, sz, rd, wc ? chip : null), 'image/png');
  let base = {}; try { base = await (await fetch('manifest.webmanifest', { cache: 'no-store' })).json(); } catch (_) {}
  const root = new URL('./', location.href).href, ic = (n, sz, extra) => ({ src: appIconUrl(`${k}/${n}`) + '?v=' + st, sizes: sz, type: 'image/png', ...(extra || {}) });
  const mf = { ...base, id: root, start_url: root, scope: root, icons: [ic('icon-16.png', '16x16'), ic('icon-24.png', '24x24'), ic('icon-32.png', '32x32'), ic('icon-48.png', '48x48'), ic('icon-192.png', '192x192'), ic('icon-512.png', '512x512'), ic('icon-maskable-512.png', '512x512', { purpose: 'maskable' })] };
  await up('manifest.json', new Blob([JSON.stringify(mf)], { type: 'application/manifest+json' }), 'application/manifest+json');
  return st;
}
/* 지금(또는 하루 일찍) 쓸 이벤트 아이콘이 있으면 그 manifest로, 없으면 깃허브 기본 manifest로 */
function appIconApply() {
  try {
    const ev = iconEv(), v = evIconFor(0) || (ev.early !== false ? evIconFor(1) : null), k = v ? ICK(v) : '', st = k && (ev.ready || {})[k];
    const mHref = st && BE.kind === 'sb' ? appIconUrl(`${k}/manifest.json`) + '?v=' + st : 'manifest.webmanifest?v=64', aHref = st && BE.kind === 'sb' ? appIconUrl(`${k}/apple-touch-icon.png`) + '?v=' + st : 'apple-touch-icon.png';
    const lm = document.querySelector('link[rel="manifest"]'), la = document.querySelector('link[rel="apple-touch-icon"]');
    if (lm && lm.getAttribute('href') !== mHref) lm.setAttribute('href', mHref);
    if (la && la.getAttribute('href') !== aHref) la.setAttribute('href', aHref);
  } catch (_) {}
}
async function bdayRefresh() { if (BE.kind !== 'sb') return; const r = await BE.sb.rpc('birthday_flags'); if (!r.error && r.data) { const nb = { today: !!r.data.today, tomorrow: !!r.data.tomorrow }; if (!S.bday || S.bday.today !== nb.today || S.bday.tomorrow !== nb.tomorrow) { S.bday = nb; render(); } } }
/* v64 12/24 LUX "내정보에 본인 생일 넣는것 해줘, 양력 음력 선택", "선택사항": 본인만 넣고, 본인과 관리자만 봐요(서버). 음력은 해마다 양력 날짜로 바꿔 저장해요 */
async function bdLoad() { const m = S.modal; if (!m || m.k !== 'me') return; let r = null;
  if (BE.kind === 'sb') { const q = await BE.sb.from('member_birthdays').select('month,day,lunar,leap').eq('user_id', S.me).maybeSingle(); if (q.error) { m.bdErr = true; } else r = q.data; } else r = S.demoBd || null;
  if (S.modal === m) { m.bd = r; m.bdOk = true; render(); } }
function bdFields(m) {
  if (!m.bdOk) return `<label class="l">생일 (선택)</label><p class="note">불러오는 중이에요…</p>`;
  const b = m.bd || {}, mo = b.month || '', dy = b.day || '';
  return `<label class="l" for="bdM">생일 (선택)</label><div class="bdrow"><select class="f" id="bdCal" aria-label="양력 음력"><option value="s"${b.lunar ? '' : ' selected'}>양력</option><option value="l"${b.lunar ? ' selected' : ''}>음력</option></select>
    <select class="f" id="bdM" aria-label="생일 월"><option value="">월</option>${[...Array(12)].map((_, i) => `<option value="${i + 1}"${+mo === i + 1 ? ' selected' : ''}>${i + 1}월</option>`).join('')}</select>
    <select class="f" id="bdD" aria-label="생일 일"><option value="">일</option>${[...Array(31)].map((_, i) => `<option value="${i + 1}"${+dy === i + 1 ? ' selected' : ''}>${i + 1}일</option>`).join('')}</select>
    <label class="note bdleap"><input type="checkbox" id="bdLeap"${b.leap ? ' checked' : ''}> 윤달 (음력만)</label></div>
    <p class="note">넣지 않아도 돼요. 본인과 관리자만 볼 수 있어요. 생일날 보드 아이콘이 생일 아이콘으로 바뀌고, 누구 생일인지는 팀원에게 보이지 않아요. 지우려면 월을 "월"로 두고 저장해요.${m.bdErr ? ' 지금은 생일을 불러오지 못했어요.' : ''}</p>`;
}
/* 음력 월·일을 앞으로 몇 해 동안의 양력 날짜로 바꿔요. 그해에 그 날짜(30일·윤달)가 없으면 29일·평달로 써요 */
function lunarToSolar(mo, dy, leap, y0, years) {
  const f = new Intl.DateTimeFormat('ko-KR-u-ca-dangi', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }), by = {};
  const start = Date.UTC(y0, 0, 1), end = Date.UTC(y0 + years, 2, 1);
  for (let t = start; t < end; t += 864e5) { const pt = f.formatToParts(new Date(t)), g = k => (pt.find(x => x.type === k) || {}).value || '', ly = g('relatedYear') || g('year'), ms = g('month'), lp = /윤|bis/.test(ms), lm = parseInt(ms.replace(/\D/g, ''), 10), ld = parseInt(g('day'), 10); if (lm !== mo) continue; const o = by[ly] || (by[ly] = {}); o[(lp ? 'L' : 'N') + ld] = new Date(t).toISOString().slice(0, 10); }
  const out = []; for (const o of Object.values(by)) { const pick = p => o[p + dy] || (dy === 30 ? o[p + 29] : null); const d = (leap && pick('L')) || pick('N'); if (d) out.push(d); }
  return [...new Set(out)].sort();
}
function solarDates(mo, dy, y0, years) { const out = []; for (let y = y0; y < y0 + years; y++) { let d = dy; const last = new Date(Date.UTC(y, mo, 0)).getUTCDate(); if (d > last) d = last; out.push(`${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`); } return out; }
const bdRead = () => ({ mo: +(($('#bdM') || {}).value || 0), dy: +(($('#bdD') || {}).value || 0), lunar: (($('#bdCal') || {}).value) === 'l', leapC: !!($('#bdLeap') || {}).checked });
async function bdSave(m, v) {
  if (!m.bdOk || m.bdErr) return true;
  const { mo, dy, lunar } = v, leap = lunar && v.leapC, b = m.bd;
  if (!mo) { if (!b) return true; if (BE.kind === 'sb') { const r = await BE.sb.from('member_birthdays').delete().eq('user_id', S.me); if (r.error) { toast('생일을 지우지 못했어요: ' + r.error.message); return false; } } else S.demoBd = null; return true; }
  if (!dy) { toast('생일 날짜(일)를 골라 주세요'); return false; }
  if (!lunar && dy > new Date(Date.UTC(2024, mo, 0)).getUTCDate()) { toast('그 달에는 없는 날짜예요'); return false; }
  if (lunar && dy > 30) { toast('음력은 30일까지예요'); return false; }
  if (b && b.month === mo && b.day === dy && !!b.lunar === lunar && !!b.leap === leap) return true;
  const y0 = new Date(Date.now() + 9 * 36e5).getUTCFullYear() - 1, sd = lunar ? lunarToSolar(mo, dy, leap, y0, 16) : solarDates(mo, dy, y0, 16);
  const row = { user_id: S.me, month: mo, day: dy, lunar, leap, solar_dates: sd, updated_at: new Date().toISOString() };
  if (BE.kind === 'sb') { const r = await BE.sb.from('member_birthdays').upsert(row, { onConflict: 'user_id' }); if (r.error) { toast('생일을 저장하지 못했어요: ' + r.error.message); return false; } bdRefresh_(); } else S.demoBd = row;
  return true;
}
const bdRefresh_ = () => { try { bdayRefresh(); } catch (_) {} };
/* 이벤트 날 보드 맨 위 한 줄 문구(켠 경우만). 닫으면 그날은 다시 안 떠요 */
/* LUX "앱 좌측 상단에는 아이콘 밑에 텍스트로 넣어도 되잖아": 보드 왼쪽 위 아이콘 그림엔 칩을 얹지 않고, 그 밑에 같은 문구를 작은 글씨로 */
function evLogoTxt() { const h = evItemFor(0); return h && h.it.chipOn && h.it.chip ? `<span class="lgev">${esc(h.it.chip)}</span>` : ''; }
function evBanner() { const h = evItemFor(0); if (!h || !h.it.msgOn || !h.it.msg) return ''; const key = 'evb:' + kstDay() + ':' + h.k; try { if (localStorage.getItem(key)) return ''; } catch (_) {}
  return `<div class="evban" role="status"><span class="evdot"></span><span class="evbt">${esc(h.it.msg)}</span><button type="button" class="lnk" data-evbx="${esc(key)}">닫기</button></div>`; }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-evbx]'); if (!b) return; try { localStorage.setItem(b.dataset.evbx, '1'); } catch (_) {} render(); });
function tiPicker() {
  const l = tiList(), cur = baseIcon(), full = l.length >= TI_MAX, miss = TICON_DEF.filter(k => !l.includes(k)), ev = iconEv(), own = isOwner();
  return `<div class="tiset"><div class="tinow">${tIconImg(null, 'tibig')}<span class="note">지금 아이콘</span></div>
    <div class="tigrid">${l.map((v, i) => `<div class="tiw"><button type="button" class="tib" data-ti="${i}" aria-pressed="${cur === v}" title="${esc(tiName(v, i))}">${tIconImg(v)}<span>${esc(tiName(v, i))}</span></button>${l.length > 1 && v !== 'duck' ? `<button type="button" class="tidel" data-tidel="${i}" aria-label="${esc(tiName(v, i))} 지우기" title="목록에서 지우기">${ic('x')}</button>` : ''}${own ? tiEvTag(v, i) : ''}</div>`).join('')}
    ${full ? `<button type="button" class="tib tiup full" data-a="tifull" title="추가 등록"><span class="tiplus">+</span><span>추가 등록</span></button>` : `<label class="tib tiup" title="추가 등록"><input type="file" data-tifile="1" accept="image/*" hidden><span class="tiplus">+</span><span>추가 등록</span></label>`}</div></div>
    ${full ? `<p class="tifullmsg" role="alert">아이콘은 ${TI_MAX}개까지만 등록할 수 있어 더 이상 추가할 수 없어요. 새 아이콘을 올리려면 기존 아이콘 하나를 지워 주세요.</p>` : ''}
    ${own ? tiEvPanel(l, ev) : ''}
    <p class="note">누르면 바로 바뀌어요. 목록에는 ${TI_MAX}개까지 둘 수 있어요 (지금 ${l.length}개). 오리는 기본 아이콘이라 지울 수 없어요. 올린 이미지는 가운데를 정사각형으로 잘라 96px로 줄여요. 움직이는 GIF는 300KB까지 그대로 올라가고 ${TI_GIF_N}개까지 둘 수 있어요.${miss.length && !full ? ` <button type="button" class="lnk" data-a="tirestore">지운 기본 동물 다시 넣기 (${miss.length})</button>` : ''}</p>`;
}
async function tiSave(list, cur, msg) {
  const ok = await BE.teamIcons(list.slice(0, TI_MAX), cur);
  if (ok && msg) toast(msg);
}
const tIconSave = i => { const l = tiList(), v = l[+i]; if (v) return tiSave(l, v, '팀 아이콘을 바꿨어요. 메뉴와 탭 아이콘에 같이 보여요'); };
function tIconDel(i) {
  S.tiFull = false;
  const l = tiList(); if (l.length <= 1) return toast('아이콘은 하나 이상 있어야 해요');
  const v = l[+i], nl = l.filter((_, j) => j !== +i), cur = tIcon() === v ? nl[0] : tIcon();
  return tiSave(nl, cur, tIcon() === v ? `${tiName(v, +i)}을 지우고 ${tiName(nl[0], 0)}(으)로 바꿨어요` : '목록에서 지웠어요');
}
function tIconAdd(url) { const l = tiList(); if (l.length >= TI_MAX) { S.tiFull = true; toast(`아이콘은 ${TI_MAX}개까지 등록할 수 있어요. 기존 아이콘 하나를 지워 주세요`); return render(); } return tiSave([...l, url], url, '이미지를 올려 팀 아이콘으로 바꿨어요'); }
function tIconFile(file) {
  if (!file || !/^image\//.test(file.type)) return toast('이미지 파일을 골라 주세요');
  if (file.type === 'image/gif') { if (file.size > TI_GIF_MAX) return toast('움직이는 GIF는 300KB까지 올릴 수 있어요');
    if (tiList().filter(isGif).length >= TI_GIF_N) return toast(`움직이는 GIF는 ${TI_GIF_N}개까지예요. 다른 GIF를 하나 지우고 올려 주세요`);
    const g = new FileReader(); g.onload = () => tIconAdd(String(g.result)); g.onerror = () => toast('이미지를 읽지 못했어요'); return g.readAsDataURL(file); }
  const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => {
    const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), m = Math.min(im.width, im.height);
    x.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, 96, 96); tIconAdd(c.toDataURL('image/png'));
  }; im.onerror = () => toast('이미지를 읽지 못했어요'); im.src = r.result; }; r.readAsDataURL(file);
}

/* ================= 업무 이미지 첨부 (v32, 12/23 LUX) =================
   장당 3MB까지, 올리기 전에 브라우저에서 줄여요(가로 2560px·1,600만 화소 넘으면 축소, WebP 85%, GIF는 그대로).
   파일은 비공개 저장소(task-images)에 두고, 로그인한 팀원만 1시간짜리 서명 링크로 봐요.
   올리기: 그 업무를 고칠 수 있는 사람 / 지우기: 올린 사람·업무 만든 사람·파트장 이상 (서버 정책에서도 같게 막아요).
   용량: 업무 하나에 3장·합계 5MB까지(첨부 칸은 하나씩 늘어나요). 전체는 무료 1GB를 1000MB로 보고, 900MB부터 관리자에게 경고, 950MB부터 서버가 새 업로드를 막아요. */
const IMG_MB = 1024 * 1024, IMG_MAX = 3 * IMG_MB, IMG_PER_TASK = 3, IMG_TASK_MAX = 5 * IMG_MB; // 12/23 LUX: 업무당 3장, 합계 5MB
const IMG_CAP = 1000 * IMG_MB, IMG_WARN = 900 * IMG_MB, IMG_STOP = 950 * IMG_MB, IMG_BUCKET = 'task-images';
const IMG_TYPES = /^image\/(png|jpeg|webp|gif)$/;
const IMG_EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif' };
const imgRows = () => (D.task_images || []).filter(r => { const t = T(r.task_id); return !t || canSeeSp(tSp(t)); });
const imgOn = () => !BE || BE.kind !== 'sb' || !!S.imgOk; // 서버에 이미지 표가 있을 때만 보여요
const imgUsed = () => imgRows().reduce((s, x) => s + (Number(x.size) || 0) + (Number(x.thumb_size) || 0), 0);
const fsz = b => b < IMG_MB ? Math.max(1, Math.round(b / 1024)) + 'KB' : (Math.round(b / IMG_MB * 10) / 10) + 'MB';
const taskUsed = id => imgRows().filter(x => x.task_id === id).reduce((s, x) => s + (Number(x.size) || 0), 0);
const taskImgs = id => imgRows().filter(x => x.task_id === id).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
const canImgDel = x => isLeader() || x.created_by === S.me || (!!x.task_id && (T(x.task_id) || {}).created_by === S.me);
/* v34 (12/23 LUX "업무 제목뒤에 첨부파일 등록된거는 첨부 아이콘으로 표시"): 제목 뒤 클립 + 장수 */
let icRef = null, icMap = {};
const imgCount = id => { const l = imgRows(); if (l !== icRef) { icRef = l; icMap = {}; l.forEach(x => { if (x.task_id) icMap[x.task_id] = (icMap[x.task_id] || 0) + 1; }); } return icMap[id] || 0; };
/* v64 12/24 LUX "긴급건에 경우 동그라미안에 (급) 이라고 표시 제목 끝에": 제목 뒤 첨부 표시와 같은 자리에 붙여요 */
const urgMk = t => t && t.pri === 'urgent' ? '<span class="urgmk" title="긴급" aria-label="긴급">급</span>' : '';
const clip = t => urgMk(t) + clip0(t);
const clip0 = t => { const n = t && imgOn() ? imgCount(t.id) : 0; return n ? `<span class="clip" title="첨부 이미지 ${n}장" aria-label="첨부 이미지 ${n}장"><svg class="pico" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="17" rx="4" fill="#4FA3F7"/><circle cx="8" cy="9" r="2.3" fill="#fff"/><path d="M2.5 17c3-4.5 7-6.5 11-4.6 2.6 1.2 5 1 8-1.4V16.5a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4z" fill="#3CC16A"/><path d="M8 20.5c3.5-3.8 8-5.2 13.5-3.4a4 4 0 0 1-4 3.4z" fill="#2AA757"/></svg></span>` : ''; }; // v51: LUX 시안 그림 아이콘, 장수 숫자 뺌
const imgTask = x => (x.task_id && T(x.task_id)) || null;
const imgTitle = x => (imgTask(x) || {}).title || x.task_title || '(이름 없는 업무)';
const ymd = iso => { const d = new Date(iso); return `${String(d.getFullYear()).slice(2)}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`; };
const uuid4 = () => { if (crypto.randomUUID) return crypto.randomUUID(); const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; const h = [...b].map(x => x.toString(16).padStart(2, '0')).join(''); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; };

/* 서명 링크: 화면에 필요한 것만 100개씩 묶어 받아 두고, 만료 1분 전에 다시 받아요 */
const IU = {}, iuQ = new Set(); let iuBusy = false, iuT = null;
function iurl(p) { if (!p) return ''; const c = IU[p]; if (!c || c.exp < Date.now() + 60000) { iuQ.add(p); clearTimeout(iuT); iuT = setTimeout(iuFetch, 30); } return c ? c.u : ''; }
const imiss = p => !!(IU[p] && IU[p].miss);
async function iuFetch() {
  if (iuBusy) return; const list = [...iuQ]; iuQ.clear(); if (!list.length) return; iuBusy = true;
  try {
    if (BE.kind !== 'sb') list.forEach(p => { IU[p] = { u: (S.demoImg || {})[p] || '', miss: !(S.demoImg || {})[p], exp: Date.now() + 864e5 }; });
    else for (let i = 0; i < list.length; i += 100) {
      const part = list.slice(i, i + 100), exp = Date.now() + 3500e3;
      const r = await BE.sb.storage.from(IMG_BUCKET).createSignedUrls(part, 3600);
      if (r.error || !r.data) { part.forEach(p => { IU[p] = { u: (IU[p] || {}).u || '', miss: false, exp: Date.now() + 60000 }; }); continue; }
      r.data.forEach((x, j) => { const p = x.path || part[j]; IU[p] = x.signedUrl ? { u: x.signedUrl, exp } : { u: '', miss: true, exp: Date.now() + 120000 }; });
    }
  } catch (_) {} finally { iuBusy = false; }
  render(); if (iuQ.size) { clearTimeout(iuT); iuT = setTimeout(iuFetch, 30); }
}
const ithumb = x => iurl(x.thumb_path || x.path);
const imgBox = (x, cls = '') => { const u = ithumb(x), miss = imiss(x.thumb_path || x.path); return u ? `<img class="${cls}" src="${esc(u)}" alt="${esc(x.name || '첨부 이미지')}" loading="lazy" decoding="async">` : `<span class="imph${miss ? ' miss' : ''}">${miss ? '파일 없음' : ''}</span>`; };

/* 올리기 전 줄이기 */
const loadImg = file => new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => ok({ im, u }); im.onerror = () => { URL.revokeObjectURL(u); no(new Error(`${file.name || '이미지'}: 읽지 못했어요`)); }; im.src = u; });
const toBlob = (c, type, q) => new Promise(ok => { try { c.toBlob(b => ok(b), type, q); } catch (_) { ok(null); } });
let webpOk = null;
async function canWebp() { if (webpOk == null) { const c = document.createElement('canvas'); c.width = c.height = 2; const b = await toBlob(c, 'image/webp', .8); webpOk = !!b && b.type === 'image/webp'; } return webpOk; }
async function prepImg(file, budget = IMG_MAX) {
  const nm = file.name || '붙여넣은 이미지';
  if (!IMG_TYPES.test(file.type)) throw new Error(`${nm}: PNG·JPG·WEBP·GIF 이미지만 올릴 수 있어요`);
  const { im, u } = await loadImg(file);
  try {
    const W = im.naturalWidth, H = im.naturalHeight; if (!W || !H) throw new Error(`${nm}: 읽지 못했어요`);
    const wp = await canWebp(), enc = wp ? 'image/webp' : 'image/jpeg';
    let main = file, type = file.type, w = W, h = H;
    if (file.type !== 'image/gif') {
      const k = Math.min(1, 2560 / W, Math.sqrt(16e6 / (W * H)));
      if (k < 1 || file.size > 600 * 1024) {
        const cw = Math.max(1, Math.round(W * k)), ch = Math.max(1, Math.round(H * k)), c = document.createElement('canvas'); c.width = cw; c.height = ch;
        const g = c.getContext('2d'); if (enc === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); } g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, cw, ch);
        const b = await toBlob(c, enc, .85);
        if (b && (k < 1 || b.size < file.size)) { main = b; type = b.type || enc; w = cw; h = ch; }
      }
      // 남은 용량(장당 3MB, 업무 합계 5MB)에 맞을 때까지 화질·크기를 조금씩 낮춰요
      for (const [q, z] of [[.75, 1], [.65, 1], [.65, .8], [.6, .65], [.55, .5]]) {
        if (main.size <= budget) break;
        const cw = Math.max(1, Math.round(w * z)), ch = Math.max(1, Math.round(h * z)), c = document.createElement('canvas'); c.width = cw; c.height = ch;
        const g = c.getContext('2d'); if (enc === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); } g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, cw, ch);
        const b = await toBlob(c, enc, q); if (b && b.size < main.size) { main = b; type = b.type || enc; w = cw; h = ch; }
      }
    }
    if (!IMG_TYPES.test(type)) type = file.type;
    if (main.size > IMG_MAX) throw new Error(`${nm}: 줄여도 ${fsz(main.size)}라 3MB를 넘어요`);
    if (main.size > budget) throw new Error(`${nm}: 줄여도 ${fsz(main.size)}라 이 업무의 남은 용량(${fsz(budget)})을 넘어요. 업무당 합계 5MB까지예요`);
    const Z = 360, side = Math.min(W, H), c = document.createElement('canvas'); c.width = c.height = Z; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, Z, Z); g.imageSmoothingQuality = 'high'; g.drawImage(im, (W - side) / 2, H > W ? 0 : (H - side) / 2, side, side, 0, 0, Z, Z);
    let thumb = await toBlob(c, enc, .72); if (thumb && thumb.size > 500 * 1024) thumb = null;
    return { main, type, w, h, thumb, was: file.size };
  } finally { URL.revokeObjectURL(u); }
}

async function imgUpload(taskId, files) {
  const t = T(taskId); if (!t) return;
  if (!canEdit(t)) return toast('이 업무를 고칠 수 있는 사람만 이미지를 붙일 수 있어요');
  if (S.imgBusy) return toast('이미지를 올리는 중이에요. 끝나면 다시 올려 주세요');
  let list = [...(files || [])].filter(Boolean);
  const bad = list.filter(f => !IMG_TYPES.test(f.type)); list = list.filter(f => IMG_TYPES.test(f.type));
  if (!list.length) return toast(bad.length ? 'PNG·JPG·WEBP·GIF 이미지만 올릴 수 있어요' : '이미지 파일을 골라 주세요');
  const room = IMG_PER_TASK - taskImgs(taskId).length;
  if (room <= 0) return toast(`한 업무에는 이미지를 ${IMG_PER_TASK}장까지 붙일 수 있어요. 하나를 지운 뒤 붙여 주세요`);
  if (taskUsed(taskId) >= IMG_TASK_MAX - 50 * 1024) return toast('이 업무의 이미지 합계가 5MB에 닿았어요. 하나를 지운 뒤 붙여 주세요');
  const cut = list.length > room; if (cut) list = list.slice(0, room);
  if (imgUsed() >= IMG_STOP) { S.modal = { k: 'info', title: '저장 공간이 거의 찼어요', lines: [`이미지 저장 공간 1GB 중 ${fsz(imgUsed())}를 쓰고 있어요. 950MB부터는 새 이미지를 올릴 수 없어요.`, '시안 리뷰의 "업무 이미지"에서 끝난 업무의 이미지를 내려받아 두고 지워 주세요.'] }; return render(); }
  S.imgBusy = { task: taskId, n: list.length, i: 0 }; render();
  const fails = []; let ok = 0, saved = 0;
  for (const f of list) {
    S.imgBusy.i++; render();
    try {
      const left = IMG_TASK_MAX - taskUsed(taskId); if (left < 50 * 1024) throw new Error(`${f.name || '이미지'}: 이 업무의 이미지 합계가 5MB에 닿아 더 붙일 수 없어요`);
      const p = await prepImg(f, Math.min(IMG_MAX, left)), id = uuid4();
      const row = { id, task_id: taskId, path: `${id}.${IMG_EXT[p.type] || 'webp'}`, thumb_path: p.thumb ? `${id}_t.webp` : null, name: String(f.name || '붙여넣은 이미지').slice(0, 120), mime: p.type, size: p.main.size, thumb_size: p.thumb ? p.thumb.size : 0, width: p.w, height: p.h };
      await BE.imgAdd(row, p.main, p.thumb); ok++; saved += Math.max(0, p.was - p.main.size);
    } catch (err) { fails.push(String(err && err.message || '올리지 못했어요')); }
  }
  S.imgBusy = null; render();
  if (fails.length) { S.modal = { k: 'info', title: ok ? `${ok}장을 붙였고 ${fails.length}장은 못 붙였어요` : '이미지를 붙이지 못했어요', lines: [...fails.slice(0, 5), ...(fails.length > 5 ? [`외 ${fails.length - 5}장`] : []), ...(cut ? [`한 업무에 ${IMG_PER_TASK}장까지라 나머지는 올리지 않았어요.`] : [])] }; return render(); }
  toast(`이미지 ${ok}장을 붙였어요${saved > 200 * 1024 ? ` · ${fsz(saved)} 줄였어요` : ''}${cut ? ` · ${IMG_PER_TASK}장까지라 나머지는 뺐어요` : ''}`);
}
function imgDelAsk(rows, after) {
  rows = rows.filter(canImgDel); if (!rows.length) return toast('지울 수 있는 이미지가 없어요. 올린 사람이나 파트장 이상만 지울 수 있어요');
  S.modal = { k: 'confirm', title: rows.length > 1 ? `이미지 ${rows.length}장을 지울까요?` : '이 이미지를 지울까요?', sub: `저장소에서 바로 지워져 되돌릴 수 없어요. 필요하면 먼저 내려받아 두세요. (${fsz(rows.reduce((s, x) => s + x.size + (x.thumb_size || 0), 0))} 비워져요)`, ok: '지우기', danger: 1,
    fn: async () => { const n = await BE.imgDel(rows); if (n) { S.isel = {}; toast(`이미지 ${n}장을 지웠어요`); if (after) after(); } } };
  render();
}
/* v37 (12/23 LUX "교체 버튼 넣어줘"): 새 이미지를 줄여서 확인한 뒤 옛 이미지를 지우고 새 이미지를 올려요.
   권한은 지우기와 같고(올린 사람·업무 만든 사람·파트장 이상) 그 업무를 고칠 수 있어야 해요. 교체한 이미지는 그 업무 이미지 중 맨 뒤로 가요. */
function imgReplacePick(id) {
  const x = imgRows().find(r => r.id === id); if (!x) return;
  const t = imgTask(x); if (!t) return toast('지운 업무의 이미지는 바꿀 수 없어요. 지우기만 할 수 있어요');
  if (!canImgDel(x) || !canEdit(t)) return toast('이미지를 올린 사람이나 파트장 이상만 바꿀 수 있어요');
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp,image/gif';
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) imgReplace(x, f); }; inp.click();
}
async function imgReplace(x, file) {
  const t = imgTask(x); if (!t) return;
  if (S.imgBusy) return toast('이미지를 올리는 중이에요. 끝나면 다시 해 주세요');
  if (!IMG_TYPES.test(file.type)) return toast('PNG·JPG·WEBP·GIF 이미지만 올릴 수 있어요');
  const wasModal = S.modal && S.modal.k === 'img';
  S.imgBusy = { task: t.id, n: 1, i: 1 }; render();
  try {
    const left = IMG_TASK_MAX - (taskUsed(t.id) - x.size), p = await prepImg(file, Math.min(IMG_MAX, left));
    const after = imgUsed() - x.size - (x.thumb_size || 0) + p.main.size + (p.thumb ? p.thumb.size : 0);
    if (after > IMG_STOP) throw new Error('저장 공간이 950MB를 넘게 돼서 바꿀 수 없어요');
    const n = await BE.imgDel([x]); if (!n) throw new Error('옛 이미지를 지우지 못해서 바꾸지 않았어요');
    const id = uuid4(), row = { id, task_id: t.id, path: `${id}.${IMG_EXT[p.type] || 'webp'}`, thumb_path: p.thumb ? `${id}_t.webp` : null, name: String(file.name || '이미지').slice(0, 120), mime: p.type, size: p.main.size, thumb_size: p.thumb ? p.thumb.size : 0, width: p.w, height: p.h };
    try { await BE.imgAdd(row, p.main, p.thumb); }
    catch (err) { S.imgBusy = null; S.modal = { k: 'info', title: '새 이미지를 올리지 못했어요', lines: ['옛 이미지는 지워졌어요. 업무 상세의 "이미지 첨부"로 다시 붙여 주세요.', String(err && err.message || '')] }; return render(); }
    S.imgBusy = null; if (wasModal) S.modal = { k: 'img', id, list: taskImgs(t.id).map(y => y.id) };
    render(); toast('이미지를 바꿨어요');
  } catch (err) { S.imgBusy = null; render(); toast(String(err && err.message || '바꾸지 못했어요')); }
}
async function imgDown(x) {
  try {
    let u = '';
    if (BE.kind === 'sb') { const r = await BE.sb.storage.from(IMG_BUCKET).createSignedUrl(x.path, 300, { download: (x.name || 'image').replace(/\.[a-z0-9]+$/i, '') + '.' + (IMG_EXT[x.mime] || 'webp') }); u = r.data && r.data.signedUrl; }
    else u = (S.demoImg || {})[x.path];
    if (!u) return toast('파일을 찾지 못했어요');
    const a = document.createElement('a'); a.href = u; a.download = x.name || 'image'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  } catch (_) { toast('내려받지 못했어요'); }
}

/* 업무 상세 서랍의 이미지 칸 */
function drawerImgs(t, ed) {
  if (!imgOn()) return '';
  const l = taskImgs(t.id), busy = S.imgBusy && S.imgBusy.task === t.id, near = imgUsed() >= IMG_WARN;
  const tu = taskUsed(t.id), full = l.length >= IMG_PER_TASK || tu >= IMG_TASK_MAX - 50 * 1024;
  return `${ed ? '<p class="imtip">주요 업무의 대표 시안만 올려 주세요.</p>' : ''}<p class="note imnote">첨부 이미지 ${l.length}/${IMG_PER_TASK}장 · 합계 ${l.length ? fsz(tu) : '0MB'} / 5MB · 장당 3MB까지, 올리면 자동으로 줄여요${ed && !full ? ' · 끌어 놓기·붙여넣기(Ctrl+V)도 돼요' : ''}</p>
  ${near ? `<p class="note wtxt">이미지 저장 공간이 ${fsz(imgUsed())} 찼어요. 950MB부터는 새 이미지를 올릴 수 없어요.</p>` : ''}
  <div class="imgs"${ed ? ` data-imgdrop="${t.id}"` : ''}>
    ${l.map(x => `<div class="imt"><button type="button" class="imth" data-iview="${x.id}" aria-label="${esc(x.name || '첨부 이미지')} 크게 보기">${imgBox(x)}</button>${canImgDel(x) ? `${ed ? `<button type="button" class="irep" data-irep="${x.id}" title="교체" aria-label="이미지 교체">${ic('repeat')}<span>교체</span></button>` : ''}<button type="button" class="x" data-idel="${x.id}" aria-label="이미지 지우기">${ic('x')}</button>` : ''}</div>`).join('')}
    ${ed && !full ? `<label class="imadd${busy ? ' busy' : ''}">${busy ? `<span>올리는 중 ${S.imgBusy.i}/${S.imgBusy.n}</span>` : `${ic('plus')}<span>${l.length ? '추가' : '이미지 첨부'}</span>`}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-imgfile="${t.id}" ${busy ? 'disabled' : ''} hidden></label>` : ''}
    ${!l.length && !ed ? '<p class="note">붙인 이미지가 없어요.</p>' : ''}${ed && full && l.length ? `<p class="note">${l.length >= IMG_PER_TASK ? '3장을 모두 붙였어요.' : '합계 5MB를 다 썼어요.'} 바꾸려면 하나를 지운 뒤 붙여 주세요.</p>` : ''}
  </div>`;
}

/* 크게 보기 */
function imgModal(m) {
  const x = imgRows().find(r => r.id === m.id); if (!x) return '';
  const list = m.list || [x.id], i = list.indexOf(x.id), prev = list[i - 1], next = list[i + 1], t = imgTask(x), u = iurl(x.path);
  return `<div class="modal imodal" role="dialog" aria-modal="true" aria-label="첨부 이미지 크게 보기"><div class="scrim" data-a="mclose"></div><div class="box">
    <div class="srow" style="margin:0 0 10px"><div style="min-width:0"><b class="imtt">${esc(imgTitle(x))}</b><div class="note">${t ? `담당 ${esc((t.assignees || []).map(a => M(a).name).join(', ') || '미지정')} · ` : '지운 업무 · '}${esc(M(x.created_by).name)} 올림 · ${ymd(x.created_at)} · ${fsz(x.size)}${x.width ? ` · ${x.width}×${x.height}` : ''}</div></div><button class="x" data-a="mclose" aria-label="닫기">${ic('x')}</button></div>
    <div class="imbig">${u ? `<img src="${esc(u)}" alt="${esc(x.name || '첨부 이미지')}">` : `<span class="imph${imiss(x.path) ? ' miss' : ''}">${imiss(x.path) ? '파일을 찾지 못했어요' : '불러오는 중이에요'}</span>`}
      ${prev ? `<button class="imnav l" data-iview="${prev}" aria-label="이전 이미지">‹</button>` : ''}${next ? `<button class="imnav r" data-iview="${next}" aria-label="다음 이미지">›</button>` : ''}</div>
    <div class="mact">${list.length > 1 ? `<span class="note" style="margin-right:auto">${i + 1} / ${list.length}</span>` : ''}${t && S.open !== t.id ? `<button class="btn" data-iopen="${t.id}">업무 열기</button>` : ''}<button class="btn" data-idl="${x.id}">내려받기</button>${canImgDel(x) && t && canEdit(t) ? `<button class="btn" data-irep="${x.id}">교체</button>` : ''}${canImgDel(x) ? `<button class="btn dg" data-idel="${x.id}">지우기</button>` : ''}</div>
  </div></div>`;
}

/* 첨부 이미지 모아보기 화면 */
function imgFiltered() {
  const q = (S.imq || '').trim().toLowerCase(), f = S.ifl || 'all', who = S.iwho || '', yr = S.iyr || '';
  let l = imgRows().filter(x => {
    const t = imgTask(x);
    if (f === 'mine' && x.created_by !== S.me) return false;
    if (S.rvSp && S.rvSp !== 'all' && !(t && tSp(t) === S.rvSp)) return false;
    if (S.rvMine && !(t && (t.assignees || []).includes(S.me))) return false;
    if (f === 'done' && !(t && t.stage === 'done')) return false;
    if (S.ist && !(t && t.stage === S.ist)) return false;
    if (f === 'gone' && t) return false;
    if (who && !(t && (t.assignees || []).includes(who))) return false;
    if (yr && String(x.created_at).slice(0, 4) !== yr) return false;
    if (q && !imgTitle(x).toLowerCase().includes(q) && !String(x.name || '').toLowerCase().includes(q)) return false;
    return true;
  });
  const s = S.isort || 'new';
  l.sort((a, b) => s === 'big' ? (b.size - a.size) : s === 'old' ? String(a.created_at).localeCompare(String(b.created_at)) : String(b.created_at).localeCompare(String(a.created_at)));
  return l;
}
function imgUsage() {
  const used = imgUsed(), n = imgRows().length, pct = Math.min(100, used / IMG_CAP * 100), avg = n ? used / n : 0.5 * IMG_MB, left = Math.max(0, IMG_STOP - used);
  const tone = used >= IMG_STOP ? 'bad' : used >= IMG_WARN ? 'warn' : '';
  return `<div class="panel imuse ${tone}"><div class="srow" style="margin:0"><b>이미지 저장 공간</b><span class="note">${fsz(used)} / 1GB · ${n.toLocaleString()}장</span></div>
    <div class="imbar" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100" aria-label="저장 공간 사용량"><i style="width:${pct}%"></i><s style="left:90%"></s><s style="left:95%"></s></div>
    <p class="note">${used >= IMG_STOP ? '950MB를 넘어 새 이미지를 올릴 수 없어요. 끝난 업무의 이미지를 내려받아 두고 지워 주세요.' : used >= IMG_WARN ? `90%를 넘었어요. 950MB부터는 새 이미지를 올릴 수 없어요. 남은 공간 ${fsz(left)}.` : `남은 공간 ${fsz(left)}, ${n ? `지금 평균(장당 ${fsz(avg)})으로` : '장당 0.5MB로 치면'} 약 ${Math.floor(left / avg).toLocaleString()}장 더 올릴 수 있어요. 업무마다 5MB를 꽉 채우면 약 190개 업무 분량이에요.`}</p></div>`;
}
/* v37 (12/23 LUX "첨부이미지는 메뉴 없애고 시안리뷰에 첨부이미지를 넣어줘"): 시안 리뷰 > 첨부 이미지 탭 */
const imgsPanel = () => {
  if (!imgOn()) return '<div class="empty">이미지 저장소가 아직 준비되지 않았어요.</div>';
  /* 업무별로 묶어 보여요 (12/23 LUX "시안 컨펌 하지 않아도 해당 업무 이미지 확인") */
  const all = imgFiltered(), groups = [], gi = {};
  all.forEach(x => { const k = x.task_id || 'gone:' + (x.task_title || x.id); if (!gi[k]) { gi[k] = { k, t: imgTask(x), title: imgTitle(x), l: [] }; groups.push(gi[k]); } gi[k].l.push(x); });
  const lim = S.imgN || 30, gl = groups.slice(0, lim), sel = S.isel || {}, nsel = Object.keys(sel).filter(k => sel[k] && imgRows().some(r => r.id === k)).length;
  const years = uniq(imgRows().map(x => String(x.created_at).slice(0, 4))).sort().reverse();
  return `${imgUsage()}
  <div class="fbar">${[['all', '전체'], ['mine', '내가 올린'], ['gone', '지운 업무']].map(([k, n]) => `<button class="fc" data-ifl="${k}" aria-pressed="${(S.ifl || 'all') === k}">${n}</button>`).join('')}
    <span class="imtools"><label class="search imq">${ic('search')}<input id="imq" placeholder="업무명 검색" value="${esc(S.imq || '')}" aria-label="업무명 검색"></label>
    <select class="f" id="ist" aria-label="진행 단계"><option value="">단계 전체</option>${STAGES.map(([k, n]) => `<option value="${k}"${S.ist === k ? ' selected' : ''}>${n}</option>`).join('')}</select>
    <select class="f" id="iwho" aria-label="담당자"><option value="">담당자 전체</option>${[...people(), ...pastPeople()].map(p => `<option value="${esc(p.user_id)}"${p.user_id === S.iwho ? ' selected' : ''}>${esc(p.name)}${p.active === false ? ` (${offLab(p)})` : ''}</option>`).join('')}</select>
    <select class="f" id="iyr" aria-label="올린 연도"><option value="">연도 전체</option>${years.map(y => `<option${y === S.iyr ? ' selected' : ''}>${y}</option>`).join('')}</select>
    <select class="f" id="isort" aria-label="정렬">${opts([['new', '최근 올린 순'], ['old', '오래된 순'], ['big', '용량 큰 순']], S.isort || 'new')}</select></span></div>
  <div class="srow imsel"><span class="note">업무 ${groups.length.toLocaleString()}개 · 이미지 ${all.length.toLocaleString()}장${all.length ? ` · ${fsz(all.reduce((s, x) => s + x.size + (x.thumb_size || 0), 0))}` : ''}</span><span>${all.some(canImgDel) ? `<button class="btn s gh" data-isall="1">${nsel ? '선택 풀기' : '보이는 것 모두 선택'}</button>` : ''}${nsel ? `<button class="btn s dg" data-idelsel="1">선택한 ${nsel}장 지우기</button>` : ''}</span></div>
  <div class="tgrid">${gl.map(g => { const t = g.t, last = g.l.reduce((m, x) => String(x.created_at) > m ? String(x.created_at) : m, ''); return `<div class="tcard">
    <div class="tch">${t ? `${tag(t.dept)}<button type="button" class="ittl" data-iopen="${t.id}" title="업무 열기">${esc(t.title)}</button>${stChip(t.stage)}` : `<span class="ittl gone">${esc(g.title)}</span><span class="pill">지운 업무</span>`}</div>
    <div class="iwho">${t && (t.assignees || []).length ? (t.assignees || []).slice(0, 3).map((a, i) => (t.assignees.length > 1 ? (i === 0 ? '<span class="wmain" title="주 담당">주</span>' : '<span class="wmain sub" title="부 담당">부</span>') : '') + pchip(a)).join('') + ((t.assignees || []).length > 3 ? `<span class="note">+${t.assignees.length - 3}</span>` : '') : '<span class="note">담당 미지정</span>'}<span class="note" style="margin-left:auto">${ymd(last)} 올림 · ${g.l.length}장</span></div>
    <div class="tthumbs">${g.l.map(x => { const can = canImgDel(x); return `<div class="imt${sel[x.id] ? ' on' : ''}"><button type="button" class="imth" data-iview="${x.id}" aria-label="${esc(x.name || '첨부 이미지')} 크게 보기" title="${esc(M(x.created_by).name)} · ${ymd(x.created_at)} · ${fsz(x.size)}">${imgBox(x)}</button>${can ? `<label class="ick" title="선택"><input type="checkbox" data-isel="${x.id}"${sel[x.id] ? ' checked' : ''} aria-label="이 이미지 선택"></label>${t && canEdit(t) ? `<button type="button" class="irep" data-irep="${x.id}" title="교체" aria-label="이미지 교체">${ic('repeat')}<span>교체</span></button>` : ''}<button type="button" class="x" data-idel="${x.id}" aria-label="이미지 지우기">${ic('x')}</button>` : ''}</div>`; }).join('')}</div>
    ${t && EXT.rvCard ? EXT.rvCard(t) : ''}
  </div>`; }).join('') || `<div class="empty">${imgRows().length ? '조건에 맞는 이미지가 없어요.' : '아직 붙인 이미지가 없어요. 업무 상세의 "이미지 첨부"로 붙이면 여기에 모여요.'}</div>`}</div>
  ${groups.length > lim ? `<div class="mact" style="justify-content:center"><button class="btn" data-imore="1">더 보기 (업무 ${(groups.length - lim).toLocaleString()}개 남음)</button></div>` : ''}
  <details class="panel imhelp"><summary><b>저장 공간이 1GB를 넘으면 어떻게 하나요?</b></summary><ol class="note">
    <li>올릴 때 자동으로 줄여서 공간을 아껴요. 업무 하나에 3장, 합계 5MB까지라 한 업무가 공간을 많이 차지하지 않아요.</li>
    <li>900MB(90%)를 넘으면 관리자 화면 위쪽에 경고가 떠요. 950MB부터는 새 이미지를 올릴 수 없어요.</li>
    <li>단계를 "완료"로 고르거나 "용량 큰 순"으로 모아 보고, 필요한 것은 내려받아 둔 뒤 지우면 바로 공간이 비워져요.</li>
    <li>그래도 모자라면 수파베이스 유료 플랜(Pro, 월 25달러, 저장 100GB)으로 올리거나, 오래된 시안은 드라이브에 두고 업무의 "파일·링크"로 연결해요.</li></ol></details>`;
};
function rvThumb(t, sm) {
  if (!imgOn()) return ''; const l = taskImgs(t.id); if (!l.length) return '';
  return `<button type="button" class="rvth${sm ? ' sm' : ''}" data-iview="${l[0].id}" aria-label="${esc(t.title)} 시안 이미지 ${l.length}장 크게 보기">${imgBox(l[0])}${l.length > 1 ? `<span class="rvn">+${l.length - 1}</span>` : ''}</button>`;
}
/* v64 아이콘 기간 편집 열기 · 하루 일찍 스위치 */
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-evt],[data-evc]'); if (!b || !isOwner() || S.tiEv == null) return; e.preventDefault(); e.stopPropagation(); const d = evDraft(); if (b.dataset.evt != null) d.type = b.dataset.evt; else d.chipPos = b.dataset.evc; render(); }, true);
document.addEventListener('change', e => { const el = e.target; if (!el || (el.id !== 'tiMo' && el.id !== 'tiCo') || S.tiEv == null) return; evDraft(); render(); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-tiev]'); if (!b || !isOwner()) return; e.preventDefault(); e.stopPropagation(); const i = +b.dataset.tiev; S.tiEv = S.tiEv === i ? null : i; S.tiEvD = null; render(); }, true);
document.addEventListener('change', e => { const el = e.target; if (!el || !el.dataset || !el.dataset.tiearly || !isOwner()) return; iconEvSave({ ...iconEv(), early: !!el.checked }, el.checked ? '설치 앱 아이콘을 하루 일찍 바꿔요' : '설치 앱 아이콘도 기간 첫날에 바꿔요').then(() => render()); });
/* v63 긴급 칩: 누르면 우선순위가 긴급 ↔ 보통으로 바뀌어요 */
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-urg]'); if (!b || b.disabled) return; e.preventDefault(); e.stopPropagation(); const sel = $('#' + b.dataset.urg); if (!sel) return; sel.value = sel.value === 'urgent' ? 'normal' : 'urgent'; sel.dispatchEvent(new Event('change', { bubbles: true })); const on = sel.value === 'urgent'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }, true);
document.addEventListener('change', e => { const el = e.target; if (!el || (el.id !== 'nwP' && el.id !== 'dPri')) return; const b = document.querySelector(`[data-urg="${el.id}"]`); if (b) { const on = el.value === 'urgent'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rvsp],[data-rvmine],[data-rvtab]'); if (!b) return; if (b.dataset.rvtab) { S.rvTab = b.dataset.rvtab; S.imgN = 60; if (b.dataset.go) return; } else if (b.dataset.rvsp) { S.rvSp = b.dataset.rvsp; S.imgN = 60; } else { S.rvMine = !S.rvMine; S.imgN = 60; } render(); });
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-wmain]'); if (!b) return; e.stopPropagation();
  const [ctx, u] = b.dataset.wmain.split('|');
  if (ctx === 'new' && S.modal && S.modal.k === 'new') { S.modal.who = [u, ...(S.modal.who || []).filter(x => x !== u)]; return render(); }
  const t = S.open && T(S.open); if (!t || !canEdit(t)) return;
  patchTask(t.id, { assignees: [u, ...(t.assignees || []).filter(x => x !== u)] }, true).then(ok => ok !== false && toast(`${M(u).name}님을 주 담당으로 바꿨어요`));
}, true);
function imgBanner() {
  if (!imgOn() || !isOwner() || (S.view === 'review' && S.rvTab !== 'review') || imgUsed() < IMG_WARN) return '';
  return `<div class="banner w">이미지 저장 공간이 ${fsz(imgUsed())} 찼어요 (1GB 중). ${imgUsed() >= IMG_STOP ? '지금은 새 이미지를 올릴 수 없어요.' : '950MB부터는 새 이미지를 올릴 수 없어요.'} <button class="btn s pr" data-go="review" data-rvtab="imgs">첨부 이미지 정리하기</button></div>`;
}

/* 이미지 칸 동작 (기존 클릭 처리와 따로) */
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('[data-irep],[data-iview],[data-idel],[data-iopen],[data-idl],[data-ifl],[data-imore],[data-isall],[data-idelsel]'); if (!el) return;
  const d = el.dataset, row = id => imgRows().find(r => r.id === id);
  if (d.irep) return imgReplacePick(d.irep);
  if (d.iview) { const list = d.ilist ? imgFiltered().map(x => x.id) : S.modal && S.modal.k === 'img' ? S.modal.list : (() => { const x = row(d.iview); return x ? taskImgs(x.task_id).map(y => y.id) : [d.iview]; })(); S.modal = { k: 'img', id: d.iview, list }; return render(); }
  if (d.idel) { const x = row(d.idel); if (!x) return; const m = S.modal && S.modal.k === 'img' ? S.modal : null; return imgDelAsk([x], () => { if (m) { const rest = (m.list || []).filter(i => i !== x.id && row(i)); if (rest.length) { S.modal = { k: 'img', id: rest[Math.min((m.list || []).indexOf(x.id), rest.length - 1)] || rest[0], list: rest }; render(); } } }); }
  if (d.iopen) { S.modal = null; S.open = d.iopen; return render(); }
  if (d.idl) { const x = row(d.idl); if (x) imgDown(x); return; }
  if (d.ifl) { S.ifl = d.ifl; S.imgN = 60; return render(); }
  if (d.imore) { S.imgN = (S.imgN || 30) + 30; return render(); }
  if (d.isall) { const sel = S.isel || {}; const on = Object.values(sel).some(Boolean); S.isel = on ? {} : Object.fromEntries(imgFiltered().filter(canImgDel).map(x => [x.id, true])); return render(); }
  if (d.idelsel) return imgDelAsk(imgRows().filter(x => (S.isel || {})[x.id]));
});
document.addEventListener('change', e => {
  const el = e.target; if (!el || !el.dataset) return;
  if (el.dataset.imgfile) { const f = [...(el.files || [])]; el.value = ''; return imgUpload(el.dataset.imgfile, f); }
  if (el.dataset.isel) { S.isel = { ...(S.isel || {}), [el.dataset.isel]: el.checked }; return render(); }
  if (el.id === 'iwho') { S.iwho = el.value; S.imgN = 60; return render(); }
  if (el.id === 'iyr') { S.iyr = el.value; S.imgN = 60; return render(); }
  if (el.id === 'isort') { S.isort = el.value; return render(); }
  if (el.id === 'ist') { S.ist = el.value; S.imgN = 30; return render(); }
});
document.addEventListener('input', e => { if (e.target && e.target.id === 'imq') { S.imq = e.target.value; S.imgN = 60; clearTimeout(S.imqT); S.imqT = setTimeout(render, 200); } });
document.addEventListener('dragover', e => { const z = e.target.closest && e.target.closest('[data-imgdrop]'); if (!z || !e.dataTransfer || ![...(e.dataTransfer.types || [])].includes('Files')) return; e.preventDefault(); z.classList.add('over'); });
document.addEventListener('dragleave', e => { const z = e.target.closest && e.target.closest('[data-imgdrop]'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('over'); });
document.addEventListener('drop', e => { const z = e.target.closest && e.target.closest('[data-imgdrop]'); if (!z || !e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return; e.preventDefault(); z.classList.remove('over'); imgUpload(z.dataset.imgdrop, e.dataTransfer.files); });
document.addEventListener('paste', e => { const t = S.open && T(S.open); if (!t || !document.querySelector('.drawer') || S.modal) return; const fs = [...((e.clipboardData && e.clipboardData.files) || [])].filter(f => IMG_TYPES.test(f.type)); if (!fs.length) return; e.preventDefault(); if (!canEdit(t)) return toast('이 업무를 고칠 수 있는 사람만 이미지를 붙일 수 있어요'); imgUpload(t.id, fs); });
document.addEventListener('keydown', e => { if (!S.modal || S.modal.k !== 'img') return; if (e.key === 'Escape') { S.modal = null; return render(); } const l = S.modal.list || [], i = l.indexOf(S.modal.id); if (e.key === 'ArrowLeft' && i > 0) { S.modal = { ...S.modal, id: l[i - 1] }; render(); } if (e.key === 'ArrowRight' && i >= 0 && i < l.length - 1) { S.modal = { ...S.modal, id: l[i + 1] }; render(); } });

/* ================= 업무 상세 서랍 ================= */
/* 담당자: 지정된 사람만 칩으로 보여 주고, 추가·바꾸기·빼기 */
/* v40 (12/23 LUX "주담당 1명이 점수 100%", "지금 넣어줘"): 담당자 목록의 첫 사람이 주 담당, 나머지는 보조.
   업무 상세·새 업무에서 "주 담당으로"를 누르면 그 사람이 맨 앞으로 와요. 기존 업무도 첫 담당자가 주 담당이에요. */
/* v53 (12/23 LUX "메인작업자 (주), 지원작업자 (부)"): 둘 다 아바타보다 작은 동그라미. 부를 누르면 그 사람이 주 담당이 돼요 */
const mainMark = (ctx, list, i, u, ed) => (ctx === 'natt' || list.length < 2) ? '' : i === 0 ? '<span class="wmain" title="주 담당">주</span>' : ed ? `<button type="button" class="wmain sub" data-wmain="${ctx}|${esc(u)}" title="부 담당 · 누르면 ${esc(M(u).name)}님이 주 담당이 돼요" aria-label="${esc(M(u).name)}님을 주 담당으로">부</button>` : '<span class="wmain sub" title="부 담당">부</span>';
function whoChips(list, ctx, ed) {
  const chips = list.map((u, i) => `<span class="wch${i === 0 && list.length > 1 && ctx !== 'natt' ? ' main' : ''}">${mainMark(ctx, list, i, u, ed)}${av(u, 's')}${ed ? `<button type="button" class="wn" data-wrep="${ctx}|${esc(u)}" title="다른 사람으로 바꾸기">${esc(M(u).name)}</button><button type="button" class="x" data-wdel="${ctx}|${esc(u)}" aria-label="${esc(M(u).name)} 빼기">${ic('x')}</button>` : `<span class="wn">${esc(M(u).name)}</span>`}</span>`).join('');
  return `<div class="whoc">${chips || '<span class="pill">미지정</span>'}${ed ? `<button type="button" class="btn s so" data-wadd="${ctx}">${list.length ? '+ 추가·변경' : (ctx === 'natt' ? '참석자 지정' : '담당자 지정')}</button>${list.length > 1 ? `<button type="button" class="btn s gh" data-wclear="${ctx}">모두 빼기</button>` : ''}` : ''}</div>`;
}
function pickerHtml(ctx, cur) {
  const p = S.pick; if (!p || p.ctx !== ctx) return '';
  const dt = ctx === 'drawer' && S.open && T(S.open), sid = dt ? tSp(dt) : ctx === 'natt' ? (S.mpart || myPart()) : spId();
  const pool = multiPart() ? [...partPeople(sid), ...people().filter(x => cur.includes(x.user_id) && partOf(x.user_id) !== sid)] : people();
  const list = p.mode === 'replace' ? pool.filter(x => !cur.includes(x.user_id)) : pool;
  return `<div class="pkanchor"><div class="picker pop" role="group" aria-label="${ctx === 'natt' ? '참석자' : '담당자'} 고르기"><div class="note" style="margin-bottom:8px">${p.mode === 'replace' ? `${esc(M(p.target).name)}님 대신 ${ctx === 'natt' ? '참석할' : '맡을'} 사람을 골라 주세요` : `${ctx === 'natt' ? '참석한' : '맡을'} 사람을 모두 골라 주세요 (여러 명 가능)`}</div>
    ${list.length ? `<div class="pkgrid">${list.map(x => `<button type="button" class="pkc" data-pkt="${esc(x.user_id)}" aria-pressed="${p.sel.includes(x.user_id)}" title="${esc(x.name)}${x.role === 'leader' ? ' · 파트장' : ''}">${av(x.user_id, 's')}<span class="wn">${esc(x.name)}</span></button>`).join('')}</div>` : '<p class="note">고를 사람이 없어요.</p>'}
    <div class="mact" style="margin-top:10px"><button type="button" class="btn s" data-pkx="1">닫기</button><button type="button" class="btn s pr" data-pkok="${ctx}">적용</button></div></div></div>`;
}
function renderDrawer() {
  const t = S.open && T(S.open);
  if (!t) { $('#drawer').innerHTML = ''; S.open = null; S.dLast = null; return; }
  const ed = canEdit(t), dis = ed ? '' : 'disabled';
  const cms = D.comments.filter(c => c.task_id === t.id).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const subs = t.subtasks || [], dn = subs.filter(s => s.done).length;
  const mention = s => esc(s).replace(/@([^\s@]{1,12})/g, (m, n) => people().some(p => p.name === n) ? `<span class="mn">@${n}</span>` : m);
  const vers = t.versions || [], fixes = t.fixes || [];
  /* v46 (12/23 LUX "손댈 때마다 좌우로 깜빡"): 다시 그릴 때마다 열림 애니메이션이 돌고 스크롤이 맨 위로 가던 것을,
     처음 열 때만 애니메이션하고 같은 업무면 스크롤 위치를 그대로 둬요 */
  const oldA = document.querySelector('#drawer aside.drawer'), same = !!oldA && S.dLast === t.id, keepY = same ? oldA.scrollTop : 0; S.dLast = t.id;
  $('#drawer').innerHTML = `<div class="scrim${same ? '' : ' anim'}" data-a="close"></div><aside class="drawer${same ? '' : ' anim'}" role="dialog" aria-modal="true" aria-label="업무 상세">
    <div class="srow" style="margin:0"><span class="crumb">${esc(t.dept ? dName(t.dept).replace('·', ' / ') : '부서 없음')} / ${SN[t.stage]}</span><span><button class="btn gh s" data-a="copylink">제목 복사</button><button class="x" data-a="close" aria-label="닫기">${ic('x')}</button></span></div>
    <div class="dhead">${tag(t.dept)}${fixes.length ? `<span class="pill bad">수정 ${fixes.length}회</span>` : '<span class="pill">수정 0회</span>'}</div><input class="title" id="dTitle" value="${esc(t.title)}" ${dis} aria-label="업무 이름">
    ${ed ? '' : `<div class="banner w" style="margin-bottom:10px">${(t.assignees || []).length ? '다른 사람 업무라 읽기만 할 수 있어요. 댓글은 남길 수 있어요.' : `아직 담당자가 없는 업무예요. "내가 맡기"를 누르면 담당자가 되고 일정과 내용을 직접 정할 수 있어요. <button type="button" class="btn s pr" data-claim="${t.id}">내가 맡기</button>`}</div>`}
    <div class="seg" role="group" aria-label="진행 단계">${STAGES.map(([k, n]) => `<button class="st-${k}" data-stage-set="${k}" aria-pressed="${t.stage === k}" ${dis}><i></i>${n}</button>`).join('')}</div>
    <div class="kvs">
      <div class="kv" style="grid-column:1/-1;align-items:start"><span style="padding-top:6px">담당자</span><div>${whoChips(t.assignees || [], 'drawer', ed)}${!ed && !(t.assignees || []).length ? `<button type="button" class="btn s so" data-claim="${t.id}" style="margin-top:6px">내가 맡기</button>` : ''}${pickerHtml('drawer', t.assignees || [])}</div></div>
      <div class="kv"><span>시작일</span><input class="f" type="date" id="dStart" value="${esc(t.start_date || '')}" ${dis} style="height:34px"></div>
      <div class="kv"><span>마감일</span><span style="display:flex;gap:6px;align-items:center"><input class="f" type="date" id="dDue" value="${esc(t.due || '')}" ${dis} style="height:34px">${late(t) ? `<span class="dt bad">${diff(t.due, today())}일 지남</span>` : ''}</span></div>
      <div class="kv"><span>우선순위</span><div class="prirow"><select class="f" id="dPri" ${dis} style="height:34px">${opts(PRI, t.pri)}</select>${urgChip('dPri', t.pri, !!dis)}</div></div>
      <div class="kv"><span>요청 부서</span><select class="f" id="dDept" ${dis} style="height:34px">${dOpts(t.dept, tSp(t))}</select></div>
      ${needConf(t.kind) ? `<div class="kv"><span>컨펌자</span>${ownerSelf(t) ? '<span class="note">팀장 본인 업무 · 자동 통과</span>' : `<select class="f" id="dConf" ${dis} style="height:34px"><option value="">선택</option>${confOpts(t.assignees, t.created_by).map(p => `<option value="${esc(p.user_id)}"${p.user_id === t.confirmer ? ' selected' : ''}>${esc(p.name)} (${rank(p.user_id) === 3 ? '팀장' : '파트장'})</option>`).join('')}</select>`}</div>` : ''}
      <div class="kv"><span>컨펌일</span><span class="note">${t.confirm_at ? fmt(t.confirm_at) : '-'}</span></div>
      <div class="kv"><span>완료일</span><span class="note">${t.done_at ? fmt(t.done_at) : '-'}</span></div>
    </div>
    ${t.stage === 'draft' && late(t) ? `<label class="block${!t.block ? ' need' : ''}"><b>지연 사유</b><input id="dBlock" value="${esc(t.block || '')}" placeholder="시안 마감이 지났어요. 지연 사유를 적어 주세요" ${dis}></label>` : t.block ? `<p class="note blk">지난 지연 사유: ${esc(t.block)}</p>` : ''}
    <div class="h3 dfstart">수정 요청 기록 <span class="m">${fixes.length}회 · 적을 때마다 수정 횟수가 1씩 올라가요</span></div>
    ${fixes.length ? `<ol class="fixlog">${fixes.map((f, i) => `<li><span class="fn">${i + 1}회</span><div class="fb">${esc([(f.items || []).map(fxName).join(', '), f.text].filter(Boolean).join(' · ') || '내용 없음')}<span class="note"> · ${f.by ? esc(M(f.by).name) : '기록 이전'}${f.at ? ' · ' + stamp(f.at) : ''}</span></div>${isLeader() ? `<button class="x" data-fxdel="${i}" aria-label="${i + 1}회 기록 지우기" title="잘못 적은 기록 지우기 (팀장·파트장)">${ic('x')}</button>` : ''}</li>`).join('')}</ol>` : '<p class="note">아직 수정 요청이 없어요.</p>'}
    ${ed ? `<form id="fixLine" class="fixline"><div class="seg sm" role="group" aria-label="수정 항목">${FIXITEMS.map(it => `<button type="button" data-dfi="${esc(it)}" aria-pressed="${(S.dfi || []).includes(it)}">${esc(it)}</button>`).join('')}</div><div class="addrow"><input class="f" id="fxL" maxlength="120" placeholder="기타 수정 요청 사항을 한 줄로 적어 주세요"><button class="btn so">기록</button></div></form>` : ''}
    <div class="h3" data-fname="하위 업무">${esc(subLab(t))} <span class="m">${dn}/${subs.length}</span>${subs.length ? `<span class="prog" style="width:160px"><span class="b"><i style="width:${dn / subs.length * 100}%"></i></span></span>` : ''}</div>
    ${subs.map((s, i) => `<div class="sub${s.done ? ' done' : ''}${S.subFocus === i ? ' hl' : ''}"><button class="ck${s.done ? ' on' : ''}" data-sub="${i}" ${dis} aria-label="하위 업무 완료">${s.done ? ic('check') : ''}</button><span class="t">${esc(s.t)}</span><select data-subw="${i}" ${dis} aria-label="하위 담당">${pOpts(s.who, '담당')}</select><input type="date" data-subd="${i}" value="${esc(s.due || '')}" ${dis} aria-label="하위 마감"><button class="x" data-subx="${i}" ${dis} aria-label="하위 업무 지우기">${ic('x')}</button></div>`).join('')}
    ${ed ? `<form class="addrow" id="subForm"><input class="f" id="subT" placeholder="하위 업무 추가" required><button class="btn so">추가</button></form>` : ''}
    <div class="h3">메모${(t.memo || '').trim() ? ' <span class="m">적어 둔 메모 있음</span>' : ''}</div>
    <textarea class="f memo" id="dMemo" rows="3" placeholder="메모를 적어 두세요. 다른 곳을 누르면 저장돼요." ${dis}>${esc(t.memo || '')}</textarea>
    <div class="h3">시안 <span class="m">${vers.length ? 'v' + vers.length : '시안 없음'}${imgOn() ? ` · 이미지 ${taskImgs(t.id).length}/${IMG_PER_TASK}장` : ''}</span></div>
    <!-- v53 (12/23 LUX "통과 수정요청과 같은 버튼은 필요없음"): 시안 통과·수정 요청 버튼 뺌 -->
    ${vers.map((v, k) => { const lk = isUrl(v.u) ? v.u : '', txt = lk ? lk.replace(/^https?:\/\//, '') : (v.note || ''), meta = `${M(v.by).name} · ${v.at ? hm(v.at) : ''}`; return `<div class="ver vline" title="${esc(meta)}"><span class="vn">v${v.n}</span>${lk ? `<a class="vtxt" href="${esc(lk)}" target="_blank" rel="noopener">${esc(txt)}</a>` : `<span class="vtxt">${esc(txt)}</span>`}${lk ? `<button type="button" class="vcopy" data-vcopy="${k}" title="링크 복사" aria-label="v${v.n} 링크 복사"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg></button>` : ''}</div>`; }).join('')}
    ${drawerImgs(t, ed)}
    ${ed ? `<form class="addrow" id="verForm"><input class="f" id="vU" placeholder="시안 링크 (예: https://figma.com/… PC·MO 2안) · 이미지만 첨부했으면 비워 둬도 돼요"><button class="btn so">올리기</button></form>` : ''}
    <div class="h3">파일·링크 <span class="m">${(t.links || []).length}</span></div>
    <div class="links">${(t.links || []).map((l, i) => `<div class="lk">${isUrl(l.u) ? `<a href="${esc(l.u)}" target="_blank" rel="noopener">${ic('link')} ${esc(l.l || '링크')}</a>` : `<b>${esc(l.l || '경로')}</b>`}<span class="u">${esc(l.u)}</span>${ed ? `<button class="x" data-lx="${i}" aria-label="링크 지우기">${ic('x')}</button>` : ''}</div>`).join('') || ''}</div>
    ${ed ? `<form class="addrow" id="linkAdd"><input class="f" id="lU" required placeholder="피그마·드라이브·사내 서버 경로를 붙여 두세요"><button class="btn so">붙이기</button></form>` : ''}
    <div class="h3">댓글 <span class="m">${cms.length}</span></div>
    ${cms.map(c => `<div class="cm">${av(c.author)}<div style="flex:1"><b>${esc(M(c.author).name)}</b><span class="w">${ago(c.created_at)}</span><div class="tx">${mention(c.body)}</div></div>${c.author === S.me || isLeader() ? `<button class="x" data-cdel="${c.id}" aria-label="댓글 지우기">${ic('x')}</button>` : ''}</div>`).join('')}
    <form class="cbox" id="cmForm"><textarea id="cmT" placeholder="댓글 쓰기 · @이름으로 팀원 부르기" required></textarea><button class="btn pr">보내기</button></form>
    <div class="mlist">${people().map(p => `<button type="button" class="btn s gh" data-at="${esc(p.name)}">@${esc(p.name)}</button>`).join('')}</div>
    ${logBlock(t)}
    <div class="note dend" style="margin-top:16px">만든 사람 ${esc(M(t.created_by).name)} · ${t.created_at ? hm(t.created_at) : ''}${t.request_id ? ' · 요청 접수함에서 옴' : ''}</div>
    ${canDel(t) ? `<div class="mact"><button class="btn dg" data-a="deltask">업무 지우기</button></div>` : ''}
  </aside>`;
  foldDrawer();
  if (keepY) { const na = document.querySelector('#drawer aside.drawer'); if (na) na.scrollTop = keepY; }
}
/* v41 (12/23 LUX "수정요청 이하 각 섹션별 접었다 펼쳤다", "아니 각각 접었다 펼쳤다"): 수정 요청 기록·하위 업무·메모·시안·파일·링크·댓글·활동 기록을 각각 접고 펼쳐요. 시안 버전과 첨부 이미지는 "시안" 한 섹션(링크 또는 이미지).
   처음엔 모두 접혀 있고 제목 옆 개수만 보여요. 펼친 섹션은 이 브라우저에 기억해요. */
const FOLD_KEY = 'dfopen_v1'; // 12/23 LUX "다 펼쳐져 있어서 너무 길어": 처음엔 모두 접고, 펼친 섹션만 기억해요
const foldK = n => n === '시안' ? '시안@52' : n; // v52: 예전에 접어 둔 시안 기억은 새로 시작
const foldGet = () => { try { return JSON.parse(localStorage.getItem(FOLD_KEY) || '{}') || {}; } catch (_) { return {}; } };
function foldDrawer() {
  const a = document.querySelector('#drawer aside.drawer'); if (!a) return;
  const st = foldGet(), kids = [...a.children], tk = S.open && T(S.open), nsub = ((tk && tk.subtasks) || []).length;
  /* 12/23 LUX "메모랑 댓글은 기본 열어주고 하위업무는 있는 경우만": 처음 펼침 기본값. 직접 열고 닫은 건 기억한 대로 */
  const nsian = tk ? ((tk.versions || []).length + (imgOn() ? taskImgs(tk.id).length : 0)) : 0; // v52 (12/23 LUX "첨부된 파일을 볼 수가 없네"): 시안·이미지가 있으면 시안 섹션도 펼침
  const defOpen = n => n === '메모' || n === '댓글' || (n === '하위 업무' && nsub > 0) || (n === '시안' && nsian > 0);
  let i = kids.findIndex(e => e.classList.contains('dfstart')); if (i < 0) return;
  while (i < kids.length) {
    const h = kids[i]; if (h.classList.contains('dend')) break;
    if (!h.classList.contains('h3')) { i++; continue; }
    const tn = h.firstChild && h.firstChild.nodeType === 3 ? h.firstChild : null, shown = (tn ? tn.textContent : h.textContent).trim(), name = h.dataset.fname || shown; // v56: 보이는 이름과 접기 기억 이름을 나눠요
    if (tn) { const sp = document.createElement('span'); sp.className = 'fname'; sp.textContent = shown; h.replaceChild(sp, tn); }
    const sec = document.createElement('section'); sec.className = 'dfold'; sec.dataset.fold = name;
    h.before(sec); sec.appendChild(h);
    h.classList.add('foldh'); h.setAttribute('role', 'button'); h.tabIndex = 0;
    const ch = document.createElement('span'); ch.className = 'fchev'; ch.setAttribute('aria-hidden', 'true'); h.appendChild(ch);
    const body = document.createElement('div'); body.className = 'fbody'; sec.appendChild(body);
    i++;
    while (i < kids.length && !kids[i].classList.contains('h3') && !kids[i].classList.contains('dend')) { body.appendChild(kids[i]); i++; }
    const shut = !(foldK(name) in st ? !!st[foldK(name)] : defOpen(name)) && !(name === '하위 업무' && S.subFocus != null) && !(name === '시안' && S.sianOpen); if (name === '시안' && S.sianOpen) S.sianOpen = false;
    sec.classList.toggle('shut', shut); h.setAttribute('aria-expanded', String(!shut));
  }
}
function foldTog(h) {
  const sec = h.parentElement, shut = !sec.classList.contains('shut');
  sec.classList.toggle('shut', shut); h.setAttribute('aria-expanded', String(!shut));
  const st = foldGet(); st[foldK(sec.dataset.fold)] = shut ? 0 : 1;
  try { localStorage.setItem(FOLD_KEY, JSON.stringify(st)); } catch (_) {}
}
document.addEventListener('click', e => {
  const h = e.target.closest && e.target.closest('#drawer .foldh'); if (!h) return;
  if (e.target.closest('a,button,input,select,textarea,label')) return;
  foldTog(h);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const h = e.target.closest && e.target.closest('#drawer .foldh'); if (!h || e.target !== h) return;
  e.preventDefault(); foldTog(h);
});

/* ================= 모달 ================= */
/* v61 파트 칸 안 편집: 한 줄에 사이트 하나 (12/24 LUX "여기서 편집하는 화면이 불편해") */
function deptCompact(m) {
  const ppl = people(), pshow = x => !m.ps || !x.old || m.ps.includes(x.old);
  const who = (x, i, w, lb) => { const sel = (w === 'b' ? x.backups : x.owners) || [], k = i + '|' + w;
    return `<span class="pkin dcw">${sel.map(u => `<span title="${esc(M(u).name)}">${av(u, 's')}</span>`).join('')}<button type="button" class="dadd" data-dpop="${k}" aria-expanded="${m.dpop === k}" aria-label="${esc(x.n)} ${lb} 고르기" title="${lb} 고르기">+</button>${m.dpop === k ? `<div class="picker pop" role="group" aria-label="${esc(x.n)} ${lb} 고르기"><div class="note" style="margin-bottom:8px">${lb}를 모두 골라 주세요 (여러 명 가능)</div><div class="pkgrid">${ppl.map(p => `<button type="button" class="pkc" data-dop="${i}|${w}|${esc(p.user_id)}" aria-pressed="${sel.includes(p.user_id)}">${av(p.user_id, 's')}<span class="wn">${esc(p.name)}</span></button>`).join('')}</div><div class="mact" style="margin-top:10px"><button type="button" class="btn s pr" data-dpop="">완료</button></div></div>` : ''}</span>`; };
  return `<div class="dct"><div class="dctr dcth note"><span>색</span><span>사이트</span><span>하위 부서</span><span>담당자</span><span>업무 대체자</span><span></span></div>
    ${m.dl.map((x, i) => !pshow(x) ? '' : `<div class="dctr"><select class="f dcol" data-dc="${i}" aria-label="${esc(x.n)} 색">${TAGC.map(([c, n]) => `<option value="${c}"${(x.c || DEPTC[x.n] || 'gy') === c ? ' selected' : ''}>${n}</option>`).join('')}</select><input class="f dcn" data-dn="${i}" maxlength="20" value="${esc(x.n)}" aria-label="사이트 이름">
      <span class="dsubc">${x.subs.map((b, j) => `<span class="dschip"><input data-dsn="${i}.${j}" maxlength="20" value="${esc(b.n)}" size="${Math.max(3, (b.n || '').length + 1)}" placeholder="이름" aria-label="${esc(x.n)} 하위 부서"><button type="button" data-dsdel="${i}.${j}" aria-label="${esc(b.n || '하위 부서')} 지우기">×</button></span>`).join('')}<button type="button" class="dadd" data-dsadd="${i}" aria-label="${esc(x.n)} 하위 부서 추가" title="하위 부서 추가">+</button></span>
      ${who(x, i, 'o', '담당자')}${who(x, i, 'b', '업무 대체자')}<button type="button" class="btn s gh" data-ddel="${i}" aria-label="${esc(x.n)} ${x.old ? '이 파트에서 빼기' : '지우기'}" title="${x.old ? '이 파트에서만 빼요. 사이트는 남아요' : '지우기'}">${ic('x')}</button></div>`).join('')}</div>
    <div class="addrow" style="margin-top:8px"><input class="f" id="dNew" maxlength="20" placeholder="사이트 이름 (있는 사이트를 적으면 이 파트에 다시 넣어요)"><button type="button" class="btn" data-a="dadd">추가</button></div>
    <p class="note">이름을 바꾸면 그 이름이 붙은 업무도 새 이름으로 옮겨져요. X는 이 파트에서만 빼요.</p>
    <div class="mact"><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="dsave">저장</button></div>`;
}
function deptBody(m, inline) {
  let body = '';
    const ppl = people(), opt = (v, none) => `<option value="">${none}</option>` + ppl.map(p => `<option value="${esc(p.user_id)}"${p.user_id === v ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
    const pshow = x => !m.part || !m.ps || !x.old || m.ps.includes(x.old);
    body = `<h2>${m.part ? esc(spName(m.part)) + ' 요청 부서 편집' : '요청 부서·업무 칩 편집'}</h2>${m.part ? '<p class="note">이 파트가 받는 사이트의 이름·색·담당자·업무 대체자·하위 부서를 고쳐요. 새로 추가한 사이트는 이 파트에 들어가요. 사이트 옆 X는 이 파트에서만 빼고, 사이트 자체는 남겨요.</p>' : ''}<p class="note">이름을 바꾸면 그 이름이 붙은 업무도 새 이름으로 옮겨져요. 지운 사이트·하위 부서·칩이 붙은 업무는 이름을 그대로 두고 회색으로 보여요.</p>
    <h3 class="h3">요청 사이트 (1차 분류)</h3><p class="note">담당자와 업무 대체자는 사이트마다 정하고, 하위 부서는 사이트를 따라가요.</p><div class="drow drow2 note"><span>사이트 이름</span><span>색</span><span></span></div>
    ${m.dl.map((x, i) => !pshow(x) ? '' : `<div class="dsite"><div class="drow drow2"><input class="f" data-dn="${i}" maxlength="20" value="${esc(x.n)}" aria-label="사이트 이름"><select class="f" data-dc="${i}" aria-label="색">${TAGC.map(([c, n]) => `<option value="${c}"${(x.c || DEPTC[x.n] || 'gy') === c ? ' selected' : ''}>${n}</option>`).join('')}</select><button type="button" class="btn s gh" data-ddel="${i}" aria-label="${esc(x.n)} ${m.part && x.old ? '이 파트에서 빼기' : '지우기'}" title="${m.part && x.old ? '이 파트에서만 빼요. 사이트는 남아요' : '지우기'}">${ic('x')}</button></div>
      ${[['o', '담당자', x.owners || []], ['b', '업무 대체자', x.backups || []]].map(([w, lb, sel]) => `<div class="downs"><span class="note dol">${lb}</span><span class="dchips">${sel.map(u => pchip(u)).join('') || '<span class="note">없음</span>'}</span><span class="pkin"><button type="button" class="btn s so" data-dpop="${i}|${w}" aria-expanded="${m.dpop === i + '|' + w}">${sel.length ? '+ 추가·변경' : '+ 고르기'}</button>${m.dpop === i + '|' + w ? `<div class="picker pop" role="group" aria-label="${esc(x.n)} ${lb} 고르기"><div class="note" style="margin-bottom:8px">${lb}를 모두 골라 주세요 (여러 명 가능)</div><div class="pkgrid">${ppl.map(p => `<button type="button" class="pkc" data-dop="${i}|${w}|${esc(p.user_id)}" aria-pressed="${sel.includes(p.user_id)}">${av(p.user_id, 's')}<span class="wn">${esc(p.name)}</span></button>`).join('')}</div><div class="mact" style="margin-top:10px"><button type="button" class="btn s pr" data-dpop="">완료</button></div></div>` : ''}</span></div>`).join('')}
      <div class="dsubl">${x.subs.map((b, j) => `<span class="dsub"><input class="f" data-dsn="${i}.${j}" maxlength="20" value="${esc(b.n)}" placeholder="하위 부서 이름" aria-label="${esc(x.n)} 하위 부서 이름"><button type="button" class="btn s gh" data-dsdel="${i}.${j}" aria-label="${esc(b.n || '하위 부서')} 지우기">${ic('x')}</button></span>`).join('')}<button type="button" class="btn s gh" data-dsadd="${i}">${ic('plus')}하위 부서</button></div></div>`).join('')}
    <div class="addrow" style="margin-top:8px"><input class="f" id="dNew" maxlength="20" placeholder="${m.part ? '사이트 이름 (있는 사이트를 적으면 이 파트에 다시 넣어요)' : '새 사이트 이름'}"><button type="button" class="btn" data-a="dadd">추가</button></div>
    ${m.part ? '' : `<h3 class="h3" style="margin-top:16px">업무 칩</h3><p class="note">새 업무를 만들 때 고르는 업무 성격이에요. "PC·모바일"을 켜면 PC시안과 모바일 시안 하위 업무가 자동으로 생겨요.</p>
    ${m.kl.map((x, i) => `<div class="krow"><input class="f" data-kn="${i}" maxlength="20" value="${esc(x.n)}" aria-label="칩 이름"><label class="note"><input type="checkbox" class="tg" data-kp="${i}"${x.pcmo ? ' checked' : ''}> PC·모바일</label><button type="button" class="btn s gh" data-kdel="${i}" aria-label="${esc(x.n)} 지우기">${ic('x')}</button></div>`).join('')}
    <div class="addrow" style="margin-top:8px"><input class="f" id="kNew" maxlength="20" placeholder="새 업무 칩 이름"><button type="button" class="btn" data-a="kadd">추가</button></div>`}
    <div class="mact"><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="dsave">저장</button></div>`;
  if (inline) body = body.replace(/^<h2>[^<]*<\/h2>/, '');
  return body;
}
function renderModal() {
  const m = S.modal; if (!m) { $('#modal').innerHTML = ''; return; }
  if (m.k === 'depts' && m.part) { $('#modal').innerHTML = ''; return; } // v61 파트 편집은 팝업 없이 파트 칸 안에서 (12/24 LUX "팝업창 목록 보기 불편해")
  if (m.k === 'img') { const h = imgModal(m); if (!h) { S.modal = null; $('#modal').innerHTML = ''; return; } $('#modal').innerHTML = h; return; } // v32 첨부 이미지 크게 보기
  let body = '';
  if (m.k === 'new') {
    const f = m.f || {};
    body = `<form id="newForm"><h2>새 업무</h2><p class="note">담당자는 처음엔 미지정이에요. 필요하면 "담당자 지정"으로 여러 명을 고를 수 있어요.</p>
      <label class="l" for="nwT">업무 이름</label><div class="nwt"><input class="f" id="nwT" required value="${esc(f.title || '')}" placeholder="예: 1월 프로모션 배너"><button type="button" class="pdot lab${m.plan ? ' on' : ''}" data-nwplan="1" role="radio" aria-checked="${!!m.plan}" title="기획서 ${m.plan ? '있음' : '없음'}">${m.plan ? ENV_OPEN : ENV_SHUT}</button><span class="note">기획서 있음</span></div>
      <div class="fields"><div><label class="l" for="nwK">업무 성격 <b class="req" aria-label="필수">*</b></label><div class="prirow"><select class="f" id="nwK" aria-required="true"><option value="">선택</option>${kindNames().map(k => `<option${k === f.kind ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select>${urgChip('nwP', f.pri || 'normal')}</div></div>
      <div><label class="l" for="nwD">요청 부서</label><select class="f" id="nwD">${dOpts(f.dept, spId())}</select></div>
      <div><label class="l" for="nwS">시작일</label><input class="f" type="date" id="nwS" value="${esc(f.start_date || '')}"></div>
      <div><label class="l" for="nwE">마감일</label><input class="f" type="date" id="nwE" value="${esc(f.due || '')}"></div>
      <div><label class="l" for="nwP">우선순위</label><select class="f" id="nwP">${opts(PRI, f.pri || 'normal')}</select></div>
      ${needConf(f.kind) ? (topRank(m.who, S.me) >= 4 ? '<div><label class="l">컨펌자</label><p class="note" style="margin-top:10px">팀장 본인 업무라 컨펌 없이 자동 통과돼요.</p></div>' : `<div><label class="l" for="nwC">컨펌자</label><select class="f" id="nwC"><option value="">선택</option>${confOpts(m.who, S.me).map(p => `<option value="${esc(p.user_id)}"${p.user_id === f.confirmer ? ' selected' : ''}>${esc(p.name)} (${rank(p.user_id) === 3 ? '팀장' : '파트장'})</option>`).join('')}</select></div>`) : ''}
</div>
      <label class="l">담당자${m.autoWho && (m.who || [])[0] === m.autoWho ? ' <span class="note">· 이 사이트 담당자로 자동 지정했어요. 바꿔도 돼요</span>' : m.ownN > 1 ? ' <span class="note">· 이 사이트는 담당자가 여러 명이라 직접 골라 주세요</span>' : ''}</label>${whoChips(m.who || [], 'new', true)}${pickerHtml('new', m.who || [])}
      <label class="l" for="nwM">메모 (선택)</label><textarea class="f memo" id="nwM" rows="3" placeholder="업무 내용이나 참고할 점을 적어 두세요">${esc(f.memo || '')}</textarea>
      <div class="mact"><button type="button" class="btn" data-a="mclose">닫기</button><button class="btn pr">만들기</button></div></form>`;
  } else if (m.k === 'text') {
    body = `<form id="textForm"><h2>${esc(m.title)}</h2><p class="note">${esc(m.sub || '')}</p><textarea id="mtx" required placeholder="${esc(m.ph || '')}"></textarea><div class="mact"><button type="button" class="btn" data-a="mclose">닫기</button><button class="btn pr">${esc(m.ok || '보내기')}</button></div></form>`;
  } else if (m.k === 'info') {
    body = `<h2>${esc(m.title)}</h2><p class="note" style="font-size:14px;color:var(--t2)">${esc(m.sub)}</p><div class="mact"><button class="btn pr" data-a="mclose">알겠어요</button></div>`;
  } else if (m.k === 'sianneed') {
    body = `<div class="sianneed">${ic('clip')}<h2>${esc(m.title)}</h2><p>${esc(m.sub)}</p></div><div class="mact"><button class="btn gh" data-a="mok">첨부 없이 넘기기</button><button class="btn pr" data-a="siango">시안 첨부하러 가기</button></div>`;
  } else if (m.k === 'confirm') {
    body = `<h2>${esc(m.title)}</h2><p class="note" style="font-size:14px;color:var(--t2)">${esc(m.sub)}</p><div class="mact"><button class="btn" data-a="mclose">닫기</button><button class="btn ${m.danger ? 'dg' : 'pr'}" data-a="mok">${esc(m.ok)}</button></div>`;
  } else if (m.k === 'fixreq') {
    const x = T(m.id);
    body = `<form id="fixForm"><h2>수정 요청</h2><p class="note">${esc(x ? x.title : '')} · 담당자에게 알림이 가고 수정 회차가 1 늘어요. 항목을 고르거나, 기타 요청은 한 줄로 적어 주세요.</p>
      <div class="seg" role="group" aria-label="수정 항목" style="margin-top:10px">${FIXITEMS.map(it => `<button type="button" data-fi="${esc(it)}" aria-pressed="${m.sel.includes(it)}">${esc(it)}</button>`).join('')}</div>
      <label class="l" for="fxT">기타 수정 요청 (한 줄)</label><input class="f" id="fxT" placeholder="기타 수정 요청 사항을 한 줄로 적어 주세요" maxlength="120">
      <div class="mact"><button type="button" class="btn" data-a="mclose">닫기</button><button class="btn dg">수정 요청 보내기</button></div></form>`;
  } else if (m.k === 'me') {
    const me = M(S.me), img = m.img === undefined ? me.avatar : m.img;
    const pcs = typeof Notification === 'undefined' ? '이 브라우저는 지원하지 않아요' : Notification.permission === 'granted' ? (PCK.every(([k]) => pcPref()[k]) ? '모두 켜져 있어요' : PCK.some(([k]) => pcPref()[k]) ? '일부만 켜져 있어요' : '모두 꺼 두었어요') : Notification.permission === 'denied' ? '브라우저에서 막혀 있어요. 주소창 왼쪽 자물쇠에서 알림을 허용해 주세요' : '꺼져 있어요';
    body = `<form id="meForm"><h2>내 정보</h2>
      <div class="mepic"><span class="av xl" style="--a:${esc(me.color || '#7C5CFA')}">${okImg(img) ? `<img src="${img}" alt="">` : esc((me.name || '?').slice(0, 1))}</span>
        <label class="btn s so" for="meImg">사진 바꾸기</label><input type="file" id="meImg" accept="image/png,image/jpeg,image/webp" class="vh">${okImg(img) ? '<button type="button" class="btn s gh" data-a="meimgdel">사진 빼기</button>' : ''}</div>
      <div class="fields"><div><label class="l" for="meN">이름</label><input class="f" id="meN" required maxlength="20" value="${esc(me.name)}"></div>
      <div><label class="l">표시 색</label><span class="swp"><button type="button" class="swb cur" style="--sw:${esc(m.col || me.color || '#7C5CFA')}" data-mecolopen="1" aria-label="색 고르기" aria-expanded="${!!m.colOpen}"></button>${m.colOpen ? `<span class="swpop" role="group" aria-label="색 고르기">${COLORS.map(c => `<button type="button" class="swb${c === (m.col || me.color) ? ' on' : ''}" style="--sw:${c}" data-mecol="${c}" aria-label="색 ${c}"></button>`).join('')}</span>` : ''}</span></div>
      <div><label class="l" for="meE">이메일</label><input class="f" id="meE" readonly value="${esc(S.email || me.email || '')}"></div>
      ${S.realRole === 'owner' || BE.kind === 'demo' ? `<div><label class="l" for="meR">역할</label><input class="f" id="meR" readonly value="${ROLE_N[S.role] || '팀원1'}"></div>` : ''}</div>
      ${bdFields(m)}
      ${tipsOn() ? '<p class="note" style="margin-top:6px"><button type="button" class="btn s gh" data-a="tourre">사용법 다시 보기</button></p>' : ''}
      <label class="l" for="mePw">새 비밀번호 (바꿀 때만, 8자 이상)</label><input class="f" type="password" id="mePw" minlength="8" autocomplete="new-password" ${BE.kind === 'sb' ? '' : 'disabled placeholder="예시 화면에서는 바꾸지 않아요"'}>
      <p class="note">이메일과 역할은 팀장이 수파베이스 관리 화면에서 바꿔요.</p>
      <h3 class="h3 pch3">PC 알림 <span class="note">· ${pcs}</span></h3>
      <div class="pcset"><label class="tgrow"><span class="tgt"><b>일괄 설정</b><span class="note">모든 알림을 한 번에 켜고 꺼요</span></span><input type="checkbox" class="tg" data-pcall="tog" ${pcGranted() && PCK.every(([k]) => pcPref()[k]) ? 'checked' : ''} ${typeof Notification === 'undefined' ? 'disabled' : ''} aria-label="PC 알림 일괄 설정"></label>
      <div class="pckinds">${PCK.map(([k, n, ds]) => `<label class="tgrow s"><span class="tgt"><b>${n}</b><span class="note">${ds}</span></span><input type="checkbox" class="tg" data-pck="${k}" ${pcGranted() && pcPref()[k] ? 'checked' : ''} ${typeof Notification === 'undefined' ? 'disabled' : ''} aria-label="${n} 알림"></label>`).join('')}</div></div>
      <div class="pctest"><div class="pcst"><span>브라우저 허용: <b class="${pcGranted() ? 'okt' : 'wt'}">${typeof Notification === 'undefined' ? '지원 안 함' : Notification.permission === 'granted' ? '허용됨' : Notification.permission === 'denied' ? '막힘' : '아직 안 물어봄'}</b></span>${BE.kind === 'sb' ? `<span>실시간 연결: <b class="${S.rt === 'SUBSCRIBED' ? 'okt' : 'wt'}">${S.rt === 'SUBSCRIBED' ? '연결됨' : '끊김 (1분마다 다시 받아요)'}</b></span>` : ''}</div><button type="button" class="btn s so" data-a="pctest">테스트 알림 보내기</button></div>
      <details class="pcgd"><summary>PC 알림 사용법 보기</summary>${pcGuide()}</details>
      <div class="mact">${BE.kind === 'sb' ? '<button type="button" class="btn gh" data-a="logout">로그아웃</button>' : ''}<button type="button" class="btn" data-a="mclose">닫기</button><button class="btn pr">저장</button></div></form>`;
  } else if (m.k === 'info') {
    body = `<h2>${esc(m.title)}</h2>${m.lines.map(x => `<p class="note" style="font-size:14px;color:var(--t2)">${esc(x)}</p>`).join('')}<div class="mact"><button class="btn pr" data-a="mclose">확인</button></div>`;
  } else if (m.k === 'depts') {
    body = deptBody(m);
  } else if (m.k === 'ticon') {
    body = `<h2>팀 아이콘 바꾸기</h2><p class="note">팀원 누구나 바꿀 수 있어요. 왼쪽 메뉴 로고와 브라우저 탭 아이콘이 함께 바뀌고, 팀 모두에게 같게 보여요.</p>${tiPicker()}<div class="mact"><button class="btn" data-a="mclose">닫기</button></div>`;
  } else if (m.k === 'pcguide') {
    body = `<h2>PC 알림 사용법</h2>${pcGuide()}<div class="mact">${typeof Notification !== 'undefined' && Notification.permission === 'default' ? '<button class="btn pr" data-a="pcnoti">알림 켜기</button>' : ''}<button class="btn" data-a="mclose">닫기</button></div>`;
  } else if (m.k === 'att') {
    /* v62 근태 체크 (12/24 LUX): 파트장 이상만. 팀원에게는 보이지 않아요(서버에서도 막음). 사유 있음은 점수에 넣지 않아요 */
    const day = m.day, ck = (D.att_checks || []).filter(c => c.day === day), ppl = people().filter(p => p.user_id !== S.me && p.user_id !== S.ownerId);
    const K = [['late10', '지각 10분↑'], ['late20', '지각 20분↑'], ['late30', '지각 30분↑'], ['early', '조퇴'], ['absent', '결근']];
    body = `<h2>근태 체크 · ${fmtW ? fmtW(day) : day}</h2><p class="note">사람마다 해당하는 칸을 누르면 바로 저장돼요. 다시 누르면 지워져요. 이 기록은 체크한 사람과 관리자만 볼 수 있어요.</p>
    <div class="attl">${ppl.map(p => { const mine = ck.filter(c => c.user_id === p.user_id), ex = mine.length ? mine.every(c => c.excused) : !!(m.ex || {})[p.user_id];
      return `<div class="attr"><span class="attn">${av(p.user_id, 's')}${esc(p.name)}</span><span class="attk">${K.map(([k, n]) => `<button type="button" class="fc" data-attk="${esc(p.user_id)}|${k}" aria-pressed="${mine.some(c => c.kind === k)}">${n}</button>`).join('')}</span><label class="note attx"><input type="checkbox" data-attex="${esc(p.user_id)}"${ex ? ' checked' : ''}> 사유 있음</label></div>`; }).join('') || '<p class="note">체크할 사람이 없어요.</p>'}</div>
    <div class="mact" style="margin-top:12px"><button class="btn" data-a="mclose">닫기</button></div>`;
  } else if (m.k === 'room') {
    const ppl = people().filter(p => p.user_id !== S.me);
    body = `<h2>${m.id ? '대화방 이름·초대 바꾸기' : '대화방 만들기'}</h2><p class="note">만든 사람이 방 관리자예요. 초대한 사람만 이 방을 보고 채팅할 수 있어요.</p>
    <label class="l" for="rmN">방 이름</label><input class="f" id="rmN" maxlength="30" value="${esc(m.name || '')}" placeholder="예: 연말 이벤트 작업방">
    <label class="l">초대할 사람 <span class="note">${m.mem.length}명</span></label>
    <div class="pkgrid">${ppl.map(p => `<button type="button" class="pkc" data-rmp="${esc(p.user_id)}" aria-pressed="${m.mem.includes(p.user_id)}">${av(p.user_id, 's')}<span class="wn">${esc(p.name)}</span></button>`).join('')}</div>
    <div class="mact" style="margin-top:14px"><button class="btn s gh" data-a="rmall">모두 초대</button>${multiPart() ? visSpaces().map(x => `<button type="button" class="btn s gh" data-rmpart="${esc(x.id)}">${esc(x.name)} 모두</button>`).join('') : ''}<span style="flex:1"></span><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="rmsave">${m.id ? '저장' : '만들기'}</button></div>`;
  } else if (m.k === 'rep') {
    const r = weekly(), who = t => (t.assignees || []).length ? ' · ' + t.assignees.map(i => M(i).name).join(', ') : '';
    const sec = (h, l, f) => `<h3 class="h3">${h} <span class="m">${l.length}</span></h3>${l.length ? `<ul class="replist">${l.map(f).join('')}</ul>` : '<p class="note">없어요.</p>'}`;
    body = `<h2>이번 주 리포트</h2><p class="note">${fmt(r.ws)} ~ ${fmt(r.we)} · 금요일 기준</p><div class="repd">
    ${sec('완료', r.done, t => `<li>${esc(t.title)}<span class="note">${esc(who(t))} · ${fmt(t.done_at)} 완료</span></li>`)}
    ${sec('지연', r.late, t => `<li>${esc(t.title)}<span class="note">${esc(who(t))} · ${diff(t.due, today())}일 지남${t.block ? ' · ' + esc(t.block) : ''}</span></li>`)}
    ${sec('다음 주 예정', r.next, t => `<li>${esc(t.title)}<span class="note">${esc(who(t))} · ${fmt(t.due)} 마감</span></li>`)}
    ${sec('휴가', r.lv, l => `<li>${esc(M(l.user_id).name)}<span class="note"> · ${fmt(l.from_date)}${l.to_date !== l.from_date ? '~' + fmt(l.to_date) : ''}</span></li>`)}</div>
    <div class="mact"><button class="btn" data-a="mclose">닫기</button><button class="btn pr" data-a="copyrep">리포트 복사</button></div>`;
  } else if (m.k === 'asset') {
    const x = D.assets.find(a => a.id === m.id);
    body = x ? `<span class="pill p">${esc(x.cat)}</span><h2 style="margin-top:8px">${esc(x.title)}</h2>
    ${isLeader() || x.created_by === S.me ? `<form id="aEdF" onsubmit="return false"><label class="l" for="aEdN">메모</label><textarea class="f anote-ed" id="aEdN" rows="7" placeholder="언제 쓰는지, 주의할 점, 계정 안내 등 여러 줄로 적어도 돼요">${esc(x.note || '')}</textarea><div class="arow"><button type="button" class="btn s pr" data-a="asave">메모 저장</button></div></form>` : x.note ? `<div class="anote">${esc(x.note)}</div>` : '<p class="note">메모가 없어요.</p>'}
    ${x.url ? `<label class="l">주소</label><code class="aurl">${esc(x.url)}</code>` : '<p class="note">연결된 주소가 없어요.</p>'}
    <p class="note">${esc(M(x.created_by).name)} · ${ago(x.created_at)}</p>
    <div class="mact"><button class="btn" data-a="mclose">닫기</button>${x.url ? `<button class="btn so" data-acopy="${x.id}">주소 복사</button>` : ''}${isUrl(x.url) ? `<a class="btn pr" href="${esc(x.url)}" target="_blank" rel="noopener">링크 열기</a>` : ''}</div>` : '<p class="note">지워진 자료예요.</p><div class="mact"><button class="btn" data-a="mclose">닫기</button></div>';
  } else if (m.k === 'ngg') {
    body = `<h2>놀금 나눠 쓰기</h2><p class="note">같은 줄 사람끼리 두 회차를 반반 나눠 써요 (홀수면 2:1 또는 1:2). 한 회차가 차면 남은 사람은 다른 회차로 자동 배치되고, 모두 배치되면 줄에 든 모든 사람에게 알림이 가요. 이 구분은 관리자에게만 보여요.</p>
    ${m.g.map((g, r) => `<div class="nggrp"><span class="gn">${r + 1}줄</span>${people().map(p => { const other = m.g.some((y, i) => i !== r && y.includes(p.user_id)); return `<label${other ? ' class="note"' : ''}><input type="checkbox" data-ngg="${r}|${esc(p.user_id)}"${g.includes(p.user_id) ? ' checked' : ''}${other ? ' disabled' : ''}> ${esc(p.name)}</label>`; }).join('')}</div>`).join('')}
    <div class="mact"><button class="btn gh" data-a="nggadd">줄 추가</button><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="nggsave">저장</button></div>`;
  } else if (m.k === 'inv') {
    body = `<h2>${m.uid ? esc(m.name) + '님 초대' : '팀원 초대'}</h2><form id="invForm"><div class="fields"><div class="full"><label class="l" for="ivE">이메일</label><input class="f" id="ivE" type="email" required autocomplete="off" placeholder="name@ebsap.co.kr"></div>
    <div><label class="l" for="ivN">이름</label><input class="f" id="ivN" required maxlength="30" value="${esc(m.name || '')}"${m.uid ? ' readonly' : ''}></div><div><label class="l" for="ivR">권한</label><select class="f" id="ivR">${opts(ROLE_OPTS, m.role || 'member')}</select></div></div>
    <p class="note">받은 사람은 메일 링크로 들어와 비밀번호를 정해요. 무료 메일은 한 시간에 2통 안팎만 보낼 수 있어요.</p>
    <div class="mact"><button type="button" class="btn" data-a="mclose">취소</button><button class="btn pr" id="ivB">초대 보내기</button></div></form>`;
  } else if (m.k === 'navn' && m.one) {
    const k = m.one, cur = navN(k);
    body = `<h2>${esc(cur)}</h2><div class="fields"><div><label class="l" for="nvn_${k}">메뉴 이름</label><input class="f" id="nvn_${k}" data-nvk="${k}" maxlength="20" value="${esc(cur === NAVDEF[k] ? '' : cur)}" placeholder="${esc(NAVDEF[k])}"></div></div>
    <p class="note">기본 이름은 '${esc(NAVDEF[k])}'예요. 바꾼 이름은 왼쪽 메뉴와 화면 제목에 팀 전체가 같게 보여요. 메뉴는 지울 수 없어요.</p>
    <div class="mact"><button class="btn" data-a="navndef"${cur === NAVDEF[k] ? ' disabled' : ''}>기본 이름으로</button><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="navnsave">이름 저장</button></div>`;
  } else if (m.k === 'leafn') {
    const o = ((spaces().find(x => x.id === m.sid) || {}).years || []).find(x => x.y === m.y) || { y: m.y }, def = m.f === 'work' ? '업무' : '휴가', cur = o[m.f] || def;
    body = `<h2>${esc(cur)}</h2><div class="fields"><div><label class="l" for="lfN">메뉴 이름</label><input class="f" id="lfN" maxlength="20" value="${esc(o[m.f] || '')}" placeholder="${def}"></div></div>
    <p class="note">${esc(yName(o))} 폴더 안 '${def}' 메뉴 이름이에요. 기록은 그대로예요. 메뉴는 지울 수 없어요.</p>
    <div class="mact"><button class="btn" data-a="leafdef"${o[m.f] ? '' : ' disabled'}>기본 이름으로</button><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="leafsave">이름 저장</button></div>`;
  } else if (m.k === 'navn') {
    const ks = NAVLIST();
    body = `<h2>${m.one ? '메뉴 이름 바꾸기' : '메뉴 이름'}</h2><p class="note">관리자만 바꿀 수 있고, 바꾼 이름은 팀 전체에 같게 보여요. 비워 두면 기본 이름으로 돌아가요. 20자까지예요.</p>
    <div class="navnl">${ks.map(k => `<div class="navnr"><label class="l" for="nvn_${k}">기본: ${esc(NAVDEF[k])}</label><div class="navni"><input class="f" id="nvn_${k}" data-nvk="${k}" maxlength="20" value="${esc(navN(k) === NAVDEF[k] ? '' : navN(k))}" placeholder="${esc(NAVDEF[k])}"><button type="button" class="btn s so" data-nvreset="${k}">기본 이름으로</button></div></div>`).join('')}</div>
    <div class="mact"><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="navnsave">저장</button></div>`;
  } else if (m.k === 'y1') {
    const o = ((spaces().find(x => x.id === m.sid) || {}).years || []).find(x => x.y === m.y) || { y: m.y }, c = yearData(m.sid, m.y);
    body = `<h2>${esc(yName(o))}</h2><div class="fields"><div><label class="l" for="y1N">폴더 이름</label><input class="f" id="y1N" maxlength="40" value="${esc(o.name || '')}" placeholder="${esc(m.y)}년"></div></div>
    <p class="note">${c.t || c.l ? `이 폴더에 업무 ${c.t}건${c.l ? `·휴가 ${c.l}건` : ''}이 있어요. 지우려면 폴더 안 기록을 모두 지워야 해요.` : '비어 있는 폴더라 지울 수 있어요.'}</p>
    <div class="mact"><button class="btn dg" data-a="ydelask"${c.t || c.l ? ' disabled' : ''}>폴더 지우기</button><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="yren">이름 저장</button></div>`;
  } else if (m.k === 'ydel') {
    body = `<h2>${esc(m.y)}년 폴더를 지울까요?</h2><p class="note">왼쪽 메뉴에서 이 연도 폴더가 없어져요. 확인하려면 로그인 비밀번호를 넣어 주세요.</p>
    <form id="ydF" onsubmit="return false"><label class="l" for="ydPw">${esc(S.email || '')} 계정의 로그인 비밀번호</label><input class="f" id="ydPw" type="password" autocomplete="current-password"></form>
    ${m.err ? `<p class="note bad-t">${esc(m.err)}</p>` : ''}
    <div class="mact"><button class="btn" data-a="mclose">취소</button><button class="btn dg" data-a="ydelok"${m.busy ? ' disabled' : ''}>${m.busy ? '확인하는 중…' : '지우기'}</button></div>`;
  } else if (m.k === 'yadd') {
    const sp = spaces().find(x => x.id === m.sid) || curSp();
    body = `<h2>${esc(sp.name)}에 연도 만들기</h2><p class="note">연도 아래에 업무와 휴가 메뉴가 생겨요. 이름은 나중에 바꿀 수 있어요.</p>
    <div class="fields"><div><label class="l" for="yaY">연도</label><input class="f" id="yaY" inputmode="numeric" maxlength="4" value="${esc(m.next)}"></div>
    <div><label class="l" for="yaN">메뉴 이름</label><input class="f" id="yaN" maxlength="40" placeholder="비우면 ${esc(m.next)}년 (예: ${esc(m.next.slice(2))}_EBS 운영디자인)"></div></div>
    <div class="mact"><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="yaddok">만들기</button></div>`;
  } else if (m.k === 'yedit') {
    const sp = spaces().find(x => x.id === m.sid) || curSp();
    body = `<h2>${esc(sp.name)} 연도 편집</h2><p class="note">메뉴 이름만 바뀌고 업무·휴가 기록은 그대로예요. 연도를 지우려면 왼쪽 메뉴에서 그 연도 옆 … 를 눌러요.</p>
    <div class="yrow note"><span>연도</span><span>연도 이름</span><span>업무 메뉴</span><span>휴가 메뉴</span><span></span></div>
    ${m.list.map((o, i) => { const c = yearData(m.sid, o.y); return `<div class="yrow"><b>${esc(o.y)}</b><input class="f" data-yn="${i}" maxlength="40" value="${esc(o.name || '')}" placeholder="${esc(o.y)}년" aria-label="${esc(o.y)}년 이름"><input class="f" data-yw="${i}" maxlength="20" value="${esc(o.work || '')}" placeholder="업무" aria-label="${esc(o.y)}년 업무 메뉴 이름"><input class="f" data-yl="${i}" maxlength="20" value="${esc(o.leave || '')}" placeholder="휴가" aria-label="${esc(o.y)}년 휴가 메뉴 이름"><span></span></div>`; }).join('')}
    ${m.gone.length ? `<p class="note wtxt" style="margin-top:8px">저장하면 ${m.gone.map(esc).join(', ')}년 메뉴가 지워져요.</p>` : ''}
    <div class="mact"><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="ysave">저장</button></div>`;
  } else if (m.k === 'spedit') {
    body = `<h2>팀공간 편집</h2><p class="note">첫 팀공간은 지울 수 없어요. 업무가 들어 있는 팀공간도 지울 수 없어요. 휴가는 팀 전체 기록이라 모든 팀공간에서 같게 보여요.</p>
    ${m.list.map((o, i) => { const n = i === 0 ? D.tasks.filter(t => !t.space || t.space === o.id).length : D.tasks.filter(t => t.space === o.id).length; return `<div class="sprow"><input class="f" data-spn="${i}" maxlength="40" value="${esc(o.name)}" aria-label="팀공간 이름"><span class="note">업무 ${n}건</span><button type="button" class="btn s gh" data-spdel="${i}" aria-label="${esc(o.name)} 지우기"${i === 0 || n ? ' disabled' : ''}>${ic('x')}</button></div>`; }).join('')}
    <div class="addrow" style="margin-top:10px"><input class="f" id="spNew" maxlength="40" placeholder="새 팀공간 이름"><button type="button" class="btn" data-a="spadd">추가</button></div>
    <div class="mact"><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="spsave">저장</button></div>`;
  } else if (m.k === 'acats') {
    body = `<h2>자료실 분류 편집</h2><p class="note">이름을 고치면 그 분류의 자료도 새 이름으로 옮겨져요. 분류를 지우면 그 안의 자료는 지우지 않고 "기타"로 옮겨요. "기타"는 지울 수 없어요.</p>
    <div class="aclist">${m.list.map((c, i) => `<div class="acrow"><span class="note">${D.assets.filter(a => c.old && a.cat === c.old).length}개</span><input class="f" data-acn="${i}" value="${esc(c.name)}" aria-label="분류 이름">${`<button type="button" class="btn s gh" data-acdel="${i}" aria-label="${esc(c.name)} 지우기">${ic('x')}</button>`}</div>`).join('')}
    <div class="acrow"><span class="note">고정</span><input class="f" value="기타" disabled><span style="width:32px"></span></div></div>
    <div class="addrow" style="margin-top:10px"><input class="f" id="acNew" placeholder="새 분류 이름 (예: 배너 소스)"><button type="button" class="btn" data-a="acadd">추가</button></div>
    ${m.gone.length ? `<p class="note wtxt" style="margin-top:8px">저장하면 ${m.gone.map(esc).join(', ')} 분류가 지워지고 자료 ${D.assets.filter(a => m.gone.includes(a.cat)).length}개가 "기타"로 옮겨져요.</p>` : ''}
    <div class="mact"><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="acsave">저장</button></div>`;
  } else if (m.k === 'viewas') {
    body = `<h2>어떤 화면으로 볼까요?</h2><p class="note">파트장·팀원에게 어떻게 보이는지 미리 보는 기능이에요. 화면만 바뀌고, 로그인 계정과 권한은 관리자 그대로예요.</p><div class="grid" style="margin-top:12px">${[['owner', '관리자 화면 (내 화면)'], ['manager', '팀장 화면'], ['leader', '파트장 화면'], ['member', '팀원1 화면'], ['member2', '팀원2 화면']].map(([k, n]) => `<button class="btn${S.role === k ? ' pr' : ''}" data-vas="${k}" style="justify-content:flex-start;height:44px">${n}</button>`).join('')}</div><div class="mact"><button class="btn" data-a="mclose">닫기</button></div>`;
  } else if (m.k === 'role') {
    body = `<h2>누구 화면으로 볼까요?</h2><p class="note">예시 화면에서만 바꿀 수 있어요. 실제 앱에서는 로그인한 계정으로 정해져요.</p><div class="grid" style="margin-top:12px">${D.members.map(p => `<button class="btn" data-as="${esc(p.user_id)}" style="justify-content:flex-start;height:44px">${av(p.user_id)}${esc(p.name)} <span class="note">${ROLE_N[p.user_id === 'u_lux' ? 'owner' : p.role] || '팀원1'}</span></button>`).join('')}</div><div class="mact"><button class="btn" data-a="mclose">닫기</button></div>`;
  }
  $('#modal').innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="scrim" data-a="mclose"></div><div class="box">${body}</div></div>`;
  const fi = $('#modal input:not([type=hidden]),#modal textarea'); if (fi && !$('#modal').contains(document.activeElement)) fi.focus();
}
function openNew(f = {}) { S.pick = null; S.modal = { k: 'new', f, who: f.assignees || [] }; render(); }
async function addFix(t, items, text, extra = {}) {
  const fid = uid(), fx = [...(t.fixes || []), { id: fid, at: new Date().toISOString(), by: S.me, items: items || [], text: text || '' }];
  const ok = await patchTask(t.id, { fixes: fx, rework: fx.length, ...extra }, true);
  if (ok) notify('fix', t.id, [...(t.assignees || [])], `${M(S.me).name}님이 수정을 요청했어요 (${fx.length}회) · ${t.title}: ${[(items || []).join(' · '), text].filter(Boolean).join(' — ').slice(0, 60)}`);
  return ok ? fid : false;
}
function curWho(ctx) { return ctx === 'new' ? (S.modal.who || []) : ctx === 'natt' ? (S.natt || []) : ((T(S.open) || {}).assignees || []); }
async function ngMove(i, nd) {
  const c = ngCfg(); if (!c) return; const od = c.rounds[i];
  if (!nd || nd === od) return render();
  if (!isWork(nd)) { toast('주말·공휴일로는 옮길 수 없어요. 평일을 골라 주세요'); return render(); }
  if (c.rounds.includes(nd)) { toast('이미 다른 회차가 있는 날이에요'); return render(); }
  if (nd < today()) { toast('지난 날짜로는 옮길 수 없어요'); return render(); }
  const rounds = c.rounds.slice(); rounds[i] = nd;
  if (!await ngSave(rounds, c.weeks)) return;
  const moved = D.leaves.filter(l => l.type === 'fri' && l.from_date === od && LIVE(l) && !l.hidden);
  for (const l of moved) await BE.upd('leaves', { id: l.id }, { from_date: nd, to_date: nd });
  if (moved.length) notify('leave', null, moved.map(l => l.user_id), `놀금 ${i + 1}회차가 ${fmt(od)}에서 ${fmt(nd)}로 바뀌었어요`);
  toast(`${i + 1}회차를 ${fmtW(nd)}로 바꿨어요${moved.length ? ` · 신청 ${moved.length}건도 옮겼어요` : ''}`);
}
async function ngApply(d) {
  const c = ngCfg(), i = ngRound(c, d); if (!i) return toast('놀금 회차 날짜가 아니에요');
  if (!isWork(d)) return toast('공휴일이라 놀금으로 쓸 수 없어요');
  if (d < today()) return toast('지난 날짜예요');
  const pair = i % 2 ? [d, ngDate(c, i + 1)] : [ngDate(c, i - 1), d];
  if (D.leaves.some(l => l.user_id === S.me && l.type === 'fri' && LIVE(l) && pair.includes(l.from_date))) return toast('이 묶음은 이미 신청했어요. 두 회차 중 하루만 쓸 수 있어요');
  if (ngFull(d)) return toast('이 회차는 정원이 찼어요. 다른 회차를 골라 주세요');
  const own = isRealManager(), auto = !own && feat('autoLeave');
  const r = await BE.ins('leaves', { user_id: S.me, type: 'fri', from_date: d, to_date: d, status: own || auto ? 'ok' : 'wait', ...(own ? { decided_by: S.me, decided_at: new Date().toISOString() } : {}) });
  if (r) { if (!own) notify('leave', null, approvers(), `${M(S.me).name}님이 놀금을 ${auto ? '등록했어요(자동 승인)' : '신청했어요'} · ${i}회차 ${fmt(d)}`); toast(own || auto ? `${i}회차 놀금을 등록했어요` : `${i}회차 놀금을 신청했어요. 승인되면 알림이 와요`); }
}
const yRead = m => document.querySelectorAll('[data-yn]').forEach(x => { const o = m.list[+x.dataset.yn]; if (!o) return; o.name = x.value.trim(); const w = document.querySelector(`[data-yw="${x.dataset.yn}"]`), l = document.querySelector(`[data-yl="${x.dataset.yn}"]`); o.work = w ? w.value.trim() : o.work; o.leave = l ? l.value.trim() : o.leave; });
const spRead = m => document.querySelectorAll('[data-spn]').forEach(x => { const o = m.list[+x.dataset.spn]; if (o) o.name = x.value.trim(); });
/* 자료실 카드 순서: 분류마다 팀 공통으로 저장 (팀 설정 features.aorder, 관리자만 바꿔요) */
const aPos = a => { const o = (((setting().features || {}).aorder) || {})[a.cat] || []; const i = o.indexOf(a.id); return i < 0 ? 9999 : i; };
async function dMove(src, dst, after) {
  if (!isOwner() || src === dst) return; const tr = dTree(), a = tr.findIndex(x => x.n === src); if (a < 0) return; const [it] = tr.splice(a, 1); let b = tr.findIndex(x => x.n === dst); if (b < 0) return; tr.splice(b + (after ? 1 : 0), 0, it);
  if (await BE.upd('settings', { id: 1 }, { depts: tr.flatMap(x => [x.n, ...x.subs.map(y => x.n + '/' + y)]) })) { toast('요청 부서 순서를 바꿨어요'); render(); }
}
async function aMove(src, dst, after) {
  const a = D.assets.find(x => x.id === src), b = D.assets.find(x => x.id === dst); if (!a || !b || a.cat !== b.cat || !isOwner()) return;
  const ids = D.assets.filter(x => x.cat === a.cat).sort((x, y) => aPos(x) - aPos(y) || x.title.localeCompare(y.title, 'ko')).map(x => x.id).filter(x => x !== src);
  ids.splice(ids.indexOf(dst) + (after ? 1 : 0), 0, src);
  const f = setting().features || {};
  if (await BE.upd('settings', { id: 1 }, { features: { ...f, aorder: { ...(f.aorder || {}), [a.cat]: ids } } })) toast('카드 순서를 바꿨어요');
}
function nggRead(m) { const g = m.g.map(() => []); document.querySelectorAll('[data-ngg]').forEach(x => { if (x.checked) { const [r, u] = x.dataset.ngg.split('|'); if (g[+r] && !g.some(y => y.includes(u))) g[+r].push(u); } }); m.g = g; }
function deptRead(m) {
  m.dl.forEach((x, i) => { const g = k => document.querySelector(`[data-d${k}="${i}"]`); if (g('n')) { x.n = g('n').value.trim(); x.c = g('c').value; } x.subs.forEach((b, j) => { const e = document.querySelector(`[data-dsn="${i}.${j}"]`); if (e) b.n = e.value.trim(); }); });
  m.kl.forEach((x, i) => { const n = document.querySelector(`[data-kn="${i}"]`), p = document.querySelector(`[data-kp="${i}"]`); if (n) { x.n = n.value.trim(); x.pcmo = p.checked; } });
}
async function deptEdit(a, i) {
  const m = S.modal; if (!m || m.k !== 'depts' || !isOwner()) return; deptRead(m);
  if (a === 'ddel') { const x = m.dl[i]; if (m.part && x && x.old) { m.ps = (m.ps || m.dl.filter(y => y.old).map(y => y.old)).filter(v => v !== x.old); return render(); } m.dl.splice(i, 1); return render(); }
  if (a === 'dpop') { m.dpop = m.dpop === i ? null : (i || null); return render(); }
  if (a === 'dop') { const [p, w, u] = String(i).split('|'), x = m.dl[+p], key = w === 'b' ? 'backups' : 'owners', o = x[key] || (x[key] = []), other = x[w === 'b' ? 'owners' : 'backups'] || []; const k = o.indexOf(u); if (k < 0) { if (other.includes(u)) return toast(w === 'b' ? '담당자로 고른 사람은 대체자로 고를 수 없어요' : '대체자로 고른 사람은 담당자로 고를 수 없어요'); o.push(u); } else o.splice(k, 1); return render(); }
  if (a === 'dsdel') { const [p, q] = String(i).split('.').map(Number); m.dl[p].subs.splice(q, 1); return render(); }
  if (a === 'dsadd') { m.dl[i].subs.push({ old: null, n: '' }); render(); const e = document.querySelector(`[data-dsn="${i}.${m.dl[i].subs.length - 1}"]`); if (e) e.focus(); return; }
  if (a === 'kdel') { m.kl.splice(i, 1); return render(); }
  if (a === 'dadd') { const v = (($('#dNew') || {}).value || '').trim(); if (!v) return toast('새 요청 부서 이름을 적어 주세요'); if (m.part) { const ex = m.dl.find(x => x.old && x.n === v); if (ex) { if (m.ps && !m.ps.includes(ex.old)) m.ps = [...m.ps, ex.old]; return render(); } } m.dl.push({ old: null, n: v, c: 'gy', subs: [] }); return render(); }
  if (a === 'kadd') { const v = (($('#kNew') || {}).value || '').trim(); if (!v) return toast('새 업무 칩 이름을 적어 주세요'); m.kl.push({ old: null, n: v, pcmo: false }); return render(); }
  const dn = m.dl.map(x => x.n), kn = m.kl.map(x => x.n), sn = m.dl.flatMap(x => x.subs.map(b => b.n));
  if (dn.some(x => !x) || kn.some(x => !x) || sn.some(x => !x)) return toast('비어 있는 이름이 있어요');
  if ([...dn, ...sn].some(x => x.includes('/'))) return toast('이름에 / 는 쓸 수 없어요');
  if (new Set(dn).size !== dn.length || new Set(kn).size !== kn.length) return toast('같은 이름이 두 번 있어요');
  const dupS = m.dl.find(x => new Set(x.subs.map(b => b.n)).size !== x.subs.length); if (dupS) return toast(`${dupS.n} 안에 같은 하위 부서 이름이 두 번 있어요`);
  if (m.dl.some(x => (x.backups || []).some(u => (x.owners || []).includes(u)))) return toast('업무 대체자는 담당자가 아닌 사람으로 골라 주세요');
  const f = setting().features || {}, info = {}; m.dl.forEach(x => { info[x.n] = { c: x.c || 'gy', ...((x.owners || []).length ? { owners: x.owners } : {}), ...((x.backups || []).length ? { backups: x.backups } : {}) }; });
  const flat = m.dl.flatMap(x => [x.n, ...x.subs.map(b => x.n + '/' + b.n)]);
  // 이름 바뀐 값: 사이트 이름이 바뀌면 그 사이트와 하위 값 모두, 하위 이름이 바뀌면 그 값(예전 하위 이름만 있던 업무 포함)
  const mv = [];
  m.dl.forEach(x => { const os = x.old; if (os && os !== x.n) mv.push([os, x.n]); x.subs.forEach(b => { if (!os || !b.old) return; const ov = os + '/' + b.old, nv = x.n + '/' + b.n; if (ov !== nv) mv.push([ov, nv]); if (b.old !== b.n && dRes(b.old) && dRes(b.old).v === ov) mv.push([b.old, nv]); }); });
  const ren = Object.fromEntries(m.dl.filter(x => x.old).map(x => [x.old, x.n])), pd = {};
  Object.entries(f.partDepts || {}).forEach(([sid, l]) => { const nl = uniq((l || []).map(v => ren[v]).filter(Boolean)); if (nl.length) pd[sid] = nl; });
  if (m.part && m.ps) { const add = m.dl.filter(x => !x.old).map(x => x.n), keep = m.ps.map(v => ren[v]).filter(Boolean), nl = uniq([...keep, ...add]); if (nl.length) pd[m.part] = nl; else delete pd[m.part]; }
  const ok = await BE.upd('settings', { id: 1 }, { depts: flat, features: { ...f, deptInfo: info, kinds: m.kl.map(x => ({ n: x.n, pcmo: !!x.pcmo })), partDepts: pd } });
  if (!ok) return;
  let moved = 0;
  for (const [ov, nv] of mv) { const n = D.tasks.filter(t => t.dept === ov).length; if (n) { moved += n; await BE.upd('tasks', { dept: ov }, { dept: nv }); } }
  for (const x of m.kl.filter(x => x.old && x.old !== x.n)) { const n = D.tasks.filter(t => t.kind === x.old).length; if (n) { moved += n; await BE.upd('tasks', { kind: x.old }, { kind: x.n }); } }
  { const kr = m.kl.filter(x => x.old && x.old !== x.n).map(x => [x.old, x.n]); if (kr.length) window.dispatchEvent(new CustomEvent('kinds-renamed', { detail: kr })); } // v63 평가 대상 성격·기준 작업일도 새 이름으로
  S.modal = null; toast(moved ? `저장했어요. 이름이 바뀐 업무 ${moved}건도 새 이름으로 옮겼어요` : '저장했어요'); render();
}
async function acEdit(a, del) {
  if (!S.modal || S.modal.k !== 'acats') return;
    const m = S.modal; document.querySelectorAll('[data-acn]').forEach(x => { if (m.list[+x.dataset.acn]) m.list[+x.dataset.acn].name = x.value.trim(); });
    if (a === 'del') { const [c] = m.list.splice(+del, 1); if (c.old) m.gone.push(c.old); return render(); }
    if (a === 'acadd') { const v = ($('#acNew') || {}).value?.trim(); if (!v) return toast('새 분류 이름을 적어 주세요'); m.list.push({ old: null, name: v }); return render(); }
    const names = m.list.map(c => c.name);
    if (names.some(n => !n)) return toast('비어 있는 분류 이름이 있어요');
    if (names.some(n => n === ACAT_ETC) || new Set(names).size !== names.length) return toast('같은 이름의 분류가 있어요');
    const moves = [...m.list.filter(c => c.old && c.old !== c.name).map(c => [c.old, c.name]), ...m.gone.map(g => [g, ACAT_ETC])];
    const ok = await BE.upd('settings', { id: 1 }, { features: { ...(setting().features || {}), acats: names } });
    if (!ok) return;
    let n = 0; for (const [from, to] of moves) for (const x of D.assets.filter(y => y.cat === from)) { if (await BE.upd('assets', { id: x.id }, { cat: to })) n++; }
    S.modal = null; render(); return toast(n ? `분류를 저장했어요. 자료 ${n}개의 분류를 바꿨어요` : '분류를 저장했어요');
  }
async function setWho(ctx, list, removed) {
  if (ctx === 'natt') { S.natt = list; S.pick = null; return render(); }
  if (ctx === 'new') { S.modal.who = list; S.pick = null; return render(); }
  const t = T(S.open); if (!t) return;
  const go = async () => { S.pick = null; const ok = await patchTask(t.id, { assignees: list }); if (ok && removed && removed.length) notify('assign', t.id, removed, `${M(S.me).name}님이 담당자를 바꿨어요. 이 업무를 더는 맡지 않아요 · ${t.title}`); };
  if (!isLeader() && (t.assignees || []).includes(S.me) && !list.includes(S.me) && t.created_by !== S.me && t.confirmer !== S.me) {
    S.modal = { k: 'confirm', title: '나를 담당자에서 뺄까요?', sub: '빼고 나면 이 업무를 더 이상 고칠 수 없고 읽기만 할 수 있어요.', ok: '빼기', danger: 1, fn: go }; return render();
  }
  return go();
}

/* ================= 이벤트 ================= */
const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
const go = v => { S.view = v === 'cal' ? 'work' : v; if (v === 'cal') S.tab = 'calendar'; else if (v === 'work' && S.tab === 'calendar') S.tab = 'board'; S.open = null; render(); window.scrollTo(0, 0); };
document.addEventListener('click', async e => {
  { const eb = document.getElementById('emBox'); if (eb && !eb.hidden && !e.target.closest('.embox,.embtn')) eb.hidden = true; const mb = document.getElementById('mentBox'); if (mb && !mb.hidden && !e.target.closest('.mentbox,#msgT')) { mb.hidden = true; S.ment = null; } }
  if (S.vmenu && !e.target.closest('.vplus')) { S.vmenu = false; render(); }
  if (S.onOpen && !e.target.closest('.onl')) { S.onOpen = false; onlinePaint(); }
  if (S.mnav && e.target.closest('.side button.nav:not([data-sptog]):not([data-ytog]), .side [data-room]')) { S.mnav = false; const ap = document.getElementById('app'); if (ap) ap.classList.remove('mopen'); } // 모바일 메뉴: 화면을 고르면 닫아요
  const el = e.target.closest('[data-inv],[data-invre],[data-navm],[data-h1ed],[data-nvreset],[data-adel],[data-tidel],[data-vcopy],[data-ngpdel],[data-lsall],[data-lsx],[data-lsdone],[data-myper],[data-myf],[data-brq],[data-ti],[data-y1],[data-ddel],[data-pcall],[data-pck],[data-msgdel],[data-mtpick],[data-ment],[data-emo],[data-emt],[data-roomed],[data-room],[data-psite],[data-attday],[data-attk],[data-rmpart],[data-dpart],[data-rmp],[data-dsdel],[data-dsadd],[data-dop],[data-dpop],[data-pkt],[data-bcol],[data-kdel],[data-aopen],[data-acopy],[data-sptog],[data-ytog],[data-spgo],[data-ymenu],[data-yadd],[data-ydel],[data-spdel],[data-lcol],[data-a],[data-go],[data-tab],[data-open],[data-done],[data-f],[data-kpi],[data-ask],[data-stage-set],[data-who],[data-dfi],[data-calv],[data-nedit],[data-acdel],[data-ngap],[data-ngcan],[data-natt],[data-vas],[data-mcol],[data-mdel],[data-swopen],[data-mecolopen],[data-mecol],[data-plan],[data-nwplan],[data-fxdel],[data-sub],[data-subx],[data-lx],[data-cdel],[data-at],[data-nwho],[data-as],[data-tz],[data-tlm],[data-cm],[data-rq],[data-rtask],[data-rno],[data-rdel],[data-pass],[data-fix],[data-lt],[data-lvdel],[data-lvok],[data-lvno],[data-lvcan],[data-lvcok],[data-lvcno],[data-otdel],[data-otok],[data-otno],[data-nt],[data-nread],[data-ndel],[data-mtask],[data-ac],[data-adel],[data-mact],[data-rect],[data-recd],[data-ack],[data-seen],[data-wadd],[data-wrep],[data-wdel],[data-wclear],[data-pkx],[data-pkok],[data-fi]');
  if (!el) return;
  if (el.dataset.ti != null) return tIconSave(el.dataset.ti);
  if (el.dataset.tidel != null) return tIconDel(el.dataset.tidel);
  if (el.dataset.lsall) { const op = el.dataset.lsall === 'open'; S.lx = op ? Object.fromEntries(filtered().filter(t => (t.subtasks || []).length).map(t => [t.id, true])) : {}; return render(); }
  if (el.dataset.lsx) { S.lx = { ...(S.lx || {}), [el.dataset.lsx]: !(S.lx || {})[el.dataset.lsx] }; return render(); }
  if (el.dataset.lsdone) { const [id, i] = el.dataset.lsdone.split('|'), t = T(id); if (!t || !canEdit(t)) return; const s = (t.subtasks || []).map((x, j) => j === +i ? { ...x, done: !x.done } : x); return patchTask(t.id, { subtasks: s }, true); }
  if (el.dataset.myper) { S.myPer = el.dataset.myper; return render(); }
  if (el.dataset.myf != null) { S.myF = S.myF === el.dataset.myf ? '' : el.dataset.myf; return render(); }
  if (el.dataset.brq) { S.brq = S.brq === el.dataset.brq ? '' : el.dataset.brq; return render(); }
  const d = el.dataset;
  if (d.y1) { if (!isManager()) return; const [sid, y] = d.y1.split('|'); S.modal = { k: 'y1', sid, y }; return render(); }
  if (d.ddel !== undefined) return deptEdit('ddel', +d.ddel);
  if (d.dsdel !== undefined) return deptEdit('dsdel', d.dsdel);
  if (d.dsadd !== undefined) return deptEdit('dsadd', +d.dsadd);
  if (d.dop !== undefined) return deptEdit('dop', d.dop);
  if (d.dpop !== undefined) return deptEdit('dpop', d.dpop);
  if (d.kdel !== undefined) return deptEdit('kdel', +d.kdel);
  if (d.adel === undefined && d.aopen) { if (e.target.closest('[data-adel]')) return; S.modal = { k: 'asset', id: d.aopen }; return render(); }
  if (d.ngpdel !== undefined) { if (!isOwner()) return; const c = ngCfg(); if (!c) return; const p0 = +d.ngpdel, idx = [p0, p0 + 1].filter(q => q < c.rounds.length), ds = idx.map(q => c.rounds[q]);
    if (ds.length === c.rounds.length) return toast('회차가 하나는 남아 있어야 해요');
    const ap = ds.reduce((n, x) => n + ngWho(x).length, 0);
    S.modal = { k: 'confirm', title: `${idx.map(q => q + 1).join('·')}회차를 지울까요?`, sub: `${ds.map(fmtW).join(', ')} 회차 일정이 지워지고, 뒤 회차 번호가 앞으로 당겨져요.${ap ? ` 이 날 신청한 놀금 ${ap}건은 그대로 남고 사용기록에는 "회차 밖"으로 보여요. 필요하면 신청한 사람에게 따로 알려 주세요.` : ''}`, ok: '지우기', danger: true,
      fn: async () => { await ngSave(c.rounds.filter((_, q) => !idx.includes(q)), c.weeks, `${idx.map(q => q + 1).join('·')}회차를 지웠어요`); } };
    return render(); }
  if (d.vcopy !== undefined) { e.preventDefault(); const t = T(S.open), v = t && (t.versions || [])[+d.vcopy]; if (!v || !v.u) return; try { await navigator.clipboard.writeText(v.u); toast('복사했어요'); } catch (_) { toast('복사하지 못했어요. 링크를 길게 눌러 복사해 주세요'); } return; }
  if (d.acopy) { const x = D.assets.find(a => a.id === d.acopy); if (!x || !x.url) return; try { await navigator.clipboard.writeText(x.url); toast('주소를 복사했어요'); } catch (_) { toast('복사하지 못했어요. 주소를 길게 눌러 복사해 주세요'); } return; }
  if (d.sptog) { const T0 = treeSt(); treeSet(d.sptog, T0[d.sptog] === false); return render(); }
  if (d.ytog) { const [sid, y] = d.ytog.split('|'), T0 = treeSt(), cur = T0[d.ytog] !== undefined ? T0[d.ytog] : (sid === spId() && y === curYr()); treeSet(d.ytog, !cur); return render(); }
  if (d.spgo) { const [sid, y, v] = d.spgo.split('|'); S.space = sid; try { localStorage.setItem('sp', sid); } catch (_) {} treeSet(sid + '|' + y, true); setYear(y, true); return go(v); }
  if (d.yadd) { if (!isManager()) return; const sp = spaces().find(x => x.id === d.yadd); const ys = (sp.years || []).map(o => +o.y); S.modal = { k: 'yadd', sid: sp.id, next: String(ys.length ? Math.max(...ys) + 1 : +thisYr()) }; return render(); }
  if (d.ymenu) { if (!isManager()) return; const sp = spaces().find(x => x.id === d.ymenu); S.modal = { k: 'yedit', sid: sp.id, list: (sp.years || []).map(o => ({ ...o })), gone: [] }; return render(); }
  if (d.ydel !== undefined) { const m = S.modal; if (!m || m.k !== 'yedit') return; yRead(m); const o = m.list[+d.ydel], c = yearData(m.sid, o.y); if (c.t || c.l) return toast(`${o.y}년에 업무 ${c.t}건${c.l ? `·휴가 ${c.l}건` : ''}이 있어 지울 수 없어요`); m.gone.push(o.y); m.list.splice(+d.ydel, 1); return render(); }
  if (d.spdel !== undefined) { const m = S.modal; if (!m || m.k !== 'spedit' || !isOwner()) return; spRead(m); const o = m.list[+d.spdel]; if (+d.spdel === 0) return toast('첫 팀공간은 지울 수 없어요'); const n = D.tasks.filter(t => t.space === o.id).length; if (n) return toast(`${o.name}에 업무 ${n}건이 있어 지울 수 없어요`); m.list.splice(+d.spdel, 1); return render(); }
  if (d.bcol) { const on = bcfg(), k = d.bcol, nx = on.includes(k) ? on.filter(x => x !== k) : [...on, k]; try { localStorage.setItem('bcols', JSON.stringify(nx)); } catch (_) {} return render(); }
  if (d.lcol === '__sel') { const c = lcfg(); c.sel = !c.sel; if (!c.sel) S.tsel = {}; lsave(c); return render(); }
  if (d.lcol) { const c = lcfg(), k = d.lcol; c.on = c.on.includes(k) ? c.on.filter(x => x !== k) : [...c.on, k]; lsave(c); return render(); }
  const seenIt = id => BE.ups('activity_seen', { activity_id: id, user_id: S.me, seen_at: new Date().toISOString() }, ['activity_id', 'user_id']);
  if (d.ack) { e.stopPropagation(); return seenIt(d.ack); }
  if (d.inv) { if (!isOwner()) return; const m = M(d.inv), row = el.closest('tr'), rl = row && row.querySelector('[data-mf="role"]'); S.modal = { k: 'inv', uid: d.inv, name: m.name, role: rl ? rl.value : (m.role || 'member'), color: m.color }; render(); setTimeout(() => { const i = document.getElementById('ivE'); if (i) i.focus(); }, 0); return; }
  if (d.invre) { const m = M(d.invre); return doInvite({ email: m.email, name: m.name, role: m.role || 'member', color: m.color }, el); }
  if (d.navm) { if (!isOwner() || !NAVDEF[d.navm]) return; S.modal = { k: 'navn', one: d.navm }; render(); setTimeout(() => { const i = document.getElementById('nvn_' + d.navm); if (i) { i.focus(); i.select(); } }, 0); return; }
  if (d.h1ed) { if (d.h1ed === 'leaf') { if (!isManager()) return; S.modal = { k: 'leafn', sid: spId(), y: curYr(), f: S.view === 'leave' ? 'leave' : 'work' }; render(); setTimeout(() => { const i = document.getElementById('lfN'); if (i) i.focus(); }, 0); return; } if (!isOwner() || !NAVDEF[d.h1ed]) return; S.modal = { k: 'navn', one: d.h1ed }; render(); setTimeout(() => { const i = document.getElementById('nvn_' + d.h1ed); if (i) { i.focus(); i.select(); } }, 0); return; }
  if (d.nvreset) { const i = document.getElementById('nvn_' + d.nvreset); if (i) { i.value = ''; i.focus(); } return; }
  if (d.adel) { e.stopPropagation(); return BE.clearAct([d.adel]).then(ok => ok && toast('알림을 지웠어요')); }
  if (d.seen) { const a = D.activity.find(x => x.id === d.seen); if (a && !D.activity_seen.some(x => x.activity_id === a.id && x.user_id === S.me)) seenIt(a.id); }
  if (d.wadd) { const ctx = d.wadd, cur = curWho(ctx); S.pick = S.pick && S.pick.ctx === ctx && S.pick.mode === 'add' ? null : { ctx, mode: 'add', sel: [...cur] }; return render(); }
  if (d.wrep) { const [ctx, u] = d.wrep.split('|'); S.pick = { ctx, mode: 'replace', target: u, sel: [] }; return render(); }
  if (d.wdel) { const [ctx, u] = d.wdel.split('|'), cur = curWho(ctx); return setWho(ctx, cur.filter(x => x !== u), [u]); }
  if (d.wclear) { const ctx = d.wclear, cur = curWho(ctx); return setWho(ctx, [], cur); }
  if (d.pkx) { S.pick = null; return render(); }
  if (d.pkt) { const p = S.pick; if (!p) return; const u = d.pkt; p.sel = p.mode === 'replace' ? (p.sel[0] === u ? [] : [u]) : p.sel.includes(u) ? p.sel.filter(x => x !== u) : [...p.sel, u]; return render(); }
  if (d.pkok) { const ctx = d.pkok, p = S.pick, cur = curWho(ctx);
    const picked = p.sel.slice();
    if (p.mode === 'replace') { if (!picked.length) return toast('바꿀 사람을 골라 주세요'); return setWho(ctx, uniq(cur.map(x => x === p.target ? picked[0] : x)), [p.target]); }
    return setWho(ctx, picked, cur.filter(x => !picked.includes(x))); }
  if (d.fi) { const m = S.modal; m.sel = m.sel.includes(d.fi) ? m.sel.filter(x => x !== d.fi) : [...m.sel, d.fi]; el.setAttribute('aria-pressed', m.sel.includes(d.fi)); return; }
  if (d.done) { e.stopPropagation(); const t = T(d.done); if (t) setStage(t.id, t.stage === 'done' ? 'todo' : 'done'); return; }
  if (d.ask) { e.stopPropagation(); if (!isLeader()) return; const t = T(d.ask); await notify('ask', t.id, t.assignees || [], `${M(S.me).name}님이 지연 사유를 적어 달라고 해요 · ${t.title}`); toast('담당자에게 사유를 요청했어요'); return; }
  if (d.acdel) return acEdit('del', d.acdel);
  if (d.ngap) return ngApply(d.ngap);
  if (d.ngcan) { const l = D.leaves.find(x => x.id === d.ngcan); if (!l || l.user_id !== S.me && !isManager()) return; const i = ngRound(ngCfg(), l.from_date);
    if (await BE.upd('leaves', { id: l.id }, { status: 'cancelled' })) { if (!isRealManager()) notify('leave', null, approvers(), `${M(S.me).name}님이 놀금을 취소했어요 · ${i ? i + '회차 ' : ''}${fmt(l.from_date)}`); toast('놀금을 취소했어요'); } return; }
  if (d.a) return act(d.a, el);
  if (d.go) return go(d.go);
  if (d.tab) { S.tab = d.tab; return render(); }
  if (d.open !== undefined && d.open) { if (S.open !== d.open) S.dfi = []; S.open = d.open; S.tlog = null; S.subFocus = d.subfocus != null ? +d.subfocus : null; render(); if (S.subFocus != null) setTimeout(() => { const x = document.querySelector('#drawer .sub.hl'); if (x && x.scrollIntoView) x.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 30); return; }
  if (d.f) { S.filter = d.f; return render(); }
  if (d.kpi) { if (d.kpi === 'leave') return go('leave'); S.view = 'work'; S.tab = 'list'; S.filter = { late: 'late', today: 'today', week: 'week', c3: 'c3' }[d.kpi]; return render(); }
  const t = S.open && T(S.open);
  if (d.stageSet && t) return setStage(t.id, d.stageSet);
  if (d.plan) { e.stopPropagation(); const x = T(d.plan); if (x) { await patchTask(x.id, { has_plan: !x.has_plan }, true); toast(`기획서 ${!x.has_plan ? '있음' : '없음'}으로 표시했어요`); } return; }
  if (d.nwplan !== undefined) { S.modal.plan = !S.modal.plan; el.classList.toggle('on', S.modal.plan); el.setAttribute('aria-checked', S.modal.plan); el.innerHTML = S.modal.plan ? ENV_OPEN : ENV_SHUT; el.title = `기획서 ${S.modal.plan ? '있음' : '없음'}`; return; }
  if (d.mecolopen) { S.modal.colOpen = !S.modal.colOpen; return render(); }
  if (d.mecol) { S.modal.col = d.mecol; S.modal.colOpen = false; return render(); }
  if (d.swopen) { S.swOpen = S.swOpen === d.swopen ? null : d.swopen; return render(); }
  if (d.mcol) { const [u, c] = d.mcol.split('|'); S.swOpen = null; return BE.upd('members', { user_id: u }, { color: c }); }
  if (d.mdel) { const m = M(d.mdel); S.modal = { k: 'confirm', title: `${m.name}님을 내보낼까요?`, sub: '보드에 들어올 수 없게 돼요. 지난 업무·휴가·야근·평가 기록은 "나간 팀원"으로 그대로 남고, 다시 켜면 이어서 써요.', ok: '내보내기', danger: 1, fn: async () => { if (await BE.upd('members', { user_id: m.user_id }, { active: false, left_at: today() })) toast(`${m.name}님을 내보냈어요 · 기록은 그대로 남아요`); } }; return render(); }
  if (d.vas) { if (S.realRole !== 'owner') return; S.role = d.vas; S.modal = null; S.open = null; S.pick = null; if ((S.view === 'dash' || S.view === 'team') && !isLeader()) S.view = 'my'; render(); window.scrollTo(0, 0); return toast(d.vas === 'owner' ? '팀장 화면으로 돌아왔어요' : `${d.vas === 'leader' ? '파트장' : '팀원'} 화면으로 보고 있어요`); }
  if (d.calv) { S.calV = d.calv; return render(); }
  if (d.dfi) { S.dfi = (S.dfi || []).includes(d.dfi) ? S.dfi.filter(x => x !== d.dfi) : [...(S.dfi || []), d.dfi]; el.setAttribute('aria-pressed', S.dfi.includes(d.dfi)); return; }
  if (d.fxdel !== undefined && t) { const i = +d.fxdel, f = (t.fixes || [])[i]; S.modal = { k: 'confirm', title: `${i + 1}회 수정 기록을 지울까요?`, sub: `"${[...(f.items || []).map(fxName), f.text].filter(Boolean).join(' · ')}" 기록이 지워지고 수정 횟수가 1 줄어요. 잘못 적은 기록만 지워 주세요.`, ok: '지우기', danger: 1, fn: () => { const fx = (t.fixes || []).filter((x, j) => j !== i); return patchTask(t.id, { fixes: fx, rework: fx.length }, true); } }; return render(); }
  if (d.sub !== undefined && t) { const s = (t.subtasks || []).map((x, i) => i === +d.sub ? { ...x, done: !x.done } : x); return patchTask(t.id, { subtasks: s }, true); }
  if (d.subx !== undefined && t) return patchTask(t.id, { subtasks: (t.subtasks || []).filter((x, i) => i !== +d.subx) }, true);
  if (d.lx !== undefined && t) return patchTask(t.id, { links: (t.links || []).filter((x, i) => i !== +d.lx) }, true);
  if (d.cdel) return BE.del('comments', { id: d.cdel });
  if (d.at) { const a = $('#cmT'); if (a) { a.value += (a.value && !a.value.endsWith(' ') ? ' ' : '') + '@' + d.at + ' '; a.focus(); } return; }
  if (d.as) { S.me = d.as; S.role = d.as === 'u_lux' ? 'owner' : ROLE_N[M(d.as).role] ? M(d.as).role : 'member'; S.modal = null; S.view = isLeader() ? 'dash' : 'my'; S.filter = 'all'; return render(); }
  if (d.tz) { S.tz = d.tz; return render(); }
  if (d.tlm) { S.tlStart = addD(S.tlStart || addD(monday(today()), -7), +d.tlm); const y = addD(S.tlStart, 14).slice(0, 4); if (y !== curYr()) { S.yr = y === thisYr() ? null : y; try { if (S.yr) localStorage.setItem('yr', y); else localStorage.removeItem('yr'); } catch (_) {} } return render(); }
  if (d.cm) { const [k, n] = d.cm.split('|'); S[k] = +n ? ymAdd(S[k] || ymOf(today()), +n) : ymOf(today()); const y = S[k].slice(0, 4); if (y !== curYr()) { S.yr = y === thisYr() ? null : y; try { if (S.yr) localStorage.setItem('yr', y); else localStorage.removeItem('yr'); } catch (_) {} } return render(); }
  if (d.rq) { S.rq = d.rq; return render(); }
  if (d.rtask) { const r = D.requests.find(x => x.id === d.rtask); return openNew({ title: r.title, dept: r.dept, due: r.want_due, link: r.link, request_id: r.id }); }
  if (d.rno) { S.modal = { k: 'text', title: '요청 반려', sub: '반려 사유를 적으면 접수한 사람에게 알림이 가요.', ok: '반려하기', ph: '예: 이번 달은 일정이 꽉 차 2월로 다시 요청해 주세요', fn: async x => { const r = D.requests.find(y => y.id === d.rno); await BE.upd('requests', { id: r.id }, { status: 'no', reply: x }); notify('request', null, [r.created_by], `요청이 반려됐어요 · ${r.title}`); } }; return render(); }
  if (d.rdel) return BE.del('requests', { id: d.rdel });
  if (d.pass) { const [id, k] = d.pass.split('|'), x = T(id), v = (x.versions || []).map((y, i, a) => i === a.length - 1 ? { ...y, result: 'ok' } : y); await patchTask(id, { versions: v }, true); return setStage(id, k); }
  if (d.fix) { S.modal = { k: 'fixreq', id: d.fix, sel: [] }; return render(); }
  if (d.lt) { S.lvType = d.lt; return render(); }
  if (d.lvdel) { await BE.del('leaves', { id: d.lvdel }); return toast('휴가 신청을 철회했어요'); }
  const LV = id => D.leaves.find(x => x.id === id), OT = id => D.overtime.find(x => x.id === id);
  const decided = () => ({ decided_by: S.me, decided_at: new Date().toISOString() });
  if (d.lvok) { const l = LV(d.lvok); if (await BE.upd('leaves', { id: l.id }, { status: 'ok', ...decided() })) notify('leave', null, [l.user_id], `${M(S.me).name}님이 휴가를 승인했어요 · ${fmt(l.from_date)} ${LTx(l.type).n}`); return; }
  if (d.lvno) { const l = LV(d.lvno); S.modal = { k: 'text', title: '휴가 반려', sub: `${M(l.user_id).name} · ${lvRange(l)} ${LTx(l.type).n}. 사유는 신청한 사람과 팀장만 봐요.`, ok: '반려하기', ph: '예: 그 주에 1월 프로모션 오픈이 있어요', fn: async x => { if (await BE.upd('leaves', { id: l.id }, { status: 'no', ...decided() })) { await BE.ups('leave_reasons', { leave_id: l.id, user_id: l.user_id, reject_reason: x }, ['leave_id']); notify('leave', null, [l.user_id], `${M(S.me).name}님이 휴가를 반려했어요 · ${fmt(l.from_date)} ${LTx(l.type).n}: ${x.slice(0, 40)}`); } } }; return render(); }
  if (d.lvcan && isRealManager()) { const l = LV(d.lvcan); S.modal = { k: 'confirm', title: '휴가를 취소할까요?', sub: `${lvRange(l)} ${LTx(l.type).n}. 팀장 이상은 승인 없이 바로 취소돼요.`, ok: '휴가 취소', danger: 1, fn: async () => { if (await BE.upd('leaves', { id: l.id }, { status: 'cancelled', decided_by: S.me, decided_at: new Date().toISOString() })) toast('휴가를 취소했어요'); } }; return render(); }
  if (d.lvcan) { const l = LV(d.lvcan); S.modal = { k: 'text', title: '승인된 휴가 취소 요청', sub: `${lvRange(l)} ${LTx(l.type).n}. 팀장이 취소를 승인하면 휴가가 돌아와요. 그 전까지는 그대로 휴가로 남아요.`, ok: '취소 요청 보내기', ph: '예: 일정이 바뀌어 출근하게 됐어요', fn: async x => { if (await BE.upd('leaves', { id: l.id }, { status: 'cancel_wait' })) { await BE.ups('leave_reasons', { leave_id: l.id, user_id: l.user_id, cancel_reason: x }, ['leave_id']); notify('leave', null, approvers(), `${M(S.me).name}님이 휴가 취소를 요청했어요 · ${fmt(l.from_date)} ${LTx(l.type).n}`); toast('취소 요청을 보냈어요'); } } }; return render(); }
  if (d.lvcok) { const l = LV(d.lvcok); if (await BE.upd('leaves', { id: l.id }, { status: 'cancelled', ...decided() })) notify('leave', null, [l.user_id], `${M(S.me).name}님이 휴가 취소를 승인했어요 · ${fmt(l.from_date)} ${LTx(l.type).n}`); return; }
  if (d.lvcno) { const l = LV(d.lvcno); if (await BE.upd('leaves', { id: l.id }, { status: 'ok', ...decided() })) notify('leave', null, [l.user_id], `${M(S.me).name}님이 휴가 취소를 반려했어요. 휴가는 그대로예요 · ${fmt(l.from_date)} ${LTx(l.type).n}`); return; }
  if (d.otdel) { await BE.del('overtime', { id: d.otdel }); return toast('야근·특근 신청을 철회했어요'); }
  if (d.otok) { const o = OT(d.otok); if (await BE.upd('overtime', { id: o.id }, { status: 'ok', ...decided() })) notify('leave', null, [o.user_id], `${M(S.me).name}님이 야근·특근을 승인했어요 · ${fmt(o.work_date)} 대체휴가 ${num(o.comp_days)}일`); return; }
  if (d.otno) { const o = OT(d.otno); S.modal = { k: 'text', title: '야근·특근 반려', sub: `${M(o.user_id).name} · ${fmtW(o.work_date)} ${o.start_hour}시~${o.end_hour}시`, ok: '반려하기', ph: '반려 사유', fn: async x => { if (await BE.upd('overtime', { id: o.id }, { status: 'no', reject_reason: x, ...decided() })) notify('leave', null, [o.user_id], `${M(S.me).name}님이 야근·특근을 반려했어요 · ${fmt(o.work_date)}: ${x.slice(0, 40)}`); } }; return render(); }
  if (d.nt) { S.ntab = d.nt; S.nedit = null; S.natt = []; S.pick = null; return render(); }
  if (d.nedit) { const n = D.notices.find(x => x.id === d.nedit); S.nedit = n.id; S.natt = people().filter(p => (n.attendees || '').split(/[,\s·]+/).includes(p.name)).map(p => p.user_id); render(); $('#nT')?.focus(); return; }
  if (d.natt) { S.natt = (S.natt || []).includes(d.natt) ? S.natt.filter(x => x !== d.natt) : [...(S.natt || []), d.natt]; el.classList.toggle('on'); el.setAttribute('aria-pressed', S.natt.includes(d.natt)); return; }
  if (d.nread) return BE.ups('notice_reads', { notice_id: d.nread, user_id: S.me, read_at: new Date().toISOString() }, ['notice_id', 'user_id']);
  if (d.pck || d.pcall !== undefined) {
    const all = d.pcall !== undefined, val = all ? (d.pcall === 'tog' ? !(pcGranted() && PCK.every(([k]) => pcPref()[k])) : d.pcall === '1') : !(pcGranted() && pcPref()[d.pck]);
    const apply = () => { if (all) PCK.forEach(([k]) => pcSet(k, val)); else pcSet(d.pck, val); if (!S.modal || S.modal.k !== 'me') { S.modal = { k: 'me' }; } render(); toast(all ? (val ? 'PC 알림을 모두 켰어요' : 'PC 알림을 모두 껐어요. 이 브라우저에서는 알림이 뜨지 않아요') : `${PCK.find(([k]) => k === d.pck)[1]} 알림을 ${val ? '켰어요' : '껐어요'}`); };
    if (!val) return apply();
    if (typeof Notification === 'undefined') return toast('이 브라우저는 PC 알림을 지원하지 않아요');
    if (Notification.permission === 'denied') { toast('브라우저에서 알림이 막혀 있어요. 주소창 왼쪽 자물쇠에서 알림을 허용한 뒤 다시 켜 주세요'); return render(); }
    if (Notification.permission === 'default') { if (!all) PCK.forEach(([k]) => pcSet(k, k === d.pck)); return pcAsk(apply); }
    return apply(); }
  if (d.ment) return mentPick(d.ment);
  if (d.emt) { const g = $('#emGrid'); if (g && EMOJI[d.emt]) { g.innerHTML = emGrid(d.emt); g.scrollTop = 0; document.querySelectorAll('.emt').forEach(x => x.setAttribute('aria-selected', x.dataset.emt === d.emt)); } return; }
  if (d.emo) { const ta = $('#msgT'); if (ta) insAt(ta, d.emo); const b = $('#emBox'); if (b) b.hidden = true; return; }
  if (d.mtpick) { S.msgTask = d.mtpick; S.mtOpen = false; render(); const i = $('#msgT'); if (i) i.focus(); return; }
  if (d.roomed) return roomEdit((D.chat_rooms || []).find(x => x.id === d.roomed));
  if (d.room) { S.room = d.room; S.msgMore = 0; try { localStorage.setItem('room', d.room); } catch (_) {} go('msg'); setTimeout(msgScroll, 0); return; }
  if (d.attday && isLeader()) { S.modal = { k: 'att', day: d.attday, ex: {} }; return render(); }
  if (d.attk && isLeader()) { const m = S.modal; if (!m || m.k !== 'att') return; const [u, k] = d.attk.split('|'), day = m.day, mine = (D.att_checks || []).filter(c => c.day === day && c.user_id === u);
    const hit = mine.find(c => c.kind === k), ex = mine.length ? mine.every(c => c.excused) : !!(m.ex || {})[u];
    if (hit) { await BE.del('att_checks', { id: hit.id }); return render(); }
    if (k.startsWith('late')) for (const c of mine.filter(c => c.kind.startsWith('late'))) await BE.del('att_checks', { id: c.id });
    await BE.ins('att_checks', { user_id: u, day, kind: k, excused: ex, created_by: S.me }); return render(); }
  if (d.psite && isOwner()) { const [sid, site] = d.psite.split('|'), f = setting().features || {}, pd = { ...(f.partDepts || {}) }, cur = Array.isArray(pd[sid]) ? pd[sid] : [];
    const nx = cur.includes(site) ? cur.filter(x => x !== site) : [...cur, site]; if (nx.length) pd[sid] = nx; else delete pd[sid];
    if (await BE.upd('settings', { id: 1 }, { features: { ...f, partDepts: pd } })) render(); return; }
  if (d.rmpart) { const m = S.modal; if (!m || m.k !== 'room') return; m.name = ($('#rmN') || {}).value || m.name; m.mem = uniq([...m.mem, ...partPeople(d.rmpart).filter(p => p.user_id !== S.me).map(p => p.user_id)]); return render(); }
  if (d.rmp) { const m = S.modal; if (!m || m.k !== 'room') return; m.name = ($('#rmN') || {}).value || ''; m.mem = m.mem.includes(d.rmp) ? m.mem.filter(x => x !== d.rmp) : [...m.mem, d.rmp]; return render(); }
  if (d.msgdel) { const m = (D.team_msgs || []).find(x => x.id === d.msgdel); if (!m) return; S.modal = { k: 'confirm', title: '이 메시지를 지울까요?', sub: '지우면 모든 사람의 대화방에서 사라지고 되돌릴 수 없어요.', ok: '삭제', danger: 1, fn: async () => { if (await BE.del('team_msgs', { id: m.id })) toast('지웠어요'); } }; return render(); }
  if (d.ndel) { const n = D.notices.find(x => x.id === d.ndel); S.modal = { k: 'confirm', title: `"${n.title}"을 지울까요?`, sub: '지우면 되돌릴 수 없어요.', ok: '삭제', danger: 1, fn: async () => { if (S.nedit === n.id) S.nedit = null; if (await BE.del('notices', { id: n.id })) toast('지웠어요'); } }; return render(); }
  if (d.mtask) { const n = D.notices.find(x => x.id === d.mtask); const first = (n.decisions || '').split('\n').map(s => s.trim()).filter(Boolean)[0] || n.title; return openNew({ title: first }); }
  if (d.ac) { S.acat = d.ac; return render(); }
  if (d.adel) return BE.del('assets', { id: d.adel });
  if (d.mact) { const m = M(d.mact); return BE.upd('members', { user_id: m.user_id }, m.active === false ? { active: true, left_at: null } : { active: false }); }
  if (d.rect) { const r = D.recurring.find(x => x.id === d.rect); return BE.upd('recurring', { id: r.id }, { active: !r.active }); }
  if (d.recd) return BE.del('recurring', { id: d.recd });
});
async function act(a, el) {
  if (a === 'close') { S.open = null; return render(); }
  if (a === 'mclose') { S.modal = null; return render(); }
  if (a === 'new') return openNew(el.dataset.stage ? { stage: el.dataset.stage } : {});
  if (a === 'undo') { const u = S.undo; S.undo = null; $('#toast').innerHTML = ''; if (u) await u(); return; }
  if (a === 'role') { S.modal = { k: 'role' }; return render(); }
  if (a === 'readall') { const at = new Date().toISOString(); return BE.upsMany('activity_seen', inbox().filter(x => x.new).map(x => ({ activity_id: x.id, user_id: S.me, seen_at: at })), ['activity_id', 'user_id']); }
  if (a === 'mnav') { S.mnav = !S.mnav; return render(); }
  if (a === 'lnb') { S.lnb = S.lnb === 'simple' ? 'full' : 'simple'; try { localStorage.setItem('lnb', S.lnb); } catch (_) {} return render(); }
  if (a === 'stcreset') { STAGES.forEach(([k]) => { const x = $('#stc_' + k); if (x) x.value = STAGE_HEX[k]; }); return toast('기본 색으로 돌렸어요. 저장을 눌러야 바뀌어요'); }
  if (a === 'dock') { S.dock = !S.dock; return render(); }
  if (a === 'nedx') { S.nedit = null; S.natt = []; S.pick = null; return render(); }
  if (a === 'acedit' && isOwner()) { const l = acats().filter(c => c !== ACAT_ETC); S.modal = { k: 'acats', list: l.map(c => ({ old: c, name: c })), gone: [] }; return render(); }
  if (a === 'deptedit') { if (!isOwner()) return; const dpv = el && el.dataset ? el.dataset.dpart : null, dp = dpv && spaces().some(x => x.id === dpv) ? dpv : null; S.modal = { k: 'depts', part: dp, ps: dp ? (partSites(dp) ? [...partSites(dp)] : null) : null, dl: dTree().map(s => ({ old: s.n, n: s.n, ...dInfo(s.n), owners: [...dOwners(dInfo(s.n))], backups: [...dBacks(dInfo(s.n))], owner: undefined, backup: undefined, subs: s.subs.map(b => ({ old: b, n: b })) })), kl: kindList().map(k => ({ old: k.n, ...k })) }; return render(); }
  if (a === 'dadd' || a === 'kadd' || a === 'dsave') return deptEdit(a);
  if (a === 'invnew') { if (!isOwner()) return; S.modal = { k: 'inv', role: 'member', color: COLORS[D.members.length % COLORS.length] }; render(); setTimeout(() => { const i = document.getElementById('ivE'); if (i) i.focus(); }, 0); return; }
  if (a === 'navn') { if (!isOwner()) return; S.modal = { k: 'navn' }; return render(); }
  if (a === 'navndef') { if (!isOwner() || !S.modal || !S.modal.one) return; const names = { ...(((setting().features || {}).navNames) || {}) }; delete names[S.modal.one]; S.modal = null; render(); await navSave(names); return render(); }
  if (a === 'leafsave' || a === 'leafdef') { const m = S.modal; if (!m || m.k !== 'leafn' || !isManager()) return; const v = a === 'leafdef' ? '' : String(($('#lfN') || {}).value || '').trim().slice(0, 20);
    const list = spaces().map(sp => sp.id !== m.sid ? sp : { ...sp, years: (sp.years || []).map(o => o.y !== m.y ? o : (() => { const r = { ...o }; if (v) r[m.f] = v; else delete r[m.f]; return r; })()) });
    S.modal = null; await saveSpaces(list, '메뉴 이름을 바꿨어요'); return render(); }
  if (a === 'navnsave') { if (!isOwner() || !S.modal) return; const names = { ...(((setting().features || {}).navNames) || {}) }; document.querySelectorAll('[data-nvk]').forEach(i => { names[i.dataset.nvk] = i.value; }); S.modal = null; render(); await navSave(names); return render(); }
  if (a === 'aclear') { const n = inbox().length; S.modal = { k: 'confirm', title: `알림 기록 ${n}건을 모두 지울까요?`, sub: '내 알림만 지워지고, 같은 알림을 받은 다른 팀원의 알림은 그대로예요. 지운 알림은 되돌릴 수 없어요.', ok: '모두 지우기', danger: 1, fn: async () => { if (await BE.clearAct(null)) toast('알림 기록을 모두 지웠어요'); } }; return render(); }
  if (a === 'pctest') { // v25: 이 컴퓨터에 바로 시험 알림을 띄워요 (서버·팀원과 상관없음)
    if (typeof Notification === 'undefined') return toast('이 브라우저는 PC 알림을 지원하지 않아요');
    const fire = () => { try { const n = new Notification('🔔 테스트 알림이에요', { body: 'PC 알림이 잘 와요. 이 알림을 누르면 보드로 돌아가요.', tag: 'pctest' + Date.now() }); n.onclick = () => { window.focus(); n.close(); }; toast('보냈어요. 화면 오른쪽 아래를 확인해 주세요. 안 보이면 윈도우 알림 설정과 집중 모드를 확인해 주세요'); } catch (_) { toast('알림을 띄우지 못했어요'); } };
    if (Notification.permission === 'granted') return fire();
    if (Notification.permission === 'denied') return toast('브라우저에서 알림이 막혀 있어요. 주소창 왼쪽 자물쇠 > 알림을 허용으로 바꾸고 새로고침해 주세요');
    return pcAsk(fire);
  }
  if (a === 'pcnoti') { if (S.modal && S.modal.k === 'pcguide') S.modal = null; return pcAsk(); }
  if (a === 'tifull') { S.tiFull = true; toast(`아이콘은 ${TI_MAX}개까지 등록할 수 있어요. 기존 아이콘 하나를 지워 주세요`); return render(); }
  if (a === 'tirestore') { const l = tiList(); return tiSave([...l, ...TICON_DEF.filter(k => !l.includes(k))].slice(0, TI_MAX), tIcon(), '기본 동물을 다시 넣었어요'); }
  if (a === 'ticon') { S.modal = { k: 'ticon' }; return render(); }
  if (a === 'pcguide') { S.modal = { k: 'pcguide' }; return render(); }
  if (a === 'pcnlater') { try { localStorage.setItem('pcn', '1'); } catch (_) {} toast('내 정보에서 언제든 켤 수 있어요'); return render(); }
  if (a === 'asave') { const m = S.modal; if (!m || m.k !== 'asset') return; const x = D.assets.find(y => y.id === m.id); if (!x || !(isLeader() || x.created_by === S.me)) return; const v = (($('#aEdN') || {}).value || '').trim(); if (v === (x.note || '')) return toast('바뀐 내용이 없어요'); if (await BE.upd('assets', { id: x.id }, { note: v || null })) toast('메모를 저장했어요'); return render(); }
  if (a === 'vplus') { S.vmenu = !S.vmenu; return render(); }
  if (a === 'onltog') { S.onOpen = !S.onOpen; return onlinePaint(); }
  if (a === 'emopen') { const b = $('#emBox'); if (b) b.hidden = !b.hidden; return; }
  if (a === 'mtopen') { S.mtOpen = !S.mtOpen; S.mtq = ''; render(); if (S.mtOpen) setTimeout(() => { const i = $('#mtq'); if (i) i.focus(); }, 0); return; }
  if (a === 'mtclose') { S.mtOpen = false; return render(); }
  if (a === 'mtclear') { S.msgTask = null; return render(); }
  if (a === 'chattog') { S.chatOpen = S.chatOpen === false; try { localStorage.setItem('chatOpen', S.chatOpen ? '1' : '0'); } catch (_) {} return render(); }
  if (a === 'roomnew') { S.modal = { k: 'room', id: null, name: '', mem: [] }; return render(); }
  if (a === 'roomedit') { const r = curRoom(); return roomEdit(r); }
  if (a === 'rmall') { const m = S.modal; m.name = ($('#rmN') || {}).value || m.name; m.mem = people().filter(p => p.user_id !== S.me).map(p => p.user_id); return render(); }
  if (a === 'rmsave') { const m = S.modal, nm = (($('#rmN') || {}).value || '').trim(); if (!nm) return toast('방 이름을 적어 주세요'); if (!m.mem.length) return toast('초대할 사람을 한 명 이상 골라 주세요');
    if (m.id) { if (await BE.upd('chat_rooms', { id: m.id }, { name: nm, members: m.mem })) { S.modal = null; toast('저장했어요'); render(); } return; }
    const r = await BE.ins('chat_rooms', { name: nm, members: m.mem, created_by: S.me, sort: rooms().length }); if (!r) return;
    notify('chat', null, m.mem, `${M(S.me).name}님이 대화방 "${nm}"에 초대했어요`); S.modal = null; S.room = r.id; try { localStorage.setItem('room', r.id); } catch (_) {} S.view = 'msg'; toast('대화방을 만들었어요'); return render(); }
  if (a === 'roomdel') { const r = curRoom(); if (!r || r.created_by !== S.me) return; S.modal = { k: 'confirm', title: `"${r.name}" 대화방을 지울까요?`, sub: '방과 그 안의 메시지가 모든 사람에게서 사라지고 되돌릴 수 없어요.', ok: '방 지우기', danger: 1, fn: async () => { if (await BE.del('chat_rooms', { id: r.id })) { D.team_msgs = (D.team_msgs || []).filter(x => x.room_id !== r.id); S.room = null; toast('대화방을 지웠어요'); render(); } } }; return render(); }
  if (a === 'roomleave') { const r = curRoom(); if (!r) return; S.modal = { k: 'confirm', title: `"${r.name}" 대화방에서 나갈까요?`, sub: '나가면 이 방이 보이지 않아요. 다시 들어오려면 방 관리자가 초대해야 해요.', ok: '나가기', danger: 1, fn: async () => { await BE.rpc('leave_room', { r: r.id }); D.chat_rooms = D.chat_rooms.filter(x => x.id !== r.id); S.room = null; toast('대화방에서 나왔어요'); render(); } }; return render(); }
  if (a === 'msgmore') { S.msgMore = (S.msgMore || 150) + 150; return render(); }
  if (a === 'breset') { try { localStorage.removeItem('bcols'); } catch (_) {} return render(); }
  if (a === 'lreset') { try { localStorage.removeItem('lcols2'); } catch (_) {} return render(); }
  if (a === 'nggedit') { if (!isOwner()) return; const g = ngGroups().map(x => x.slice()); S.modal = { k: 'ngg', g: g.length ? g : [[], []] }; return render(); }
  if (a === 'nggadd') { const m = S.modal; if (!m || m.k !== 'ngg') return; nggRead(m); m.g.push([]); return render(); }
  if (a === 'nggsave') { const m = S.modal; if (!m || m.k !== 'ngg' || !isOwner()) return; nggRead(m); const g = m.g.filter(x => x.length);
    const f = setting().features || {}, ng = { ...(f.nolgeum || {}) }; if (g.length) ng.groups = g; else delete ng.groups;
    S.modal = null; if (await BE.upd('settings', { id: 1 }, { features: { ...f, nolgeum: Object.keys(ng).length ? ng : null } })) toast('놀금 나눠 쓰기를 저장했어요'); return render(); }
  if (a === 'repview') { if (!isLeader()) return; S.modal = { k: 'rep' }; return render(); }
  if (a === 'acadd' || a === 'acsave') return acEdit(a);
  if (a === 'yren') { const m = S.modal; if (!m || m.k !== 'y1' || !isManager()) return; const v = String(($('#y1N') || {}).value || '').trim().slice(0, 40);
    const list = spaces().map(sp => sp.id !== m.sid ? sp : { ...sp, years: (sp.years || []).map(o => o.y !== m.y ? o : (() => { const r = { ...o }; if (v) r.name = v; else delete r.name; return r; })()) });
    S.modal = null; await saveSpaces(list, '연도 이름을 바꿨어요'); return render(); }
  if (a === 'ydelask') { const m = S.modal; if (!m || m.k !== 'y1' || !isManager()) return; const c = yearData(m.sid, m.y); if (c.t || c.l) return toast(`업무 ${c.t}건${c.l ? `·휴가 ${c.l}건` : ''}이 있어요. 폴더 안 기록을 모두 지워야 지울 수 있어요`); S.modal = { k: 'ydel', sid: m.sid, y: m.y }; return render(); }
  if (a === 'ydelok') { const m = S.modal; if (!m || m.k !== 'ydel' || !isManager() || m.busy) return; const pw = (($('#ydPw') || {}).value || ''); if (!pw) return toast('로그인 비밀번호를 넣어 주세요');
    const c = yearData(m.sid, m.y); if (c.t || c.l) { S.modal = null; render(); return toast(`업무 ${c.t}건${c.l ? `·휴가 ${c.l}건` : ''}이 있어 지우지 않았어요`); }
    m.busy = true; render(); const ok = await reauth(pw); m.busy = false;
    if (!ok) { m.err = '비밀번호가 맞지 않아요. 다시 넣어 주세요.'; return render(); }
    const list = spaces().map(sp => sp.id !== m.sid ? sp : { ...sp, years: (sp.years || []).filter(o => o.y !== m.y) });
    S.modal = null; await saveSpaces(list, `${m.y}년 폴더를 지웠어요`); return render(); }
  if (a === 'yaddok') { const m = S.modal; if (!m || m.k !== 'yadd' || !isManager()) return; const y = String(($('#yaY') || {}).value || '').trim(), nmv = String(($('#yaN') || {}).value || '').trim().slice(0, 40);
    if (!/^(20\d\d)$/.test(y)) return toast('연도는 2026처럼 네 자리로 적어 주세요');
    const list = spaces().map(sp => ({ ...sp, years: [...(sp.years || [])] })), sp = list.find(x => x.id === m.sid);
    if (sp.years.some(o => o.y === y)) return toast(`${y}년은 이미 있어요`);
    const at = sp.years.findIndex(o => o.y < y); sp.years.splice(at < 0 ? sp.years.length : at, 0, { y, ...(nmv ? { name: nmv } : {}) }); S.modal = null;
    if (await saveSpaces(list, `${nmv || y + '년'}을 만들었어요`)) { treeSet(sp.id, true); treeSet(sp.id + '|' + y, true); }
    return render(); }
  if (a === 'ysave') { const m = S.modal; if (!m || m.k !== 'yedit' || !isManager()) return; yRead(m);
    const list = spaces().map(sp => sp.id === m.sid ? { ...sp, years: m.list.map(o => { const r = { y: o.y }; if (o.name) r.name = o.name.slice(0, 40); if (o.work) r.work = o.work.slice(0, 20); if (o.leave) r.leave = o.leave.slice(0, 20); return r; }) } : sp);
    S.modal = null; await saveSpaces(list, m.gone.length ? `${m.gone.join(', ')}년을 지우고 이름을 저장했어요` : '연도 이름을 저장했어요'); return render(); }
  if (a === 'spedit') { if (!isOwner()) return; S.modal = { k: 'spedit', list: spaces().map(sp => ({ ...sp })) }; return render(); }
  if (a === 'spadd') { const m = S.modal; if (!m || m.k !== 'spedit' || !isOwner()) return; spRead(m); const v = String(($('#spNew') || {}).value || '').trim().slice(0, 40); if (!v) return toast('새 팀공간 이름을 적어 주세요');
    m.list.push({ id: 's' + uid().slice(0, 6), name: v, years: [{ y: thisYr() }] }); return render(); }
  if (a === 'spsave') { const m = S.modal; if (!m || m.k !== 'spedit' || !isOwner()) return; spRead(m); if (m.list.some(x => !x.name)) return toast('비어 있는 팀공간 이름이 있어요');
    S.modal = null; await saveSpaces(m.list.map(x => ({ id: x.id, name: x.name.slice(0, 40), years: x.years || [] })), '팀공간을 저장했어요'); if (!spaces().some(x => x.id === S.space)) S.space = null; return render(); }
  /* v55 (12/23 LUX "마지막 회차 밑에 회차 더 만들기 버튼으로 지속 생성"): 한 회차씩 추가, 신청 없는 마지막 회차는 지우기 */
  if (a === 'ngadd1') { if (!isOwner()) return; const c = ngCfg(); if (!c) return; const nx = addD(c.rounds[c.rounds.length - 1], 7 * c.weeks); await ngSave([...c.rounds, nx], c.weeks, `${c.rounds.length + 1}회차를 ${fmtW(nx)}로 만들었어요${isWork(nx) ? '' : ' · 공휴일이라 날짜를 바꿔 주세요'}`); return; }
  if (a === 'ngdel1') { if (!isOwner()) return; const c = ngCfg(); if (!c || c.rounds.length < 2) return; const d = c.rounds[c.rounds.length - 1]; if (ngWho(d).length) return toast('신청한 사람이 있어 지울 수 없어요'); if (d < today()) return toast('지난 회차는 지울 수 없어요'); await ngSave(c.rounds.slice(0, -1), c.weeks, `${c.rounds.length}회차를 지웠어요`); return; }
  if (a === 'ngreset' && isOwner()) { const fut = D.leaves.filter(l => l.type === 'fri' && LIVE(l) && l.from_date >= today()).length;
    S.modal = { k: 'confirm', title: '놀금 일정을 지울까요?', sub: `회차 일정만 지워져요. 이미 신청·사용한 놀금 기록은 그대로 남고, 사용기록에는 "회차 밖"으로 보여요.${fut ? ` 앞으로 있을 놀금 신청 ${fut}건도 남아 있으니, 필요하면 휴가 승인에서 반려하거나 취소해 주세요.` : ''} 지운 뒤 첫 날짜부터 다시 만들 수 있어요.`, ok: '일정 지우기', danger: 1, fn: () => ngSave(null, 2, '놀금 일정을 지웠어요') }; return render(); }
  if (a === 'viewas') { if (S.realRole === 'owner') { S.modal = { k: 'viewas' }; render(); } return; }
  if (a === 'me') { S.modal = { k: 'me' }; render(); return bdLoad(); }
  if (a === 'meimgdel') { S.modal.img = null; return render(); }
  if (a === 'mok') { const fn = S.modal.fn; S.modal = null; render(); return fn && fn(); }
  if (a === 'tourre') { S.modal = null; render(); setTimeout(() => tourStart(true), 80); return; }
  if (a === 'tievclose') { S.tiEv = null; S.tiEvD = null; return render(); }
  if (a === 'tievsave' || a === 'tievclear') { if (!isOwner()) return; const l = tiList(), v = l[S.tiEv]; if (!v) return; const k = ICK(v), ev = { ...iconEv() }, items = { ...evItems() }; delete items[k]; delete ev.sched; delete ev.bday;
    if (a === 'tievsave') { const d = evDraft(), t = d.type;
      if (t) { const it = { type: t };
        if (t === 'range') { const f = d.from || '', t2 = d.to || ''; if (!(MD_RE.test(f) && MD_RE.test(t2))) return toast('기간은 12-20처럼 월-일로 적어 주세요'); const clash = Object.values(items).find(x => x.type === 'range' && (mdIn(f, x.from, x.to) || mdIn(t2, x.from, x.to) || mdIn(x.from, f, t2))); if (clash) return toast(`다른 아이콘의 기간(${mdTxt(clash.from)}~${mdTxt(clash.to)})과 겹쳐요`); it.from = f; it.to = t2; }
        else { const dup = Object.entries(items).find(([, x]) => x.type === t); if (dup) return toast(`${EVN[t]} 아이콘은 이미 정해져 있어요. 그 아이콘의 이벤트를 먼저 지워 주세요`); }
        if (d.msgOn) { const m = (d.msg || '').trim(); if (!m) return toast('띄울 문구를 적거나 꺼 주세요'); it.msgOn = true; it.msg = m.slice(0, 60); }
        if (d.chipOn) { const c = (d.chip || '').trim(); if (!c) return toast('아이콘 안 문구를 적거나 꺼 주세요'); if ([...c].length > 3) return toast('아이콘 안 문구는 3자까지예요'); it.chipOn = true; it.chip = c; it.chipPos = d.chipPos || 'tr'; }
        items[k] = it; toast('설치 앱 아이콘 세트를 만드는 중이에요');
        try { const st = await appIconBuild(v, it.chipOn ? { t: it.chip, p: it.chipPos } : null); ev.ready = { ...(ev.ready || {}), [k]: st }; } catch (err) { return toast('설치 앱 아이콘을 만들지 못했어요: ' + (err.message || err)); } } }
    ev.items = items; const ok = await iconEvSave(ev, a === 'tievsave' && items[k] ? '이 아이콘의 이벤트를 저장했어요' : '이 아이콘의 이벤트를 지웠어요'); if (ok) { S.tiEv = null; S.tiEvD = null; } return render(); }
  if (a === 'siango') { const id = S.modal && S.modal.id; S.modal = null; if (!id) return render(); S.open = id; S.sianOpen = true; render(); setTimeout(() => { const v = $('#vU'); if (v) { v.scrollIntoView({ block: 'center', behavior: 'smooth' }); v.focus(); } }, 60); return; }
  if (a === 'nudge') { for (const t of myTasks().filter(t => t.stage === 'confirm')) await notify('nudge', t.id, [t.confirmer || people().find(p => p.role === 'leader')?.user_id], `${M(S.me).name}님이 컨펌을 기다려요 · ${t.title} (${confirmDays(t)}일째)`); return toast('컨펌자에게 알렸어요'); }
  if (a === 'brcopy') { const t = `${fmtW(today())} ${M(S.me).name}님 업무 브리핑\n` + brText(myStats(), balance(S.me)).map(l => '· ' + l).join('\n'); try { await navigator.clipboard.writeText(t); toast('브리핑 문구를 복사했어요'); } catch (_) { toast('복사하지 못했어요'); } return; }
  if (a === 'copyrep' || a === 'copylink') { const txt = a === 'copyrep' ? weeklyText() : (T(S.open) || {}).title; try { await navigator.clipboard.writeText(txt); toast('복사했어요'); } catch (_) { S.modal = { k: 'text', title: '복사가 막혔어요', sub: '아래 글을 직접 선택해 복사해 주세요.', ok: '닫기', ph: '', fn: () => {} }; render(); $('#mtx').value = txt; } return; }
  if (a === 'memo') { await BE.ups('lead_notes', { id: 1, body: val('memo'), updated_at: new Date().toISOString() }, ['id']); return toast('관리자 메모를 저장했어요'); }
  if (a === 'mkrec') return makeRecurring();
  if (a === 'deltask') { const t = T(S.open), tim = taskImgs(t.id); S.modal = { k: 'text', title: '업무를 지울까요?', sub: `"${t.title}"와 댓글${tim.length ? `, 첨부 이미지 ${tim.length}장이` : '이'} 모두 지워지고 되돌릴 수 없어요. 확인하려면 "지우기"라고 적어 주세요.`, ok: '지우기', ph: '지우기', fn: async x => { if (x.trim() !== '지우기') return toast('지우지 않았어요'); S.open = null; const di = taskImgs(t.id).filter(canImgDel); if (di.length) await BE.imgDel(di); await BE.del('tasks', { id: t.id }); toast('업무를 지웠어요'); } }; return render(); }
  if (a === 'clearq') { S.q = ''; return render(); }
  if (a === 'tltoday') { S.tlStart = null; S.yr = null; try { localStorage.removeItem('yr'); } catch (_) {} return render(); }
  if (a === 'logout') { await BE.sb.auth.signOut(); location.reload(); }
  if (a === 'relogin') { location.reload(); }
  if (a === 'appinst') { if (instEvt) { const ev = instEvt; instEvt = null; ev.prompt(); return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), safari = /^((?!chrome|android|crios|edg).)*safari/i.test(navigator.userAgent);
    S.modal = { k: 'info', title: '앱으로 설치하는 방법', sub: ios || safari ? '사파리에서 공유 버튼을 누르고 "홈 화면에 추가"(맥은 "Dock에 추가")를 눌러 주세요.' : '크롬이나 엣지에서 주소창 오른쪽의 설치 아이콘을 누르거나, 오른쪽 위 ⋮ 메뉴에서 "앱 설치"(또는 "저장 및 공유 > 앱 설치")를 눌러 주세요. 메뉴에 없으면 이미 설치돼 있을 수 있어요.'}; return render(); }
}
document.addEventListener('change', e => {
  const el = e.target, t = S.open && T(S.open);
  if (el.dataset.tifile) { tIconFile(el.files && el.files[0]); el.value = ''; return; }
  if (el.dataset.ngmv != null && isOwner()) return ngMove(+el.dataset.ngmv, el.value);
  if (el.id === 'tipsSw' && isOwner()) { const on = el.checked; return BE.upd('settings', { id: 1 }, { features: { ...(setting().features || {}), tips: on } }).then(ok => ok && toast(on ? '사용법 툴팁을 켰어요. 메뉴에 마우스를 올리면 설명이 떠요' : '사용법 툴팁을 껐어요')); }
  if (el.id === 'autoLv' && isOwner()) { const on = el.checked; return BE.upd('settings', { id: 1 }, { features: { ...(setting().features || {}), autoLeave: on } }).then(ok => ok && toast(on ? '휴가 자동 승인을 켰어요. 새 휴가 신청이 바로 승인돼요' : '휴가 자동 승인을 껐어요')); }
  /* v64 12/24 LUX "업무등록에서 업무 사이트별 담당자가 1명인 곳은 담당자 자동 지정 여러명인 경우는 기존처럼 선택": 팀 설정 > 파트의 사이트 담당자를 따라가요. 자동으로 넣은 담당자도 바꿀 수 있어요 */
  if (el.id === 'nwD' && S.modal && S.modal.k === 'new') { const m = S.modal, g = id => { const x = $('#' + id); return x ? x.value : undefined; }, keep = { title: g('nwT'), start_date: g('nwS'), due: g('nwE'), pri: g('nwP'), memo: g('nwM'), kind: g('nwK') }; Object.keys(keep).forEach(k => keep[k] === undefined && delete keep[k]); m.f = { ...m.f, ...keep, dept: el.value };
    const r = dRes(el.value), own = r ? dOwners(dInfo(r.s)).filter(u => people().some(p => p.user_id === u)) : [], cur = m.who || [], wasAuto = m.autoWho && cur.length === 1 && cur[0] === m.autoWho;
    if (own.length === 1 && (!cur.length || wasAuto)) { m.who = [own[0]]; m.autoWho = own[0]; }
    else if (wasAuto) { m.who = []; m.autoWho = null; }
    m.ownN = own.length; return render(); }
  if (el.id === 'nwK' && S.modal && S.modal.k === 'new') { const g = id => { const x = $('#' + id); return x ? x.value : undefined; }, keep = { title: g('nwT'), start_date: g('nwS'), due: g('nwE'), dept: g('nwD'), pri: g('nwP'), memo: g('nwM') }; Object.keys(keep).forEach(k => keep[k] === undefined && delete keep[k]); S.modal.f = { ...S.modal.f, ...keep, kind: el.value }; return render(); } // v55: 성격을 바꿔도 적어 둔 이름·날짜·메모가 남게
  if (el.id === 'calK') { S.calK = el.value; return render(); }
  if (el.id === 'calW') { S.calW = el.value; return render(); }
  if (el.id === 'mpartSel') { S.mpart = el.value; return render(); }
  if (el.dataset && el.dataset.attex && isLeader()) { const m = S.modal; if (!m || m.k !== 'att') return; const u = el.dataset.attex, v = el.checked, mine = (D.att_checks || []).filter(c => c.day === m.day && c.user_id === u);
    m.ex = { ...(m.ex || {}), [u]: v }; return (async () => { for (const c of mine) await BE.upd('att_checks', { id: c.id }, { excused: v }); render(); })(); }
  if (el.name === 'pview' && isOwner()) { const v = el.value === 'own' ? 'own' : 'shared'; return BE.upd('settings', { id: 1 }, { features: { ...(setting().features || {}), partView: v } }).then(ok => { if (ok) { toast(v === 'own' ? '파트 각자 보기로 바꿨어요' : '파트 서로 보기로 바꿨어요'); render(); } }); }
  if (['otD', 'otS', 'otE'].includes(el.id)) return otSync();
  if ((el.id === 'lvF' || el.id === 'lvT') && el.value) {
    if (!isWork(el.value)) { const n = HOL()[el.value]; el.value = ''; return toast(`${n ? n + '이라 ' : '주말이라 '}휴가로 신청할 수 없어요. 평일을 골라 주세요`); }
    const f = $('#lvF'), tt = $('#lvT'); if (f && tt && f.value && tt.value && tt.value < f.value) { tt.value = ''; return toast('끝 날짜는 시작 날짜와 같거나 뒤여야 해요'); }
    if (el.id === 'lvF' && tt && !tt.value) tt.min = el.value; return;
  }
  if (el.id === 'meImg' && el.files && el.files[0]) { const fl = el.files[0]; if (!/^image\/(png|jpeg|webp)$/.test(fl.type)) return toast('PNG·JPG·WEBP 사진만 올릴 수 있어요');
    const img = new Image(), url = URL.createObjectURL(fl);
    img.onload = () => { const c = document.createElement('canvas'), z = 128, r = Math.max(z / img.width, z / img.height); c.width = c.height = z; const g = c.getContext('2d'); g.drawImage(img, (z - img.width * r) / 2, (z - img.height * r) / 2, img.width * r, img.height * r); URL.revokeObjectURL(url); S.modal.img = c.toDataURL('image/jpeg', .82); render(); };
    img.onerror = () => toast('사진을 읽지 못했어요'); img.src = url; return; }
  if (t && el.closest('.drawer')) {
    const map = { dTitle: 'title', dDue: 'due', dStart: 'start_date', dPri: 'pri', dDept: 'dept', dConf: 'confirmer', dBlock: 'block', dMemo: 'memo' };
    if (map[el.id]) { const v = el.value.trim() || null; if (el.id === 'dTitle' && !v) return render(); const p = { [map[el.id]]: v }; patchTask(t.id, p, true); if (el.id === 'dConf' && v) notify('confirm', t.id, [v], `${M(S.me).name}님이 컨펌자로 지정했어요 · ${t.title}`); return; }
    if (el.dataset.subw !== undefined) return patchTask(t.id, { subtasks: t.subtasks.map((x, i) => i === +el.dataset.subw ? { ...x, who: el.value || null } : x) }, true);
    if (el.dataset.subd !== undefined) return patchTask(t.id, { subtasks: t.subtasks.map((x, i) => i === +el.dataset.subd ? { ...x, due: el.value || null } : x) }, true);
  }
  const row = el.closest('[data-mrow]');
  if (row && el.dataset.mf) { const f = el.dataset.mf; let v = el.value; if (f === 'annual') v = Number(v); if (f === 'summer') v = v === '' ? null : Number(v); if (f === 'hired') v = v || null; if (f === 'name' && !v.trim()) return render(); if (['annual', 'summer', 'hired'].includes(f)) return BE.ups('member_allow', { user_id: row.dataset.mrow, [f]: v }, ['user_id']); return BE.upd('members', { user_id: row.dataset.mrow }, { [f]: v }); }
});
const otSync = () => { S.ot = { d: val('otD'), s: ($('#otS') || {}).value ?? '', e: ($('#otE') || {}).value ?? '' }; const c = otCalc(S.ot.d, S.ot.s, S.ot.e), el = $('#otPrev'); if (el) el.innerHTML = c.h ? `${c.h}시간 (${esc(otLabel(c))}) → 대체휴가 <b>${num(c.days)}일</b>` : '날짜와 시간을 고르면 대체휴가가 계산돼요'; };
document.addEventListener('toggle', e => { const c = e.target.dataset && e.target.dataset.card; if (!c) return; S.cards[c] = e.target.open; try { localStorage.setItem('cards', JSON.stringify(S.cards)); } catch (_) {} }, true);
document.addEventListener('input', e => { if (e.target.id === 'msgT') { S.mentI = 0; return mentShow(e.target); } if (e.target.id === 'mtq') { S.mtq = e.target.value; clearTimeout(S.mtt); S.mtt = setTimeout(render, 150); return; } if (['otD', 'otS', 'otE'].includes(e.target.id)) otSync(); if (e.target.id === 'q') { S.q = e.target.value; if (S.view !== 'work') { S.view = 'work'; S.tab = 'list'; } clearTimeout(S.qt); S.qt = setTimeout(render, 200); } });
/* 업무 리스트: 머리줄과 단계별 표의 가로 스크롤을 같이 움직여요 (좁은 화면) */
let lscBusy = false;
document.addEventListener('scroll', e => { const t = e.target; if (lscBusy || !t || !t.classList || !t.classList.contains('lsc')) return; lscBusy = true; document.querySelectorAll('.lsc').forEach(x => { if (x !== t && x.scrollLeft !== t.scrollLeft) x.scrollLeft = t.scrollLeft; }); requestAnimationFrame(() => { lscBusy = false; }); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.mnav && !S.modal && !S.open) { S.mnav = false; return render(); } if (e.target && e.target.id === 'msgT' && S.ment && !e.isComposing) { const n = S.ment.l.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); S.mentI = ((S.mentI || 0) + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; return mentShow(e.target); }
    if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); return mentPick(S.ment.l[S.mentI || 0].name); }
    if (e.key === 'Escape') { e.preventDefault(); S.ment = null; const b = document.getElementById('mentBox'); if (b) b.hidden = true; return; } }
  if (e.target && e.target.id === 'msgT' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); const f = $('#msgForm'); if (f) f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); return; } if (e.key === 'Enter' && e.target.dataset && e.target.dataset.aopen) { e.target.click(); return; } if (e.key === 'Escape') { if (S.modal) { S.modal = null; render(); } else if (S.open) { S.open = null; render(); } } if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); $('#q')?.focus(); } if (e.key === 'Enter' && e.target.classList.contains('lrow')) e.target.click(); });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, t = S.open && T(S.open);
  S.skip = f.id; setTimeout(() => { if (S.skip === f.id) S.skip = null; }, 1500);
  switch (f.id) {
    case 'newForm': {
      const who = S.modal.who || [];
      const nf = { title: val('nwT'), kind: val('nwK'), dept: val('nwD'), pri: val('nwP'), confirmer: needConf(val('nwK')) ? val('nwC') : '', has_plan: !!S.modal.plan, start_date: val('nwS'), due: val('nwE'), assignees: who, link: '', memo: (($('#nwM') || {}).value || '').trim(), request_id: S.modal.f.request_id };
      if (!nf.kind) { const k = $('#nwK'); if (k) k.focus(); return toast('업무성격을 골라 주세요. 고르지 않으면 업무가 만들어지지 않아요'); }
      if (nf.start_date && nf.due && nf.start_date > nf.due) return toast('시작일이 마감일보다 늦어요');
      /* v45 (12/23 LUX "27년도 일정이 안 만들어져"): 날짜 없이 만들면 만든 날(올해) 폴더로 가던 것을, 보고 있던 연도 폴더에 넣어요 */
      if (!nf.start_date && !nf.due && curYr() !== thisYr()) nf.year_tag = curYr();
      const stage = S.modal.f.stage; S.modal = null; const r = await createTask(nf);
      if (r && stage && stage !== 'todo') await BE.upd('tasks', { id: r.id }, { stage, stage_at: today() });
      if (r && nf.request_id) await BE.upd('requests', { id: nf.request_id }, { status: 'task', task_id: r.id });
      if (r && nf.request_id) { const q = D.requests.find(x => x.id === nf.request_id); if (q) notify('request', r.id, [q.created_by], `요청이 업무가 됐어요 · ${q.title}`); }
      if (r) { S.open = r.id; render(); } return;
    }
    case 'textForm': { const fn = S.modal.fn, x = val('mtx'); S.modal = null; render(); return fn && fn(x); }
    case 'subForm': return t && patchTask(t.id, { subtasks: [...(t.subtasks || []), { id: uid(), t: val('subT'), done: false, who: (t.assignees || [])[0] || null, due: t.due || null }] }, true);
    case 'linkAdd': { if (!t) return; const u = val('lU'); if (!u) return; const ok = await patchTask(t.id, { links: [...(t.links || []), { l: linkName(u), u }] }, true); if (ok) { const a = $('#lU'); if (a) a.value = ''; } return; }
    case 'verForm': { if (!t) return; const raw = val('vU'), ni = imgOn() ? taskImgs(t.id).length : 0; if (!raw && !ni) return toast('시안 링크를 넣거나 이미지를 먼저 첨부해 주세요'); const mu = raw.match(/https:\/\/\S+/), u = mu ? mu[0] : '', note = raw ? raw.replace(u, '').trim() : `첨부 이미지 ${ni}장`;
      const auto = ownerSelf(t) || !needConf(t.kind);
      const v = [...(t.versions || []), { n: (t.versions || []).length + 1, u, note, by: S.me, at: new Date().toISOString(), result: null }]; // v53: 통과·수정 판정 없이 기록만
      const subs = (t.subtasks || []).map(x => isPC(x) ? { ...x, done: true } : x);
      await patchTask(t.id, { versions: v, stage: 'confirm', stage_at: today(), subtasks: subs, ...(t.confirm_at ? {} : { confirm_at: today() }) }, true);
      const to = t.confirmer || (auto ? null : people().find(p => p.role === 'leader')?.user_id) || S.ownerId;
      if (to && to !== S.me) notify('review', t.id, [to], `${M(S.me).name}님이 시안을 올렸어요 · ${t.title} v${v.length}`); return toast(`시안 v${v.length}을 올렸어요`); }
    case 'fixForm': { const m = S.modal, x = T(m.id), txt = val('fxT'); if (!m.sel.length && !txt) return toast('수정 항목을 고르거나 한 줄로 적어 주세요');
      const fb = [m.sel.join(' · '), txt].filter(Boolean).join(' — ');
      const vs = (x.versions || []).length ? x.versions.map((y, i, a) => i === a.length - 1 ? { ...y, result: 'fix', fb, items: m.sel } : y) : [{ n: 0, u: '', note: '시안 링크 없이 요청', by: S.me, at: new Date().toISOString(), result: 'fix', fb, items: m.sel }];
      S.modal = null; const ok = await addFix(x, m.sel, txt, { versions: vs, stage: 'confirm', stage_at: today() });
      if (ok) toast(`수정 요청을 기록했어요 · 수정 ${(x.fixes || []).length + 1}회`); return; }
    case 'fixLine': { if (!t) return; const txt = val('fxL'), items = S.dfi || []; if (!items.length && !txt) return toast('수정 항목을 고르거나 기타 요청을 한 줄로 적어 주세요');
      const ok = await addFix(t, items, txt); if (ok) { S.dfi = []; const a = $('#fxL'); if (a) a.value = ''; render(); toast(`수정 요청을 기록했어요 · 수정 ${(T(t.id).fixes || []).length}회`); } return; }
    case 'meForm': { const m = S.modal, name = val('meN'), pw = $('#mePw') ? $('#mePw').value : '', bdv = bdRead(); if (!name) return toast('이름을 적어 주세요');
      const p = { name, color: m.col || M(S.me).color }; if (m.img !== undefined) p.avatar = m.img;
      if (pw && pw.length < 8) return toast('비밀번호는 8자 이상이에요');
      const ok = await BE.upd('members', { user_id: S.me }, p); if (!ok) return;
      if (!(await bdSave(m, bdv))) return;
      if (pw && BE.kind === 'sb') { const { error } = await BE.sb.auth.updateUser({ password: pw }); if (error) return toast('정보는 저장했지만 비밀번호는 바꾸지 못했어요: ' + error.message); }
      S.modal = null; render(); return toast(pw ? '내 정보와 비밀번호를 바꿨어요' : '내 정보를 저장했어요'); }
    case 'cmForm': { if (!t) return; const body = val('cmT'); const ment = people().filter(p => body.includes('@' + p.name)).map(p => p.user_id);
      const r = await BE.ins('comments', { task_id: t.id, author: S.me, body, mentions: ment });
      if (r) { if (ment.length) notify('mention', t.id, ment, `${M(S.me).name}님이 나를 멘션했어요 · ${t.title}: "${body.slice(0, 40)}"`); notify('comment', t.id, [...(t.assignees || []), t.confirmer].filter(x => !ment.includes(x)), `${M(S.me).name}님이 댓글을 남겼어요 · ${t.title}`); const a = $('#cmT'); if (a) a.value = ''; } return; }
    case 'msgForm': { S.ment = null; const mb = $('#mentBox'); if (mb) mb.hidden = true; const ta = $('#msgT'), v = (ta.value || '').replace(/＠/g, '@').trim(), tk = S.msgTask && T(S.msgTask) ? S.msgTask : null; if (!v && !tk) return; if (v.length > MSG_MAX) return toast(`${MSG_MAX}자까지 쓸 수 있어요`);
      const room = curRoom(); if (!room) return;
      const r = await BE.ins('team_msgs', { room_id: room.id, author: S.me, body: v, ...(tk ? { task_id: tk } : {}) }); if (!r) return; const t2 = $('#msgT'); if (t2) t2.value = ''; S.msgTask = null;
      const men = people().filter(p => p.user_id !== S.me && roomPeople(room).includes(p.user_id) && v.includes('@' + p.name)).map(p => p.user_id);
      if (men.length) notify('chat', null, men, `${M(S.me).name}님이 "${room.name}"에서 불렀어요 · ${v.slice(0, 60)}`);
      render(); msgScroll(); return; }
    case 'reqForm': { const r = await BE.ins('requests', { title: val('rqT'), dept: val('rqD') || null, requester: val('rqP') || null, want_due: val('rqW') || null, body: val('rqB') || null, link: val('rqL') || null, status: 'new', created_by: S.me });
      if (r) { f.reset(); notify('request', null, people().filter(p => p.role === 'leader').map(p => p.user_id), `새 디자인 요청이 왔어요 · ${r.title}`); toast('요청을 접수했어요'); } return; }
    case 'ngForm': case 'ngMore': { if (!isOwner()) return; const more = f.id === 'ngMore', c = ngCfg(), pre = more ? 'ngm' : 'ng';
      const w = more ? c.weeks : (+val('ngW') || 2), st = more ? addD(c.rounds[c.rounds.length - 1], 7 * w) : val('ngS'), mode = val(pre + 'N'), end = val(pre + 'E');
      if (!st) return toast('첫 놀금 날짜를 골라 주세요');
      if (mode === 'end' && (!end || end < st)) return toast('끝 날짜를 첫 날짜 뒤로 골라 주세요');
      const list = ngMake(st, w, mode === 'end' ? end : null, +mode || 4); if (!list.length) return toast('만들 회차가 없어요');
      const hol = list.filter(d => !isWork(d));
      await ngSave(more ? [...c.rounds, ...list] : list, w, `놀금 ${list.length}회차를 만들었어요 · ${fmt(list[0])}~${fmt(list[list.length - 1])}${hol.length ? ` · 공휴일 ${hol.length}회차는 날짜를 바꿔 주세요` : ''}`); return; }
    case 'lvForm': { const range = LTx(S.lvType).r, from = val('lvF'), to = range ? (val('lvT') || from) : from, rs = val('lvR'); if (!from) return; if (to < from) return toast('끝 날짜가 시작보다 빨라요');
      if (!isWork(from) || !isWork(to)) return toast('주말·공휴일은 휴가로 신청할 수 없어요. 평일을 골라 주세요');
      if (S.lvType === 'comp') { const pr = compCheck(S.me, from, to); if (pr.length) { S.modal = { k: 'info', title: '대체휴가를 신청할 수 없어요', lines: pr }; return render(); } }
      if (S.lvType === 'summer') { const bb = balance(S.me, from.slice(0, 4)), need = leaveDays({ type: 'summer', from_date: from, to_date: to }); if (need > bb.sLeft + 1e-9) { S.modal = { k: 'info', title: '여름휴가가 모자라요', lines: [`${from.slice(0, 4)}년 여름휴가는 ${num(bb.sAllow)}일이고 ${num(bb.sUsed)}일 썼어요. 이번 신청은 ${num(need)}일이에요.`] }; return render(); } }
      const own = isRealManager(), auto = !own && feat('autoLeave');
      const r = await BE.ins('leaves', { user_id: S.me, type: S.lvType, from_date: from, to_date: to, status: own || auto ? 'ok' : 'wait', ...(own ? { decided_by: S.me, decided_at: new Date().toISOString() } : {}) });
      if (r) { if (rs) await BE.ups('leave_reasons', { leave_id: r.id, user_id: S.me, reason: rs }, ['leave_id']); if (!own) notify('leave', null, approvers(), `${M(S.me).name}님이 휴가를 ${auto ? '등록했어요(자동 승인)' : '신청했어요'} · ${fmt(from)} ${LTx(S.lvType).n}`); toast(own ? '승인 권한이 있어 바로 승인됐어요' : auto ? '자동 승인으로 휴가가 바로 등록됐어요' : '휴가를 신청했어요. 승인되면 알림이 와요'); } return; }
    case 'otForm': { const o = S.ot || {}, n = val('otN'); const c = otCalc(o.d, o.s, o.e); if (!o.d || !c.h) return toast('날짜와 시작·끝 시간을 골라 주세요'); if (c.h > 16) return toast('한 번에 16시간까지 신청할 수 있어요');
      const r = await BE.ins('overtime', { user_id: S.me, work_date: o.d, start_hour: +o.s, end_hour: +o.e, note: n || null, status: isRealManager() ? 'ok' : 'wait', hours: c.h, weighted: c.w, comp_days: Math.round(c.days * 10000) / 10000 });
      if (r) { S.ot = {}; if (!isRealManager()) notify('leave', null, approvers(), `${M(S.me).name}님이 야근·특근을 신청했어요 · ${fmt(o.d)} ${c.h}시간`); toast(isRealManager() ? '야근·특근을 등록했어요' : '야근·특근을 신청했어요. 승인되면 대체휴가가 쌓여요'); render(); } return; }
    case 'ntForm': { const min = S.ntab === 'minutes', must = !min && !!$('#nM')?.checked;
      const row = { title: val('nT'), body: val('nB'), must, meet_date: min ? val('nD') || null : null, attendees: min ? (S.natt || []).map(u => M(u).name).join(', ') || null : null, decisions: min ? val('nX') || null : null };
      if (!row.title) return toast('제목을 적어 주세요');
      if (S.nedit) { const ok = await BE.upd('notices', { id: S.nedit }, row); if (ok) { S.nedit = null; S.natt = []; f.reset(); render(); toast('고쳤어요'); } return; }
      if (!min && D.notices.filter(n => n.kind === 'notice').length >= 10) return toast('공지는 최대 10개까지예요. 오래된 공지를 지운 뒤 써 주세요');
      const r = await BE.ins('notices', { kind: S.ntab, ...row, ...(S.ntab === 'minutes' && multiPart() ? { space: S.mpart && canSeeSp(S.mpart) ? S.mpart : myPart() } : {}), author: S.me });
      if (r) { S.natt = []; f.reset(); render(); if (must) notify('notice', null, people().map(p => p.user_id), `${M(S.me).name}님이 필독 공지를 올렸어요 · ${r.title}`); toast('올렸어요'); } return; }
    case 'asForm': { const r = await BE.ins('assets', { cat: val('aC'), title: val('aT'), url: val('aU') || null, note: val('aN') || null, created_by: S.me }); if (r) toast('자료를 추가했어요'); return; }
    case 'setForm': { const hol = { ...KR_HOL }; val('sH').split('\n').forEach(l => { const m = l.trim().match(/^(\d{4}-\d{2}-\d{2})\s*(.*)$/); if (m) hol[m[1]] = m[2] || '휴일'; });
      const ok = await BE.upd('settings', { id: 1 }, { team_name: val('sN') || '팀', holidays: hol, features: { ...(setting().features || {}), req: !!$('#fReq')?.checked, review: !!$('#fRev')?.checked, confirm: !!$('#fConf')?.checked, autoLeave: !!$('#fAuto')?.checked, stageColors: Object.fromEntries(STAGES.map(([k]) => [k, ($('#stc_' + k) || {}).value || stageHex(k)]).filter(([k, v]) => v.toLowerCase() !== STAGE_HEX[k].toLowerCase())) } }); if (ok) toast('팀 정보를 저장했어요'); return; }
    case 'invForm': { const m = S.modal || {}; await doInvite({ email: val('ivE').trim().toLowerCase(), name: val('ivN').trim(), role: val('ivR'), color: m.color || COLORS[D.members.length % COLORS.length] }, $('#ivB')); return; }
    case 'recForm': { const who = val('rcP'); const r = await BE.ins('recurring', { title: val('rcT'), weekday: +val('rcW'), assignees: who ? [who] : [], subtasks: val('rcS').split(',').map(s => s.trim()).filter(Boolean), pri: 'normal', lead_days: 2, active: true }); if (r) toast('반복 업무를 추가했어요'); return; }
    case 'pwForm': { const { error } = await BE.sb.auth.updateUser({ password: val('pw1') }); toast(error ? '바꾸지 못했어요: ' + error.message : '비밀번호를 바꿨어요'); if (!error) f.reset(); return; }
    case 'loginForm': return login();
    case 'resetForm': { if ($('#np2') && val('np1') !== val('np2')) return authMsg('두 비밀번호가 달라요. 같게 적어 주세요'); const { error } = await BE.sb.auth.updateUser({ password: val('np1'), data: { pw_set: true } }); if (error) return authMsg('바꾸지 못했어요: ' + error.message); history.replaceState(null, '', location.pathname); return start(); }
  }
});
/* 보드 끌어 놓기 */
/* 끌어서 순서 바꾸기: 자료실 카드(a)·연도 폴더(y)·리스트 열(c) */
document.addEventListener('dragstart', e => { const r = e.target.closest && e.target.closest('[data-rd]'); if (!r) return; S.rd = r.dataset.rd; e.stopPropagation(); if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', S.rd); } catch (_) {} } });
document.addEventListener('dragover', e => { if (!S.rd) return; const r = e.target.closest && e.target.closest('[data-rd]'); if (!r || r.dataset.rd.split('|')[0] !== S.rd.split('|')[0]) return; e.preventDefault(); e.stopPropagation(); document.querySelectorAll('.rdover').forEach(x => x !== r && x.classList.remove('rdover')); r.classList.add('rdover'); });
document.addEventListener('drop', e => {
  if (!S.rd) return; const src = S.rd; S.rd = null; document.querySelectorAll('.rdover').forEach(x => x.classList.remove('rdover'));
  const r = e.target.closest && e.target.closest('[data-rd]'); if (!r) return; e.preventDefault(); e.stopPropagation();
  const [ks, ...vs] = src.split('|'), [kd, ...vd] = r.dataset.rd.split('|'); if (ks !== kd) return;
  const bx = r.getBoundingClientRect(), after = ks === 'c' || ks === 'a' ? e.clientX > bx.left + bx.width / 2 : e.clientY > bx.top + bx.height / 2;
  if (ks === 'd') dMove(vs.join('|'), vd.join('|'), after); else if (ks === 'a') aMove(vs[0], vd[0], after); else if (ks === 'y') yMove(vs.join('|'), vd.join('|'), after); else if (ks === 'c') lMove(vs[0], vd[0], after);
}, true);
document.addEventListener('dragend', () => { S.rd = null; document.querySelectorAll('.rdover').forEach(x => x.classList.remove('rdover')); });
document.addEventListener('dblclick', e => { const rr = e.target.closest && e.target.closest('[data-room]'); if (rr) { const r = (D.chat_rooms || []).find(x => x.id === rr.dataset.room); if (r && r.created_by === S.me) roomEdit(r); return; } });
document.addEventListener('dblclick', e => { const y = e.target.closest && e.target.closest('[data-ytog]'); if (!y || !isManager()) return; const [sid, yr] = y.dataset.ytog.split('|'); S.modal = { k: 'y1', sid, y: yr }; render(); setTimeout(() => { const i = document.getElementById('y1N'); if (i) { i.focus(); i.select(); } }, 0); });
document.addEventListener('dragstart', e => { const m = e.target.closest && e.target.closest('[data-mv]'); if (m) { S.mvDrag = m.dataset.mv; if (e.dataTransfer) { e.dataTransfer.setData('text/x-mv', m.dataset.mv); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setDragImage(m, 20, 20); } catch (_) {} } m.classList.add('dragging'); } });
document.addEventListener('dragover', e => { if (!S.mvDrag) return; const m = e.target.closest && e.target.closest('[data-mv]'); if (!m || m.dataset.mv === S.mvDrag) return; e.preventDefault(); const r = m.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2; document.querySelectorAll('.mvc.ovt,.mvc.ovb').forEach(x => x.classList.remove('ovt', 'ovb')); m.classList.add(after ? 'ovb' : 'ovt'); });
document.addEventListener('drop', e => { if (!S.mvDrag) return; const m = e.target.closest && e.target.closest('[data-mv]'); const src = S.mvDrag; S.mvDrag = null; document.querySelectorAll('.mvc').forEach(x => x.classList.remove('ovt', 'ovb', 'dragging')); if (!m || m.dataset.mv === src) return; e.preventDefault();
  const after = m.classList.contains('ovb') || e.clientY > m.getBoundingClientRect().top + m.getBoundingClientRect().height / 2; const cur = [...document.querySelectorAll('[data-mv]')].map(x => x.dataset.mv).filter(k => k !== src); let i = cur.indexOf(m.dataset.mv) + (after ? 1 : 0); cur.splice(i, 0, src);
  try { localStorage.setItem('lvOrder', JSON.stringify(cur)); } catch (_) {} render(); });
document.addEventListener('dragend', () => { if (S.mvDrag) { S.mvDrag = null; document.querySelectorAll('.mvc').forEach(x => x.classList.remove('ovt', 'ovb', 'dragging')); } });
document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-drag]'); if (c) { e.dataTransfer.setData('text/plain', c.dataset.drag); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const c = e.target.closest && e.target.closest('[data-col]'); if (c) { e.preventDefault(); document.querySelectorAll('.col.over').forEach(x => x !== c && x.classList.remove('over')); c.classList.add('over'); } });
document.addEventListener('dragleave', e => { const c = e.target.closest && e.target.closest('[data-col]'); if (c && !c.contains(e.relatedTarget)) c.classList.remove('over'); });
document.addEventListener('drop', e => { const c = e.target.closest && e.target.closest('[data-col]'); if (!c) return; e.preventDefault(); c.classList.remove('over'); const id = e.dataTransfer.getData('text/plain'); if (id) setStage(id, c.dataset.col); });

/* ================= 로그인 (Supabase) ================= */
function authScreen(inner) { S.phase = 'auth'; $('#app').innerHTML = `<div style="grid-column:1/-1;min-height:100vh;display:grid;place-items:center;padding:16px"><div class="panel" style="width:min(420px,100%);padding:28px"><div class="logo" style="margin-bottom:14px">${tIconImg()}</div>${inner}<p class="note" id="authMsg" role="status" style="margin-top:12px"></p></div></div>`; }
const authMsg = m => { const e = $('#authMsg'); if (e) e.textContent = m; };
function loginScreen() { authScreen(`<h1>덕분에</h1><p class="note">팀에서 받은 이메일과 비밀번호로 로그인해요.</p><form id="loginForm"><label class="l" for="em">이메일</label><input class="f" id="em" type="email" autocomplete="username" required><label class="l" for="pw">비밀번호</label><input class="f" id="pw" type="password" autocomplete="current-password" required><div class="mact"><button type="button" class="btn gh" id="forgot">비밀번호를 잊었어요</button><button class="btn pr">로그인</button></div></form>`);
  $('#forgot').onclick = async () => { const em = val('em'); if (!em) return authMsg('이메일을 먼저 적어 주세요'); const { error } = await BE.sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname }); authMsg(error ? '보내지 못했어요: ' + error.message : '비밀번호 재설정 메일을 보냈어요'); }; }
async function login() { const { error } = await BE.sb.auth.signInWithPassword({ email: val('em'), password: $('#pw').value }); if (error) return authMsg('로그인하지 못했어요. 이메일·비밀번호를 확인해 주세요'); start(); }
async function start() {
  const { data } = await BE.sb.auth.getSession();
  if (!data.session) return loginScreen();
  S.me = data.session.user.id; S.email = data.session.user.email;
  const r = await BE.sb.rpc('my_role'); S.role = r.data || 'none'; S.realRole = S.role; { const o = await BE.sb.rpc('owner_id'); S.ownerId = o.data || null; }
  /* 12/23 LUX "넣어줘": 쉬게 하거나 내보낸 사람은 이유 없이 한 줄만 보여 주고 로그아웃해요 */
  if (S.role === 'none') { const off = await BE.sb.rpc('am_inactive'); if (off.data === true) { await BE.sb.auth.signOut(); return authScreen(`<h1>지금은 보드를 쓸 수 없어요</h1><p class="note">관리자에게 문의해 주세요.</p><div class="mact"><button class="btn" data-a="relogin">로그인 화면으로</button></div>`); } }
  if (S.role === 'none') return authScreen(`<h1>아직 팀에 연결되지 않았어요</h1><p class="note">${esc(S.email)} 계정으로 로그인했어요. 팀장에게 이 이메일로 팀원 연결을 부탁해 주세요.</p><div class="mact"><button class="btn" data-a="logout">로그아웃</button></div>`);
  await BE.loadAll(); BE.live(); S.phase = 'app'; S.view = isLeader() ? 'dash' : 'my'; render(); loadExt(); bdayRefresh(); setInterval(bdayRefresh, 30 * 6e4);
}

/* ================= 예시 데이터 ================= */
function makeDemo() {
  const d = n => addD(today(), n), now = Date.now(), iso = h => new Date(now - h * 36e5).toISOString();
  const fri = (() => { let x = monday(today()); return x; })();
  const mem = [['u_lux','LUX','leader','#7C5CFA'],['u_p1','김민지','manager','#F59E0B'],['u_p2','박서연','member','#3E63DD'],['u_p3','이도윤','leader','#12A594'],['u_p4','최하은','member','#E5485B'],['u_p5','정유진','member','#B84CC8'],['u_p6','한지우','member2','#0A6FA8']]
    .map(([user_id, name, role, color]) => ({ user_id, name, role, color, annual: 12, active: true, hired: { u_p5: '2026-06-02', u_p6: '2026-09-01' }[user_id] || '2023-03-02', email: user_id === 'u_lux' ? 'lux@example.com' : user_id + '@example.com' }));
  const tk = (id, title, dept, stage, pri, who, start, due, x = {}) => ({ id, title, dept, stage, pri, assignees: who, start_date: start, due, confirmer: 'u_lux', block: null, rework: 0, subtasks: [], links: [], versions: [], created_by: who[0] || 'u_lux', created_at: iso(200), stage_at: d(-2), done_at: stage === 'done' ? due : null, ...x });
  const sb = (arr, who) => arr.map(([t, done, w, du]) => ({ id: uid(), t, done, who: w || who, due: du }));
  const ks = (who, due, pcDone) => PCMO.map(([k, t]) => ({ id: uid(), k, t, done: k === 'pc' && !!pcDone, who, due: k === 'pc' ? due : null }));
  const wd = n => { let x = d(n); while (!isWork(x)) x = addD(x, 1); return x; };
  const FXS = [['문구·일정 수정'], ['이미지·소재 교체'], ['내용·혜택 변경'], ['영역·배치 변경']], FXT = ['메인 카피를 두 줄로 줄여 주세요', '배경 이미지를 겨울 느낌으로 바꿔 주세요', '혜택 문구를 최신 안으로 바꿔 주세요', '버튼 위치를 위로 올려 주세요'];
  const tasks = [
    tk('t1','1월 프로모션 배너','수학','draft','urgent',['u_p1','u_p6'],d(-7),d(-4),{ block:'수학부 문구 확정 대기 · 어제 요청함', rework:1, subtasks: sb([['PC 메인 배너 1920×400',true,'u_p1',d(-6)],['모바일 배너 750×300',true,'u_p6',d(-5)],['앱 팝업 640×860',false,'u_p6',d(-3)],['문구 반영 후 최종본 전달',false,'u_p1',d(0)]]), links:[{l:'1월프로모션_v2',u:'https://www.figma.com/'}], versions:[{n:1,u:'https://www.figma.com/',note:'PC·MO 1안',by:'u_p1',at:iso(80),result:'fix',fb:'메인 카피 크기 키워 주세요'}] }),
    tk('t2','합격예측 모의지원 만족도 조사','고교','confirm','high',['u_p3'],d(-9),d(-6),{ stage_at:d(-6), block:'컨펌자 휴가 중', versions:[{n:1,u:'https://www.figma.com/',note:'설문 화면 3종',by:'u_p3',at:iso(140),result:null}] }),
    tk('t3','학습지표 개선 공지 팝업','단추','todo','normal',['u_p4'],d(-3),d(-1)),
    tk('t4','정시 합격예측 2차 개선 디자인','입시','hold','high',['u_p5'],d(-10),d(3),{ block:'개발 일정 대기', rework:2 }),
    tk('t5','과목 정리에 따른 페이지 내 UI 수정','고교','todo','high',['u_p2'],d(-2),d(0),{ kind:'UI개선', subtasks: ks('u_p2', d(0)) }),
    tk('t6','초등 개인화 공지 팝업 이미지','단추','todo','normal',['u_p4'],null,null),
    tk('t7','여기는 우주 응답하라 시즌4','영어','draft','high',['u_p2'],d(-5),d(1),{ kind:'이벤트', subtasks: [...ks('u_p2', d(1)), ...sb([['키비주얼',true],['PC 상세',true],['모바일 상세',true],['배너 3종',false]],'u_p2')] }),
    tk('t8','초등 프로필 아이콘 3종','초등','draft','normal',['u_p5','u_p6'],d(0),d(9),{ subtasks: sb([['아이콘 스케치',true],['컬러 3안',false],['최종본 전달',false]],'u_p5') }),
    tk('t9','정시 합격예측 팝업','고교','confirm','normal',['u_p4'],d(-4),d(1),{ stage_at:d(-1), versions:[{n:1,u:'https://www.figma.com/',note:'팝업 2안',by:'u_p4',at:iso(20),result:null}] }),
    tk('t10','EBSe 출석 이벤트 2차 수정','영어','confirm','high',['u_p1'],d(-2),d(4),{ rework:2, subtasks: sb([['메인',true],['출석 달력',true],['보상 팝업',true],['모바일',true],['최종',false]],'u_p1'), versions:[{n:1,u:'https://www.figma.com/',note:'1차',by:'u_p1',at:iso(150),result:'fix',fb:'보상 문구 변경'},{n:2,u:'https://www.figma.com/',note:'2차',by:'u_p1',at:iso(30),result:'fix',fb:'달력 색 대비 올리기'}] }),
    tk('t11','1월 출석 이벤트 상세 페이지','수학','draft','normal',['u_p2'],d(-1),d(2)),
    tk('t12','고교포털 연말 이벤트 배너','고교','confirm','normal',['u_p2'],d(0),d(7),{ rework:1, kind:'배너', versions:[{n:1,u:'https://www.figma.com/',note:'1차',by:'u_p2',at:iso(26),result:'fix',fb:'이미지·소재 교체 — 눈 내리는 배경으로 바꿔 주세요',items:['이미지·소재 교체']}] }),
    tk('t13','2027 무상교재 알림 방 이미지','입시','todo','low',['u_p2'],null,null),
    tk('t14','1월 출석 이벤트','수학','done','normal',['u_p6'],d(-8),d(-3),{ done_at:d(-2) }),
    tk('t15','고교포털 연말 이벤트','고교','done','normal',['u_p6'],d(-6),d(-1),{ done_at:d(-1) }),
    tk('t16','합격예측 만족도 결과 리포트 표지','고교','mo','normal',['u_p3'],d(-1),d(3),{ kind:'강좌', subtasks: ks('u_p3', d(1), 1) }),
    tk('t17','영어 단어장 표지 리뉴얼','영어','done','normal',['u_p1'],d(-12),d(-9),{ done_at:d(-8), rework:1 }),
    tk('t18','수학 개념 강좌 썸네일','수학','todo','normal',[],null,d(5),{ created_by:'u_lux' }),
    tk('t19','학습지표 개선 공지 팝업 모바일','단추','draft','normal',['u_p3'],d(1),d(8)),
    tk('y1','2025 수능 D-100 배너','고교','done','normal',['u_p1'],'2025-08-01','2025-08-06',{ done_at:'2025-08-06', kind:'배너', rework:1 }),
    tk('y2','2025 겨울방학 특강 상세','수학','done','high',['u_p2','u_p5'],'2025-11-24','2025-12-05',{ done_at:'2025-12-04', kind:'강좌' }),
    tk('y3','2025 연말 이벤트 키비주얼','영어','done','normal',['u_p6'],'2025-12-08','2025-12-19',{ done_at:'2025-12-19', kind:'이벤트', rework:2 }),
    tk('y4','2026 상반기 교재 표지 기획','초등','todo','low',['u_p4'],null,'2027-01-15',{ kind:'교재' })
  ];
  tasks.forEach((t, k) => { if (['confirm', 'mo', 'done'].includes(t.stage)) t.confirm_at = t.confirm_at || addD(t.due || today(), -2); t.has_plan = k % 3 === 0; });
  tasks.forEach((t, k) => { t.fixes = Array.from({ length: t.rework || 0 }, (_, i) => ({ id: uid(), at: iso(100 - i * 30 - k), by: t.confirmer || 'u_lux', items: FXS[(i + k) % 4], text: FXT[(i + k) % 4] })); });
  const NGD0 = (() => { let d = addD(today(), -21); while (pd(d).getDay() !== 5) d = addD(d, -1); return d; })();
  const leaves = [['y_l1','u_p2','annual','2025-08-11','2025-08-13','ok'],['y_l2','u_p1','summer','2025-07-28','2025-07-30','ok'],['l1','u_p4','annual',wd(-12),wd(-12),'ok'],['l2','u_p1','fri',NGD0,NGD0,'ok'],['l2b','u_p3','fri',addD(NGD0,14),addD(NGD0,14),'ok'],['l2c','u_p4','fri',addD(NGD0,14),addD(NGD0,14),'ok'],['l3','u_p3','annual',wd(-4),wd(-1),'ok'],['l4','u_p5','pm',wd(2),wd(2),'ok'],['l5','u_p3','summer',wd(6),wd(8),'ok'],['l6','u_p2','annual',wd(6),wd(7),'wait'],['l7','u_p1','annual',wd(7),wd(7),'wait'],['l8','u_p6','fri',addD(NGD0,42),addD(NGD0,42),'ok'],['l9','u_p4','qam',wd(9),wd(9),'ok'],['l10','u_p2','am',wd(2),wd(2),'ok'],['l11','u_p2','qpm',wd(-6),wd(-6),'no'],['l12','u_p2','comp',wd(-5),wd(-5),'ok'],['l13','u_p6','annual',wd(12),wd(13),'cancel_wait']]
    .map(([id, user_id, type, from_date, to_date, status]) => ({ id, user_id, type, from_date, to_date, status, created_at: iso(30) }));
  const overtime = [['o1','u_p2',d(-40),19,23,'ok','1월 프로모션 오픈 대응'],['o2','u_p2',d(-12),20,1,'ok','배너 긴급 수정'],['o3','u_p1',d(-2),18,22,'wait','EBSe 출석 이벤트 수정'],['o4','u_p2',d(-1),19,22,'wait','시즌4 상세 마감']]
    .map(([id, user_id, work_date, start_hour, end_hour, status, note]) => { const c = otCalc(work_date, start_hour, end_hour); return { id, user_id, work_date, start_hour, end_hour, status, note, hours: c.h, weighted: c.w, comp_days: c.days, created_at: iso(20) }; });
  return {
    members: mem,
    settings: [{ id: 1, team_name: '공교육디자인팀', depts: ['고교','고교/고교포털','고교/LMS','고교/교재','고교/교사지원','고교/입시','단추','수학','영어','초중학','함께학교','이솦','공통'], holidays: {}, features: { req: true, review: true, nolgeum: { start: NGD0, weeks: 2 } } }],
    tasks, leaves,
    overtime,
    member_allow: [],
    leave_reasons: [{ leave_id: 'l6', user_id: 'u_p2', reason: '가족 행사' }, { leave_id: 'l7', user_id: 'u_p1', reason: '개인 일정' }, { leave_id: 'l11', user_id: 'u_p2', reason: '병원', reject_reason: '그날 오후 고교부 시안 리뷰가 있어서 다른 날로 부탁해요' }, { leave_id: 'l13', user_id: 'u_p6', reason: '여행', cancel_reason: '여행 일정이 바뀌었어요' }],
    comments: [{ id: 'c1', task_id: 't1', author: 'u_lux', body: '@김민지 수학부에서 문구 오늘 중 준다고 해요. 오면 바로 반영 부탁해요.', mentions: ['u_p1'], created_at: iso(20) }, { id: 'c2', task_id: 't1', author: 'u_p1', body: '네, 받으면 바로 최종본 올릴게요.', mentions: [], created_at: iso(19) }],
    activity: [
      { id: 'a1', kind: 'mention', task_id: 't7', actor: 'u_lux', targets: ['u_p2'], text: 'LUX님이 나를 멘션했어요 · 여기는 우주 응답하라 시즌4: "PC 시안 먼저 볼게요"', created_at: iso(.2) },
      { id: 'a2', kind: 'assign', task_id: 't12', actor: 'u_p3', targets: ['u_p2'], text: '이도윤님이 업무를 맡겼어요 · 고교포털 연말 이벤트 배너', created_at: iso(1) },
      { id: 'a3', kind: 'leave', task_id: null, actor: 'u_lux', targets: ['u_p2'], text: 'LUX님이 휴가를 승인했어요 · 지난달 연차', created_at: iso(5) },
      { id: 'a4', kind: 'stage', task_id: 't9', actor: 'u_p4', targets: ['u_lux'], text: '최하은님이 단계를 바꿨어요 · 정시 합격예측 팝업 → 컨펌수정', created_at: iso(24) },
      { id: 'a5', kind: 'leave', task_id: null, actor: 'u_p2', targets: ['u_lux'], text: `박서연님이 휴가를 신청했어요 · ${fmt(d(6))} 연차`, created_at: iso(3) },
      { id: 'a6', kind: 'request', task_id: null, actor: 'u_p3', targets: ['u_lux'], text: '새 디자인 요청이 왔어요 · 3월 모의고사 안내 배너', created_at: iso(2) }],
    inbox_reads: [], activity_seen: [{ activity_id: 'a4', user_id: 'u_lux', seen_at: iso(20) }], notice_reads: [{ notice_id: 'n1', user_id: 'u_p1', read_at: iso(10) }, { notice_id: 'n1', user_id: 'u_p3', read_at: iso(9) }],
    notices: [
      { id: 'n1', kind: 'notice', title: '연말 휴무 · 업무 인수인계 안내', body: '12/31 오후부터 1/1까지 휴무예요.\n휴무 전날까지 진행 중 업무의 지연 사유와 다음 담당자를 업무 상세에 적어 주세요.', must: true, author: 'u_lux', created_at: iso(22) },
      { id: 'n2', kind: 'notice', title: '시안 공유는 업무 상세의 "시안 버전"으로', body: '메신저로 따로 보내지 말고 업무 상세에서 시안 링크를 버전으로 올려 주세요. 컨펌자에게 자동으로 알림이 가요.', must: false, author: 'u_lux', created_at: iso(70) },
      { id: 'm1', kind: 'minutes', title: '주간 디자인 회의', meet_date: d(-3), attendees: 'LUX, 김민지, 박서연, 이도윤, 최하은, 정유진, 한지우', body: '1월 프로모션 일정과 고교부 요청 우선순위를 정리했어요.', decisions: '1월 배너 톤 통일안 정리\n고교부 팝업 템플릿 만들기', author: 'u_p3', created_at: iso(75) }],
    chat_rooms: [
      { id: 'cr1', name: '팀 전체', members: ['u_p1', 'u_p2', 'u_p3', 'u_p4', 'u_p5', 'u_p6'], sort: 0, created_by: 'u_lux', created_at: iso(400) },
      { id: 'cr2', name: '연말 이벤트 작업방', members: ['u_p2', 'u_p3'], sort: 1, created_by: 'u_lux', created_at: iso(40) },
      { id: 'cr3', name: '파트장끼리', members: ['u_p1', 'u_lux'], sort: 2, created_by: 'u_p3', created_at: iso(30) }],
    team_msgs: [
      { id: 'tm1', room_id: 'cr1', author: 'u_lux', body: '이번 주 금요일까지 연말 이벤트 배너 시안 공유 부탁해요.', created_at: iso(26) },
      { id: 'tm2', room_id: 'cr1', author: 'u_p2', body: '네, 목요일 오후에 1차 올릴게요!', created_at: iso(25.9) },
      { id: 'tm3', room_id: 'cr2', author: 'u_p3', body: '@박서연 PC 시안 먼저 보고 모바일 맞출게요. 참고 링크 https://www.figma.com/', created_at: iso(3) },
      { id: 'tm5', room_id: 'cr2', author: 'u_lux', body: '이 업무 오늘 안에 확인 부탁해요.', task_id: 't1', created_at: iso(2) },
      { id: 'tm4', room_id: 'cr1', author: 'u_p1', body: '오늘 오후 4시 회의실 예약했어요.', created_at: iso(1) }],
    requests: [
      { id: 'r1', dept: '고교', requester: '고교부 김 과장', title: '3월 모의고사 안내 배너', body: 'PC 메인 1920×400, 모바일 750×300. 2월 20일 노출 시작이에요.', want_due: d(10), link: null, status: 'new', task_id: null, reply: null, created_by: 'u_p3', created_at: iso(2) },
      { id: 'r2', dept: '영어', requester: '영어부 이 대리', title: '겨울방학 단어 챌린지 이벤트 페이지', body: '이벤트 상세 1장 + 공유 이미지', want_due: d(14), link: null, status: 'new', task_id: null, reply: null, created_by: 'u_p1', created_at: iso(30) },
      { id: 'r3', dept: '수학', requester: '수학부', title: '1월 프로모션 배너', body: '', want_due: d(-4), link: null, status: 'task', task_id: 't1', reply: null, created_by: 'u_lux', created_at: iso(240) }],
    assets: [
      { id: 's1', cat: '브랜드 가이드', title: 'EBSi 브랜드 가이드 (예시)', url: 'https://www.figma.com/', note: '색·로고 여백 규칙', created_by: 'u_lux', created_at: iso(300) },
      { id: 's2', cat: '폰트', title: '본문 글꼴 Pretendard', url: 'https://github.com/orioncactus/pretendard', note: '웹 배너 기본 글꼴', created_by: 'u_p2', created_at: iso(280) },
      { id: 's3', cat: '템플릿', title: '배너 PSD 템플릿 폴더', url: '\\\\design-nas\\templates\\banner', note: '사내 서버 경로 (예시)', created_by: 'u_p1', created_at: iso(260) },
      { id: 's4', cat: '로고·심볼', title: '로고 세트 (예시)', url: 'https://drive.google.com/', note: 'PNG·SVG', created_by: 'u_lux', created_at: iso(250) }],
    recurring: [
      { id: 'rc1', title: '주간 메인 배너 교체', dept: '고교', pri: 'normal', assignees: ['u_p6'], weekday: 3, lead_days: 2, subtasks: ['PC 배너', '모바일 배너'], active: true, last_made: null },
      { id: 'rc2', title: '금요일 SNS 카드뉴스', dept: '입시', pri: 'normal', assignees: ['u_p5'], weekday: 4, lead_days: 3, subtasks: [], active: true, last_made: monday(today()) }],
    lead_notes: [{ id: 1, body: '이도윤님 컨펌 대기 업무가 몰려 있음. 다음 주 배정은 박서연님 쪽으로.' }]
  };
}

/* ================= 시작 ================= */
/* v63 크롬 "앱 설치" (12/24 LUX): 서비스 워커는 저장본 없이 늘 새 파일을 받아요 */
/* v63 (12/24 LUX "설치 버튼 넣어줘"): 왼쪽 메뉴 내 정보 아래 "앱으로 설치". 이미 앱으로 연 화면에서는 안 보여요.
   크롬이 설치 창을 띄울 수 있으면 바로 띄우고, 아니면 브라우저 메뉴로 설치하는 방법을 알려 줘요. */
let instEvt = null;
const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
/* v64 12/24 LUX "앱으로 설치하기를 버튼형식과 앞에 아이콘", "설치된 경우 설치됨이라고 표시": 크롬이 설치 창을 줄 수 있으면(아직 안 깔림) 설치 버튼, 앱 창이거나 이 브라우저에서 설치한 기록이 있으면 "설치됨". 앱을 지우면 크롬이 다시 설치 창을 주니까 설치 버튼으로 돌아와요 */
const INST_KEY = 'appInst1';
const instMark = v => { try { v ? localStorage.setItem(INST_KEY, '1') : localStorage.removeItem(INST_KEY); } catch (_) {} };
const instSeen = () => { try { return localStorage.getItem(INST_KEY) === '1'; } catch (_) { return false; } };
const appState = () => isStandalone() ? 'done' : instEvt ? 'can' : (S.appInstalled || instSeen()) ? 'done' : 'help';
const appInstallable = () => appState() !== 'done';
const INST_IC = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 20h8M12 16v4M12 7v5m-2.5-2.2L12 12.3l2.5-2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const instBtn = () => appState() === 'done' ? `<button type="button" class="sp sbinst done" disabled title="이 컴퓨터에 앱으로 설치돼 있어요">${ic('check')}앱 설치됨</button>` : `<button type="button" class="sp sbinst" data-a="appinst">${INST_IC}앱으로 설치</button>`;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEvt = e; instMark(false); S.appInstalled = false; if (typeof render === 'function' && S.me) render(); });
addEventListener('appinstalled', () => { instEvt = null; S.appInstalled = true; instMark(true); toast('앱으로 설치했어요. 바탕화면이나 시작 메뉴의 아이콘으로 열 수 있어요'); render(); });
/* v63 사용법 툴팁 (12/24 LUX "사용법 기능 툴팁, 검정 말풍선", "직급에 따라 내용이 달라", "숨겨진 기능들이 있어서 다 다르게"):
   마우스를 올리면 검정 말풍선으로 설명해요. m 팀원, l 파트장, g 팀장, o 관리자. 위 직급은 자기 글이 없으면 아래 직급 글을 써요.
   글을 null로 두면 그 직급에서는 안 보여요. 팀 설정 > 팀 정보 "사용법 툴팁" 스위치로 팀 전체 켜고 꺼요(기본 켬). */
const TIPS = [
  ['.rail [data-go="my"],.side [data-go="my"]', { m: '내가 맡은 업무와 오늘 할 일을 한눈에 봐요.' }],
  ['[data-go="work"]', { m: '업무를 리스트·보드·타임라인·캘린더로 봐요. 내가 만들었거나 맡은 업무만 고칠 수 있어요.', l: '우리 파트 업무를 단계별로 보고, 담당자를 배정하고 컨펌해요.', g: '모든 파트 업무를 보고, 담당자를 배정하고 컨펌해요.' }],
  ['[data-go="cal"]', { m: '업무 마감일을 달력으로 봐요.' }],
  ['[data-go="leave"]', { m: '휴가를 신청하고 팀원 휴가 일정을 봐요. 승인되면 알림이 와요.', l: '휴가를 신청하고 팀원 휴가 일정을 봐요. 날짜 칸 오른쪽 위 + 로 근태를 기록해요. 팀원에게는 보이지 않아요.', g: '휴가 신청을 승인하고 팀 휴가 일정을 봐요. 날짜 칸 오른쪽 위 + 로 근태를 기록해요. 팀원에게는 보이지 않아요.', o: '휴가 신청을 승인하고, 위쪽 스위치로 자동 승인을 켜고 꺼요. 날짜 칸 + 로 근태를 기록하고, 누적은 활동 내역에서 봐요.' }],
  ['[data-go="notice"]', { m: '팀 공지와 우리 파트 회의록을 봐요.', l: '팀 공지를 쓰고, 우리 파트 회의록을 쓰고 고쳐요.', g: '팀 공지와 모든 파트 회의록을 쓰고 고쳐요.' }],
  ['[data-go="msg"],[data-go="chat"]', { m: '팀원과 대화해요. 팀 전체 방과 우리 파트 방이 있어요.' }],
  ['[data-go="dash"]', { l: '우리 파트 업무 진행 상황과 마감이 가까운 업무를 봐요.', g: '모든 파트 업무 진행 상황과 마감이 가까운 업무를 봐요.', o: '모든 파트 진행 상황, 이번 주 리포트, 관리자 메모를 봐요.' }],
  ['[data-go="inbox"]', { m: '나에게 온 배정·컨펌·댓글 알림을 모아 봐요.' }],
  ['[data-go="assets"]', { m: '팀이 함께 쓰는 파일과 링크를 모아 둔 곳이에요.' }],
  ['[data-go="req"]', { m: '다른 부서에서 들어온 디자인 요청을 봐요.', l: '들어온 디자인 요청을 업무로 바꾸고 담당자를 정해요.' }],
  ['[data-go="review"]', { m: null, l: '첫 시안을 보고 점수를 남겨요. 다른 사람이 남긴 점수는 보이지 않아요.', o: '평가자들이 남긴 점수를 모아 보고 확정해요. 확정과 풀기는 관리자만 해요.' }],
  ['[data-go="team"]', { m: '매주 반복되는 업무를 등록해 두면 월요일에 자동으로 만들어져요.', o: '팀원 초대, 직급, 파트, 요청 부서, 메뉴 보이기 같은 팀 설정을 바꿔요.' }],
  ['[data-go="perf"]', { m: null, o: '업무 성과·디자인 역량·근태를 모아 보고 월 평가를 확정해요. 관리자에게만 보여요.' }],
  ['[data-navm]', { m: null, o: '메뉴 이름을 바꿔요. 팀 전체에 같게 보여요.' }],
  ['[data-a="new"]', { m: '새 업무를 만들어요. 제목, 요청 부서, 마감일만 넣어도 돼요.', l: '새 업무를 만들고 바로 담당자를 배정해요.' }],
  ['.tabs [data-tab="list"]', { m: '업무를 단계별 목록으로 봐요.' }],
  ['.tabs [data-tab="board"]', { m: '업무 카드를 끌어서 다른 단계에 놓으면 단계가 바뀌어요.' }],
  ['.tabs [data-tab="timeline"]', { m: '업무 기간을 막대로 보고 겹치는 일정을 확인해요.' }],
  ['.tabs [data-tab="calendar"]', { m: '마감일 기준으로 업무를 달력에 보여 줘요.' }],
  ['label.search', { m: '업무 제목이나 사람 이름으로 찾아요.' }],
  ['.attb', { m: null, l: '이 날짜의 근태를 기록해요. 팀원에게는 보이지 않아요.' }],
  ['[data-a="appinst"]', { m: '보드를 컴퓨터에 앱처럼 설치해서 따로 된 창으로 열어요.' }],
  ['[data-a="me"]', { m: '내 정보와 사진을 보고 고쳐요.' }],
  ['[data-a="logout"]', { m: '이 기기에서 로그아웃해요.' }],
  /* v64 12/24 LUX "메뉴에 대한 부분만 보이는구나 다른 기능에 대한 부분은 불가능해?": 메뉴 밖 주요 버튼·칸에도 */
  ['label[for="nwT"],#nwT', { m: '업무 이름을 적어요. 사이트나 과목을 앞에 붙이면 찾기 쉬워요.' }],
  ['label[for="nwK"],#nwK', { m: '업무 종류를 골라요. 종류에 따라 컨펌자 칸이 생기기도 해요.' }],
  ['.urgk', { m: '급하게 끼어든 업무면 눌러요. 제목 끝에 빨간 "급" 표시가 붙어요.' }],
  ['label[for="nwD"],#nwD', { m: '요청한 사이트·부서를 골라요. 담당자가 한 명인 사이트는 담당자가 자동으로 들어가요.' }],
  ['label[for="nwS"],#nwS,label[for="nwE"],#nwE', { m: '업무를 시작하는 날과 마감일이에요.' }],
  ['label[for="nwP"],#nwP', { m: '업무의 급한 정도를 골라요.' }],
  ['label[for="nwC"],#nwC', { m: '시안을 확인해 줄 사람을 골라요. 컨펌수정 단계에서 이 사람에게 요청이 가요.' }],
  ['label[for="nwM"],#nwM', { m: '참고할 내용이나 링크를 적어요.' }],
  ['[data-claim]', { m: '아직 담당자가 없는 업무를 내가 맡아요.' }],
  ['.seg[aria-label="진행 단계"] button', { m: '눌러서 업무 단계를 바꿔요. 컨펌수정으로 넘길 때는 대표 시안을 첨부해 주세요.' }],
  ['#vU', { m: '시안 링크를 올려요. 이미지만 첨부했으면 비워 둬도 돼요.' }],
  ['[data-imgdrop],[data-imgfile]', { m: '대표 시안 이미지를 끌어다 놓거나 골라서 올려요. 장당 3MB, 3장까지예요.' }],
  ['[data-a="copylink"]', { m: '업무 제목을 복사해요.' }],
  ['[data-a="vplus"]', { m: '목록에 보일 칸과 줄 앞 선택 체크박스를 켜고 꺼요. 이 컴퓨터에만 저장돼요.' }],
  ['.fc[data-f]', { m: '조건에 맞는 업무만 골라 봐요.' }],
  ['.ck[data-done]', { m: '눌러서 업무를 완료로 바꿔요.' }],
  ['[data-calv]', { m: '달력을 보는 기준을 바꿔요.' }],
  ['[data-a="tltoday"]', { m: '오늘 날짜로 이동해요.' }],
  ['[data-lt]', { m: '휴가 종류를 골라요.' }],
  ['[data-lvok],[data-lvno]', { m: null, g: '휴가 신청을 승인하거나 반려해요. 결과는 신청한 사람에게 알림으로 가요.' }],
  ['[data-a="mtopen"]', { m: null, l: '업무 목록에서 골라 회의록에 붙여요.' }],
  ['[data-a="chattog"]', { m: '팀 채팅 창을 열고 닫아요.' }],
  ['[data-a="roomnew"]', { m: '원하는 사람만 모아 대화방을 만들어요.' }],
  ['[data-a="emopen"]', { m: '이모지를 넣어요.' }],
  ['#msgT', { m: '메시지를 적어 보내요. @를 적으면 팀원을 부를 수 있어요.' }],
  ['[data-a="onltog"]', { m: '지금 보드에 들어와 있는 팀원을 봐요.' }],
  ['[data-a="ticon"]', { m: '팀 아이콘을 바꿔요. 메뉴와 탭 아이콘에 같이 보여요.', o: '팀 아이콘을 바꾸고, 아이콘마다 생일·설날·추석·기간 이벤트를 정해요.' }],
  ['[data-a="lnb"]', { m: '왼쪽 메뉴를 접거나 펼쳐요.' }],
  ['[data-a="readall"]', { m: '알림을 모두 읽음으로 바꿔요.' }],
  ['[data-a="undo"]', { m: '방금 한 일을 되돌려요.' }],
  ['[data-a="pcnoti"]', { m: '이 컴퓨터에서 보드 알림을 받도록 켜요.' }],
  ['[data-a="mkrec"]', { m: '이번 주 반복 업무를 지금 바로 만들어요.' }],
  ['[data-a="invnew"]', { m: null, o: '새 팀원을 메일로 초대해요.' }],
  ['[data-a="deptedit"]', { m: null, o: '요청 부서와 사이트 담당자를 고쳐요. 담당자가 한 명인 사이트는 새 업무에 자동으로 들어가요.' }],
  ['[data-a="spedit"]', { m: null, o: '파트(팀공간)와 파트장을 정해요.' }],
  ['[data-a="viewas"]', { m: null, o: '파트장·팀원에게 보이는 화면으로 바꿔 봐요.' }],
  ['#tipsSw', { m: null, o: '사용법 툴팁과 처음 안내를 팀 전체에서 켜고 꺼요.' }],
  ['[data-a="tourre"]', { m: '보드 사용법 안내를 처음부터 다시 봐요.' }],
];
const TIP_SEL = TIPS.map(x => x[0]).join(',');
const tipsOn = () => feat('tips');
const tipText = el => { const ks = { owner: ['o', 'g', 'l', 'm'], manager: ['g', 'l', 'm'], leader: ['l', 'm'] }[S.role] || ['m'];
  for (const [sel, t] of TIPS) if (el.matches(sel)) { for (const k of ks) if (t[k] !== undefined) return t[k]; return null; } return null; };
let tipT = 0, tipEl = null;
let tipLast = 0;
const tipHide = () => { clearTimeout(tipT); tipEl = null; const b = document.getElementById('tipbox'); if (b) { b.remove(); tipLast = Date.now(); } };
function tipShow(el) { const txt = tipText(el); if (!txt || !el.isConnected) return; tipHide(); tipEl = el;
  const b = document.createElement('div'); b.id = 'tipbox'; b.setAttribute('role', 'tooltip'); b.textContent = txt; document.body.appendChild(b);
  const r = el.getBoundingClientRect(), bw = b.offsetWidth, bh = b.offsetHeight, vw = innerWidth, vh = innerHeight;
  let x, y, side;
  if (el.closest('.rail,.side')) { side = 'r'; x = r.right + 10; y = r.top + r.height / 2 - bh / 2; }
  else { side = r.bottom + bh + 12 > vh ? 't' : 'b'; x = r.left + r.width / 2 - bw / 2; y = side === 'b' ? r.bottom + 8 : r.top - bh - 8; }
  x = Math.max(8, Math.min(x, vw - bw - 8)); y = Math.max(8, Math.min(y, vh - bh - 8));
  b.style.left = x + 'px'; b.style.top = y + 'px'; b.dataset.side = side;
  b.style.setProperty('--ax', side === 'r' ? (r.top + r.height / 2 - y) + 'px' : (r.left + r.width / 2 - x) + 'px'); }
document.addEventListener('mouseover', e => { if (!tipsOn() || S.phase !== 'app' || (window.matchMedia && !matchMedia('(hover: hover)').matches)) return;
  const el = e.target.closest && e.target.closest(TIP_SEL); if (!el || el === tipEl) return; tipHide(); tipEl = el; tipT = setTimeout(() => tipShow(el), document.getElementById('tipbox') || Date.now() - tipLast < 600 ? 0 : 250); }); // LUX "설명툴팁 뜨는게 느린거 같아": 0.45초 → 0.25초, 메뉴 사이를 옮길 때는 바로
document.addEventListener('mouseout', e => { if (tipEl && !(e.relatedTarget && tipEl.contains(e.relatedTarget))) tipHide(); });
['mousedown', 'keydown', 'wheel'].forEach(ev => document.addEventListener(ev, tipHide, true));
/* v64 12/24 LUX 튜토리얼 ("튜토리얼은 로그인 들어올때만?? 보이는거지?", "새 기능도 짚어줘"): 각자 처음 들어올 때 한 번, 화면을 어둡게 하고 기능을 하나씩 비춰 설명해요.
   버전이 올라가 새 기능이 생기면 다음 접속 때 그 기능만 한 번 짚어요. 직급별로 쓸 수 있는 것만. 팀 설정 툴팁 스위치를 따라가고, 휴대폰에서는 안 띄워요. 본 기록은 이 컴퓨터에 남아요 */
const TOUR_V = 64;
const TOUR = [
  [0, '[data-a="new"]', { m: '새 업무는 여기서 만들어요. 제목, 요청 부서, 마감일만 넣어도 돼요.', l: '새 업무를 만들고 바로 담당자를 배정해요.' }],
  [0, '.rail [data-go="my"],.side [data-go="my"]', { m: '내가 맡은 업무와 오늘 할 일을 여기서 한눈에 봐요.' }],
  [0, '[data-go="work"]', { m: '팀 업무를 리스트·보드·타임라인·캘린더로 봐요. 단계를 바꾸면 담당자와 컨펌자에게 알림이 가요.', l: '우리 파트 업무를 보고 담당자를 배정하고 컨펌해요.', g: '모든 파트 업무를 보고 담당자를 배정하고 컨펌해요.' }],
  [0, '[data-go="leave"]', { m: '휴가를 신청하고 팀원 휴가 일정을 봐요.', g: '휴가 신청을 승인하고 팀 휴가 일정을 봐요.' }],
  [0, '[data-go="notice"]', { m: '팀 공지와 회의록을 봐요.', l: '공지와 우리 파트 회의록을 쓰고 고쳐요.' }],
  [0, '[data-go="msg"],[data-go="chat"],[data-a="chattog"]', { m: '팀원과 대화해요. 팀 전체 방과 파트 방이 있어요.' }],
  [0, '[data-go="inbox"]', { m: '나에게 온 배정·컨펌·댓글 알림이 여기 모여요.' }],
  [0, '[data-go="dash"]', { m: null, l: '파트 업무 진행 상황과 마감이 가까운 업무를 봐요.', g: '모든 파트 업무 진행 상황을 봐요.' }],
  [0, '[data-go="review"]', { m: null, l: '첫 시안을 보고 점수를 남겨요. 다른 사람이 남긴 점수는 보이지 않아요.', o: '평가자 점수를 모아 보고 확정해요.' }],
  [0, '[data-go="team"]', { m: '반복 업무를 등록해 두면 월요일에 자동으로 만들어져요.', o: '팀원 초대, 직급, 파트, 요청 부서 같은 팀 설정을 바꿔요.' }],
  [0, '[data-go="perf"]', { m: null, o: '업무 성과·디자인 역량·근태를 모아 보고 월 평가를 확정해요. 관리자에게만 보여요.' }],
  [0, '[data-a="me"]', { m: '내 정보에서 이름·사진을 바꾸고, 이 안내를 다시 볼 수 있어요.' }],
  [64, '[data-a="me"]', { m: '새 기능: 내 정보에 생일(양력·음력)을 넣을 수 있어요. 넣지 않아도 되고, 본인과 관리자만 봐요.' }],
  [64, '[data-a="vplus"]', { m: '새 기능: View+에서 줄 앞 선택 체크박스를 켜고 끌 수 있어요.' }],
  [64, '[data-a="ticon"]', { m: null, o: '새 기능: 팀 아이콘마다 생일·설날·추석·기간 이벤트를 정하면 그날 아이콘이 바뀌어요.' }],
  [64, '[data-a="appinst"],.sbinst', { m: '보드를 앱으로 설치하면 바탕화면 아이콘으로 따로 된 창에서 열 수 있어요.' }],
];
const tourKey = () => 'tour1:' + (S.me || '');
const tourSeen = () => { try { return +(localStorage.getItem(tourKey()) || 0); } catch (_) { return TOUR_V; } };
const tourMark = () => { try { localStorage.setItem(tourKey(), String(TOUR_V)); } catch (_) {} };
const tourTxt = t => { const ks = { owner: ['o', 'g', 'l', 'm'], manager: ['g', 'l', 'm'], leader: ['l', 'm'] }[S.role] || ['m']; for (const k of ks) if (t[k] !== undefined) return t[k]; return null; };
const tourVis = sel => [...document.querySelectorAll(sel)].find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; }) || null;
function tourStart(full) {
  if (window.matchMedia && !matchMedia('(hover: hover)').matches) return;
  const seen = full ? 0 : tourSeen(), first = !seen, used = new Set();
  const steps = TOUR.filter(([v]) => first ? v === 0 : v > seen).map(([, sel, t]) => ({ sel, txt: tourTxt(t) })).filter(x => x.txt && tourVis(x.sel) && !used.has(x.sel) && used.add(x.sel));
  if (!steps.length) { tourMark(); return; }
  S.tour = { steps, i: 0, news: !first }; tipHide(); tourDraw();
}
function tourEnd() { S.tour = null; tourMark(); const o = document.getElementById('tourov'); if (o) o.remove(); }
function tourDraw() {
  const T = S.tour; let o = document.getElementById('tourov'); if (!T) { if (o) o.remove(); return; }
  const st = T.steps[T.i], el = st && tourVis(st.sel); if (!el) { if (T.i < T.steps.length - 1) { T.i++; return tourDraw(); } return tourEnd(); }
  if (!o) { o = document.createElement('div'); o.id = 'tourov'; document.body.appendChild(o); }
  const r = el.getBoundingClientRect(), pad = 6, last = T.i === T.steps.length - 1;
  o.innerHTML = `<div class="tourblk"></div><div class="tourspot" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px"></div>
    <div class="tourbub" role="dialog" aria-label="보드 사용법 안내"><div class="tourh">${T.news ? '새 기능' : '보드 사용법'} · ${T.i + 1}/${T.steps.length}</div><p>${esc(st.txt)}</p>
    <div class="tourb"><button type="button" class="lnk" data-tour="skip">${last ? '' : '건너뛰기'}</button><span>${T.i ? '<button type="button" class="btn s gh" data-tour="prev">이전</button>' : ''}<button type="button" class="btn s pr" data-tour="next">${last ? '끝' : '다음'}</button></span></div></div>`;
  const b = o.querySelector('.tourbub'), bw = b.offsetWidth || 280, bh = b.offsetHeight || 120, side = el.closest('.rail,.side') ? 'r' : (r.bottom + bh + 20 > innerHeight ? 't' : 'b');
  let x = side === 'r' ? r.right + 16 : r.left + r.width / 2 - bw / 2, y = side === 'r' ? r.top + r.height / 2 - bh / 2 : side === 'b' ? r.bottom + 14 : r.top - bh - 14;
  x = Math.max(10, Math.min(x, innerWidth - bw - 10)); y = Math.max(10, Math.min(y, innerHeight - bh - 10)); b.style.left = x + 'px'; b.style.top = y + 'px';
  const nb = o.querySelector('[data-tour="next"]'); if (nb) nb.focus();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-tour]'); if (!b || !S.tour) return; e.preventDefault(); e.stopPropagation(); const k = b.dataset.tour;
  if (k === 'skip') return tourEnd(); if (k === 'prev') { S.tour.i = Math.max(0, S.tour.i - 1); return tourDraw(); } if (S.tour.i >= S.tour.steps.length - 1) return tourEnd(); S.tour.i++; tourDraw(); }, true);
document.addEventListener('keydown', e => { if (S.tour && e.key === 'Escape') { e.preventDefault(); tourEnd(); } }, true);
addEventListener('resize', () => { if (S.tour) tourDraw(); });
function tourCheck() { if (S.phase !== 'app' || S.tour || !tipsOn() || S.modal) return; if (tourSeen() < TOUR_V) tourStart(false); }
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
async function boot() {
  if (DEMO) { BE = demoBackend(); S.me = 'u_lux'; S.role = 'owner'; S.ownerId = 'u_lux'; S.phase = 'app'; S.view = 'dash'; render(); loadExt(); return; }
  if (!window.supabase) { authScreen('<h1>불러오지 못했어요</h1><p class="note">Supabase 라이브러리를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.</p>'); return; }
  BE = sbBackend();
  // v30 (12/22 LUX "초대받은 사람은 입장화면은 어떻게 보여?"): 초대 메일로 처음 오면 환영 문구 + 비밀번호 두 번 입력
  let isInvite = /type=invite/.test(location.hash);
  const setPw = async () => { let em = ''; try { const { data: u } = await BE.sb.auth.getUser(); const us = u && u.user; em = (us && us.email) || ''; if (us && us.invited_at && !(us.user_metadata || {}).pw_set) isInvite = true; } catch (_) {}
    authScreen(`<h1>${isInvite ? '처음 오셨네요, 반가워요' : '비밀번호 다시 정하기'}</h1><p class="note">${isInvite ? `${esc(setting().team_name || '팀')} 업무 보드 "덕분에"에 초대받았어요. 앞으로 로그인할 때 쓸 비밀번호를 정해 주세요.` : '앞으로 로그인할 때 쓸 새 비밀번호를 정해 주세요.'}</p>${em ? `<p class="note">로그인 이메일: <b>${esc(em)}</b></p>` : ''}<form id="resetForm"><label class="l" for="np1">비밀번호 (8자 이상)</label><input class="f" id="np1" type="password" minlength="8" autocomplete="new-password" required><label class="l" for="np2">비밀번호 한 번 더</label><input class="f" id="np2" type="password" minlength="8" autocomplete="new-password" required><div class="mact"><button class="btn pr">저장하고 들어가기</button></div></form>`); };
  const linkErr = /error_code=|error_description=/.test(location.hash) ? decodeURIComponent((location.hash.match(/error_description=([^&]*)/) || [])[1] || '').replace(/\+/g, ' ') : '';
  const fromLink = /type=(recovery|invite)/.test(location.hash);
  BE.sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') setPw(); });
  const { data } = await BE.sb.auth.getSession();
  if (fromLink && data.session) return setPw();
  if (linkErr && !data.session) { history.replaceState(null, '', location.pathname); loginScreen(); return authMsg(/expired|invalid/i.test(linkErr) ? '메일의 링크가 만료됐거나 이미 쓰였어요. 팀장에게 초대 메일을 다시 보내 달라고 하거나, 이메일을 적고 "비밀번호를 잊었어요"를 눌러 새 링크를 받아 주세요.' : '메일의 링크로 들어오지 못했어요. 팀장에게 다시 보내 달라고 해 주세요.'); }
  start();
}
boot();
}
