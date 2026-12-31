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
const LT = {annual:{n:'연차',v:1,r:1,p:'a'}, am:{n:'반차 오전',v:.5,p:'a'}, pm:{n:'반차 오후',v:.5,p:'a'}, qam:{n:'반반차 오전',v:.25,p:'a'}, qpm:{n:'반반차 오후',v:.25,p:'a'}, summer:{n:'여름휴가',v:1,r:1,p:'s'}, fri:{n:'놀금',v:0,p:''}, comp:{n:'대체휴가',v:1,r:1,p:'c'}, event:{n:'경조휴가',v:0,r:1,p:''}, sick:{n:'병가',v:0,r:1,p:''}, off:{n:'기타 휴가',v:0,r:1,p:''}, hid:{n:'휴가',v:0,r:1,p:''}}; /* v70 12/26 LUX "경조휴가 추가", "기타 휴가로 바꿔줘": 값(off)은 그대로, 이름만. hid = 팀원 화면에서 종류를 모르는 휴가 */
/* v70 12/26 LUX "경조휴가 클릭시 목록중 선택" (A안): 휴가 구분 카드의 경조휴가 표와 같아요. w = 근무일, c = 생긴 날부터 달력 날짜 */
const LV_EV = [['본인 결혼', 5, 'w'], ['자녀 결혼', 2, 'c'], ['회갑', 1, 'c'], ['조상 (배우자·부모)', 5, 'c'], ['조상 (자녀)', 4, 'c'], ['조상 (조부모·형제자매)', 3, 'c'], ['탈상', 1, 'c'], ['배우자 출산휴가', 5, 'w']];
const lvEvTo = (from, i) => { const e = LV_EV[i]; if (!from || !e) return ''; if (e[2] === 'c') return addD(from, e[1] - 1); let d = from, n = isWork(from) ? 1 : 0; while (n < e[1]) { d = addD(d, 1); if (isWork(d)) n++; } return d; };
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
const TABLES = ['members','settings','tasks','comments','activity','activity_seen','inbox_reads','notices','notice_reads','leaves','leave_reasons','member_allow','overtime','requests','assets','recurring','lead_notes','chat_rooms','team_msgs','room_reads','task_images','att_checks','member_carry','task_support','leave_hidden'];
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
/* v72 12/27 LUX "팀공간을 켜고끄기를 하고 싶은건데.. 잠시 안보이게 하려고": 꺼진 팀공간(off)은 메뉴·파트 보기·고르기에서 숨김, 기록은 그대로. 첫 팀공간은 늘 켜짐 */
function spaces() { return spacesAll().filter((x, i) => i === 0 || !x.off); }
function spacesAll() {
  const f = setting().features || {};
  if (Array.isArray(f.spaces) && f.spaces.length) return f.spaces;
  const ys = [...new Set([...BASE_YEARS, ...(f.years || []), thisYr()])].filter(y => /^\d{4}$/.test(y)).sort();
  return [{ id: 's1', name: '팀공간', years: ys.reverse().map(y => ({ y })) }];
}
const firstSp = () => spaces()[0].id;
/* v72 12/27 LUX "팀앞에 아이콘을 팥음식 으로 결정, 팀설정에서 선택 지정할 수 있게": 팀공간 아이콘(관리자가 팀공간 편집에서 고름, 안 고르면 기본 아이콘) */
const PAT = [['patjuk', '팥죽'], ['bungeoppang', '붕어빵'], ['danpatppang', '단팥빵'], ['patbingsu', '팥빙수'], ['sirutteok', '팥시루떡'], ['yanggaeng', '양갱'], ['hodugwaja', '호두과자'], ['kalguksu', '팥칼국수'], ['chapssaltteok', '찹쌀떡'], ['jeonbyeong', '팥전병'], ['hotteok', '팥호떡'], ['gyeongdan', '팥경단'], ['gukhwappang', '국화빵'], ['angeumppang', '앙금빵'], ['jjinppang', '찐빵'], ['patlatte', '팥라떼']];
const patI = (k, cls = '') => { const i = PAT.findIndex(x => x[0] === k); return i < 0 ? '' : `<i class="pati${cls ? ' ' + cls : ''}" style="background-position:${(i % 4) * 100 / 3}% ${Math.floor(i / 4) * 100 / 3}%" aria-hidden="true"></i>`; };
const spIc = sp => patI(sp && sp.icon) || ic('board');
const spBusy = sid => { const ppl = (D.members || []).filter(m => m.active !== false && m.part === sid).length, open = (D.tasks || []).filter(t => t.space === sid && t.stage !== 'done').length; return { ppl, open }; };
const spSw = (sp, i) => `<label class="spsw" title="${i === 0 ? '첫 팀공간은 늘 켜져 있어요' : (sp.off ? '꺼져 있어요. 켜면 다시 보여요' : '켜져 있어요. 끄면 잠시 안 보여요')}"><input type="checkbox" class="tg" data-sptg="${esc(sp.id)}"${i === 0 || !sp.off ? ' checked' : ''}${i === 0 ? ' disabled' : ''} aria-label="${esc(sp.name)} 켜고 끄기"></label>`;
document.addEventListener('change', async e => { const x = e.target.closest && e.target.closest('[data-sptg]'); if (!x) return; if (!isOwner()) { x.checked = !x.checked; return; }
  const l = spacesAll(), i = l.findIndex(o => o.id === x.dataset.sptg); if (i <= 0) { x.checked = true; return; }
  const on = x.checked;
  if (!on) { const b = spBusy(l[i].id); if (b.ppl || b.open) { x.checked = true; return toast(`${[b.ppl ? `팀원 ${b.ppl}명` : '', b.open ? `진행 중 업무 ${b.open}건` : ''].filter(Boolean).join(', ')}을 먼저 다른 팀공간으로 옮겨 주세요`); } }
  const list = l.map((o, k) => { if (k !== i) return o; const r = { ...o }; if (on) delete r.off; else r.off = true; return r; });
  if (!(await saveSpaces(list, on ? `${l[i].name} 팀공간을 켰어요` : `${l[i].name} 팀공간을 껐어요. 기록은 그대로 남아요`))) x.checked = !on;
  if (!spaces().some(o => o.id === S.space)) S.space = null; render(); });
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
/* v70 12/26 LUX "둘 다 A안으로 넣어줘": 휴가 달력·사용내역 파트 보기 (전체 팀 보기 | 파트별 보기 [파트: …]), 활동 내역과 같은 모양 */
const PCOL = ['#7C5CFA', '#16967A', '#E07B39', '#2F80ED', '#D6457A', '#8A6D3B'];
const spCol = sid => PCOL[Math.max(0, spacesAll().findIndex(x => x.id === sid)) % PCOL.length];
const spLab = sid => { const n = String((spacesAll().find(x => x.id === sid) || {}).name || '').trim(); return n || '-'; };
const partSel = (key, cur) => `<div class="psel" role="group" aria-label="보기 범위"><button type="button" class="pbtn pall" data-psel="${key}" data-v="all" aria-pressed="${cur === 'all'}">전체 팀 보기</button><span class="pbox"><span class="pbl">파트별 보기</span>${spaces().map(x => `<button type="button" class="pbtn" data-psel="${key}" data-v="${esc(x.id)}" aria-pressed="${cur === x.id}">파트: ${esc(spLab(x.id))}</button>`).join('')}</span></div>`;
const lvPartOn = () => multiPart() && seeAllParts();
const lvPartK = k => { const v = S[k]; return v === 'all' || spaces().some(x => x.id === v) ? v : myPart(); };
const spName = sid => (spacesAll().find(x => x.id === sid) || {}).name || '';
const yName = o => (o && o.name) || `${o ? o.y : curYr()}년`;
const curYO = () => (curSp().years || []).find(o => o.y === curYr()) || { y: curYr() };
function yearList() { return [...new Set([...(curSp().years || []).map(o => o.y), thisYr()])].sort().reverse(); }
const yearData = (sid, y) => ({ t: D.tasks.filter(t => tSp(t) === sid && tYear(t) === y).length, l: sid === firstSp() ? D.leaves.filter(l => yrOf(l.from_date) === y).length : 0 });
async function reauth(pw) { if (BE.kind !== 'sb') return !!pw; const r = await BE.sb.auth.signInWithPassword({ email: S.email, password: pw }); return !r.error && !!(r.data && r.data.user) && r.data.user.id === S.me; }
async function yMove(src, dst, after) {
  const [sid, ys] = src.split('|'), [sid2, yd] = dst.split('|'); if (sid !== sid2 || ys === yd || !isManager()) return;
  const list = spacesAll().map(sp => { if (sp.id !== sid) return sp; const yrs = (sp.years || []).filter(o => o.y !== ys), o = (sp.years || []).find(x => x.y === ys); yrs.splice(yrs.findIndex(x => x.y === yd) + (after ? 1 : 0), 0, o); return { ...sp, years: yrs }; });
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
/* 12/26 LUX "이대로 넣어줘" (시안 support-request-sian): 다른 파트 업무 지원. 지원으로 들어간 사람은 그 업무만 고치고, 완료되면 보기만 (서버 support_locked도) */
const supRows = t => (D.task_support || []).filter(x => x.task_id === t.id);
const isSupT = (t, u) => supRows(t).some(x => x.supporter === u && (x.status === 'accepted' || x.status === 'assigned'));
const supLock = t => !isLeader() && t.stage === 'done' && t.created_by !== meE() && t.confirmer !== meE() && isSupT(t, meE());
const spLabel = id => { const l = spacesAll(), i = l.findIndex(x => x.id === id), n = ((l[i] || {}).name || '').trim(); return n && n !== '-' ? n : '파트 ' + (i < 0 ? '' : i + 1); };
const canEdit0 = t => (isLeader() && (isManager() || partShared() || tSp(t) === myPart())) || t.created_by === meE() || (t.assignees || []).includes(meE()) || t.confirmer === meE();
const canEdit = t => canEdit0(t) && !supLock(t);
const canDel = t => isLeader() || t.created_by === meE();
const T = id => D.tasks.find(t => t.id === id);
const myTasks = () => D.tasks.filter(t => (t.assignees || []).includes(S.me));
const confirmDays = t => t.stage === 'confirm' && t.stage_at ? diff(t.stage_at, today()) : 0;
const wkFri = (td = today()) => addD(monday(addD(td, 2)), 4);
const late = t => OPEN(t.stage) && t.due && t.due < today();

/* ================= 작은 조각 ================= */
const okImg = u => typeof u === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
/* v65 12/24 LUX "원형안에 얼굴 표정 들어간 모습, 내정보 기본 프로필 이미지 (랜덤 배정)", "모든 캐릭터를 활용", "A안": 사진이 없으면 3D 오리 얼굴 149개 중 하나를 사람마다 정해 보여 줘요 (duck-faces.webp 한 장, 13칸 × 12줄). 다시 고르기는 서버 저장이 정해지면 붙여요 */
const DKN = 149, DKC = 13, DKR = 12, DKT = ['#FFECE2', '#FFEAF0', '#EFEAFF', '#E1F6EC', '#E8F0FF', '#FFF1DC', '#F0F0F5'];
const dkHash = id => { let h = 2166136261; for (const ch of String(id || '')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const dkOf = m => { const n = Number.isInteger(m.duck_face) && m.duck_face >= 0 && m.duck_face < DKN ? m.duck_face : dkHash(m.user_id || m.name) % DKN; return { i: n, t: DKT[(Number.isInteger(m.duck_face) ? n : dkHash('t' + (m.user_id || m.name))) % DKT.length] }; };
const dkFace = m => { const { i } = dkOf(m), c = i % DKC, r = Math.floor(i / DKC); return `<i class="dkf" aria-hidden="true" style="background-position:${(c / (DKC - 1) * 100).toFixed(3)}% ${(r / (DKR - 1) * 100).toFixed(3)}%"></i>`; };
/* v66 12/25 LUX "프로필 이미지는 이전처럼해줘, 오리이미지 랜덤으로 넣지 말아줘": 사진이 없으면 예전처럼 이름 첫 글자 */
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
/* v70 12/26 LUX "놀금 사용 토글스위치 파트별 구분하지 않고 공통사용": 팀 설정 > 휴가 스위치(관리자만), 끄면 휴가 화면 놀금 카드·신청 숨김, 기록은 보관 */
const ngOn = () => (setting().features || {}).nolgeumOff !== true;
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
const offNote = id => { const td = today(), l = D.leaves.find(x => x.user_id === id && LIVE(x) && x.from_date <= td && x.to_date >= td); if (l) return `<span class="pill onlv">${esc((LTx(l.type) || {}).n || '휴가')}</span>`; /* v82 12/31 LUX "파트장에게는 몇분전 몇시간전 접속 내용만 빼고": 마지막 접속 시각은 관리자·팀장만(서버도 관리자·팀장에게만 보냄) */ if (!isManager()) return ''; const at = (S.seen || {})[id]; return at ? `<span class="note">${agoTxt(at)} 접속</span>` : ''; };
function onlineBtn() {
  /* v66 12/26 LUX "접속중 명단은 파트장 이상만 보이고, 파트별로 좌우 명단만 분리", "파트장은 파트원들만", "팀원들은 본인 접속상태만 (1/4) 이런 숫자는 안보임" */
  const st = id => onState(id), lab = { on: '접속 중', away: '자리 비움', off: '꺼짐' };
  const row = id => `<div class="onlr">${pchip(id)}<span class="onst"><i class="ond ${st(id) === 'on' ? 'on' : st(id) === 'away' ? 'away' : 'off'}"></i>${lab[st(id)] || '꺼짐'}</span>${st(id) === 'off' ? offNote(id) : ''}</div>`;
  const ord = l => [...l].sort((a, b) => ({ on: 0, away: 1, off: 2 }[st(a.user_id)] ?? 2) - ({ on: 0, away: 1, off: 2 }[st(b.user_id)] ?? 2) || byRank(a, b));
  const cnt = l => `(${l.filter(p => st(p.user_id) === 'on').length}/${l.length})`;
  let label, body;
  if (isManager()) { const ps = people(); label = `접속 중 <b>${cnt(ps)}</b>`;
    body = multiPart() ? `<div class="onlcols" style="--n:${spaces().length}">${spaces().map((x, i) => { const l = partPeople(x.id), nm = (x.name || '').trim(); return `<div class="onlc"><div class="onlh">${esc(nm && nm !== '-' ? nm : '파트 ' + (i + 1))} <span class="note">${cnt(l).slice(1, -1)}</span></div>${ord(l).map(p => row(p.user_id)).join('') || '<p class="note">사람이 없어요</p>'}</div>`; }).join('')}</div>` : ord(ps).map(p => row(p.user_id)).join(''); }
  else if (isLeader()) { const l = partPeople(myPart()); label = `접속 중 <b>${cnt(l)}</b>`; body = `${multiPart() ? `<div class="onlh">${esc((spaces().find(x => x.id === myPart()) || {}).name || '')}</div>` : ''}${ord(l).map(p => row(p.user_id)).join('')}`; }
  else { label = '접속 중'; body = row(S.me); }
  return `<span class="onl" id="onl"><button type="button" class="btn s onlb" data-a="onltog" aria-expanded="${!!S.onOpen}"><i class="ond on"></i>${label}</button>${S.onOpen ? `<div class="onlm${isManager() && multiPart() ? ' wide' : ''}" role="menu">${body}</div>` : ''}</span>`;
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
const subProg = t => { const s = t.subtasks || []; if (!s.length) return ''; const d = s.filter(x => x.done).length; return `<div class="prog"><span class="b"><i style="width:${Math.round(d / s.length * 100)}%"></i></span>하위(${d}/${s.length})</div>`; };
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
/* 휴가 규칙 (팀 설정 > 휴가 탭에서 바꿔요). 12/26 LUX "스위치 두고 기본 꺼짐": 대체휴가 먼저 쓰기는 휴가 탭 스위치, 기본 꺼짐 */
const lvRule = () => { const F = setting().features || {}, r = F.leaveRule || {}; return { first: F.compFirst === true, months: +r.months || 6, run: +r.run || 5, month: +r.month || 5 }; };
const wDays = (a, b) => { const o = []; for (let d = a; d <= b; d = addD(d, 1)) if (isWork(d)) o.push(d); return o; };
/* 내 휴가 계산: 연차 + 대체휴가(발생 후 정한 기간 안에 써야 함, 만료가 가까운 것부터 차감).
   대체휴가 먼저 쓰기가 켜져 있으면 연차·반차·반반차도 남은 대체휴가에서 먼저 빠지고, 규칙(연속·월 일수)을 넘는 만큼은 연차에서 빠져요 */
/* v68 12/26 LUX "연차 이월 추가해줘", "이월기능 사용 토글스위치", "이대로 넣어줘"(leave-carry6): 이월 일수는 member_carry(관리자·팀장만 읽음).
   켜졌을 때만 계산에 들어가고, 쓸 때는 이월부터 빠지며, 그해 3월 말이 지나면 남은 이월은 사라져요 */
const carryCfg = () => { const F = setting().features || {}, mx = Number(F.carryMax); return { on: F.carryOn === true, max: Number.isFinite(mx) && mx >= 0 ? Math.min(10, mx) : 2 }; };
const carryRaw = (u, yr) => Number(((D.member_carry || []).find(r => r.user_id === u && String(r.year) === String(yr)) || {}).days) || 0;
const carryMsg = () => { const c = carryCfg(); return c.on ? /* v82 12/31 LUX "다음해로 최대 2일까지만 이월할 수 있습니다 문구는 빼고 정리해줘" */ '연차는 그해 안에 모두 사용하는 것이 기본 원칙입니다. 이월한 연차는 3개월 이내에 먼저 사용해야 합니다.' : '연차는 그해 안에 모두 사용하는 것이 기본 원칙입니다.'; };
function balance(u, yr = today().slice(0, 4)) {
  const td = today(), lv = D.leaves.filter(l => l.user_id === u), R = lvRule();
  const sum = f => lv.filter(f).reduce((s, l) => s + leaveDays(l), 0);
  const total = Number(M(u).annual ?? 12);
  const aRaw = sum(l => LTx(l.type).p === 'a' && USED(l) && l.from_date.startsWith(yr)), aWait = sum(l => LTx(l.type).p === 'a' && l.status === 'wait');
  const sUsed = sum(l => l.type === 'summer' && USED(l) && l.from_date.startsWith(yr));
  const grants = D.overtime.filter(o => o.user_id === u && o.status === 'ok').map(o => ({ d: o.work_date, exp: addM(o.work_date, R.months), left: Number(o.comp_days) || 0 })).sort((a, b) => a.exp.localeCompare(b.exp));
  const uses = []; lv.filter(l => l.type === 'comp' && USED(l)).forEach(l => wDays(l.from_date, l.to_date).forEach(d => uses.push({ d, n: 1, c: 1, y: d.startsWith(yr) })));
  if (R.first) lv.filter(l => LTx(l.type).p === 'a' && USED(l)).forEach(l => { const ds = wDays(l.from_date, l.to_date || l.from_date), per = ds.length ? leaveDays(l) / ds.length : 0; ds.forEach(d => uses.push({ d, n: per, c: 0, y: l.from_date.startsWith(yr) })); });
  uses.sort((a, b) => a.d.localeCompare(b.d) || b.c - a.c);
  let short = 0, fromA = 0, cUsed = 0; const onDay = new Set(), perM = {};
  for (const x of uses) {
    const ym = x.d.slice(0, 7);
    if (!x.c) { if ((perM[ym] || 0) + x.n > R.month + 1e-9) continue; let run = 1, q = stepWork(x.d, -1); while (onDay.has(q)) { run++; q = stepWork(q, -1); } if (!onDay.has(x.d) && run > R.run) continue; }
    let got = 0; for (const g of grants) { if (x.n - got <= 1e-9) break; if (g.d <= x.d && x.d < g.exp && g.left > 1e-9) { const t = Math.min(g.left, x.n - got); g.left -= t; got += t; } }
    if (x.c) { short += x.n - got; if (x.y) cUsed += x.n; } else if (x.y) { fromA += got; cUsed += got; }
    if (got > 1e-9) { onDay.add(x.d); perM[ym] = (perM[ym] || 0) + got; }
  }
  const cc = carryCfg(), carry = cc.on ? Math.min(carryRaw(u, yr), cc.max) : 0, qEnd = yr + '-03-31';
  const aQ1 = carry ? sum(l => LTx(l.type).p === 'a' && USED(l) && l.from_date.startsWith(yr) && l.from_date <= qEnd) : 0;
  const carryUsed = Math.min(carry, Math.max(0, aQ1 - (R.first ? fromA : 0))), carryLeft = td <= qEnd ? carry - carryUsed : 0;
  const aUsed = aRaw - fromA - carryUsed;
  const cLeft = grants.filter(g => g.exp > td).reduce((s, g) => s + g.left, 0), cExp = grants.filter(g => g.exp <= td).reduce((s, g) => s + g.left, 0);
  const cWait = sum(l => l.type === 'comp' && l.status === 'wait');
  const soon = grants.filter(g => g.exp > td && g.left > 1e-9 && g.exp <= addD(td, 30));
  const sAllow = summerAllow(u, yr), sLeft = Math.max(0, sAllow - sUsed);
  return { total, aUsed, aWait, aLeft: total - aUsed, aFromC: fromA, cUsed, sUsed, sAllow, sLeft, cLeft, cExp, cWait, soon, short, carry, carryUsed, carryLeft, all: total - aUsed + carryLeft + sLeft + cLeft };
}
/* 신청 창 미리 보기: 연차 종류 n일을 신청하면 대체휴가에서 얼마, 연차에서 얼마 빠지는지 */
function lvSplit(u, n) { const R = lvRule(); if (!R.first || !(n > 0)) return null; const b = balance(u), c = Math.max(0, Math.min(n, b.cLeft - b.cWait)); return c > 1e-9 ? { c, a: Math.max(0, n - c) } : null; }
/* 대체휴가 규칙 점검: 남은 일수, 연속 5일, 정기휴가와 합쳐 월 5일 */
function compCheck(u, from, to, exclude) {
  const out = [], days = []; for (let d = from; d <= to; d = addD(d, 1)) if (isWork(d)) days.push(d);
  if (!days.length) return ['평일이 들어 있지 않아요'];
  const b = balance(u), avail = b.cLeft - b.cWait + (exclude ? days.length : 0);
  if (days.length > avail + 1e-9) out.push(`쓸 수 있는 대체휴가가 ${num(Math.max(0, avail))}일이라 ${days.length}일을 쓸 수 없어요`);
  const set = new Set(days); D.leaves.filter(l => l.user_id === u && l.type === 'comp' && LIVE(l) && l.id !== exclude).forEach(l => { for (let d = l.from_date; d <= l.to_date; d = addD(d, 1)) if (isWork(d)) set.add(d); });
  let s0 = days[0]; while (set.has(stepWork(s0, -1))) s0 = stepWork(s0, -1);
  let run = 0; for (let x = s0; set.has(x); x = stepWork(x, 1)) run++;
  const R = lvRule(); if (run > R.run) out.push(`대체휴가를 이어서 ${run}일 쓰게 돼요. 연속 ${R.run}일까지만 쓸 수 있어요`);
  for (const ym of uniq(days.map(d => d.slice(0, 7)))) {
    const other = D.leaves.filter(l => l.user_id === u && LIVE(l) && l.id !== exclude && LTx(l.type).p).reduce((s, l) => s + leaveDaysIn(l, ym), 0);
    const mine = days.filter(d => d.startsWith(ym)).length;
    if (other + mine > R.month + 1e-9) out.push(`${+ym.slice(5)}월 휴가가 대체휴가와 합쳐 ${num(other + mine)}일이 돼요. 정기휴가와 합쳐 월 ${R.month}일까지만 쓸 수 있어요`);
  }
  return out;
}

/* v82 12/30 LUX 팀원 초대 때 "검은색 띠로 아래 메세지가 떳었는데 사라져서 확인못함": 오류 띠는 닫기(X)를 누를 때까지 남아요. 성공 띠는 그대로 짧게 */
function toastErr(msg) { clearTimeout(toastT); S.undo = null; $('#toast').innerHTML = `<div class="toast terr" role="alert"><span>${esc(msg)}</span><button type="button" class="tx" data-a="toastx" aria-label="닫기">닫기</button></div>`; }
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
    async leaveImg(v) { const s0 = D.settings[0]; s0.features = { ...(s0.features || {}), leaveImg: v }; done(); return true; },
    async leaveUp(path, blob) { S.demoImg = S.demoImg || {}; S.demoImg['lv:' + path] = URL.createObjectURL(blob); return true; },
    async leaveDel() { return true; },
    async logs(id) { return (D.task_log || []).filter(r => r.task_id === id).sort((a, b) => a.created_at < b.created_at ? -1 : 1); },
    async ups(t, row, keys) { const m = Object.fromEntries(keys.map(k => [k, row[k]])); const i = D[t].findIndex(r => matchR(r, m)); if (i < 0) D[t].push(row); else D[t][i] = { ...D[t][i], ...row }; done(); return true; },
    async upsMany(t, rows, keys) { for (const row of rows) { const m = Object.fromEntries(keys.map(k => [k, row[k]])); const i = D[t].findIndex(r => matchR(r, m)); if (i < 0) D[t].push(row); else D[t][i] = { ...D[t][i], ...row }; } done(); return true; },
    async invite(b) { let m = D.members.find(x => (x.email || '').toLowerCase() === b.email) || D.members.find(x => x.pending && x.name === b.name); const st = m && m.email && S.authSt && S.authSt[m.user_id] && S.authSt[m.user_id].confirmed_at ? 'joined' : m && m.email ? 'resent' : 'invited'; if (!m) { m = { user_id: 'u_' + uid().slice(0, 6), active: true, annual: 15, color: b.color }; D.members.push(m); } Object.assign(m, { email: b.email, name: b.name, role: b.role, pending: false }); S.authSt = { ...(S.authSt || {}), [m.user_id]: { invited_at: new Date().toISOString(), confirmed_at: st === 'joined' ? new Date().toISOString() : null } }; done(); return { ok: true, status: st }; },
    async authStatus() { return S.authSt || {}; },
    async clearAct(ids) { D.activity.forEach(a => { if ((a.targets || []).includes(S.me) && (!ids || ids.includes(a.id))) a.targets = a.targets.filter(u => u !== S.me); }); D.activity = D.activity.filter(a => (a.targets || []).length || a.actor === S.me); D.activity_seen = D.activity_seen.filter(x => x.user_id !== S.me || D.activity.some(a => a.id === x.activity_id && a.targets.includes(S.me))); done(); return true; },
    async sup(n, a) { /* 12/26 지원 요청 (데모) */ const me = S.me, nm = M(me).name, at = new Date().toISOString(), act = (k, tid, tg, tx) => { if (tg.length) D.activity.push({ id: uid(), kind: k, task_id: tid, actor: me, targets: tg, text: tx, created_at: at }); };
      if (n === 'support_request') { const t = T(a.p_task); D.task_support.push({ id: uid(), task_id: t.id, from_part: tSp(t), to_part: a.p_part, memo: a.p_memo || null, status: 'pending', requested_by: me, created_at: at }); act('ask', t.id, D.members.filter(m => m.role === 'leader' && partOf(m.user_id) === a.p_part && m.user_id !== me).map(m => m.user_id), `${nm}님이 지원을 요청했어요 · ${t.title}`); }
      if (n === 'support_decide') { const x = D.task_support.find(r => r.id === a.p_id), t = T(x.task_id); if (a.p_accept) { Object.assign(x, { status: 'accepted', supporter: a.p_user, decided_by: me, decided_at: at }); if (!(t.assignees || []).includes(a.p_user)) t.assignees = [...(t.assignees || []), a.p_user]; act('assign', t.id, [a.p_user].filter(u => u !== me), `${nm}님이 지원 업무를 맡겼어요 · ${t.title}`); } else { Object.assign(x, { status: 'declined', decided_by: me, decided_at: at }); act('ask', t.id, [x.requested_by].filter(u => u !== me), `${spLabel(x.to_part)}에서 이번 지원을 거절했어요 · ${t.title}`); } }
      if (n === 'support_assign') { const t = T(a.p_task); D.task_support.push({ id: uid(), task_id: t.id, from_part: tSp(t), to_part: partOf(a.p_user), status: 'assigned', supporter: a.p_user, requested_by: me, decided_by: me, created_at: at, decided_at: at }); if (!(t.assignees || []).includes(a.p_user)) t.assignees = [...(t.assignees || []), a.p_user]; act('assign', t.id, [a.p_user].filter(u => u !== me), `${nm}님이 지원 업무를 맡겼어요 · ${t.title}`); }
      if (n === 'support_cancel') D.task_support = D.task_support.filter(r => r.id !== a.p_id);
      done(); return true; },
    async rpc(n, a) { if (n === 'link_member') { const id = 'u_' + uid().slice(0, 6); D.members.push({ user_id:id, email:a.p_email, name:a.p_name, role:a.p_role, color:a.p_color, annual:15, active:true }); done(); return id; } }
  };
}
function sbBackend() {
  const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
  const timers = {};
  // 수파베이스는 한 번에 1000줄까지만 줘서, 1000줄씩 나눠 끝까지 받아요
  const PK = t => ({ activity_seen: ['activity_id', 'user_id'], inbox_reads: ['user_id'], leave_reasons: ['leave_id'], member_allow: ['user_id'], member_carry: ['user_id', 'year'], leave_hidden: ['leave_id', 'user_id'], members: ['user_id'], notice_reads: ['notice_id', 'user_id'] })[t] || ['id'];
  const fetchAll = async t => { const out = []; for (let from = 0; from < 100000; from += 1000) { const r = await PK(t).reduce((q, k) => q.order(k), sb.from(t).select('*')).range(from, from + 999); if (r.error) return { error: r.error }; out.push(...(r.data || [])); if (!r.data || r.data.length < 1000) break; } return { data: out }; };
  const fetchT = async t => { const { data, error } = await fetchAll(t); if (error) return; if (t === 'member_allow') S.allowOk = true; if (t === 'task_images') S.imgOk = true;
    let rows = (data || []).map(r => t === 'tasks' && r.stage === 'fix' ? { ...r, stage: 'confirm' } : r);
    if (t === 'leaves') { // 팀원은 자기 휴가만 읽고, 다른 사람 휴가는 팀 달력용 이름·날짜만 받아요. 파트장 이상은 종류(연차·반차·반반차 등)도 받아요 (v44, 12/23 LUX)
      const tl = await sb.rpc('team_leaves'); if (!tl.error && tl.data) rows = rows.concat(tl.data.filter(x => !rows.some(r => r.id === x.id)).map(x => ({ id: x.id, user_id: x.user_id, type: x.kind && LT[x.kind] ? x.kind : x.fri ? 'fri' : 'hid', from_date: x.from_date, to_date: x.to_date, status: x.status || 'ok', hidden: true }))); }
    D[t] = rows; };
  const bad = (r, what) => { if (r.error) { toastErr(what + ' 못했어요: ' + (r.error.message || '권한이 없어요')); return true; } return false; };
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
        const seen = async () => { if (!isManager()) { S.seen = {}; return; } const r = await sb.from('member_seen').select('user_id,seen_at'); if (!r.error && r.data) { S.seen = Object.fromEntries(r.data.map(x => [x.user_id, x.seen_at])); if (S.onOpen) onlinePaint(); } };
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
    async sup(n, a) { const r = await sb.rpc(n, a); if (bad(r, '처리하지')) return false; await Promise.all([fetchT('task_support'), fetchT('tasks')]); render(); return true; },
    async teamIcons(l, c) { const r = await sb.rpc('set_team_icons', { p_list: l, p_cur: c }); if (bad(r, '팀 아이콘을 바꾸지')) return false; await after('settings'); return true; },
    async leaveImg(v) { const r = await sb.rpc('set_leave_img', { p: v }); if (bad(r, '휴가 이미지를 저장하지')) return false; await after('settings'); return true; },
    async leaveUp(path, blob) { const r = await sb.storage.from('leave-ducks').upload(path, blob, { contentType: blob.type, upsert: false, cacheControl: '31536000' }); if (r.error) { toast('그림을 올리지 못했어요. 잠시 뒤 다시 해 주세요'); return false; } return true; },
    async leaveDel(paths) { if (paths.length) await sb.storage.from('leave-ducks').remove(paths); return true; },
    async log(rows) { const r = await sb.from('task_log').insert(rows); return !r.error; },
    async spaces(v) { const r = await sb.rpc('set_spaces', { p_spaces: v }); if (bad(r, '저장하지')) return false; await after('settings'); return true; },
    async logs(id) { const r = await sb.from('task_log').select('*').eq('task_id', id).order('created_at').limit(300); return r.error ? null : (r.data || []); }
  };
}

/* ================= 쓰기 동작 ================= */
/* v68 12/26: 평가 대상 업무가 대표 시안 이미지 없이 처음 컨펌수정으로 넘어가면 담당자에게 한 번 알려요. 본인이 넘겨도 가요(자기 알림 예외). 평가 말은 없어요 */
async function imgAsk(t) {
  const u = (t.assignees || [])[0], sk = ((setting() || {}).features || {}).sianKinds, need = !!t.kind && (Array.isArray(sk) ? sk.includes(t.kind) : !['팝업공지', '배너', '기타'].includes(t.kind));
  if (!u || !need || u === S.ownerId || t.is_test || testOn() || (D.task_images || []).some(x => x.task_id === t.id)) return;
  await BE.ins('activity', { kind: 'img', task_id: t.id, actor: S.me, targets: [u], text: `'${t.title}' 대표 시안 이미지를 첨부해 주세요.`.slice(0, 300) });
}
async function notify(kind, taskId, targets, text) {
  if (testOn() || (taskId && ((D.tasks || []).find(x => x.id === taskId) || {}).is_test)) return; // v68 테스트 모드·테스트 업무는 알림 없음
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
  if (k === 'done') { /* v72 12/26 LUX "1번 이대로": 완료 알림은 누가 옮겼는지에 따라. 담당자가 옮기면 "OO님 덕분에", 다른 사람이 옮기면 담당자에게 "덕분에 잘 마무리됐어요", 컨펌자에게는 덕분에 없이 */
    const asg = t.assignees || [], nm = M(S.me).name, ttl = `'${t.title}'`;
    if (asg.includes(S.me)) notify('stage', id, [...asg, t.confirmer], `${nm}님 덕분에 ${ttl}${josaGa(t.title)} 완료됐어요`);
    else { notify('stage', id, asg, `${ttl}${josaGa(t.title)} 완료됐어요. 덕분에 잘 마무리됐어요 (${nm}님이 완료로 옮김)`); notify('stage', id, [t.confirmer].filter(c => c && !asg.includes(c)), `${nm}님이 ${ttl}${josaUl(t.title)} 완료로 옮겼어요`); }
  } else notify('stage', id, [...(t.assignees || []), t.confirmer], `${M(S.me).name}님이 단계를 바꿨어요 · ${t.title} → ${SN[k]}`);
  if (k === 'confirm' && !t.confirm_at) imgAsk(t); // v68 12/26 LUX "담당자에게 알림도 보내줘, 이미지 첨부해달라고"
  if (undo) toast(`${t.title} → ${SN[k]}${auto}`, () => patchTask(id, prev, true));
}
const linkName = u => /figma\.com/i.test(u) ? '피그마' : /drive\.google|docs\.google/i.test(u) ? '드라이브' : /^\\\\|^[a-z]:\\/i.test(u) ? '사내 서버' : isUrl(u) ? '링크' : '경로';
async function createTask(f) {
  const subs = kindSubs(f.kind).map(([k, x]) => ({ id: uid(), k, t: x, done: false, who: f.assignees[0] || null, due: k === 'pc' ? (f.due || null) : null }));
  const row = { title: f.title, dept: f.dept || null, stage: 'todo', pri: f.pri, assignees: f.assignees, start_date: f.start_date || null, due: f.due || null,
    confirmer: f.confirmer || null, links: (f.link || '').trim() ? [{ l: linkName(f.link.trim()), u: f.link.trim() }] : [], subtasks: subs, kind: f.kind || null, has_plan: !!f.has_plan, memo: f.memo || null,
    request_id: f.request_id || null, ...(f.year_tag ? { year_tag: f.year_tag } : {}), ...(testOn() ? { is_test: true } : {}), created_by: S.me, stage_at: today(), rework: 0, fixes: [], versions: [], block: null, ...(spId() !== firstSp() ? { space: spId() } : {}) };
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
  return [['my','home','홈',unread,S.view === 'my' || S.view === 'inbox'],['work','board','업무',0,w && !cal],['cal','cal','일정',0,cal],['leave','plane','휴가',lvq,S.view === 'leave'],['notice','mega','공지',0,S.view === 'notice'],['chats','chat','채팅',chatUnread(),S.view === 'msg' || S.view === 'chats']];
}
/* 팀원 초대 (12/22 LUX "팀원 초대 메뉴를 통해 팀원을 초대하는 기능"): 관리자만. 상태는 Supabase 계정 기록에서 읽어요 */
async function authLoad(force) { if (!isOwner() || (S.authSt && !force) || S.authBusy) return; S.authBusy = true; const o = await BE.authStatus(); S.authBusy = false; if (o) { S.authSt = o; render(); } }
const mDay = iso => { if (!iso) return ''; const d = new Date(iso); return (d.getMonth() + 1) + '/' + d.getDate(); };
function invCell(m) {
  if (m.user_id === S.ownerId) return `<span class="note">${esc(m.email || '')}</span>`;
  if (!m.email) return `<span class="invr"><button type="button" class="btn s pr" data-inv="${esc(m.user_id)}">초대</button></span>`;
  const a = (S.authSt || {})[m.user_id];
  const jd = a && (a.confirmed_at || a.last_sign_in_at), st = !a ? '' : jd ? (Date.now() - new Date(jd).getTime() < 3 * 864e5 ? `<span class="pill ok">가입 완료</span>` : '') : `<span class="pill warn">초대함${a.invited_at ? ' · ' + mDay(a.invited_at) : ''}</span><button type="button" class="btn s so" data-invre="${esc(m.user_id)}">다시 보내기</button>`;
  return `<span class="invr"><span class="note">${esc(m.email)}</span>${st}</span>`;
}
async function doInvite(b, btn) { if (!isOwner()) return; if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email || '')) return toast('이메일을 확인해 주세요'); if (!b.name) return toast('이름을 적어 주세요'); if (btn) { btn.disabled = true; btn.textContent = '초대 중…'; }
  const r = await BE.invite(b); if (!r || r.error) { const msg = r && r.error ? r.error : '초대하지 못했어요'; invFailSet(b, msg); S.modal = null; await authLoad(true); render(); toastErr(`${b.name}님 초대가 끝나지 않았어요: ${msg}`); return; }
  invFailDel(b.email);
  S.modal = null; toast(r.status === 'joined' ? `${b.name}님은 이미 가입했어요. 팀원으로 연결했어요` : r.status === 'resent' ? '초대 메일을 다시 보냈어요' : '초대 메일을 보냈어요'); await authLoad(true); render(); }
/* 왼쪽 메뉴 이름 바꾸기 (12/22 LUX "LNB 메뉴명 직접 수정할수 있게 해줘"): 관리자가 바꾸고 팀 전체에 같게 보여요.
   팀 설정(features.navNames)에 저장해요. 비우면 기본 이름으로 돌아가요. */
const NAVDEF = { my: '내 작업', dash: '업무현황', inbox: '알림함', notice: '공지·회의록', assets: '자료실', req: '요청 접수함', review: '시안 리뷰', team: '팀 설정', perf: '활동 내역' };
const navN = (k, d) => { const v = (((setting().features || {}).navNames) || {})[k]; return v && String(v).trim() ? String(v).trim() : (NAVDEF[k] || d || ''); };
const canNote = n => !!n && (n.author === S.me || isLeader()); /* v68 12/26 보안: 공지·회의록 고치기·지우기는 작성자·파트장 이상(서버도) */
const canReview = () => feat('review') && !!S.canScore && !previewing() && (S.realRole ? S.role === S.realRole : S.role === 'owner'); /* v68 12/26 LUX 캡처: 예시 화면 '팀원1' 미리보기에도 시안 리뷰가 보였어요 */ // v58: 시안 리뷰 = 평가 공간, 관리자와 지정 평가자만 (서버 can_score)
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
function runApp(__src) { eval(__src); } // v68: 서버가 관리자에게만 주는 화면 코드를 보드 안에서 실행해요
async function loadExt() {
  if (EXT.ready || EXT.busy) return; EXT.busy = true; // v38: 서버가 계정마다 받을 수 있는 칸만 줘요(없으면 빈 목록)
  try {
    let list = [];
    if (BE && BE.kind === 'sb') { const c = await BE.sb.rpc('score_setup'); S.canScore = !c.error && !!(c.data && c.data.can); } else S.canScore = isRealOwner();
    if (BE && BE.kind === 'sb') { const r = await BE.sb.from('ext_module').select('id,code').order('id'); list = (r.data || []).map(x => x.code).filter(Boolean); }
    else if (isRealOwner()) list = [window.__EXT_APP, window.__EXT_SRC].filter(Boolean);
    list.filter(src => src.startsWith('/*@app*/')).forEach(src => { try { runApp(src); } catch (err) { console.warn('ext app', err); } }); // v68: 관리자 전용 화면(팀 설정)은 보드 안에서 실행
    list = list.filter(src => !src.startsWith('/*@app*/'));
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
    return `<div class="trow"><button class="nav tsp" data-sptog="${esc(sp.id)}" aria-expanded="${so}">${car(so)}${spIc(sp)}<span class="tn">${esc(sp.name)}</span>${dot(sp.id === spId() && (dotOn('work') || dotOn('leave')))}</button>${isManager() ? `<button class="tbtn" data-ymenu="${esc(sp.id)}" title="연도 이름 바꾸기·지우기" aria-label="${esc(sp.name)} 연도 편집">…</button><button class="tbtn" data-yadd="${esc(sp.id)}" title="연도 만들기" aria-label="${esc(sp.name)}에 연도 만들기">+</button>` : ''}</div>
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
/* v72 12/26 LUX "컨펌 관련 내용이 없는데 컨펌 알림은 없애줘": 컨펌 줄과 시안 올림·컨펌자 지정·수정 요청 PC 팝업을 뺌 (알림함 기록은 그대로) */ const PCK = [['notice', '공지', '새 공지가 올라오면 알려요'], ['work', '업무', '내게 업무가 배정되거나, 컨펌할 시안이 올라오거나, 내 업무가 완료로 바뀌면 알려요'], ['leave', '휴가·놀금', '휴가가 승인·반려되거나, 놀금 배치가 끝나면 알려요'], ['chat', '팀 채팅', '내가 들어간 대화방에 새 메시지가 오면 알려요']];
function pcPref() { let v = null; try { v = JSON.parse(localStorage.getItem('pcpref') || 'null'); } catch (_) {} const d = { on: true, notice: true, work: true, confirm: true, leave: true, chat: true }; return v && typeof v === 'object' ? { ...d, ...v } : d; }
const pcSet = (k, v) => { const p = pcPref(); p[k] = v; try { localStorage.setItem('pcpref', JSON.stringify(p)); } catch (_) {} };
const pcKind = a => a.kind === 'leave' || a.kind === 'ngdone' ? 'leave' : 'work';
const pcWant = a => (a.targets || []).includes(S.me) && a.kind === 'ngdone' || (a.targets || []).includes(S.me) && a.actor !== S.me && (
  a.kind === 'assign' || a.kind === 'review' || (a.kind === 'stage' && DONE_RX.test(a.text || '')) || (a.kind === 'leave' && /승인|반려/.test(a.text || '')));
/* v67 12/26 LUX "PC 우측하단에 나오는 알림에도 오리캐릭터", "상황에 맞게", "A안으로 넣어줘": 크롬 알림 왼쪽 작은 칸에 상황 맞는 오리 (시안 pc-notify-duck-sian). 채팅 이모티콘 그림에서 잘라 써요 */
const PCDK = {}; let pcSpr = null;
function pcSprLoad() { if (pcSpr) return; pcSpr = new Image(); pcSpr.onload = () => { pcSpr.ok = true; }; pcSpr.src = 'duck-stickers.webp?v=73'; }
function pcIcon(n) { if (PCDK[n]) return PCDK[n]; if (!pcSpr || !pcSpr.ok) { pcSprLoad(); return undefined; }
  try { const c = document.createElement('canvas'); c.width = c.height = 144; c.getContext('2d').drawImage(pcSpr, (n % 12) * 144, Math.floor(n / 12) * 144, 144, 144, 0, 0, 144, 144); return (PCDK[n] = c.toDataURL('image/png')); } catch (_) { return undefined; } }
const pcDuckN = a => a.kind === 'img' ? 25 : a.kind === 'assign' ? 46 : ['review', 'confirm', 'fix'].includes(a.kind) ? 32 : a.kind === 'stage' ? 1 : a.kind === 'leave' || a.kind === 'ngdone' ? 19 : a.kind === 'comment' || a.kind === 'mention' ? 34 : a.kind === 'due' ? 12 : 46;
function pcCheck() {
  if (!S.me || !D.activity || S.phase !== 'app') return;
  if (!PCN.seen) { pcSprLoad(); PCN.seen = new Set(D.activity.map(a => a.id)); PCN.notes = new Set(D.notices.map(n => n.id)); PCN.msgs = new Set((D.team_msgs || []).map(m => m.id)); return; }
  const nm = (D.team_msgs || []).filter(m => !PCN.msgs.has(m.id)); nm.forEach(m => PCN.msgs.add(m.id));
  const fresh = D.activity.filter(a => !PCN.seen.has(a.id)), nn = D.notices.filter(n => !PCN.notes.has(n.id));
  fresh.forEach(a => PCN.seen.add(a.id)); nn.forEach(n => PCN.notes.add(n.id));
  if (!S.pop) dtShow(fresh.filter(a => (a.targets || []).includes(S.me) && (a.actor !== S.me || a.kind === 'ngdone') && !(S.view === 'inbox' && !document.hidden)));
  if (!PCN.ok()) return;
  const show = (title, body, tag, fn, dk) => { try { const ic = pcIcon(dk == null ? 46 : dk), n = new Notification(title, { body: String(body || '').slice(0, 140), tag, ...(ic ? { icon: ic } : {}) }); n.onclick = () => { window.focus(); fn && fn(); n.close(); }; } catch (_) {} };
  const pf = pcPref();
  if (S.pop) { if (pf.chat) nm.filter(m => m.room_id === S.pop && m.author !== S.me && document.hidden).slice(-2).forEach(m => show(M(m.author).name, msgPrev(m.body), 'm' + m.id, null, 15)); return; }
  fresh.filter(a => pcWant(a) && pf[pcKind(a)]).slice(0, 3).forEach(a => show((a.kind === 'ngdone' ? '놀금 배치가 끝났어요' : setting().team_name || '덕분에'), a.kind === 'ngdone' ? String(a.text || '').split('\n\n')[0].split('\n').slice(1).join(' ') : a.text, a.id, () => { if (a.task_id && T(a.task_id)) { S.open = a.task_id; render(); } else go('inbox'); }, pcDuckN(a)));
  if (pf.notice) nn.filter(n => n.kind === 'notice' && n.author !== S.me).slice(0, 2).forEach(n => show('새 공지 · ' + (setting().team_name || ''), n.title, 'n' + n.id, () => go('notice'), 29));
  if (pf.chat) nm.filter(m => m.author !== S.me && !popOpen(m.room_id) && (document.hidden || !((S.view === 'msg' && (curRoom() || {}).id === m.room_id) || (S.view === 'chats' && S.chatSel === m.room_id)))).slice(-2).forEach(m => { const rm = (D.chat_rooms || []).find(x => x.id === m.room_id); show((rm ? rm.name : '팀 채팅') + ' · ' + M(m.author).name, msgPrev(m.body), 'm' + m.id, () => chatOpen(m.room_id), 15); });
}
async function pcAsk(after) {
  if (typeof Notification === 'undefined') return toast('이 브라우저는 PC 알림을 지원하지 않아요');
  const r = await Notification.requestPermission(); try { localStorage.setItem('pcn', '1'); } catch (_) {} if (r === 'granted') { pcSet('on', true); if (after) after(); }
  toast(r === 'granted' ? 'PC 알림을 켰어요. 보드 탭이 열려 있으면 알려 드려요' : '알림이 꺼져 있어요. 브라우저 주소창 왼쪽 자물쇠에서 알림을 허용해 주세요'); render();
}
/* PC 알림 사용법 (12/22 LUX "알림 메세지 설정 사용법 넣어줘") */
const pcGuide = () => `<div class="pcg">
  <h3 class="h3">켜는 법</h3><ol><li>보드 위쪽 안내의 <b>알림 켜기</b>를 누르거나, 내 정보 &gt; PC 알림에서 <b>일괄 설정</b>이나 받고 싶은 종류의 스위치를 켜요.</li><li>브라우저가 알림을 보내도 되는지 물으면 <b>허용</b>을 눌러요.</li><li>윈도우에서는 화면 오른쪽 아래에 알림이 떠요. 알림을 누르면 그 화면으로 바로 가요.</li></ol>
  <h3 class="h3">이런 때 알려 드려요</h3><ul><li>새 공지가 올라왔을 때</li><li>내게 업무가 배정됐을 때, 컨펌할 시안이 올라왔을 때</li><li>휴가가 승인·반려됐을 때, 놀금 배치가 끝났을 때</li><li>팀 채팅에 새 메시지가 왔을 때 (내가 들어간 방만)</li></ul>
  <h3 class="h3">끄거나 골라 받기</h3><ul><li>내 정보 &gt; PC 알림에 공지·업무·휴가·놀금·팀 채팅 스위치가 따로 있어서, 받고 싶은 것만 켜 둘 수 있어요.</li><li>맨 위 <b>일괄 설정</b> 스위치로 모든 알림을 한 번에 켜고 꺼요. 모두 끄면 이 브라우저에서는 알림이 뜨지 않아요.</li><li>설정은 쓰는 컴퓨터의 브라우저마다 따로 저장돼요.</li></ul>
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
  if (S.view === 'review' && !canReview()) S.view = 'my'; /* v68: 시안 리뷰는 관리자·지정 평가자만 */
  if ((S.view === 'req' && !feat('req')) || (S.view === 'review' && !canReview())) S.view = 'my';
  const simple = S.lnb === 'simple';
  const roleName = ROLE_N[S.role] || '팀원1';
  if (S.pop) { /* 12/27 따로 뜬 채팅창: 그 방 대화만 */
    S.view = 'msg'; S.room = S.pop; const pr = rooms().find(x => x.id === S.pop);
    $('#app').className = 'app popwin';
    $('#app').innerHTML = `<main class="popmain"><section class="view">${pr ? VIEWS.msg() : '<div class="panel"><div class="empty">이 대화방을 볼 수 없어요. 방에서 나갔거나 방이 지워졌어요.</div></div>'}</section></main>`;
    document.title = (pr ? pr.name + ' · ' : '') + '덕분에';
    renderDrawer(); renderModal();
    for (const [id, v, cb] of kept) { const x = document.getElementById(id); if (x && x.form) { if (cb) x.checked = v; else if (x.value !== v) x.value = v; } }
    if (keep) { const e = document.getElementById(keep.id); if (e) { e.value = keep.v; e.focus(); try { e.setSelectionRange(keep.s, keep.e); } catch (_) {} } }
    return;
  }
  $('#app').className = 'app' + (simple ? ' simple' : '') + (S.mnav ? ' mopen' : '');
  { let st = document.getElementById('stcStyle'); if (!st) { st = document.createElement('style'); st.id = 'stcStyle'; document.head.appendChild(st); } const css = stageStyle(); if (st.textContent !== css) st.textContent = css; }
  $('#app').innerHTML = `
  <nav class="rail" aria-label="메뉴">${isOwner() ? `<button type="button" class="logo logoed" data-a="ticon" title="팀 아이콘 바꾸기" aria-label="팀 아이콘 바꾸기">${tIconImg()}<span class="lgchg">변경</span></button>` : `<span class="logo">${tIconImg()}</span>`}${evLogoTxt()}
    <button class="lnbt" data-a="lnb" aria-label="${simple ? '메뉴 자세히 펼치기' : '메뉴 접기'}" title="${simple ? '메뉴 펼치기' : '메뉴 접기'}" aria-expanded="${!simple}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${simple ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'}"/></svg></button>
    ${railItems().map(([k, i, n, c, cur]) => `<button data-go="${k}" aria-current="${cur}" aria-label="${n}">${ic(i)}${n}${c ? `<span class="rcnt">${c}</span>` : dot(dotOn(k === 'cal' ? '' : k))}</button>`).join('')}
    <button class="me" data-a="me" title="내 정보" aria-label="내 정보">${av(S.me)}</button></nav>
  <div class="mscrim" data-a="mnav" aria-hidden="true"></div>
  <aside class="side"${simple ? ' hidden' : ''} aria-label="메뉴">
    <div class="team">${esc(st.team_name)} ${BE.kind === 'demo' ? `<button class="rolechip" data-a="role" title="예시 화면에서 팀장·파트장·팀원 화면을 바꿔 봐요">${roleName} ▾</button>` : S.realRole === 'owner' ? `<button class="rolechip" data-a="viewas" title="파트장·팀원에게 보이는 화면으로 바꿔 봐요">${roleName}${S.role !== 'owner' ? ' 화면' : ''} ▾</button>` : ''}</div>
    <label class="search">${ic('search')}<input id="q" placeholder="업무·사람 검색" value="${esc(S.q)}" aria-label="업무 검색"></label>
    ${navItems().map(([k, i, n, sn, c]) => k === 'tree' ? spTree() : k === 'chat' ? chatNav() : `${k === 'req' ? '<div class="sec sp">디자인 요청</div>' : k === 'team' ? '<div class="sec sp">관리</div>' : ''}${isOwner() && NAVDEF[k] ? '<div class="trow navrow">' : ''}<button class="nav" data-go="${k}" aria-current="${S.view === k}">${emo(i)}${esc(n)}${c ? `<span class="cnt">${c}</span>` : dot(dotOn(k))}</button>${isOwner() && NAVDEF[k] ? `<button type="button" class="tbtn nvm" data-navm="${k}" title="메뉴 이름 바꾸기" aria-label="${esc(n)} 메뉴 이름 바꾸기">…</button></div>` : ''}`).join('')}
    <button type="button" class="nav sp mobnav" data-a="mobguide">${MOB_IC}모바일 앱아이콘 설치${mobgNew() ? '<span class="newb">NEW</span>' : ''}</button>
    <div class="sec sp">내 정보</div>
    <div class="sbmerow sp"><button class="nav" data-a="me">${av(S.me)}${esc(me.name)}</button>${BE.kind === 'sb' ? `<button type="button" class="btn s sbout" data-a="logout">로그아웃</button>` : ''}</div>
    ${instBtn()}
    <p class="copyr sbcopy">${COPYR}</p>
  </aside>
  <main>
    <header class="top"><button type="button" class="mbtn" data-a="mnav" aria-label="메뉴 열기" aria-expanded="${!!S.mnav}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="tw"><div class="crumb">${esc(st.team_name)} / ${crumb()}</div><h1>${(() => { const ed = (S.view === 'work' || S.view === 'leave') && isManager() ? 'leaf' : isOwner() && NAVDEF[S.view] && !(S.view === 'team' && !isOwner()) ? S.view : ''; return ed ? `<button type="button" class="h1ed" data-h1ed="${ed}" title="눌러서 메뉴 이름 바꾸기">${title()}<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg></button>` : title(); })()}${S.view === 'team' ? (() => { const n = D.members.length, off = D.members.filter(m => m.active === false).length; return `<span class="hcnt">총 ${n}명${off ? ` · 활동 ${n - off}명 · 쉬는 중 ${off}명` : ''}</span>`; })() : ''}</h1></div>
      <div class="r">${bellBtn()}${onlineBtn()}<button class="btn pr" data-a="new">${ic('plus')}새 업무</button></div></header>
    ${S.view === 'work' ? `<div class="tabs" role="tablist">${[['list','리스트'],['board','보드'],['timeline','타임라인'],['calendar','캘린더']].map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${n}</button>`).join('')}<label class="search wsearch">${ic('search')}<input id="wq" placeholder="업무명·담당자·요청 부서 검색" value="${esc(S.q)}" aria-label="업무 검색"></label></div>` : ''}
    <section class="view">${invFailBanner()}${testBanner()}${evBanner()}${imgBanner()}${banner()}${VIEWS[S.view]()}</section>
  </main>`;
  renderDrawer(); renderModal(); qePaint();
  if (!S.tourChk && S.phase === 'app') { S.tourChk = 1; setTimeout(bdAskCheck, 900); presetLoad(); prefLoad(); } else if (S.tour) setTimeout(tourDraw, 0);
  if (S.view === 'team' && isOwner() && !S.authSt) authLoad();
  if (S.view === 'perf') { const h = document.querySelector('.evlock .ph h2'); if (h) h.textContent = navN('perf'); } // 활동 내역 잠금 화면 제목도 메뉴 이름을 따라가요
  for (const [id, v, cb] of kept) { const x = document.getElementById(id); if (x && x.form) { if (cb) x.checked = v; else if (x.value !== v) x.value = v; } }
  if (keep) { const e = document.getElementById(keep.id); if (e) { e.value = keep.v; e.focus(); try { e.setSelectionRange(keep.s, keep.e); } catch (_) {} } }
}
const crumb = () => ({ my: esc(M(S.me).name), work: `${esc(curSp().name)} / ${esc(yName(curYO()))}`, leave: `${esc(curSp().name)} / ${esc(yName(curYO()))}`, dash: esc(M(S.me).name), team: '설정' })[S.view] || title();
const title = () => ({ my: esc(navN('my')), inbox: esc(navN('inbox')), dash: esc(navN('dash')), work: esc(curYO().work || '업무'), req: esc(navN('req')), review: esc(navN('review')), leave: esc(curYO().leave || '휴가'), notice: esc(navN('notice')), chats: '팀 채팅', msg: '팀 채팅', assets: esc(navN('assets')), team: isOwner() ? esc(navN('team')) : '반복 업무', perf: esc(navN('perf')) })[S.view] || EXT.titles[S.view] || '';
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
const goOf = a => a.task_id && T(a.task_id) ? `data-open="${a.task_id}"` : `data-go="${a.kind === 'leave' || a.kind === 'ngdone' ? 'leave' : a.kind === 'notice' ? 'notice' : a.kind === 'chat' ? 'chats' : a.kind === 'request' ? (feat('req') ? 'req' : 'my') : a.kind === 'score_ready' ? (canReview() ? 'review' : 'inbox') : 'inbox'}"`; // v58: 평가가 다 모이면 관리자에게 오는 알림은 시안 리뷰로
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
  if (k === 'stage') return DONE_RX.test(x) ? '🎉' : '🚦';
  if (k === 'review') return '👀';
  if (k === 'confirm') return '📌';
  if (k === 'fix') return '✏️';
  if (k === 'ask') return '⏰';
  if (k === 'nudge') return '⏳';
  if (k === 'request') return /반려/.test(x) ? '❌' : /업무가 됐/.test(x) ? '✅' : '📥';
  if (k === 'leave') return /반려/.test(x) ? '❌' : /취소/.test(x) ? '↩️' : /야근|특근/.test(x) ? '🌙' : /놀금/.test(x) ? (/바뀌었/.test(x) ? '🔁' : '🎈') : /승인/.test(x) ? '🏝️' : '📅';
  return '🔔';
}
/* v65 12/24 LUX 덕분에 3D 오리 캐릭터 (외곽선 없는 3D 시트에서 오림, 높이 120px) */
const DUCK = {"carry": "data:image/webp;base64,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", "thumb": "data:image/webp;base64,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", "draw": "data:image/webp;base64,UklGRjATAABXRUJQVlA4WAoAAAAQAAAAcAAAdwAAQUxQSK8GAAABoEXbtmnHmmvdVEXPtm3btm3btm3btipl2/Vs2y/lqiR3zfkRvJu9T/4jYgKQqwNz73Dtez32QhdphoUuGfafpG9WhncFBuwzThIjWnbtEgzdr5iqCCr04wpWaGbu7lVY+FkqJIlxNeBWUObuaLv0kEhJon7fd415UMjmDgBeu+wq6+x96BPNQbXd3Pj3iHPrYEVjDqB67YOueX3wd7//1aL/vye8WMyAml1v7vOn2g92hMF/NrdicWCpk3rPlKSICJLqONV8GuBWHGaY/7KvJEWQqnDLK4ctArgVhAN7jJIYVOdOOmMhwArBMc+t08RQJ4ekiYdVwwvAsFZvKdT5DKrl+UVh2Tn2+Eak0gxp1E4wy6uEAxoVSpahfw+HZ+XY4UeFUg41HgrPyLHNjwqlHfpzB3g2hmUnqqzUQ5+tDc/EbP4+CqVfVt85YZngcoVyDF5lnoVjpe+ZB9W4BTwDM3tEoTxDDfVm6Tm2/I/MhGw+Cp6coeZdhXINDZ8Xlppj/f/IbMiWA+CpGa4WlW/oxRISN8w7TpHV98vD03JsM0PMiIyj07tQVM6hp2BJGbo3KDKbOD8sJccy32ZGNW4ET2ubGWJm5X1TO1dU3qFL0jJ/SZHdlUk5lv2mAJ5zWEpHBJldr6qEzOxZhbLrkZJj2W+KoCGtfVrE/HqldblC+b3q6RjspUK4Bo50Sg2FcHla7xbCFWn16HL89UK4KiE4LhML4DmDJbR7s5jf2HmTWvnn/KhpW8OTgZWeVuSnw1NyHEXmptD1KRkW+1CR3+0pwXEmuxizuXspMqPOTAqODX9WZEXN2j4tOI5rEnMKDpsblhS8dGGTIiddBUfaBruwWZEN+euaycHMTvxN5VzKuhOG5M2wyxcisyhrzBI5wByrvqMsy/pucxiydMx19RQxNYa+3waOTEtY4SdFYiEN3RyOTB1L9ROVMoOadcd8cGRqqHtbVMIMScP3MTgyNVTfqUiHIall5HkLAIZMzbrfLirp7186eC7Aka3jIjKl3547dnkAbkjdrB3H4VNFJUt9thYANyRvgFsrx7a/i0qYmrAWSshxrrkAAxxrfKpQ0tSE1eHJGQ4bO/q4KngJ8/RSKPHQ+NXhiTlW/VUqP7w44DcrlHxZIxeGp3aJymXp/ROXubKJTE+h5+aBJWX2PEOk9EOLqBxDj9fBEjLDiwpJIYnKksHbYZYOsMT7bYikMqWazoVZMlXnjWtW9tTsc2GWhmPF38X8RM0+B2aAGWBunbPGn1EEomadAzMH3AFY5/ylQhA162wAc9QBtSvOj040LPaJohBEzTqr+uhhvQ45rudvw9eAd0L1oKIQNeWt6RIl6X6vHMyfLgxRUoQULfEK4BVznCoWhRiUKFHfnbQkOmGTyWJRdHzAQrAKGep7K4on+N+a8ArBcVKwgNRQD6vcUl8pioYxbXc4Km72RPGEniyZVc6x3RSxWKj+i6PUCWbd3lYUi/jg6lWAu1XEzKv80NlksUj/vHbw3ADc/pcZWi/+uaJopPKIq9YrAe7WIQPmnmuNE898fqpYNAxJf7160IIA3Nsz1Kx771s/qqAZIcXEqzaqBsytDSzzyMczJZGFJIkhqfHdE5cH4AZ037yBEqkiZ1DStw9sVwuYrfOpIlT8DEozeh61GHCjguoaIyR9duUCtwbVZTIo3bfPbLLLkFTmoHW/U5dCvdPttEax62A0nemrv9sc0UUwyvp5TVRvMlpdI0PSL0dXGeY5utekaUXHCElNnz+1NgCYz3/U32SBMUKSfutx2MJVMABw7BkqLEZI0pcvHr9qNQBHa7MFrurDiCJiSJo56uYDlgMAN0P7ttYoiUXDoBQT7t9rXgBwN3TY6rbq9asYQbIYyAhJf7928EIAzM1QwfrV3lGbZARJitkwKEmNr1+woQPmhsoasNpptw3/pbGsdimS6ZFBSU3/Drh8yxIAN1TeHMCcq6x/4Kkn33PlbT2+bVJIYgQZbB0kO4sRkvTn+Hv237AOgLuhc80N7a++8UGPn9Zndln/lxFBskIRkvTTE6euNz8AuBtSNG9tDsOqm1etesi+17733su9G777+8e/fx437c9/1HZEsM12yAhJ5e9fPXZlADB3Q+pmtfXVAKrq56lfYqu9Nl924w0X23ezE54aPPjjD4a2qH22qTa/fv2w5WoBuBuyNXMHgNpuaLumqrZugdVXPuGll4d/+/v0qVOb1XbLfwPuPXFJA+CO7M3MAHN3M0f73RZbZZt9d9ruxDtu7tG/110XHb/bAgDgbkgQAFZQOCBaDAAAEDgAnQEqcQB4AD5hKJFFpCKhlgpV5EAGBLQAac0Arv9Avx3mqVv+//jHkdTW9wU6TzCP1r6Z/mI/cD1SvSP/hvUK/tn+q6130AOlD/db0ic1Z/pf4V/qb5Wd9vlg+B+4PL9aw45WZvxn1AvWPAPgC/KP63/s/tu9KbVxVkKAH8s/sX/L/rf5AfKR/0/5v0GfnX+n/Zf4CP5Z/UP+N+wnvd+0L0XP1obEITPMgVn4zuh1UsCNOQsYkM++WtNsvTtiBSQt06xmGHwHoBrDQS0QyPDJJz3x/SYxHOy/iDev2y+Ay3pfQQ3tQ+9Er5y1z+uyQQ7COWSGs92dy8wSVy3qcsrfEo/BLVbsq106zjb7xBxeY3vCGlfIRchi287ZGzyjqjdjf5BmWXlFpelVH6iGWKQru6yOO/s8VpaRLergAu5eW577s8PJCF3ZRxXkKUkhVcq6Y/fYdCE+yxpshM4gZt8YPFjcq2o7UMoCDjzT5V6xO4ZKti+X9mkvjnoUIHwrViH3bacAjrmzRQc9HQhkbI/GsffKIR+x9VV77hZODCmn/oBBJmYlx/sXYZ8a05oV0RTgLM8HxlZOokTvh8buVwvlaPxIGVtiAAD+/qU4h8lR+bv3peD/6LXT4Eqvoh5cfPVw3DkLLgyHnMP1PUlkVAkA+4Y5n3Wit4n9v3f8wsoZeeri8nLZLD1k1qX+mTPs9sfmak2LTTHRO5+zEYeqo0lT5rMxzSZi3BTxiNUtPMd2kKBPLC3meiQqs2LUblnWrvj4EZgk9Kl1iLwQTyx9/dx+b9IdF2MPwY0OrJRZE91zmAw/nHPT3ybokci/RbPQL2njY0YF867jylUMmOzZ9HG7GaIn0bnTbzurwfJna50/dMn1jQ8c4B3zXLvFlTf+GRkz/830EWOAJf5B2Ejkvj7fWkKCf6vqpMdkQfYS3+ujzF/NeMzwR+PODn1ayQVgOXlAepRp4wpbaRjORohtyrmEB/783p9x4zrQUPjUaD2pVaknoxyzyejE46vXWFtks6CLYDk1H4riykmvkZDe/85MtAU/QPzjsF/MxXlfBkHBNGRTza/7TzseCka3aNgsfFh9ljpDf0UwMH80HVOnT7xnU5/mAk63vS2vhdb+61AofIObwOJlp81ahM/QE1g3nDQbUe8h73croAwcU6k4ya6ZVDFDxge2LyAxWbTccwZrQnemTkTLwDywf58CKpOdU97mRQvHDJnx/H9WFlGEQfLjSpMjMvIgZXdiuwtvCmSfeWaIWW+qtxOwEmG7/wV9Bf9XwkxNsxvfgp175/Veqh/6crJT3qP2rN4I1hH30CK1d13cPv5Xp/lkWFRIhdLqxAe9ErdOHmXs9ejzl9MfPy/6TnSnILn/fWZG/dnbU9PJgZmjCdUhSfDT3CB5P6FntGHYJ5a5X1j98nxtXpOTwAOI/rYih21i8sJVFi0EeIHyV1uTftMf6DMDrRm7inVce8hPl5993YXlAM3qpNK+1vHizL6b4iXIhr9AprRI1oNEu+PiUac0lRcBhfZB1sf49S2jF0aOshlDN//fzNgmP3te088QIJdAqlM3nQSKbKwMSxbmgo3roIOYJu20PX//F2Zzoevmvl3DG2w8vM9SWJeRlm6zprQg5RQP3UdcgwVoXdU7JNEVlf4G3pGfqOPPJ3HwfWCHsjR7UMTk3e0kcHfqexlU9GsBLhOEAhj+VN4Lm8IN8u0jI/NW+ReUvNLRBOPHNr//DV32h8OWJ7muHl1Kd9IPRAhN/GcMzLryrQ03a5tkAOJmdGuN7dT/dD1vGvjZ9/01F9j9Gz6Uwn4o8q4EfFqeKnTfKye4T3bGCbm0a0urissSQUJQsbl7YVMel+IRu3mDXKG4EHHY85lQ8A5kEKA3IInxWRkgNX54aFQXFjhRBKPsGhJ8asVthN0G8n7A2vXMEWTvh05vI/orZr5W399KdbEeHt/eYQz8loYO6hmMjrPf/lSo9rzRXDbKMvEC1EW98/s9UqXvnwJFTg49BU3L9ZWAvoc/7w4WZbp8Onb+SgXB4RXZHL0+Brb44HnkMSiCYbqlpO20Por5aPPl1q1WVF/5D9G3LZ53nFukp/QBW7DfgQrfspq+POGxThyLMRH9HbqOnqyXR6hJ1oosOxoc9h8KclrdgRI9/4qMlADQ6NdJ9khi7K+B+trHAnk/Aiw3LkPqavq9ATBxLd4OrMeLQDikdoLmp2fivlx7+Ayo7SNaUka7aaJ8u9k7jq/fOuZ91Ky51daYilfdnk9oMN3oFuopieyHPjYuYeHrNEd+yeyJMqIl/vUYZx/LtZUWH8KZUkPEM0Z0EU0DRNrjBJEH9xR8oLXPl62STTFD8IFYQi8DP/8bqB64aG+UKZn91bmkJpLfEef8AIqGPwethv4u2or6J97YAJv5TOLJUWxs7JFGl+aB65UnkzzWMPVWcsxupvi3jDdu+wnlB+fsURkJzzbiTe1F7syt9Y0nJMbHpOMOGQjNfzAWnDOvvJmNFEmMVKU1H9HV3hczZpO4t2cHILDJzwpVAVspRwep2FYMBqJDaNJCn1NW4JrjMpMMIPIZQaet2rP8c0WbftuX7/z157OqxGnoyf5pDum2SC+HpDTTQcqOak8FFWKzYOc5ZVlSUjOL87u82XPHj+EFnnS7bOoMU2Qc9Zk37zRQGMMgk73yvX4VDk0lTh+rCS3mxkqUUDrhNHgmkeRwGKwE6+8SKc3SFhIuHFi4NDCP3pLzjp6rTAkeQuCT2P9QxXBqh+bF2c8A0oAL09dcwGe5Fu91d68wvQ9KMS76aFtBIR5tqrLiKw0F2Udlxn0IZhd/ZgG5RGPQCh+w6Nw1rQAxOXt2WldDsZYMR71Z1dprLzCeRQqzi1ZPkKuhB9t1kF8wiAvhJN5/lUZsFmh34kN1e0FQPuu/Ap4O1gaomHl4FPtfhi2xqUqrls9JEmitgkZDJ0b1Wkx0+TNe6h6+7uCOBgV79XUpPmUiculChLH3Cbsv5gR934wGIBPB8z0H0QmH4m47igR1C8wVNDtg53089tVehTy66T5x5gTX82nXnVh/1VudOua6+1VTRv7ces1T7zWgobpoW88S8k7UK/yAIBX/eTcMrwb7r1wbMKjh39LrwV7KFPvCzlcKcEqLGL0vu7nAlpLUQt46KJA/npknRn8BmU/glEYzIKiZ86My151A4l6sfAoSrNUt87FeqCRrs7k0z0NdhhJv9N7xu7rt82RBQj02mTr0afrmpFvJfwVYsGEPb6HSFEzZ7siJvVpidG4XoI1enH0Gh1Tp+Nam3HPJWs8/vftJtjsGW0N8ZFqHLgcOMwhfDwChz5p4+7pTqy3xY/D4SrpFebP3eBj3f5X4cCooqXLuvn2XSZo1vGqaBj/il8hdEo3BpeoexJgG5eH8buLY2lqcQnkfQqQNCBRr1XGHjkn+SXC7twBhpB9p6CG+JodJ6ttlJUjXyQgO7nVwUjr8Ok+h6KBoA9xMubvFtc7sP7OdiQBNUfQwRQWBZyGxSWVREYhPSHdWXNomLPKJJHrZ4npxb9DdBe1cczjzEfk9RkQql/6PfgXAG/Oi5WB6M1Hza/Zv/3rwrzBZlxfXAqoOfLPHnqhP27pBPZ+js2D2wf+Gz/jyroDxNhs0Gqg3j+n96RhZLJQvhd/DGSRdYTOmSD0RrkPjO36gVkdyERPJW0DT/wRq51ZSGTodZT5QKLWNM2yx+ZdNVB/vP8+whAXYo18Xu1gNG5R2aXcbz76R/mZWdqriVvUixc14XsuIzzpU7g01i46WZ0WAYDPC9uAJafTrdJSJeCBAKiXf/ACO/jP/NGcBL9OskebJF1KKoCR7o///7U6Q0yIMZWZte3VN/cynCIlMKa+lpTLFAmASt93bhAt97iGYCYSXkSPhhpM4UIxk/fEy5gqisapVBozbz9k+QvspyH+i65io3yY7qglXS9jtsKOUV8fRbYLbrptnDfZuD2/lPzTf85ZdJ972/wsZp3jAjSPjsgNjU0f6IKgSI3n59IaSJT9iTGVkRtz6ABjSrASs3pLeODJV0adwAe7nOgEcrvynskPJg069vWt3tYB2IV27JmRCV3R3yGnfxkD+eV6WmghyAKS2ja49iaq4MuotUBcEbE959ya98neqDjy+MQ/qonKdipXQVmlQ9GIvipTEB6z0Fs8JotFX0e7EM+bBbDHOiSvaGuLxhff/IOF0yt/5TP//9xQgAAAA", "memo": "data:image/webp;base64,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", "hifive": "data:image/webp;base64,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", "fight": "data:image/webp;base64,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", "think": "data:image/webp;base64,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", "idea": "data:image/webp;base64,UklGRuwPAABXRUJQVlA4WAoAAAAQAAAASwAAdwAAQUxQSL8GAAABoHbbtmk7ntJc69zkvajyHJaNoGzbtoKybdu2bdu2K7Zt47291vxwde4+iYgJQIyCLm+eD8GKMcFRHFYPyZRICcf76M4lSCYALSLHcsra0AKCbOaqIHmSw+VcvlMhARriE7R95rstoRAB9Bm27FlA0Pr6YUdAo6sbxXGbIQd0WPXphcbr2+QUgtzd5GXRQXDsQv7fA51v+XMMafy0M6DS6g7aIzWQ2CDos4h/H/UZSXPn/DdPWxm6OXk1MqnoM5ukmbPwkH3Q9PT5gGRBElxu5izsFjinDwAIMqmy91IvRtJoV1XlBBnVN2ks2ZzXIQOqSZLDNvPopdE4aVtovsRUeM0RtDJoPBOCyFttstup5++FNWfSy/JnkjZ77LP1Dt2jUezTTDLsdy6dZXFMh7PoS/mBQmLZ/L8FCxZN2ftNtxRG1VywZMGiBfeIINqOvTfbYj2cxzT+bl+96aab9ahC7LLrYvey/Ke2iF5UVaXtKx7KCXxEC0pMBRX9WK7T+kGRSUHNzS3upThbLmwUZFbvYSnuzRciw4qVx9FK4G1QzQ4UF9OLGN+tFkGWZO1ZtALO5VsjQZYFrV8OXsD4dQeRTEHQ9Actz3kKFBkXvFiIPAJJxkSSlz3PuXBLaMYgeIahgG+bPcVRUxksWHihEZI1CHoOIcnbBYLsK7b8YsCAB9pDkXXRJMkhWak9kGiikiFJBAUTkRwKqko2VAHU9D74nDuf+vbbb7965O6rD1pHAajEJwrUHvjo//NY8rSPr+wFQGNTYLWr/2O+hWBmFoKR5JzXdgFEYhJB7RXjSAZzlupuRi59YydA41Hg0H9JM2eKHsglD68MjUXR8e5lNGPaHsj/d4VKFIqu75LGSnrg/FOhMSjW+pXBWeHA5adBKyeo/YSBlTcu6w+tlGirFxkYo3H2jtAKKU6jeRQ0DuwiUhHF5jPcGWngfaiISO4dGmN1X7ADtAKKXZe6R0PjCyLpibR6m8Z43aeuDU1NscUiekQ0Xl2BBOfSGddf7SApieg7tKicC7eFpoW6wZHReCmSlBSbzqfHFfgCJKUEhzJ24+9tIekoLqNFN3H1tARPMUTmXLw5NBVB7usMhP2RpKJYdQItMhrPT+1Id4/vowSShuA5GmN3ztoQmoJirSn06Gi8KqUz6MyA/1AFSeNRhgw4p68PTeOpjNieKQiSD2krABEBoHiKIROzNyogkicAVKC4PxPGfzpAIAoI8msFUEUfegYCn4CIAu06AIK6Z4a9vT+QQ/exbvF5OBg5ReM1f/xzKBKcTbLl1XWQ4DKG6IwDahQ49D+SgzsJXrTmQI48DKj/lSEyt5ZTgHXuXU4LNrNnIlfT6IHh8ZXRYxhDXIH3AkdPJI3GYSsnOJR00sghR6PHVHpMzhelx5PNNCcDnwMaPqOTpBv9q733HUCPx8Nne9w1izSSdA7shWPpLGwk33qZ8TonvjqZNGdB5/s4qgS6MXIng7Oo+7tYeZxbEdLNo6I7S3Tvo7iBpWTZ+EejSrdBtBWAc8HOgGDrifTMuS/sA4UIvnTLnPHfdiKA6JMM2fNhDRBAsfEsWsbceBEUAASHzGXIlJGPV4vkQXHIDLplxozhgWoICis2+5T04BlwM3LAEYCguKL61AEkzcw9HrdgJMdeWQ8RlKpAzXHvz2b8y/68dhVAUaYogF5nvzVo8uJobM7Qj27YsT2ggvJFAaBx5VtoURhHb9UgAFSQrmgiwMOROBduA1UVVFCl2+hIaHwYisom2N8YqfG3tpDKKK6gRTNx1crdyxCJc9l20MqIvhxR8/ZaGYH+RIvFbS9USC5f5B4Jnd/2gKQlojk5yuiM1vh1W5XyRBMV5L/NwHjdlm6BnJQhgnyt33SHC2e4R0TnrbUoXQB03LzvtS988u/cuYy+edi9dZASoF1O+HEqM3wxtFh19z6jFpFuwcw9A828pZQtf1lAmjOrxik9S7l4IZuNmXX3PlAU7/0vSTfzTLj5TaJSQq73tUOnMqvGR1UEpdf1uvTJn+dmwflajQhKVgGA6l0n02Mz/lwFRbmiqqj+MzSbmbtH48EH7tsOaar0nM6i5mU56fkluRvzv+8OKU/Qvs9tr305YszM0EK6uxdxd6OzsLubu9ONJOdOHPzDtTVpFE6aOm+4y26nfMnizvwWctL0pdOdRZ1c+sHlB/derbEKaasKCm944d2Tl5CBJIcOmPbL7RecvsbaW/c++PTXP5775fCwiINfP6weBVVSAiAimiQ5IFmrz71XnXzVJTdft8maG9S2QdGazpvU9j7yyNt3rAY0URVBmQBWUDggBgkAANAmAJ0BKkwAeAA+YSaQRaQiIZc5XuRABgS2AGai8OzfJ/7h5qlafyG/bmw7bcmfqh8wDng+Ybzc/R9/ct8x9A/9o/Tr9j7+2f9LCPOop4a+W74lMLJq4FWlj/b8f3cf8YvQA/OX/C9UjPv9RewL/KP6v/wP7X2m/Q4/Ud1FRfWPq0wuE/s//Rt27G2wrDzXxL9zPt2cBobDVvLiQtNwshsICRFq5kjy8sODmsNK7zcGSi0ZdaaprBktuFKT1LVRRJUZ3jJRKONpDRCnpgQS2NSvBLQynWIxwdBeyq+IBLLxNypGoD0ESrZZWlg4ATAKh+L2zv4d1ih0NtNqiqGp5hlFS5vWFD4JA2PVgrYr3cmQXDR/T10kgCiN22RbhxlwB07ZGGELW6tiOMiqz87EfZYBVqOvYW3sqJTtoP3812AA/v6lQH/7jb8gs0wzx/RYMu/rdVPAo9vKFFsyAyIyFOHXt1unmWFVkOJ7RP+M3jDWcj/tOldpNs9HXD5X5EWfqX6wndI5o+r3hEtNIZpieuHQ2rIwwfJc0y40I8OWycRFbNybzKQa/YxF9uOSWe3JkWR07f+K2MvAzjVjDN1UPateGvaGciP4TSko5Fa9MSTEo1Uq5S3PQCHH/rGYgECmNtWT6eKPGLirADJ74/xSeNUe+9c6H8g2POTAe1//59kSWqRuu1FXw8n2I1yPqOIZmHeeOW9Udh7sxrLcu/kV+TlfGdXrgYFRPfDzWDUoNC3oLmerW/WrKjRAZJbwJridSetbTBf+SZsx3b7Lr5k6q1K7JCnIq6mQD/0hwHWq+tUomvH1eUeWG6HWgGsOAEj//nTB4//0Oeq3GbXoR247Dm8KXR9O759gMqcvNszeQna1UG6kv0whDgCj1E9V5IP2RYQFW1R2D4uPOz1/DPfd6eGxjG2gdXg1X6WyCbj256OGWJiYTDAPQlmAOvQVE9KXSI5lI9hyEanlcRP5wVaPxO03dTx2dLgApWsWUuuYpyKmGl9/ycoXUiOMoplto+E5jy4mA7Mm1ijTaIk97YB6HrrOGTqqgcVl8ujiv4aq7e5hXLg+8RmXmfqtNJXN06Nnh0fmiEBc3NaXTLXbU8vuLTtl3OwUL347KUhSxvicqBCmlsfGOQuljKrUkcxusZT+G3w2z5tK4j1/6XAN77bNijKK7d1UB3PN1FPKumFEeDGF3/1hFus11s13q2M6G4YlmspelHBTLBciW2wSTrDNiDSj5tk9ZSA1PhOtHj+Tc9Pn3UoLjVxZUyTh8Nshef1ph7XyVCuMknEjPwvmJ4fTZLaw8vn//4sDZp/8/7AXy//h+/Bj063+kvh/Mh/f20RlxLchQfh/hZd729mi5SOnyCXKUvOBl6klT4/xLfQdOCSZt6owqbTCAtONt08Cd+bictDIwBTA0N0n0dQQNuu9DokFxJUf2cpd/LZGTckQHt78exmBbzoNCEpP/SbEQH0WPECHWrj2bbtmD6ygF7VKUh403qCYvhzORqV+G5AtqgSjQnjuSvzmixg9/0283FHQLFUR/1Lqg0ibP69c1+MXQECtwxTiZGwuzks3RcGGJDo90CVmtSi9bbteqhKzv9e1FxwlEWYDB0elQnaluujgQhSfbbuOnSmRSEmfJss2iXK5zTYUGCUEZYfHFeKdx+Foyjrw6Htr+nk5Ukrvq/U++GtbMztMyGNx7KCX29PDXZOkUJ/6NEH135G07MxUQK7CWyz59QWgIIkoTnf7W9qJYKegbqqDqs8cAF8id+Za+zRPsLChydFgGzJhXSe8jTBQGgHaB16sWb8ZecJHGT/xHFke4OdPcwVS9Yej40PkQpdMaGICnPNAgCx42VeCjC/d8/PD0pEHYksEI0a1yZhd6me3HF1s2JBXjc53Ug2iH0qYYGekmGbe/uZuHBIGjgQ71DLfD2SQj6RS36PyEoXEWI26ka/rjG2bklVT5uCS/feYeJWA8sKOchPcZahLFL0v7tJw9RXUtJVmnr99qZUWoeHAi8y2QoixBtsngNGrXL+y0l1iBmdHw50jQ5xX0xqVPruMkbrNDBH/53/sMXAU0ZxRxs0P7vDfvZdOoFvDdebtzwlFR+m+gGV4NCmC3HoSuS0v9cKqGn1utmyNpv+WZp/93jSH3jn1g8z4xVSIBXJUynjbw+2GzP/Lhc88B+sXM2RK63qkOSx8iZwhfmkQrBbmE0/eCp5/MoxjuX11v6bUCUXVMRxOeVSU2kz4NRu8enT1KGC5DI41Eq5l98e4O/4uUHYnGpFKTNlHZMlAMqSOm5r3n47NToSjS/I/u5+izNOW+PLwTnsy9vvzQqedbuglXWT6nc7RqnGYewk3hBAYUITCxiuyd8xOwqLyfQkZl63Z1Hq40bV7c4mKgvtIT4mGB/wMCu3izwv44p/P+gyMaTz/NeKhfsw7nVSJFp3DYionGp3P9p7lH3N5vEBaxZl7VXFBZ0+8xFLfLNlHHHx1h5u1+CiN8tWeV+2vi+ymyM6XiQZLZJbZM2nXcz79Xc3g687dTzvZqwpAB2843letNSfHTGdHHVVkNdfjdiFAFs7E3r3Zyzxoel0qqhD7hS/Cz27aph7ZED3VKyke0XZh452BEdRbYa+wxUVFtji/6w2mc54KNJ4M7ng9GV1fvbfIq7QO3dSqsSzWU2e2/or3Xz66oD5BYcs00sn1+ZH+mKnSIQDDeQSi+b6//WtxIDuOn3Riud1OmQgbrSWdPGq35TLz7pTSpv/74n1KYQ9hNCfq9u/ivjjDOVSNnW0q2De51vtofG4sc5Vp0rx0Sk1CTBixcyKML2yJLS0EsCWRkjbmjvGH66hg6OE8F8Igw/PYTgyPbXW5DAKMmPai9K+44vzGPJF/OMZBIh4AstDbdajhzmX/zIfTvK8IwnerPDf2XnN2rTITmFj3Axy53A5IoNoqSnayOF6ZyakhXYnI5ZSfwSm8bR1DSrIFQmX04hdsivYmO673Ajz2vPG8YRZAMuA5h3pixPWU/X8Ll1pgpLWBUBQ6n2meo0Te995882Pg+XX31X2a359TxtPi+u2HurX8OJ+qL//+L4bj+FMCpGW9V1gAAA==", "party": "data:image/webp;base64,UklGRugbAABXRUJQVlA4WAoAAAAQAAAAbgAAdwAAQUxQSMALAAABsL/9/yG99bbe7888imsjJzpx7TYuU7th7cPatpHatk5tu42OaytqnGfn+3n/sDPf3Z1JREwACko0mEQssfbF/UCU10Y9fM9KYCMIMILWcpfe7AOWxdB3hnR9QjYArU2INByjio6BFYsRxLKvqNK+M6xuxNA3nh4AZhlGzHZN7g4WiQDzQPzx8xCeaibjzHKI1lels2AZxMofKfy6OYgCE+gG5sFwsDR5WUQZEUm7VUt2zzFsL9dpMOTTjI0CT5+2L5hHdrz54U1B5NOAHusyD6ufOS5BNrHsdel7K5B5hgJ2vMg1ezdYDoAE0QQ2nPT17LOMGbVzVF8QucTyQ0f2YEMM6ywK7To5ioBFEMnff5E0qx+TLJrlmJEAiMidP2rXB8uDDSDbrpGu6EBGgEQ+mZwvpanPGAwyo0bCDLmG4XO18If7WmtjwjwQXc/5cxOI+pI8Vx4U9DKYoObh2zYjmrhN922+dhfU1fKyiTobxqfuUtBrxzz5/LZgjGHf+eG6LmAeYc/6Pagjsdyea4LMI42oc8IeXyso/7UmMoJ4WO06BJYH40kK45HU4SL97yCAOZlG1kQzYJKCskMlvRCgWcToX7R4dAQNWPNzTV4BrMGwfXBVjm+toWaaAWjbY5Z7jiucOHgFAGYZIIa+eAyJyE4dMXZJGAergVj/ZSnoSiMjmo54eEKUAVh+m3PfWKz4ypypdxzZA6BVgWhCPtHtlHdfu+K4r8MNYA0AOkz4TKGyNyzH0HumflwblmUEBp8xOZXkcZlfXr0BYAQAAyNab1Z1RZfCaiIw4FPp3c5g3tr/1avLglU0YNhDMySF4Ip3D8GlmdcPBAwAiFzDwLntr09bGNI3B4A1gU1Y/6ewcDNYFoD1duuOTAKDbvpdCsFV35BK3x/ZAkO0Yb3f052WHb7TqG6ob4K/6I1VwIh8Q+tRP0ipq4GeSo/2h0UlXGGK7kE160N2OaUfiEhLWGVY5WEpdTU4uL7YHcYIAJdpxrrWZEQDidoNKz+nEFTAVPPGwSJW6oYN52l3JKg/jajdsNJzSl2FDJo7FpZhGDH9w3vvXFjZEpZjZqwlm7QYYtlnlKqoQXN3hmWdpOobW8CcuhPRtOZrFFTcVJ/1gaF65d3Pvery/TogcqsLJnQEayP+cNNBIHNwulIvkIKe6kRW1WrY8BfpL7CayE5Pa8kEZBk2miVXoYOOhVUxMTNjxJlaEG4Da8NZatevQ2AAyNbHFVRs958HwFC7YadF0vEwwBKzxCKuVKWiv2cY9k2DF0xBdyWsA4BxT523LIhcMmfVqdLktUCA7PymgoruvmBLWA6NEbnNQ/c/77x9+yKX2OLf3wwBARj2S13FD7oKzDJEG0gA3f8vSTOuXBasArFGHxAA2fKUQim+7wnLAHu0RICo7vyBKrNmztcFOSBAADAMmiUvgVyHZBCbP/jDKWRe7vi/77be4EHXf7kimAEasg6Vq4xBDxkIw3azpJ9XA2vJvrAyDJaVS9ytUJLPVoPBsE2qn87tmEcaq2hJk639rY6wZkYRy08riev3DWAAeNRFA5FrhljDAd4+EjUa1p8jL4Xk+yBBNjNoAFfqvlwOca9+GrbxrmtFJRjnrnIGnQ2rohmqCfQ88vF//fhgK1gFPOELv5urU2ERtNsUSnM3WZVLrHzuN5L0Wy9YleFESbp5ZTCPaH27RB92BiOINV9W5g8Ds4gOJ095fUICGpnX5cPSuGYMguURrY+ootnPnb3Phh0R2bUNICIN/X6Vl0SucXEdP5ae3ChBNAkY0XLgrQPBrJ1CeYKebCVzQOw/76KOgJlFACQMGyzQg80kgARj5Sqra96GsDygeUgLEiLbzKoAEMu9Eyr7wAAYLlAojYLOBGMAEHU1bLdk0S5VRMvL5fp0GTDGiPyOR5/SJw/ExNGoNgz4VV4e16KtYDHRewd9PQyWFWk4QK4Suw6r291q1/5I8sxyLlAoU9CZ9SANmPi5vu4Jy8sm+EjZTo8hswDQsNa+I1E7kbxUtlNgIAGaAQaA2PLGLQCiroQ9UiqX74mEAA1Atw4AiK5vataFfWCJ5dCMVSQMF5ZsxiACK3YEOPzKT97YDTCs+pGkfyCSAGCEAZbgz/ISBX+zEzqd89kTXXvet1DST31hRPdJCxfvH4PmzTbpAhgAGDae614iHYPOt0m6d5qUhqC9kYDATuORT/R4dMG89w9fDqMee3QHWPPjCqUJ+t8abbcpBJeCS8qAEbGGc1X93lH/lxYcDA6Z614SDzoIlyi4FFySa9FQGACYRV0TKh5cUlrRb6NhFyuUw4Oux1kKrtygqSuAVdGGK5RKCu5S0C+jseJbCmVwaVKXUyruirkLdTTsL1d+0C/7o/e3SksgXdnrdskV9f+esDqs9ZU8T0Hh0T4j5yh44WadNXG6givWpd3rQCw7RSFCLv14+C4fq/jvvxgUFO+aMbgOCXZsV7yn0kMH3Tq7cJKCagx6tQ2sw1h5nOTS3Idf88IFV02+Pww1E92/9lCDFKRQvNqD3upK1gbiWtUmDyq9a94IGOrS818KNS0FPaTHgairYbu57ksbDzqbVicYTla6lPFU93UkUWeyw71Klyruur8biLoTq32g1JceQX5RFxgAM9YFhj7vSGEp4an8dIAACIC1GAGAWOmmoOBLg+D6cn+SqN5m/y6onQBg4Nh/SqF0weX39gEJgFj9f3pzCzDK1mtBJoFVr5ivELxEHlz6eGyCBNWGQTOkG6OIv86+ezUQAGjAyA8lheCl8OCS3v/LcoAhm9jjPz8NgeWRRy2SLoFVASRW/OsnQVIIXjxJc54d1wUwInaNwYgkWl5QaD8gDzCg2263flZRCcO3Tx29fjNgBAAzyzDEEwPeWHQCiUgagNW2u/CVH71Yrt+2IgAj8q0KtCgAyw9JUCONANp63qNQrPZt0WxENg+cNBCsqpmoK82AScVS0GUgsg1/k77YDVYP0CLMmAWQnd4t3JttYBax57euOduC9ai3oecP8kK5vusBywKxxY9B03uAjaDt/7flYrZuL9yirSKQ4PDQritgDWjCiCV6cRUwZ3Qo3JLhMbTWp/XNLo0w9J+i9Pe+sJwdilfZLgaGbR8chAYSW05Ru+5qIsqzeEgUaAbWzzBqppboy36wvNFlA2BoxOi50jdDQeRtWynckmG1EI3d5sXHNoAhou/PhZsxuJaGJwYin1h2ikKhgiZ3BYtkgCGKDxduEohCk4g2HCUvknv7aFixajX0+829QEEvdQTLBNodSovjPm8bGEpt2OR3hcKkuhiGkhMHL1IoSKqXVjTCLLEyEccHeSGCPu0FGMpO8sx2hQK4nllu+Q3bgO7jD+tZJpA4YrHShnm4pW276XOfP/2hb6S3l0mS8oDE2O/l3hjXvIHbzFFmCJVtUF4SNGzxhhr/9k8KHkIIcr1/yOBikUYaaSRgZgk6j/23vEGSK/a3CbCC0MwQ2zUBgLbuQ85vWHBFhnZdCxaCBgArdB/4t0tPPfUvx98y6Z0HTzrm2puf+mbhTBU51ZR+haABHbYde/y0yV+p1KmmDQRRyN47Pb1AmR7cQ6x7cTzo/f4wFHGt/T51SR6Cq7zB9cQfYCigrfqCpOAqtQfpqs4wNJ5Y4dgfPXWV2oP02cEGQyFt/GOVkIYSeZB+uaA7QBS0ZfPJkjwEL4MHl2ZMWgcworj9rrzzQ0kKwQsn6fvr1gXMUPDVD7z//0GSh+DuxfEvnj6sJ5AkKLaRAFbZ657/LVBm8KJUHr5oU1QbCwWABiBZfcihJzw8c2EqhTSEEDw6w70GSb8+fOo+vRKUkDRUc90dJj61WHX0ENyl1EMI7jnukvTFcyetARYNAGlmANB1yNnX3vr0vz/7efa8X2csnDkn9cVLVB1cuZ6t7MoBSRkyaWaoXmHlVfsO2rh3vy36b7b73sNGTjjp1COPOXz8xZe+8PTr389S/oyv33/ojF3W74JS08yIerNr80rrbHHqZQ89ct21F599xJY9lkHjAVZQOCACEAAAcD4AnQEqbwB4AD5hKI5FJCKhFywulEAGBLYAYT7aa19Av1/mqVf+8/17fT6q8wjojnQ/pb2AP1i6YPmG/cH9sPds9Hf9x9Qz+hf7j1ofUs/vv/d9gDy3/3R+Cr+tf8j94/gE/aD/8+wB6AHC1fy38N/0v+S3hv+A+rf178onwaWtT1wN/LLUC9ecA/r/hefZv9nxxfZP2AP1g8cDwyvJfYA/nn9R/3v9992X+1/+P+q88v6B/n//N7gn8p/qH/H/u/tUewT9wvZG/XVMY9i4U6+BWC07UlMQ3fwWmHmPYfo1L8sul6c7bn1HyapSv4Z2aXvOfTk35/NKpFEUUWY8h8BQtE+Nok8HXWDaIidpliqtAk16aiy6bkx4SMuDD59a0DSI67eL8y9QSkWcXtu98ZobNm6uVKyfxDqZnYvgSbupSmE4zv61RUF7FGiQtu6n6LWGYNeh/qBEq0zXLWSi7ISiY0u3nrzKmIDS5PQxpGf2hfmYFk9jWnvJPSzvMS8b/iDB1cV/5VV2UjcBNI2elov3O9nWYUQ3Tpz78YggCppAr0eWRXRkg7A0yIU6fgiKOJAn5gItR0B8OiR3ipOnvGtw1TmBv4uzW4QbOA4JfBn9N+710YWwhIGxfo8CINR8P0ZjmEZepkDEA8I77RTiS+StGV5Pnxm0hmziMAD7dsi+p46ueSpLRp8cMzLnpwN2eyIun6iQg1eyvceF1H5NX4tEV8IzHGg90/iVBfapfUJA/skPo/O1w9O+phE8TU6ESlXFcu8ZhC0JjI9EkuarU28dswzN3pay5J2K9M8Bb6Y0UInheHnUxVRdOo6en2og5E1gj2A54Y8jvt3LVYnwkbLGKP/9wD5WZLhMdkoCOc7jNcRgA9BtmdrDKIuYBbGdZjgOw3uVrFtcILXupN5WVHuFPbcuuW7t98M96PME7TypIizWcdQ6dERwK/7OzzfLJO1xqO0vWt6i6dKeSRorSAwnObSS076nTsz28t2JDA43ae5W92MsxKFb2D990wYYu28gIJKeoiwVzaNn0WEXJ+rx+H3jwv8osIUimcnthZ7eboOWCtBqmlhkOdPwCO6o+47LLeEdni74IkXokyBu1obH9pdLIsCUquNjYq9uuJDxBCEklT8URiAu1Sw+fUpiGtDqMBAra7Kqsj55K8nmiM1NQZgGTLzs30yRf046khnUSPyzoR+qIXxsiy9KNwUuBrjz46jfmNPYqTA5AbzzYIWCIOuNoLFnVmMt+Gbyw9jtVArU8hKfE12UmVCcA2f0/LkIOBm0bm46QmpdJub4OvjgK94Ja0I7U6sD5nrHf/d42O3+9acsQgvB89v+8JehroRjTqRDVG4EG2fCSNuexTgo9bPUe6HKmM1SvNiiu7rMzSkHTqBr+NQSLz632GlpvQ0YZrppnitevyZuNfU18sLULG723A1OGI5K6yJ+KLWvhoOBm9K4S2FUHLnA65XbnXL7qCmOmPCte9mcTTGQhzXJqJCr/28vQye21IixX/lV8P4/0iPzHmUfOV+tdTJ5FODEriHadn6vpwTHskCI/M31mWCOd5d0os54ESuyXyVo0r91Qz7TnEln+WcACRSQtkSnj4hCIp9ap469Qgi8NdmY+OXCYLTO8kxgm5QLx4swtKpwLTAzQGouu5ZtzuOUCHYKtLOP8qrCibnMNhxzNZBa050/GKuwgpbUfJYN/mZlWNTS1Pbi9KoW/u+Lbg9+8YTWtUbGL8V4msUqbiGds6WZzFYyWNpELcWeww4aggcOHZ0z1ti/vELoQUA00UU7/oPqUec5g/Qn9uW76FU58x9AFvgZHTAl6JQI/8RCTdU317s08EZZHBLjb6UW4CZjEPMqtLsGaZxsd7BeaX/CJi0myw1jRqCidHPqtMLHSH1r5yE41Aqyqw2wy+qUlxTwQDWSbvf1NDkM7e4xpzK5Nzi748ggcLJ/JRj8NIPszps0qmCOXlq8/UnQrMcuhr0RTZmRknfbXEbmtZ3YqEBUXtD0LZ9v7P7C5iX7Dlxetx0nJr4xsTZa0AKIp3FQjjCgjSKLtURS+zjpa4C26vN8sOglAuPA+MAUpe9DsUwogWB1Th+y04UvdTx5DL7uHzY2eYUcRWFWSSUIy+n/H8on4Dvc/C2bD5iqiyzNC59Ea/htcvCznQXygV3qtIgWaIzKJt+/HF0Yr5JHvpjtLGyLdF7bXy/FFzcmaywfCTyMJBH7aUP8Qh9L8RU/M9eLc4IQLEFaXJISiEpaDvJH6fD5XMz2L5vqddgCk0VlkFW5F/lvOXTHl68Sz226aUaKnfU8D81+t+WosUmJH6ULIWXG66rcoXP292kH9hrsu8gFEMQKjwXq6IF7f1HEsuPwZLC+dHjxVCM3CDjFNEj6c+7KoSLgp8unNxfoQu3j3L5Bd0U3CeBmsFNI5vHKrHN/FjWNR3knirK0meLtPjid3H5ylPzLC1JUPVIkTnOWVYUWF2HNPVo7XLxMB5esbugmZVWE3uL1JiD1F0TZjEf99Q2Pvz0J/IapyR/bL0vF8ajN3LGNL8MZzsomP6E0v0x/AUnx9AbTzoJnUNdGXRIhTJjwXyUyC//tf/RT1qjG/kqPz2dRRF1+62zO1v3/+2BaIS4OyqKEMeLckCAXVI2dww7dYMoUvo/p+GHOp5jVBZHJNhIk2KT/PtBWv0DLTPQZSnqNxW8/M+PEowvnvMgV7XSI2vDUitDY7PtGB+CnymZ4XfNP6s+hORxgMQEHvXoBaCCvkIOrsKQXptsp8QOzkdtr8oyH32CIL4Yzf4YSvnth2cJ9nMaWpV61KeWe16AH3lzbzav86ZLGtEnl5ki1WzoAWxHELXFLVEMRr/4c0KWikkEGEInpfEe1d95+eKA+IAQM8SyoOg/zfygO7dtU5zOpq3mPrasBwTeHo5sRAbrBgqe19MxWpi7A9eNPzaz4a2XozfrWMOKm3/FF+SPpa7CkdB4VGYqTzCJLNQOy2jn6Duqsh963CTgYmBwro7xHIBuorHbOb+CLKmFKEqs0PkWdkRIpeKkPEvO5LfYKAal4PFGz6YFB+tKh1ZWubbfsX7TS8V5/et/vnldCl1qsn6PkWOpdrwzMIzs/ux3WNA1a8xon+d1l6MyEeMa7nJ0kc1kZrx79auUfy+yF5rd218wS/TcZVScf+cD38VE6VoCo27QlSTrl9rMLE3SS7Q5qx/sCKe2Z+wtUn+wfeZn9p031S4XtMClgpTelAInM/yIsiXAgFecwdDdO69DkrVxcMIzXeLhjasR8Ir6wqKoKlfdmlzBACie/Zm+MXQw+o8rbW80/mhLmj88xavnimXx4dUrnxVSmvMIh8F20L9NJNAaN920xWiQXD4kwpAGg3cymsPhp9349GWHntdEsfk2id3wZTNzfHyuYKxAFVPCTcdP9lDIbErCY6rW4M+TmSfHbGaj0BrNh9mEbB7j/IrL4utsRYBWlfwFEyjPlyCk3YCD7q7hXre0upywsp/gdSdvaSOFvKPA5zPU+Sb6trsVqAIMgpyySGF8FOIFgG3yfdVMWUM3QgsA5S0WXmGXY8vvjmaEbhYNF6UKOyJz/z795eOo+elgLe2yaRKb8iGYTNIXPh+f+OL0sdtLFt38a/bRK1TWqSlfcPZDlDYuHtR9XIOWD3f1Oqg93067CB0FaKTPexMjFgGS02Sfh+f2Z+Ga8ePi81dy2PiR5rSnGboOEiUfNQSnQsB2Y6CRBx0mSCYZd3hshk+JJ8ZvYLOwAiBx6MeW5vEG3EvfSFnKjF3hd1Be+DrMIJuR+L5eZygZSsCUTJZRKCh0ONqKhnX2mU4OogsDCyFkcRcT4AySXzvysjltMAN5m1Z4VxhO9qC8Ss6d4KNgzepQp/WMQIiXIC4dZa/LHFn/wVTE3nLwuQucEDpBEhsPPkxpiT+0L+3T5hYBziDFMUWfCTo61sJRTfFOy8f7dyjwkNzsBb4ZXISvPZM0GVV3MYezKXCBYJ8g+VY35zsWHV/EzQdn+KxZGRudKiB78MRNoV0QW0x1AuEamzm2qif0X/HeiFjLxGxr/a3j+efnNLGPjVrpcZmguoPwNLsQiwu4m0x/iR0lgFJsbzByOzVGHENJRIJumzLPdBVYqBuPh77Mi5lbYwOtdnXNnRUA6MAc1pH3UNpTwcuHus3p3eP9NGgtNPFygVXTkWJiFFe4Ujwt5i4JiwUGlpJqc0bVt2BstWE/8jQwvhv+Tn8xM0XL4KRL0H7xRn4m5jGQIO02UqEEsiUuUhWJAIfKGAvj5W6g7sN1uWEbFnTdDWb5Ly88Fi7ZUiDrlVo9lu1ZvyLOcGRO9WkM5jCzqKVnMIXNi2ETnxwg1ZI11zP7GBnoi5Zlv1DHR80LWqHEpB0mYMnWvVGLbQ4WeC/W6ZPTKNHrXS27H4D1AC/X3LhTKQibvFMvt4VYNqt6Sqiy6+s2whkj+UnQvQKQNcNJwGhfC9G9UZqrxPgchewkqwU2y+CLX4ewsaeObE/uxmFI8pQ8UFQpFA2iOdsV88uBfVsCXvOIP/qPL1LLMK0fFHR+DLQd86SqHzgPfOJOW9q6UJ1o3axumBUugF7csVZNKJRQUbTl31mngFWcweHn687/8+NJ/SNJF4Rq+qd4ad0Mf+6ttQDh/B0FGsVITQKV+cw2DvOz0uOVFC+ecK+mW93pwY+ukK6z33/ZDaoL8PoLUBCYsqHCoApBfvi9bTpW63K2FgQLSzQUARP/C1fxiXB1nGQnZnGvk0FnT3w5MnhTBT41+nF3KVomQ697h9kQZ0CW10A5fTAc+Eq02qeaV51vCyMzJ3D0gGztPXsUFJKRqqGlQCGgrhaerL/XXy+0mDJhbuF35yLo0h39U7Z6WPDkqApQ/JXGXgEXI97Q/0O9sJ3KG0PUItxIydDSHmkOZH+yd/ksM6SPstlMZ7XUPKcNI43UGIR03qOJZ/p9NKKeui5RVtcx5wSgs9H+LrebsFWirBhFm4+59JgSTfrJSuXF7D2LT4Bahfjy0xTNWiTEiGIIHSuUqxmTIHN5Vi67MxkkVw2w4xnsDaXPbijNpGZajSQk76ydz7+2C+mgZziQwsT92a/tGCxn73iFJM4vFsYg3j7AGZHWzpKfed/REqXP58dmqsKn2HnkTs+CTDn/yFR+EXDhr4MTKjCmT4ALbyB6rVTecxICZFsBKqlgl6v2WTi5yJBs4cozZ4fc+b5PZvZ05iex4jR3B98ApcoswIMQwcQ5wm8DR02OiKMhhkbvfojqRroxsZV0wSiJbzxFpGw8hRnjZb2ek+R3ef+frkL2svMHTw8/4H6NeDO07Aefa2j3tygG9UWyXMk9rAbsOcub7dTA2ZmM0wlvKpS9+uB4mjUamyjGv4p/at5t8aTxGGbCUhyLiD8mJHcCVNYtgn6D9Ei4aRwCiTnNdTkwS+tI/BbxBwQiq//nZ3Vtp2Z1z4yIEJp3d9g+uD0ZBiYb/dmYAAAAA", "coffee": "data:image/webp;base64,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", "music": "data:image/webp;base64,UklGRpYTAABXRUJQVlA4WAoAAAAQAAAAWQAAdwAAQUxQSPIGAAABoL9t2/FGHtP9PMVMx7a1tsYza9u2bY3Wtm1rbNu2zd0ddpjnuX9Imn55vy8iJgC5FhUAqHHoRV1fem/wsGFDh3/zwks3nN6qCtLzBLFVBVC38z3fTluzh9ke2LlywrdPnVZXAFGJhSpQ8dxPF+xjumfLjHuW/XR5AwAqwYkCzbtN3EvSzdyZrbubGUlf8trxAmhgCjTrsZykmTNiNyO59ccOgEhAIqj6xArSzJlTNyN3/NAe0GAUOHMcacYA3citL9SCSBiKqq/upBsD9RQ57WJAQ1A0+ps0BuzGvW+Uh+YuD8dMpznDNrJXI+TlSnH0HBqDd+ewhtDcKI6ewxTjmOKYw6C5UDSZyRTjmeKkRpDoRCr9TWNcUxxaGxKVKJ6nMb7Gd6ESkeLsXe4xciu+ChqNoM4UGuNsXNwCGtFLNMbb+LlEojhkjcfNfefZ0Eg67qXHjMb+ZSGlE3lyvzPu7nsvhJZK0WY740djzwJIaSTvGxrj7/z/BGgpFMdvdU8AGl+ClELwMp2J4HNqQrISNFxKSwTn/vOhWSmuMWdSnFMKwde0ZKD7myrZqNaYkxjGTQdDsxDcY86EdB44PwuRwgc3MTFofCELxUOkM0G+h2RSdPzPjUnStxCSJlI0iMZEmVM9k+KS/e7JsrwpFICgTD8ak9RZ3F7SFMf+T0+Yve2R6T46k9X5WTkRQPAlLWHo7AaBoOLYJNraDhBUn5s8NH4pULRcnUS+qAkUJ26jJ45z7+UQ1JpHSxw6X4SgRkL1hKDsIE+kEYDiMXoSDU1rucotgUYAELzEVAJ9D0DRbDEPJE83ABBcuoUJ69x3eRoEbfuYe7KsPSIDBIXPulmCGAcXZUIe8n8g3RPD+QRKFlTpsoL0hHDfdGgWEKDZzXPoyZDidypZQATotJWeBAe45FBkBWgenjLz2Llx8wUQlFK04BumPFZuKXJEeyhKLajVk+axMHOnG8l9X1aHIkJFzT9Ji4Ez864J752dD0WkivLdd9AsMDdOXU6yuP8pFQAIIhbgtHGkWUhu7Fun+SWXXdGhCBAVRC6CGs8sYcCeIv+sh8wqyK0CjbssDcWN/K9LEVRUVQU5FwVq/UgPgtz6TWtAEKoIytw4Pwxb9kZrQAShKtCmJ4N0ru0AqCJUEdR4+T/SQyD3j7imACphSB5w2jjSnKHad4cDGoAo0Oi97TRnsEaufbAImitRoOINs0ljyG7kb82gEp2IClDx+jGkOQN355yzgTyJRFQBoMb1Y0gaY2jc9moNQCNQAKh77nuzSRrjaeToS/OgUioUdnzg+0X7SRpj68YDPx0NqGSn1wzcSZJmzjgbufbhmoBqSYrz9pBm5oy7GznjvpoAVEp4jvudyehOTn/0YACS6aw9THkykObkuq/PLYIAgOQ9T9IsGUhz8kDPJpA0FN46zUlPCNLN2bM8BBlrXP7xbJo7SXfzmJGpA8vrZhIFcPBSkmZMQLcDHFSUCRBVdB74H0na+mGr6LFxMyM58QQIshSUOeryHt2vO+/Qgk9osUm3+S/XhyBrRcmxcfP/hnzU7YJ6gKCUohnz5P24kOyRDwAqiFhxNz0WqW0Ln64GVRVErrjMGEPj90c1AAQ5VRz1Lz045+5OgApyK6g6zS048xnVNQ85F3zM8JxPQ5B7Racd7oGZr2oBDUBQ0JMWGp+HIERF52L3oIyT60gYInkfMhWSsfgsKMIUVBnMVDju3h0qgUBx+BxaKEa+lC+CnIuKiACKNiuZCsO4/4U8CKIXFVERRUYRzcNxcxiiG7feKBBELSIosXLTRnVqVETGQ4ftz52RMy4GBBGrAGjQuMFNrz7Wpcvg5bOnzR31zns9jmxarfahn9NzxW2f1IMKohUBDml0xMilc3Yw+00rpi6dsJS5TvXrACiib9VtyYIlJGnuVrIzROMvZSGCyA97cRVJupkzezcz85w9iHzksGsxzcwYS+Ozorl4JWXOuBp/EpEc9DCzGE0tD5HoLpxD0mPi3H1HBUGeRFWt46BNRvNYkCye/GEt5LD2Vf/sIt3M40By6F1NCyQaEWjN037cQpJuZu5huRn5TWNIJIAAKGz9Vr+V25nRzD0ckmb7XqgRFSAKoGKzDnd/MmLxFifJlLl7KHS3jxUSESAqSC+qf8ItH4zYaEx3y+wleXoENC++EBoZAFFVQXqNI+/5ZeaObXtYsrub05nRzczdPIObGZni15BcZBRRVQBo3PrEDt2//Lb/0CmzV//PEnf9/9+WTSzZ3Z3pKe7pEkBGURFkzq9Qo26T1rfefPPb33V95cUrjjn62NZ3/v7PqJWrlhUzfeuoL3pce84VbcsjYFFVEUGWhdBCZMzXCoccdfCFT3w0cNhbnSshh1ZQOCB+DAAAUDQAnQEqWgB4AD5hJo9FJCIhGPr1tEAGBLYAX5sAq08w/2HmlVh/E/j7jazYWOfVF+m/YF58HmP/aD1gv9N6sf7j6gH9V/2/WV+iz+qvp3ex3/aP+16VXUAcBv+F/6q+Tv+A+pL138sHxWZHTfwI8AL2HwKGV+/91aL1TjT/KvYA/mv9k/5nqQ/9f3M+578//0P/r9wb+Rf1T/ldjj9oPY7/W9rpAKtUnytkUD1stp8oqiFeWBCmcvxfTbAP6XU7pciIX35kIN5/53mIcPKzUrvzyUtLP7n8AFY1jR8T3RQ2/fSuqjBxzBEJwv4xFrMrtQYWfzI4uI++ZWUhBLrvSIwxLnL+iHWj9sEiByrc9GpBa6/lgv9ovn79gLVoX3ShaTSIdtTmW93SJWTWWwFdCDJf91HJcreeaJnnMKaPjoEwqmiJ1kv6Y9Pu77g1kiX/5B8iEabgGZ3HFj2+FlnTeXxG/1hU2Ez8Exv4YhEQbfHEgtFOXmgdMfKIuUbybcpkHmoIMYhUhUdsmxm9Zn+yxOEO1oxfxrUUq++YgtKEQuecvxFZIJvykHpUAAD+/DCxf9NaQ+nP2UlKQYLghs2rzovV2XU6vb5MvSWagbRVO7gVxjIQQ5jmZ854oBIphmNSYE0BAX/DYRCCV5DJrfOQ3eR5xZfE3X0rgooWbRc7/Xk4AHxS19BdFkre1g8G4Vd1Zb3CdS2hCplezs71AvMsLtmX4IC9swcQ4b0cryXD69YloVvsFUneTsaMCY549QHkEaoy8bddnpeUQfCQfvWFZo024Ol+/knm+J99HonK15NxeRkCvYIEALUZzp3ypGj0tWY2FXXczRG53tUdJwaQ09IeGTE+9YmianrnbJBmUO+HpM8i5lw7XaE6z0ExxUa8k+SQ8c4bu8WFCl1uDaqloLPLEdJ7gZiFy8ENLy8p2dyNvFcRH/efLSVexIy8fYh86+KR9BZsg092U5PyAU2lxqF+RrkTpp4ILq7UIQ/onEDtYurPrJPF8WjyKy7Qt63umJ3tst2FZgQXcY7nlW1KyuwvyuW8ieYuuyt2NnfKs+8lCmF/S6x6gGQRqcM3RhYTfc19trgv0gEKi19RJs/ePXrDXvGrPI/QtH2a3/TVmZv5hIxS3RpqQ0bdEgkpA/v/Sw0Qoc2KimQY37IqMuEhMH4AC/cppGkn37lOreu7na7yG/VYn+eJwdGKR21QjwOiN4nMw/8NK7YvuhVS51d1zFDB38Zi1Dx8HZDdAfDmKC/Sjabicwgv98BofaYDm52LR4FGwrQEkGWiKtlluDnxjE3u7TPhRJYmu0dcNgDeDi/HZU31HGzrehjerdZ3/Ey2hixGyhbcaOZI7Porei1lb6ksks4Z1CAem0ZcsVpM+s9T8hHYNHeMuK0rb9eSNb/kIaFu51RBhKVxpvtFoNiJNcI826Nj8GGnqz3aWw4XlQdw5dCdvunOf6zurAFkPqvO6+Gse3Z1vF8xS/7dLa9A5GfsMlyhRKFm/nmv+5w3ThkeLuqKX9R1Zmq3uhCyT4wbE1zg6p+QUMKgtUKVq8wmyzKV4tRKgohWDWXz/5ddKTs2QHoIoUZfdiZBy+UPjIX5NYZ2ohWlMrQL9bW6bVzD8oGpDxO7kDD0Muah+AWdMb9/RhXQ1K2MYEae5da6wCuBTm+YFedu/0u3XoNj1oDj2SIH4X8Xp3xJq8G7sGszwtomyqirhttwXG00AILmKdVl8x6bDvZAViRTLTWN+hMfoP1ud3/tdjqPBQmzsG/5IjMud5kOaSvBIjNkd2ZjZEp3+/fx4kS0Qp30J7vu7S2/MVJcrJdkSVzwv/pm/UMsEjIbb8D8oW9DTm6LoNWnrb+TRG/lrKq4HCTZlscv4JzIPNkwo1ptUW0v5+Cc9sYRnr2cbhNuKcnYiOsBU3tOK+584xJH7u8aJ2SdApRQbtcMnJaxXlaBk/Ozw4P+p15bSZnA/ueBH3EpE+5DhuI/KNh2q1p9vpj1QvczPxxmNMVvlYUk78+QwyYGYAiX4hD/x0EThFTsWmTodZf/wWVC7QbovhWPdinp/nTKRW8wk0d/gnrFOGUqySrEssxcstDfoX6eJLn/ONukuD2ZIMlidN3VlTZUYHkyqzyjzTJtw08OYK+Ynmk4NCeqpepT8UAIPoBj19wijgMMofQcgKg9Cl+YdN+0iFQr2CBorJCLnjNQr6elFdzbJH1ItpTBTfDxj5fOGVRbvkMz9q/Qx9U3MF98XKs+6sl56LiBL5BnZ19CgSG7rNa8zi9iVAu77ylGmw4iGAcmOJdr43kwBfPKwaI3qPt93AgOG0JpdiEDs6Oy2460FsNyhCIEyHQ8Yo/YePNFpNUuS2LQ7rIwbipew0KjzIfqrcu8gMHfRTLPoS5ZLnaClvJaj98N3kHIxvXabeen3xEfhw7uZyTWchjdyNZh3MD+XbbS0n6X9LO1TgFhpzI6u8CP08/jCk889nAKIstq3/3NZ7J/LmPQhN14burc+ix56LjbOwmqDQgbYksFsndaplAgTN/x2HY7LF6Rn7DsO2y1++oqV/hxar4EVbsEwRgVXTlrR+RG7tlBil30FsYw1SIHVG9MAZBThK8qmYG2a9ehNazPdnTgHRK+0I2YEo+gZa2/LZ2be+lr3t9To54/o2Z8gv623XKnBteqrPD1dqDGHIvlx8QlQpDa/Nxc41BIm5Xnx5ravxbxw6VvGI7W3zOG5hqjy5mV31S31zc76vN5Dt/QZPzI6nofertA+f97QFUgjG1vcwXAB22obf65JALNzix3rXc/v3G90rqt2eosYWF2NFMuinZQl4/1YWl7aA3+748t+jY26yUSmGxdH0bH5QpXhuIB6Hbnlc8okcTNmqwP2mynObvzPiW9UrQrWtW2KwwTChAIO1Ni6FpQ78g1as+1OZOz1Wd46rv2k5VbpRi7s+rbDvq3vmtPcwF14taL/zEX//yNr//JEf//ySbsR65p9eIwzk4vwmzHY5bPj0c+P/5J5Wcx5vXgomgWd/r6POpJxIqTl5XLXqYHD0Pydv0g7M9PanRb88eWg4CRGNsVrf3I2/lnT/Rg6Tx7zTuA0teOBVSykFc4zsYMIgGO3NFnqv9Ao1mhV4aWcA531NbAdp7Zx9Q05tXMAnx+AdfC4LEtFgmmm1GU/SVorJ7muFinFH+kTAxO2KZGyH7abHc7fjCZuD3HaHe7OZGF49DoAZfeSimQ1nPrmUImMG81GCpoJEEChNoli8sVnSugMNHI8IULPSE5H18rQ4mFwakoXc9Y/QdC/WaS8PN4Jxv21SDxh4sXhtFMNu/0oYbiw/mUJXpriQbRwBhji01IhAroV9NDZfHzyQanzbZMoKwX6lmqcXDBh0MdRPg+5U7TrVk9uyT/4lcrhr8ms81KrG+80TT39QfMxTZ8vdL9hT2T3r9pnF2L5FbXgK/Ts/G5Lv+OT3vls0qi+NoLHYt03ljaZQiMaBHpQytWnzg2Pri64S2wmWsp46hded/7aLan9FiG1QKvBfiIPuEaYilTTwALxyI2p3wH+7YYaX+hh3sYWKPoKi1hZcaRI38Cp3c/hQRDPlvAWPDHAi17Hg8dg8JZ2dehdfatfqH7aHInYw13LNQ5dQi73VuiqLApvwN1+6Q+T7VsA2T4ftG0XfF5fjdM/qkjmlsNp2g0ivJM0IqfIIZsyUT41uLsFu1tpDxSoq/AOmXBDM6Ou8Lw9sbE+NpHEdw+5A6wk+oDfKwCBzaQRhtI7tly566cGOyDRI9RTEIwIDFA1zV8AhMIytQQLYLPy2O3HAl72ulZtKNshKL3DTLfiaC+Po+rWIkBq8smAac21NXevVoa9ffhpxtf/n4dI8BEBXsoj9VZaKwP1qjwA4Cfc2XIJDz4yX/I8FoucbqSKZFHjDDyuixp3YtMYGJ13DHjeCwKXOZaz8GZg8u0hdbbk03w9q0itHe+kScoRaiktnr1tXOYKa0Jkw6luQ/rqCxFAZGjGMreG/vv3jrQ5WVS2Nu6oYQcfrEA3gVEjUG2v5Up0dod1mDFK+hPnGHBTi0dnEm01At+nyNfNFgYrHDFAeuUcdqGIZ7LQ+JpXCc6thuJUdQjvGlixt2rBGvs54H15TSs2/gEif5SJlzKENf+Vzfew+O6dPnZaAjy1EJ1fcqVgnRNvTwidI1T6rmObp4Fn2cgvT8fS25lZjoLAyasA/Me4cUhPHYzK9ZBzzqc2b6ppOqsqsPq/XStop00jCvyYBISs9fGenKzmutykbEACUHAAAAA", "bye": "data:image/webp;base64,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", "jump": "data:image/webp;base64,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", "clap": "data:image/webp;base64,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"};
/* v65 12/25 LUX "넣어 줘", "조타 조타 휴가 달력": 빈 화면엔 오리와 한 줄 안내 (시안 empty-leave-sian.png, 3D 컷만) */
/* v68 12/26 LUX "주말, 공휴일은 모두출근하지 않아" + 주말·공휴일 오리 시트 2장: 주말은 4종 돌아가며, 공휴일은 그날 그림. 선거일·회사 휴무일은 주말 그림 */
const HDK = ['신정', '설날', '3·1절', '어린이날', '부처님오신날', '현충일', '제헌절', '광복절', '추석', '개천절', '한글날', '성탄절']; /* holiday-ducks.webp 8칸×2줄: 0~3 주말(해먹·퍼즐·피크닉·음악), 4~ 공휴일 이 순서 */
const jamoLast = w => { const m = String(w || '').match(/[가-힣]/g); if (!m) return -1; return (m[m.length - 1].charCodeAt(0) - 0xAC00) % 28; };
const josaGa = w => jamoLast(w) === 0 ? '가' : '이', josaUl = w => jamoLast(w) === 0 ? '를' : '을'; /* v72 받침 없으면 가·를 */
const DONE_RX = /→ 완료|완료됐어요|완료로 옮겼어요/; /* v72 완료 알림 알아보기 (예전 문구 포함) */
const josaIe = w => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 === 0 ? '예요' : '이에요'; };
/* v68 12/26 LUX "주말은 4개가 2주마다 랜덤으로 돌아가면서": 2주(월요일 기준)마다 하나, 4번 돌 때마다 순서를 섞어요. 모든 사람에게 같은 그림 */
const wkPerm = cyc => { let x = ((cyc + 7) * 2654435761) >>> 0; const r = () => { x = (x ^ (x << 13)) >>> 0; x = (x ^ (x >>> 17)) >>> 0; x = (x ^ (x << 5)) >>> 0; return x / 4294967296; };
  const o = [0, 1, 2, 3]; r(); for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const wkDk = d => { const n = Math.floor((pd(d).getTime() - Date.UTC(2026, 0, 5)) / (14 * 864e5)), cyc = Math.floor(n / 4), pos = ((n % 4) + 4) % 4, o = wkPerm(cyc);
  if (o[0] === wkPerm(cyc - 1)[3]) [o[0], o[1]] = [o[1], o[0]]; /* 바뀌는 때에 같은 그림이 4주 이어지지 않게 */ return o[pos]; };
const offDay = d => { if (isWork(d)) return null; let hn = (HOL()[d] || '').trim(); const sub = hn.match(/^대체공휴일\((.+)\)$/); if (sub) hn = sub[1] + ' 대체공휴일';
  const hi = HDK.findIndex(k => hn.includes(k)), wk = [0, 6].includes(pd(d).getDay());
  return { i: hi >= 0 ? 4 + hi : wkDk(d), t: hn ? `오늘은 ${hn}${josaIe(hn)}` : wk ? '오늘은 주말이에요' : '오늘은 공휴일이에요' }; };
const offEmpty = d => { const o = offDay(d); if (!o) return emptyDk('clap', '오늘은 모두 출근해요'); return `<div class="emptyd"><span class="emd hdk" style="background-position:${(o.i % 8) * 100 / 7}% ${o.i >= 8 ? 100 : 0}%" aria-hidden="true"></span><b>${esc(o.t)}</b></div>`; };
/* v72 12/27 LUX "커피 모드 | 팥 모드 | 랜덤 모드 3가지로", "이대로 넣어줘": 업무를 모두 끝냈을 때 그림. 커피 16컷·팥 16컷·랜덤 32컷 중 무작위(그림 한 장 done-ducks.webp, 8칸×4줄) */
const DONE_C = ['덕분에 따뜻한 커피 한 잔 하고 쉬어 가요', '덕분에 아이스 아메리카노 마시며 쉬어 가요', '덕분에 테이크아웃 커피 들고 쉬어 가요', '덕분에 라떼 한 잔 하고 쉬어 가요', '덕분에 커피 한 잔 들고 잠깐 쉬어 가요', '덕분에 레몬에이드 마시며 쉬어 가요', '덕분에 푹신하게 기대어 쉬어 가요', '덕분에 시원한 아이스커피 마시며 쉬어 가요', '덕분에 웃으며 커피 한 잔 하고 쉬어 가요', '덕분에 달콤한 크림 라떼 마시며 쉬어 가요', '덕분에 따뜻하게 쉬어 가요', '덕분에 느긋하게 아이스커피 마시며 쉬어 가요', '덕분에 커피 한 잔 저으며 쉬어 가요', '덕분에 포근하게 커피 한 잔 하고 쉬어 가요', '덕분에 아이스커피 한 잔 하고 쉬어 가요', '덕분에 커피 향 맡으며 쉬어 가요'];
const DONE_P = ['덕분에 팥죽 한 그릇 먹고 쉬어 가요', '덕분에 붕어빵 하나 먹고 쉬어 가요', '덕분에 단팥빵 하나 먹고 쉬어 가요', '덕분에 팥빙수 한 그릇 먹고 쉬어 가요', '덕분에 시루떡 한 조각 먹고 쉬어 가요', '덕분에 양갱 하나 먹고 쉬어 가요', '덕분에 호두과자 하나 먹고 쉬어 가요', '덕분에 팥칼국수 한 그릇 먹고 쉬어 가요', '덕분에 찹쌀떡 하나 먹고 쉬어 가요', '덕분에 팥전병 하나 먹고 쉬어 가요', '덕분에 호떡 하나 먹고 쉬어 가요', '덕분에 경단 한 꼬치 먹고 쉬어 가요', '덕분에 국화빵 하나 먹고 쉬어 가요', '덕분에 앙금빵 하나 먹고 쉬어 가요', '덕분에 찐빵 하나 먹고 쉬어 가요', '덕분에 팥라떼 한 잔 마시고 쉬어 가요'];
const doneMode = () => { const v = prefRaw('doneMode'); return v === 'pat' || v === 'mix' ? v : 'coffee'; };
const doneEmpty = () => { const md = doneMode(), roll = S.doneRoll || 0, M0 = S.doneMemo;
  if (!M0 || M0.md !== md || M0.roll !== roll) { const n = md === 'mix' ? 32 : 16, off = md === 'pat' ? 16 : 0; S.doneMemo = { md, roll, i: off + Math.floor(Math.random() * n) }; }
  const i = S.doneMemo.i, line = i < 16 ? DONE_C[i] : DONE_P[i - 16];
  return `<div class="emptyd emdone"><span class="emd"><i class="dduck" style="background-position:${(i % 8) * 100 / 7}% ${Math.floor(i / 8) * 100 / 3}%" aria-hidden="true"></i></span><b>지금 맡은 업무를 모두 끝냈어요</b><span>${line}</span></div>`; };
const doneSeg = () => { const md = doneMode(); return `<div class="dseg" role="group" aria-label="업무를 모두 끝냈을 때 그림">${[['coffee', '커피 모드', 0], ['pat', '팥 모드', 17], ['mix', '랜덤 모드', 7]].map(([k, n, i]) => `<button type="button" class="dsb${md === k ? ' on' : ''}" data-donem="${k}" aria-pressed="${md === k}"><i class="dduck s" style="background-position:${(i % 8) * 100 / 7}% ${Math.floor(i / 8) * 100 / 3}%" aria-hidden="true"></i>${n}</button>`).join('')}</div>`; };
const emptyDk = (dk, t1, t2 = '', btn = '') => `<div class="emptyd"><span class="emd"><img src="${DUCK[dk]}" alt=""></span><b>${t1}</b>${t2 ? `<span>${t2}</span>` : ''}${btn}</div>`;
/* 12/25 LUX "여름휴가는 7-8월에 1주씩 돌아가며 노출, 연차휴가내외향인8종은 그외 2주간격 랜덤으로 노출", "사이즈 맞춰서 넣어줘":
   '오늘 휴가' 오리 16컷(leave-ducks.webp, 8칸 × 2줄, 칸마다 같은 높이·가운데 정렬). 윗줄 여름 8종, 아랫줄 연차 8종 */
const LV_NM = [['튜브', '서핑', '스노클', '하와이안', '여행 가방', '물총', '모래성', '목욕'], ['침대', '소파', '빈백 독서', '게임', '응원봉', '풍선', '노래방', '자전거']];
/* 12/25 LUX "관리자는 상황에 따라 노출되는 휴가 이미지 선택 할수 있게", "특정 선택한 경우 1주일 단위로 노출", "그후에는 랜덤으로", "휴가 이미지 추가 기능도": 팀 설정 > 휴가 이미지 (관리자만) */
const lvCfg = () => { const c = (setting().features || {}).leaveImg || {}; return { mode: c.mode === 'pick' ? 'pick' : 'auto', picks: Array.isArray(c.picks) ? c.picks : [], start: c.start || '', ups: Array.isArray(c.ups) ? c.ups : [] }; };
const dayN = d => Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5), wkN = d => Math.floor((dayN(d) + 3) / 7); // 월요일에 바뀌는 주 번호
function lvPickAt(td, c) { c = c || lvCfg(); const ok = id => /^[sr][0-7]$/.test(id) || c.ups.some(u => 'u:' + u.id === id);
  if (c.mode === 'pick' && c.start && c.picks.length) { const i = wkN(td) - wkN(c.start); if (i >= 0 && i < c.picks.length && ok(c.picks[i])) return { id: c.picks[i], pick: i + 1 }; }
  const m = +td.slice(5, 7), sum = m === 7 || m === 8, k = sum ? 's' : 'r', pool = [...[0, 1, 2, 3, 4, 5, 6, 7].map(i => k + i), ...c.ups.filter(u => u.set === k).map(u => 'u:' + u.id)];
  if (sum) return { id: pool[wkN(td) % pool.length] };
  let h = (Math.floor((dayN(td) + 3) / 14) * 2654435761) >>> 0; h ^= h >>> 15; return { id: pool[h % pool.length] }; }
const lvUpUrl = u => u ? (BE.kind === 'sb' ? BE.sb.storage.from('leave-ducks').getPublicUrl(u.path).data.publicUrl : ((S.demoImg || {})['lv:' + u.path] || '')) : '';
const lvName = (id, c) => { if (/^[sr][0-7]$/.test(id)) return (id[0] === 's' ? '여름 · ' : '연차 · ') + LV_NM[id[0] === 's' ? 0 : 1][+id[1]]; const u = (c || lvCfg()).ups.find(x => 'u:' + x.id === id); return u ? (u.set === 's' ? '여름 · ' : '연차 · ') + '올린 그림' : ''; };
function lvDuckEl(id, c) { if (/^[sr][0-7]$/.test(id)) return `<span class="lvdk" style="background-position:${(+id[1] / 7 * 100).toFixed(3)}% ${id[0] === 's' ? 0 : 100}%" aria-hidden="true"></span>`;
  const u = (c || lvCfg()).ups.find(x => 'u:' + x.id === id); return u ? `<img class="lvdk lvdku" src="${esc(lvUpUrl(u))}" alt="">` : '<span class="lvdk" aria-hidden="true"></span>'; }
const lvDuck = () => lvDuckEl(lvPickAt(today()).id);
/* v65 12/24 LUX "둘 다 쓸래": 알림 창 A안(오른쪽 아래 잠깐 뜨는 오리 카드) + B안(종 아이콘 알림 목록). 시안 notify-sian.png */
function duckOf(a) {
  const x = String(a.text || ''), k = a.kind;
  if (k === 'assign') return /더는 맡지/.test(x) ? ['idea', '담당 변경', 'pu'] : ['carry', '새 업무', 'pu'];
  if (k === 'stage') return DONE_RX.test(x) ? ['thumb', '완료', 'gr'] : ['idea', '단계', 'pu'];
  if (k === 'confirm') return ['thumb', '컨펌', 'gr'];
  if (k === 'review') return ['draw', '시안', 'am'];
  if (k === 'fix') return ['memo', '수정 요청', 'am'];
  if (k === 'comment') return ['memo', '댓글', 'bl'];
  if (k === 'mention') return ['memo', '멘션', 'bl'];
  if (k === 'chat') return ['memo', '채팅', 'bl'];
  if (k === 'ask') return ['think', '확인 요청', 'or'];
  if (k === 'nudge') return ['fight', '컨펌 대기', 'or'];
  if (k === 'request') return /반려/.test(x) ? ['think', '요청', 'pu'] : ['bye', '요청', 'pu'];
  if (k === 'ngdone') return ['party', '놀금', 'pk'];
  if (k === 'leave') return /반려|취소/.test(x) ? ['think', '휴가', 'pk'] : /승인/.test(x) ? ['hifive', '휴가', 'pk'] : ['jump', '휴가', 'pk'];
  if (k === 'notice' || k === 'minutes') return ['idea', '공지', 'pu'];
  return ['idea', '알림', 'pu'];
}
const actSplit = a => { const x = String(a.text || ''), i = x.indexOf(' · '); return i > 0 ? [x.slice(0, i), x.slice(i + 3)] : [x, '']; };
const dtOn = () => { try { return localStorage.getItem('dtoast') !== '0'; } catch (_) { return true; } };
function dtShow(list) {
  if (!dtOn() || !list.length) return;
  let box = document.getElementById('dtoasts');
  if (!box) { box = document.createElement('div'); box.id = 'dtoasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
  list.slice(-3).forEach(a => {
    const [dk, chip, tone] = duckOf(a), [t1, t2] = actSplit(a), el = document.createElement('div');
    el.className = 'dtst'; el.dataset.aid = a.id;
    el.innerHTML = `<span class="dtdk t-${tone}"><img src="${DUCK[dk]}" alt=""></span><span class="dtx"><span class="dtc t-${tone}">${esc(chip)}</span><b>${esc(t1)}</b>${t2 ? `<span class="dts">${esc(t2)}</span>` : ''}<button type="button" class="dtgo" data-seen="${a.id}" ${goOf(a)}>보기</button></span><button type="button" class="dtx2" aria-label="닫기">${ic('x')}</button>`;
    box.appendChild(el);
    while (box.children.length > 3) box.firstChild.remove();
    const out = () => { el.classList.add('out'); setTimeout(() => el.remove(), 250); };
    let tm = setTimeout(out, 7000);
    el.addEventListener('mouseenter', () => clearTimeout(tm)); el.addEventListener('mouseleave', () => { tm = setTimeout(out, 3000); });
    el.querySelector('.dtx2').addEventListener('click', e => { e.stopPropagation(); out(); });
    el.querySelector('.dtgo').addEventListener('click', () => setTimeout(out, 0));
  });
}
function bellBtn() {
  const all = inbox(), n = all.filter(a => a.new).length, f = S.bellNew ? all.filter(a => a.new) : all;
  const row = a => { const [dk, , tone] = duckOf(a), [t1, t2] = actSplit(a); return `<button type="button" class="blr${a.new ? ' new' : ''}" data-seen="${a.id}" ${goOf(a)}><span class="blav t-${tone}"><img src="${DUCK[dk]}" alt=""></span><span class="blt"><b>${esc(t1)}</b>${t2 ? `<span>${esc(t2)}</span>` : ''}</span><span class="blw">${when(a.created_at)}</span>${a.new ? '<i class="bldot"></i>' : ''}</button>`; };
  const today = new Date().toDateString(), td = f.filter(a => new Date(a.created_at).toDateString() === today), old = f.filter(a => new Date(a.created_at).toDateString() !== today);
  const panel = S.bellOpen ? `<div class="bellm" role="dialog" aria-label="알림"><div class="blh"><b>알림</b><span class="bltab"><button type="button" data-bellf="0" aria-pressed="${!S.bellNew}">전체</button><button type="button" data-bellf="1" aria-pressed="${!!S.bellNew}">안 읽음 ${n}</button></span>${n ? '<button type="button" class="blall" data-bellall="1">모두 읽음</button>' : ''}</div>
    <div class="bll">${f.length ? `${td.length ? `<div class="blg">오늘</div>${td.slice(0, 20).map(row).join('')}` : ''}${old.length ? `<div class="blg">지난 알림</div>${old.slice(0, Math.max(0, 20 - td.length)).map(row).join('')}` : ''}` : `<div class="blemp"><img src="${DUCK.music}" alt=""><b>${S.bellNew ? '안 읽은 알림이 없어요' : '새 알림이 없어요'}</b><span>새 소식이 오면 여기에서 알려 드릴게요</span></div>`}</div>
    <div class="blf"><button type="button" data-bellgo="1">알림함 전체 보기</button><label class="bltg"><input type="checkbox" data-dtoff="1"${dtOn() ? ' checked' : ''}><span>알림 카드 띄우기</span></label></div></div>` : '';
  return `<span class="bellw" id="bellw"><button type="button" class="btn s bellb" data-belltog="1" aria-expanded="${!!S.bellOpen}" aria-label="알림 ${n}건">${ic('bell')}${n ? `<i class="bellc">${n > 99 ? '99+' : n}</i>` : ''}</button>${panel}</span>`;
}
const bellPaint = () => { const el = document.getElementById('bellw'); if (el) el.outerHTML = bellBtn(); };
document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return;
  if (S.bellOpen && !t.closest('.bellw')) { S.bellOpen = false; bellPaint(); return; }
  const b = t.closest('[data-belltog],[data-bellf],[data-bellall],[data-bellgo],[data-dtoff]');
  if (!b) { if (S.bellOpen && t.closest('.bellm [data-seen]')) S.bellOpen = false; return; }
  const d = b.dataset;
  if (d.dtoff) { try { localStorage.setItem('dtoast', b.checked ? '1' : '0'); } catch (_) {} return toast(b.checked ? '새 알림이 오면 오른쪽 아래에 카드로 보여 드려요' : '알림 카드를 끄고, 종 아이콘 목록에만 모아 둘게요'); }
  e.preventDefault(); e.stopPropagation();
  if (d.belltog) { S.bellOpen = !S.bellOpen; S.onOpen = false; return bellPaint(); }
  if (d.bellf != null) { S.bellNew = d.bellf === '1'; return bellPaint(); }
  if (d.bellall) { const at = new Date().toISOString(); return BE.upsMany('activity_seen', inbox().filter(x => x.new).map(x => ({ activity_id: x.id, user_id: S.me, seen_at: at })), ['activity_id', 'user_id']).then(() => bellPaint()); }
  if (d.bellgo) { S.bellOpen = false; return go('inbox'); }
}, true);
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
function dotVisit(k) { if (k === 'msg' || k === 'chats') return; /* 12/27 대화방 읽음은 markRead가 서버에 남겨요 */ if (!DOTK[k] || !dotOn(k)) return; dotSeen()[k] = new Date().toISOString(); try { localStorage.setItem('dots', JSON.stringify(S.dotSeen)); } catch (_) {} }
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
  const myPer = `<div class="myper" role="group" aria-label="기간">${perB.map(([k, n]) => `<button type="button" data-myper="${k}" aria-pressed="${x.per === k}">${n}</button>`).join('')}</div>`;
  const care = `<div class="panel mycare"><div class="mch"><span class="mci ${x.care.length ? 'w' : 'ok'}">${ic(x.care.length ? 'flag' : 'check')}</span><h2>${x.care.length ? `오늘 챙길 일 ${x.care.length}건` : '오늘 챙길 일이 없어요'}</h2><span class="m">${x.care.length ? '지연·오늘 마감·이슈·마감 임박(3일 안)을 먼저 챙겨 주세요.' : '지연·오늘 마감·이슈·마감 임박 업무가 없어요.'}</span>${myPer /* v72 12/26 LUX "이번주 이번달 전체 위로 올려주고" */}</div>
    ${chips.length ? `<div class="mcc">${chips.map(([n, c, t]) => `<span class="mcchip ${t}">${n} ${c}건</span>`).join('')}</div>` : ''}
    <div class="mcs"><span>전체 <b>${x.pl.length}건</b></span><span>진행 중 <b class="wt">${x.pl.filter(t => OPEN(t.stage)).length}건</b></span><span>완료 <b class="okt">${x.done.length}건</b></span><span>완료율 (${perN}) <b>${rate}%</b> <small>${x.done.length}/${x.pl.length}건</small></span></div></div>`;
  const q = S.brq, ans = q ? brAnswer(x, b, q) : '';
  /* v72 12/26 LUX "업무 브리핑 접었다 폈다 할수 있게": 머리 줄 눌러 접기, 접은 상태는 이 컴퓨터에 기억 */
  const brief = `<details class="panel mybr cardx" data-card="mybr"${(S.cards.mybr ?? true) ? ' open' : ''}><summary class="mbh"><span class="mbi">${ic('list')}</span><div><h2>업무 브리핑 <span class="mbt">내 업무 맞춤</span></h2><p class="note">${fmtW(td)} · ${esc(me.name)}님 · 보드 데이터로 바로 계산해요</p></div></summary>
    <ul class="mbl"><li>먼저 챙길 일: ${x.care.slice(0, 2).map(t => `<button class="lnk" data-open="${t.id}">${esc(t.title)}${clip(t)}</button> <span class="dtag${t.due && t.due < td ? ' late' : ''}">${dTag(t)}</span>`).join(', ') || '없어요'}</li>
    <li>미완료 하위업무 ${x.subs.length}개${x.subs.length ? `: ${esc(x.subs.slice(0, 2).join(', '))}${x.subs.length > 2 ? ` 외 ${x.subs.length - 2}개` : ''}` : ''}</li>
    <li>내 연차: 잔여 ${num1(b.aLeft)}일 / 총 ${num1(b.total)}일 · 사용 ${num1(b.aUsed)}일</li>
    <li>이번 주 완료 ${x.wDone.length}건 (${fmt(x.mon)}~${fmt(x.wEnd)})</li></ul>
    <div class="mba"><button type="button" class="btn s so" data-myf="soon" aria-pressed="${S.myF === 'soon'}">마감 임박 바로 보기</button><button type="button" class="btn s so" data-myf="late" aria-pressed="${S.myF === 'late'}">지연·이슈만 보기</button><button type="button" class="btn s so" data-a="brcopy">브리핑 문구 복사</button></div>
    <div class="mbq">${[['today', '오늘 마감?'], ['late', '지연·보류 건?'], ['subs', '남은 하위업무?'], ['leave', '내 연차?']].map(([k, n]) => `<button type="button" data-brq="${k}" aria-pressed="${q === k}">${n}</button>`).join('')}</div>
    ${ans ? `<p class="mbans" role="status">${ans}</p>` : ''}</details>`;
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
  const nw = ib.filter(a => a.new), clear = h >= 18 && !g.오늘.length && !g.지연.length; /* v72 12/26 LUX "이대로 넣어줘": 저녁에 할 일·지연이 모두 0건이면 덕분에 인사 */
  return `<p class="lede">${clear ? `${esc(M(S.me).name)}님 덕분에 오늘도 잘 마무리했어요.` : `${hi}, ${esc(M(S.me).name)}님. 오늘 할 일 ${g.오늘.length}건${g.지연.length ? `, 지연 ${g.지연.length}건` : ''}이 있어요.`}</p>
  ${nw.length ? `<div class="panel mini"><div class="ph"><h2>새 알림</h2><span class="m">업무·휴가 알림 ${nw.length}건 중 2건 · 확인하면 다음 알림이 보여요</span>${nw.length > 2 ? `<button class="btn gh a" data-go="inbox">전체 ${nw.length}건</button>` : ''}</div><div class="inbl">${nw.slice(0, 2).map(a => inbItem(a)).join('')}</div></div>` : ''}
  <div class="grid gside"><div>${myTop()}
  ${S.myF ? `<div class="myfbar"><span>${S.myF === 'soon' ? '마감 임박(3일 안)과 오늘 마감' : '지연·이슈'} 업무만 보고 있어요</span><button type="button" class="btn s gh" data-myf="">전체 보기</button></div>` : ''}${Object.entries(g).map(([k, l]) => l.length ? `<div class="grp ${col[k] || ''}">${k} <span>${l.length}</span></div>${l.sort((a, b) => PR[a.pri] - PR[b.pri] || String(a.due).localeCompare(String(b.due))).map(taskRow).join('')}` : '').join('') || (S.myF ? '<div class="empty">해당하는 업무가 없어요.</div>' : doneEmpty() /* v72 12/27 커피·팥·랜덤 모드 */)}</div>
  <div class="grid">
    <div class="panel"><div class="ph"><h2>다가오는 팀 휴가</h2><span class="m">2주</span></div>${up.slice().sort((x, y) => String(x.from_date).localeCompare(String(y.from_date)) || String(x.to_date).localeCompare(String(y.to_date))).slice(0, 6).map(l => `<div class="srow uplv"><span class="uld">${fmtW(l.from_date)}${l.from_date === l.to_date ? '' : ` ~ ${fmtW(l.to_date)}`}</span><span class="ulw">${pchip(l.user_id)}</span><span class="tag lv-${l.type}">${LTx(l.type).n}</span></div>`).join('') || '<p class="note">2주 안에 잡힌 휴가가 없어요.</p>'}</div>
    ${(() => { /* v56 (12/23 LUX "컨펌 기다리는 내 업무는 필요없지"): 마감 임박 내 업무(3일 안)로 바꿨어요 */ const soon = myTasks().filter(t => OPEN(t.stage) && t.due && t.due >= td && t.due <= addD(td, 3)).sort((a, b) => a.due.localeCompare(b.due)); return `<div class="panel cwait"><div class="ph"><h2>마감 임박 내 업무</h2><span class="m">3일 안</span></div>${soon.length ? `<div class="v">${soon.length}건 <small>· 가장 가까운 마감 ${fmtW(soon[0].due)}</small></div>${soon.slice(0, 3).map(t => `<div class="srow click" data-open="${t.id}" style="cursor:pointer"><b class="sx">${esc(t.title)}</b><span class="note">${t.due === td ? '오늘' : fmtW(t.due)}</span></div>`).join('')}<button class="btn so s" style="margin-top:10px" data-myf="soon">마감 임박만 보기</button>` : '<p class="note">3일 안에 마감되는 업무가 없어요.</p>'}</div>`; })()}
  </div></div>`;
};
VIEWS.inbox = () => { const ib = inbox(), nw = ib.filter(a => a.new);
  return `<div class="panel"><div class="ph"><h2>확인할 알림</h2><span class="m">${nw.length}건 · "확인"을 누르거나 열어 봐야 사라져요</span>${nw.length ? '<button class="btn so s a" data-a="readall">모두 확인</button>' : ''}</div><div class="inbl">${nw.map(a => inbItem(a)).join('') || emptyDk('music', '새 알림이 없어요', '새 소식이 오면 여기에서 알려 드릴게요')}</div></div>
  <div class="panel"><div class="ph"><h2>알림 기록</h2><span class="m">${ib.length}건 · 최근 20개까지 남고 오래된 것부터 저절로 지워져요</span>${ib.length ? '<button class="btn s so a" data-a="aclear">전체 지우기</button>' : ''}</div><div class="inbl log">${ib.slice(0, 200).map(a => inbItem(a, false)).join('') || '<p class="note">알림이 없어요.</p>'}</div></div>`; };

/* ================= 상황판 (파트장) ================= */
VIEWS.dash = () => {
  const td = today(), ws = monday(td), we = addD(ws, 6), open = D.tasks.filter(t => OPEN(t.stage));
  const lates = open.filter(late), dueT = open.filter(t => t.due === td), dueW = open.filter(t => t.due >= td && t.due <= wkFri(td));
  const c3 = open.filter(t => confirmDays(t) >= 3), lw = [...D.leaves.filter(l => l.status === 'wait' || l.status === 'cancel_wait').map(l => l.from_date), ...D.overtime.filter(o => o.status === 'wait').map(o => o.work_date)].sort();
  const avgLate = lates.length ? (lates.reduce((s, t) => s + diff(t.due, td), 0) / lates.length).toFixed(1) : 0;
  const by = (l, f) => { const o = {}; l.forEach(t => { const k = f(t); o[k] = (o[k] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => k + ' ' + v).join(' · '); };
  const kpis = [['지연', lates.length, `평균 ${avgLate}일 지남`, 'var(--badd)', 'late', 1], ['오늘 마감', dueT.length, by(dueT, t => SN[t.stage]) || '없어요', 'var(--warnd)', 'today'], ['이번 주 마감', dueW.length, '평일 기준', 'var(--p5)', 'week'], ['컨펌 3일+', c3.length, by(c3, t => dSite(t.dept) || t.dept || '부서 없음') || '없어요', 'var(--infod)', 'c3'], ['휴가대기', lw.length, lw.length ? fmt(lw[0]) + ' 부터' : '없어요', 'var(--okd)', 'leave']];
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
  <div class="grid g5 kpig">${kpis.map(([n, v, s, c, f, bad]) => `<button class="panel kpi${bad && v ? ' bad' : ''}" data-kpi="${f}" style="--d:${c}"><span class="k"><i></i>${n}</span><div class="v">${v}<small>건</small></div><div class="s">${esc(s)}</div></button>`).join('')}</div>
  <div class="grid g2w">
    <div class="panel"><div class="ph"><h2>지연·이슈 업무</h2><span class="m">${lates.length}건 지연 · ${open.filter(t => t.block).length}건 지연 사유 있음${unassigned ? ` · 미배정 ${unassigned}건` : ''}</span><button class="btn gh a" data-kpi="late">전체 보기</button></div>
      <div class="scroll"><table class="isst"><thead><tr><th>업무</th><th>담당</th><th>단계</th><th>지남</th><th>지연 사유</th></tr></thead><tbody>
      ${issues.map(t => `<tr class="click" data-open="${t.id}"><td class="isn">${esc(t.title)}${clip(t)}</td><td>${(t.assignees || []).length ? `<span class="chipx">${pchip(t.assignees[0])}${t.assignees.length > 1 ? `<span class="note">외 ${t.assignees.length - 1}</span>` : ''}</span>` : '<span class="pill bad">미배정</span>'}</td><td>${stChip(t.stage)}</td><td class="bad-t"><b>${late(t) ? 'D+' + diff(t.due, td) : t.stage === 'hold' ? '보류' : '-'}</b></td><td>${t.block ? esc(t.block) : late(t) ? `<button class="btn s so" data-ask="${t.id}">사유요청</button>` : '<span class="note">-</span>'}</td></tr>`).join('') || '<tr><td colspan="5" class="note">지연되거나 막힌 업무가 없어요.</td></tr>'}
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
  <div class="panel"><div class="ph"><h2>요청 부서·업무 칩</h2>${isOwner() ? '<span class="m">관리자만 고칠 수 있어요</span>' : ''}${isOwner() ? '<button class="btn s so a" data-a="deptedit">편집</button>' : ''}</div>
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
const fbar = () => `<div class="fbar">${[['all','전체'],['mine','내 업무'],['late','지연'],['hot','긴급·높음'],['c3','컨펌 3일+'],['none','미배정']].map(([k, n]) => `<button class="fc" data-f="${k}" aria-pressed="${S.filter === k}">${n}</button>`).join('')}${S.q ? `<span class="pill p">검색: ${esc(S.q)} <button class="x" data-a="clearq" aria-label="검색 지우기">${ic('x')}</button></span>` : ''}<span class="fbr">${sortMenu()}${S.tab === 'list' ? grpMenu() + viewPlus() : viewPlusB()}</span></div>`;
const noHit = () => (S.q || S.filter !== 'all') && !filtered().length ? emptyDk('think', '찾는 업무가 없어요', '다른 말로 찾거나 거르기를 풀어 보세요', '<button type="button" class="btn s so" data-a="fclear">거르기 풀기</button>') : '';
VIEWS.work = () => {
  if ((S.tab === 'list' || S.tab === 'board') && noHit()) return fbar() + noHit();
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
/* 12/25 LUX "개인마다 보이는 위치 다르게, View+ 설정도 개인마다 설정 다르게", "같이 해 줘": 카드 순서·정렬·View+는 내 계정(user_prefs)에 저장해요. 다른 사람 화면은 그대로, 처음엔 기본값 */
const PREFK = ['bcols', 'lcols2', 'bsort', 'corder', 'tipsMe', 'clipShow', 'lgrp'];
const prefRaw = k => { if (S.pref && Object.prototype.hasOwnProperty.call(S.pref, k)) return S.pref[k]; if (S.pref && S.prefSrv) return null; try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } };
let prefT = 0;
function prefPush() { if (!BE || BE.kind !== 'sb' || !S.me) return; clearTimeout(prefT); prefT = setTimeout(() => { BE.sb.from('user_prefs').upsert({ user_id: S.me, prefs: S.pref || {}, updated_at: new Date().toISOString() }).then(r => { if (r.error) console.warn('prefs', r.error.message); }); }, 600); }
function prefSet(k, v) { S.pref = S.pref || {}; if (v == null) delete S.pref[k]; else S.pref[k] = v; try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} prefPush(); }
async function prefLoad() { if (!BE || BE.kind !== 'sb' || !S.me) return; const r = await BE.sb.from('user_prefs').select('prefs').eq('user_id', S.me).maybeSingle(); if (r.error) return;
  if (r.data && r.data.prefs && typeof r.data.prefs === 'object') { S.pref = r.data.prefs; S.prefSrv = true; render(); return; }
  const p = {}; PREFK.forEach(k => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); if (v != null) p[k] = v; } catch (_) {} }); S.pref = p; S.prefSrv = true; if (Object.keys(p).length) prefPush(); }
const SORTS = [['def', '기본 (우선순위·마감)'], ['due', '마감 빠른 순'], ['start', '시작일 순'], ['new', '최근 등록 순'], ['mine', '내가 정한 순서']];
const bsortK = () => { const v = prefRaw('bsort'); return SORTS.some(([k]) => k === v) ? v : 'def'; };
function sortStage(c, k) { const s = bsortK(), base = (a, b) => PR[a.pri] - PR[b.pri] || String(a.due || '9').localeCompare(String(b.due || '9'));
  if (s === 'due') return c.sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9')) || base(a, b));
  if (s === 'start') return c.sort((a, b) => String(a.start_date || '9').localeCompare(String(b.start_date || '9')) || base(a, b));
  if (s === 'new') return c.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  if (s === 'mine') { const o = (prefRaw('corder') || {})[k] || [], ix = id => { const i = o.indexOf(id); return i < 0 ? 1e6 : i; }; return c.sort((a, b) => ix(a.id) - ix(b.id) || base(a, b)); }
  return k === 'done' ? c.sort((a, b) => String(b.done_at || '').localeCompare(String(a.done_at || ''))) : c.sort(base); }
/* v70 12/26 LUX "업무 및 담당자, 요청부서별 보기등 분류별 선택보기" (A안: 정렬 옆 "묶어 보기 ▾") — 리스트에서만, 내 화면에 저장 */
const GRPS = [['stage', '단계 (기본)'], ['who', '담당자'], ['dept', '요청 부서'], ['kind', '업무 성격'], ['due', '마감 주']];
const grpK = () => { const v = prefRaw('lgrp'); return GRPS.some(([k]) => k === v) ? v : 'stage'; };
const grpMenu = () => `<span class="vplus"><button class="fc${grpK() !== 'stage' ? ' on' : ''}" data-a="gmenu" aria-expanded="${!!S.gmenu}">묶어 보기: ${GRPS.find(([k]) => k === grpK())[1].replace(/ \(.*\)/, '')}</button>${S.gmenu ? `<div class="vmenu" role="menu"><div class="note">내 화면에만 적용돼요</div>${GRPS.map(([k, n]) => `<button type="button" class="vmi smi${grpK() === k ? ' on' : ''}" data-lgrp="${k}" role="menuitemradio" aria-checked="${grpK() === k}">${n}</button>`).join('')}</div>` : ''}</span>`;
function grpList(l) {
  const g = grpK();
  if (g === 'stage') return STAGES.map(([k, n]) => { const c = sortStage(l.filter(t => t.stage === k), k); return { k, n, c, chip: stChip(k), open: c.length && k !== 'done' && k !== 'hold', stage: true }; });
  const m = new Map(), mon0 = monday(today()), put = (key, lab, chip, ord, t) => { if (!m.has(key)) m.set(key, { k: key, n: lab, chip, ord, c: [] }); m.get(key).c.push(t); };
  const pp = people(), kl = kindList().map(x => x.n), tr = dTree().map(x => x.n);
  l.forEach(t => {
    if (g === 'who') { const a = t.assignees || []; if (!a.length) put('_none', '미배정', '<span class="pill bad">미배정</span>', 1e9, t); a.forEach(u => { const i = pp.findIndex(p => p.user_id === u); put(u, M(u).name || '?', `<span class="grpw">${av(u, 's')}<b>${esc(M(u).name || '?')}</b></span>`, i < 0 ? 9e8 : i, t); }); }
    else if (g === 'dept') { const s0 = String(t.dept || '').split('/')[0], i = tr.indexOf(s0); put(s0 || '_none', s0 || '부서 없음', s0 ? tag(s0) : '<span class="pill">부서 없음</span>', s0 ? (i < 0 ? 9e8 : i) : 1e9, t); }
    else if (g === 'kind') { const k = t.kind || '', i = kl.indexOf(k); put(k || '_none', k || '성격 없음', `<span class="pill">${esc(k || '성격 없음')}</span>`, k ? (i < 0 ? 9e8 : i) : 1e9, t); }
    else { if (!t.due) { put('_none', '마감 없음', '<span class="pill">마감 없음</span>', 9e15, t); return; } const w = monday(t.due), past = w < mon0, lab = past ? '지난 마감' : w === mon0 ? '이번 주' : w === addD(mon0, 7) ? '다음 주' : `${+w.slice(5, 7)}/${+w.slice(8, 10)} 주`; put(past ? '_past' : w, lab, `<span class="pill${past ? ' bad' : ''}">${lab}</span>`, past ? 0 : +w.replace(/-/g, ''), t); }
  });
  return [...m.values()].sort((a, b) => a.ord - b.ord || String(a.n).localeCompare(String(b.n))).map(x => ({ ...x, c: sortStage(x.c, null), open: true, stage: false }));
}
const sortMenu = () => `<span class="vplus"><button class="fc" data-a="smenu" aria-expanded="${!!S.smenu}">정렬: ${SORTS.find(([k]) => k === bsortK())[1].replace(/ \(.*\)/, '')}</button>${S.smenu ? `<div class="vmenu" role="menu"><div class="note">내 화면에만 적용돼요</div>${SORTS.map(([k, n]) => `<button type="button" class="vmi smi${bsortK() === k ? ' on' : ''}" data-bsort="${k}" role="menuitemradio" aria-checked="${bsortK() === k}">${n}</button>`).join('')}</div>` : ''}</span>`;
/* 보드 카드에 보일 항목 (12/22 LUX): View+에서 켜고 끔, 12/25부터 내 계정에 저장 */
const BCOLS = [['dept', '요청 부서'], ['warn', '컨펌·수정·지연 표시'], ['plan', '기획서 표시'], ['sub', '하위 업무 진행'], ['who', '담당'], ['start', '시작일'], ['due', '마감'], ['pri', '우선순위'], ['rw', '수정 횟수']];
const BDEF = ['dept', 'warn', 'plan', 'sub', 'who', 'due', 'pri'];
const bcfg = () => { const v = prefRaw('bcols'); return Array.isArray(v) ? v.filter(k => BCOLS.some(([x]) => x === k)) : BDEF.slice(); };
function card(t) {
  const c = confirmDays(t), sub = t.subtasks || [], on = bcfg(), has = k => on.includes(k);
  const w = !has('warn') ? '' : c >= 3 ? `<span class="warnt">컨펌 ${c}일째</span>` : t.rework && !has('rw') ? `<span class="warnt m">수정 ${t.rework}회</span>` : late(t) ? `<span class="warnt">${diff(t.due, today())}일 지남</span>` : '';
  const top = (has('dept') ? tag(t.dept) : '') + w;
  const bot = (has('who') ? ((t.assignees || []).length ? avs(t.assignees) : '<span class="pill bad">미배정</span>') : '') + (has('start') && t.start_date ? `<span class="dt">시작 ${fmt(t.start_date)}</span>` : '') + (has('due') ? dateChip(t) : '') + (has('rw') ? `<span class="pill${t.rework ? ' bad' : ''}">수정 ${t.rework || 0}회</span>` : '') + (has('pri') ? flag(t.pri) : '');
  return `<div class="card" draggable="true" data-open="${t.id}" data-drag="${t.id}">${top ? `<div class="row">${top}</div>` : ''}<div class="t">${has('plan') ? planDot(t) : ''}${esc(t.title)}${urgMk(t)}${clipShow() ? clip0(t) : ''}</div>${has('sub') && sub.length ? subProg(t) : ''}
    ${bot ? `<div class="row">${bot}</div>` : ''}</div>`;
}
function viewPlusB() {
  const on = bcfg();
  return `<span class="vplus"><button class="fc" data-a="vplus" aria-expanded="${!!S.vmenu}">View+</button>${S.vmenu ? `<div class="vmenu" role="menu"><div class="note">카드에 보일 항목 고르기</div>
    <label class="vmi dis"><input type="checkbox" class="tg" checked disabled> 업무명</label>
    ${BCOLS.map(([k, n]) => `<label class="vmi"><input type="checkbox" class="tg" data-bcol="${k}"${on.includes(k) ? ' checked' : ''}> ${n}</label>`).join('')}
    ${clipSw()}<button class="btn s gh" data-a="breset">처음 설정으로</button></div>` : ''}</span>`;
}
function boardView() {
  const l = filtered();
  return `<div class="board">${STAGES.map(([k, n]) => { const c = sortStage(l.filter(t => t.stage === k), k); const shown = k === 'done' ? c.slice(0, 12) : c;
    return `<div class="col st-${k}" data-col="${k}"><div class="colh">${stChip(k)}<span class="n">${c.length}</span><button class="btn gh s" data-a="new" data-stage="${k}" aria-label="${n}에 업무 추가">${ic('plus')}</button></div>${shown.map(card).join('')}${k === 'done' && c.length > 12 ? `<p class="note">최근 12건만 보여요 · 리스트에서 전체 보기</p>` : ''}<button class="addt" data-a="new" data-stage="${k}">+ 업무 추가</button></div>`; }).join('')}</div>`;
}
/* 리스트 열 (12/22 LUX): 맨 위 공통 머리줄 하나, View+에서 보일 열을 고르고, 업무·담당 뒤 열은 끌어서 순서를 바꿔요.
   바꾼 순서와 보이기는 모든 단계 표에 같이 적용돼요 (이 브라우저에 저장). */
const LCOLS = { who: ['담당', 120], start: ['시작일', 96], due: ['마감', 130], done: ['완료', 84], rw: ['수정 횟수', 84], dept: ['요청 부서', 110], pri: ['우선순위', 96], conf: ['컨펌일', 84] };
const LDEF = { order: ['start', 'due', 'done', 'rw', 'dept', 'pri', 'conf'], on: ['who', 'start', 'due', 'done', 'dept'] };
function lcfg() {
  const v = prefRaw('lcols2');
  const order = (v && Array.isArray(v.order) ? v.order.filter(k => LDEF.order.includes(k)) : []);
  LDEF.order.forEach(k => { if (!order.includes(k)) order.push(k); });
  const on = v && Array.isArray(v.on) ? v.on.filter(k => LCOLS[k]) : LDEF.on.slice();
  return { order, on, sel: !(v && v.sel === false) }; // v64 12/24 LUX "view+ 에서 삭제 체크박스 온오프"
}
const lsave = c => prefSet('lcols2', c);
const lcolsOn = () => { const c = lcfg(); return ['who', ...c.order].filter(k => c.on.includes(k)); };
function viewPlus() {
  const c = lcfg();
  return `<span class="vplus"><button class="fc" data-a="vplus" aria-expanded="${!!S.vmenu}">View+</button>${S.vmenu ? `<div class="vmenu" role="menu"><div class="note">보일 열 고르기</div>
    <label class="vmi dis"><input type="checkbox" class="tg" checked disabled> 업무명</label>
    ${['who', ...c.order].map(k => `<label class="vmi"><input type="checkbox" class="tg" data-lcol="${k}"${c.on.includes(k) ? ' checked' : ''}> ${LCOLS[k][0]}</label>`).join('')}
    <div class="note" style="margin-top:6px">줄 앞</div><label class="vmi"><input type="checkbox" class="tg" data-lcol="__sel"${c.sel ? ' checked' : ''}> 선택 체크박스</label>${clipSw()}
    <div class="note">머리줄에서 열 이름을 끌어 순서를 바꿔요. 업무명·담당은 맨 앞에 고정돼요.</div><button class="btn s gh" data-a="lreset">처음 설정으로</button></div>` : ''}</span>`;
}
function lcell(k, t) { const h = lcell0(k, t); return qeOK(t) && QEK[k] ? `<button type="button" class="qeb" data-qe="${k}|${t.id}" title="눌러서 바로 정하기">${h}</button>` : h; }
function lcell0(k, t) {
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
  notify('assign', t.id, [S.ownerId, ...D.members.filter(m => m.active !== false && ['manager', 'leader'].includes(m.role)).map(m => m.user_id)].filter(Boolean), `${M(S.me).name}님 덕분에 '${t.title}' 담당자가 정해졌어요` /* v72 12/26 LUX "이대로 넣어줘" */);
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
  const gs = grpList(l), byStage = grpK() === 'stage';
  return bar + head + gs.map(({ k, n, c, chip, open, stage }) => {
    return `<details class="panel lgrp${stage ? ` st-${k}` : ' lgx'}"${stage ? ` data-col="${k}"` : ''} ${open ? 'open' : ''}><summary class="ph" style="cursor:pointer;margin:0">${chip}<span class="m">${c.length}건</span>${stage && nsel && c.some(canDel) ? (() => { const all = c.filter(canDel).every(t => S.tsel[t.id]); return `<button type="button" class="btn s gh a" data-tsela="${k}|${all ? 0 : 1}">${all ? '이 단계 선택 풀기' : '이 단계 모두 선택'}</button>`; })() : ''}</summary>
    ${c.length ? `<div class="scroll lsc" style="margin-top:8px"><table class="ltbl" style="min-width:${lmw}px">${cg}<tbody>
    ${c.map(t => { const sb = t.subtasks || [], ox = !!(S.lx && S.lx[t.id]);
      const ts = !!(S.tsel || {})[t.id];
      return `<tr class="click${ts ? ' tsel-on' : ''}" data-open="${t.id}" draggable="true" data-drag="${t.id}"><td><span class="tt${sb.length ? ' has' : ''}">${sm && canDel(t) ? `<button type="button" class="ck tsel${ts ? ' on' : ''}" data-tsel="${t.id}" aria-pressed="${ts}" aria-label="${esc(t.title)} 선택" title="여러 개 골라 지우기">${ts ? ic('check') : ''}</button>` : ''}${planDot(t)}<b>${esc(t.title)}</b><span class="tmk"><i class="tmu">${urgMk(t)}</i><i class="tmi">${clipShow() ? clip0(t) : ''}</i></span>${sb.length ? `<button type="button" class="lsx" data-lsx="${t.id}" aria-expanded="${ox}" aria-label="하위업무 ${ox ? '접기' : '펼치기'}" title="하위업무 ${ox ? '접기' : '펼치기'}"><svg class="tri" viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1.5L8 5L3 8.5Z"/></svg>하위<span class="lsxn">(${sb.filter(s => s.done).length}/${sb.length})</span></button>` : ''}</span></td>${cols.map(x => `<td class="lc-${x}">${lcell(x, t)}</td>`).join('')}${cols.includes('who') ? '' : `<td class="lc-who lmob">${lcell('who', t)}</td>`}</tr>`
      + (ox ? sb.map((s, i) => `<tr class="click lsub${s.done ? ' done' : ''}" data-open="${t.id}" data-subfocus="${i}"><td><span class="lsi"><button type="button" class="ck${s.done ? ' on' : ''}" data-lsdone="${t.id}|${i}" ${canEdit(t) ? '' : 'disabled'} aria-label="하위 업무 완료">${s.done ? ic('check') : ''}</button><span class="lst">${esc(s.t || '')}</span></span></td>${cols.map(x => `<td>${x === 'who' ? (s.who ? `<span class="who1">${pchip(s.who)}</span>` : '<span class="note">-</span>') : x === 'due' ? (s.due ? `<span class="note${!s.done && s.due < today() ? ' bad-t' : ''}">${fmt(s.due)}</span>` : '<span class="note">-</span>') : ''}</td>`).join('')}</tr>`).join('') : ''); }).join('')}</tbody></table></div>` : (stage ? '<p class="note ldrop">여기로 끌어 놓으면 이 단계로 옮겨져요.</p>' : '')}
    ${stage ? `<button class="addt" data-a="new" data-stage="${k}">+ ${esc(n)}에 업무 추가</button>` : ''}</details>`; }).join('') + (byStage ? '<p class="note">업무를 끌어서 다른 단계에 놓으면 단계가 바뀌어요. 컨펌일은 시안 진행에서 컨펌수정으로 처음 넘어간 날, 완료는 완료한 날이에요.</p>' : (gs.length ? '' : '<p class="note">보여 줄 업무가 없어요.</p>'));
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
/* v65 12/24 LUX "업무 - 캘린더에서 PC화면에서 주말 토/일 영역은 50% 줄여서", "모바일 화면에서는 주말 토일 영역은 빼고", "업무 막대 주말칸 넘어가면 안됨", "모바일 휴가 달력도 토/일 필요없음":
   wk 'work' = 업무 캘린더(PC 주말 칸 절반, 막대는 월~금 안에서만), 'leave' = 휴가 달력(휴대폰만 월~금) */
function monthCal(ym, items, att, wk) {
  const [y, m] = ym.split('-').map(Number), first = new Date(y, m - 1, 1), s0 = addD(ds(first), -first.getDay());
  const last = ds(new Date(y, m, 0)), weeks = []; for (let w = s0; w <= last; w = addD(w, 7)) weeks.push(w);
  const td = today(), H = HOL();
  const head = `<div class="hd">${'일월화수목금토'.split('').map((d, i) => `<div class="${i === 0 ? 'sun wkd' : i === 6 ? 'sat wkd' : ''}">${d}</div>`).join('')}</div>`;
  return `<div class="mcal${wk === 'work' ? ' wkn' : wk === 'leave' ? ' wkm' : ''}">${head}${weeks.map(ws => {
    const we = addD(ws, 6), lo = wk === 'work' ? addD(ws, 1) : ws, hi = wk === 'work' ? addD(ws, 5) : we;
    const segs = items.filter(it => it.from <= hi && it.to >= lo).map(it => { const a = it.from < lo ? lo : it.from, b = it.to > hi ? hi : it.to; return { ...it, c: diff(ws, a) + 1, n: diff(a, b) + 1, cs: it.from < lo, ce: it.to > hi }; })
      .sort((p, q) => p.c - q.c || q.n - p.n || (p.o || 0) - (q.o || 0));
    const lanes = []; for (const g of segs) { let i = 0; while ((lanes[i] || []).some(x => x.c <= g.c + g.n - 1 && g.c <= x.c + x.n - 1)) i++; (lanes[i] = lanes[i] || []).push(g); g.lane = i; }
    const days = Array.from({ length: 7 }, (_, i) => addD(ws, i));
    return `<div class="wk" style="grid-template-rows:24px repeat(${lanes.length},21px) minmax(10px,1fr)">${days.map((d, i) => { const dd = pd(d), out = dd.getMonth() !== m - 1, hol = H[d];
      return `<div class="dc${out ? ' out' : (i === 0 || i === 6) ? ' we' : ''}${i === 0 || i === 6 ? ' wkd' : ''}${hol && !out ? ' hol' : ''}" style="grid-column:${i + 1}"><span class="dn${i === 0 || hol ? ' red' : i === 6 ? ' blue' : ''}">${d === td ? `<b class="tdn">${dd.getDate()}</b>` : dd.getDate()}</span>${hol ? `<span class="hn" title="${esc(hol)}">${esc(hol)}</span>` : ''}${att && !out ? (() => { const n = (D.att_checks || []).filter(c => c.day === d).length; if (!isWork(d) && !n) return ''; /* v66 12/26 LUX "휴가에서 주말 휴일 공휴일 근태 체크는 빼줘": 쉬는 날엔 + 없음 (이미 남긴 기록이 있으면 보이게) */ return `<button type="button" class="attb${n ? ' on' : ''}" data-attday="${d}" title="근태 체크" aria-label="${dd.getMonth() + 1}월 ${dd.getDate()}일 근태 체크${n ? ' ' + n + '건' : ''}">${n || '+'}</button>`; })() : ''}</div>`; }).join('')}
      ${segs.map(g => g.pat ? patBar(g, ws) : `<${g.open ? 'button' : 'span'} class="bev ${g.cls}${g.cs ? ' cs' : ''}${g.ce ? ' ce' : ''}" style="grid-column:${g.c} / span ${g.n};grid-row:${g.lane + 2}${g.task ? `;--pg:${segPct(g, ws)}%` : ''}" title="${esc(g.title || g.label)}"${g.open ? ` data-open="${g.open}"` : ''}>${esc(g.label)}</${g.open ? 'button' : 'span'}>`).join('')}</div>`; }).join('')}</div>`;
}
function segPct(g, ws) {
  if (g.task.stage === 'done') return 100;
  const a = addD(ws, g.c - 1), td = today(); if (td < a) return 0;
  return Math.min(100, Math.round((diff(a, td) + 1) / g.n * 100));
}
function patBar(g, ws) {
  const ds0 = Array.from({ length: g.n }, (_, i) => addD(ws, g.c - 1 + i)), on = ds0.map(d => g.all || isWork(d)), first = on.indexOf(true);
  const td = today(), past = d => g.task && (g.task.stage === 'done' || d <= td);
  const cells = on.map((w, i) => w ? `<i class="on${!on[i - 1] && !(i === 0 && g.cs) ? ' l' : ''}${!on[i + 1] && !(i === g.n - 1 && g.ce) ? ' r' : ''}${past(ds0[i]) ? ' pd' : ''}"></i>` : '<i class="off"></i>').join('');
  const tag = g.open ? 'button' : 'span';
  return `<${tag} class="lvbar ${g.cls}${g.task ? ' tk' : ''}" style="grid-column:${g.c} / span ${g.n};grid-row:${g.lane + 2};grid-template-columns:repeat(${g.n},minmax(0,1fr))" title="${esc(g.title)}"${g.open ? ` data-open="${g.open}"` : ''}>${cells}${first >= 0 ? `<em style="left:calc(${first} * 100% / ${g.n} + 3px)">${g.u ? `<span class="lvfc${g.pc ? ' pc' : ''}"${g.pc ? ` style="--pc:${g.pc}"` : ''}>${av(g.u)}</span>` : ''}<span class="lvlt">${esc(g.label)}${g.all ? '<small class="lvwk">주말·연휴 포함</small>' : ''}</span></em>` : ''}</${tag}>`;
}
// 휴가 막대: 근무일은 진한 막대, 토·일·공휴일은 연한 점선으로만 이어져요
/* v71 12/26 LUX "이경우 주말연휴 포함 표시", "이대로 넣어줘": 생긴 날 기준 경조휴가(본인 결혼·배우자 출산휴가 빼고)는 주말·공휴일 칸도 이어진 막대 + "주말·연휴 포함". 사유를 보는 관리자·팀장 화면만 (팀원·파트장은 남의 경조휴가가 "휴가"로 보이니 점선 그대로) */
const lvAllDays = l => { if (!isManager() || l.type !== 'event') return false; const r = ((D.leave_reasons || []).find(x => x.leave_id === l.id) || {}).reason || ''; return !/^\s*(본인 결혼|배우자 출산휴가)/.test(r); };
const leaveItems = (u = null, pk = null) => D.leaves.filter(LIVE).filter(lvVis).filter(l => !u || l.user_id === u).filter(l => !pk || pk === 'all' || partOf(l.user_id) === pk).filter(l => workdays(l.from_date, l.to_date) || !LTx(l.type).v).map(l => ({ from: l.from_date, to: l.to_date, pat: 1, u: l.user_id, label: `${M(l.user_id).name} ${LTx(l.type).n}${l.status === 'wait' ? ' (대기)' : l.status === 'cancel_wait' ? ' (취소 요청)' : ''}`, pc: pk === 'all' ? spCol(partOf(l.user_id)) : '', all: lvAllDays(l), cls: `lv-${l.type}${l.status === 'wait' ? ' dim' : ''}`, title: `${M(l.user_id).name} · ${LTx(l.type).n} · ${lvRange(l)} · ${LST[l.status][0]}`, o: 1 }));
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
    ${monthCal(ym, [...ts, ...lvs], false, 'work')}<p class="note">업무는 시작일부터 마감일(완료하면 완료일)까지 근무일에만 보이고, 진한 부분이 오늘까지 지난 기간이에요.${lead ? ' 업무별은 업무 성격(이벤트·배너 등)으로 골라 봐요.' : ''}</p></div>`;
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
      <div class="a">${r.status === 'new' && isLeader() ? `<button class="btn s pr" data-rtask="${r.id}">업무로 만들기</button><button class="btn s dg" data-rno="${r.id}">반려</button>` : ''}${r.task_id && T(r.task_id) ? `<button class="btn s so" data-open="${r.task_id}">업무 보기</button>` : ''}${r.status === 'new' && (isLeader() || r.created_by === S.me) ? `<button class="btn s gh" data-rdel="${r.id}">지우기</button>` : ''}</div></div>`).join('') || emptyDk('bye', S.rq === 'new' ? '들어온 요청이 없어요' : '해당하는 요청이 없어요', S.rq === 'new' ? '새 요청이 오면 파트장에게 알림이 가요' : '')}</div>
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
/* 휴가 구분·사용 방법 (12/26 LUX "휴가 하단에 … 카드 접었다 펼쳤다", "기본은 접힘") — 회사 휴가 규정 캡처를 정리 */
/* v70 12/26 LUX "반차 클릭하면 오전 오후 반차 선택", "반반차 또한", "경조휴가 클릭시 목록중 선택" (A안: 칩 아래 작은 선택 창) */
function lvChips() {
  const t = S.lvType, grp = (g, n, opts, lab) => { const on = opts.some(([k]) => k === t), cur = opts.find(([k]) => k === t);
    return `<span class="lvpw"><button type="button" class="lvgb" data-ltg="${g}" aria-pressed="${on}" aria-expanded="${S.lvPop === g}">${n}${on && lab ? `<small>${esc(lab(cur))}</small>` : ''}<i class="lvcar" aria-hidden="true"></i></button>${S.lvPop === g ? `<span class="lvpop" role="menu">${opts.map(([k, x], i) => `<button type="button" role="menuitem" data-ltp="${esc(k)}"${g === 'event' ? ` data-lte="${i}"` : ''} aria-pressed="${g === 'event' ? t === 'event' && S.lvEv === i : t === k}">${esc(x)}</button>`).join('')}</span>` : ''}</span>`; };
  const one = k => `<button type="button" data-lt="${k}" aria-pressed="${t === k}">${LT[k].n}</button>`;
  return [one('annual'), grp('half', '반차', [['am', '오전 반차'], ['pm', '오후 반차']], c => c[0] === 'am' ? '오전' : '오후'), grp('quarter', '반반차', [['qam', '오전 반반차'], ['qpm', '오후 반반차']], c => c[0] === 'qam' ? '오전' : '오후'), one('summer'), ...(ngCfg() || !ngOn() ? [] : [one('fri')]), one('comp'),
    grp('event', '경조휴가', LV_EV.map(e => ['event', `${e[0]} · ${e[0] === '배우자 출산휴가' ? '최대 ' : ''}${e[1]}일`]), () => (LV_EV[S.lvEv] || [''])[0]), one('sick'), one('off')].join(''); /* v70 12/26 LUX "병가는 칩" */
}
function lvGuide() {
  const chips = a => a.map(x => `<span class="lgc">${x}</span>`).join('');
  /* v70 12/26 LUX "다 고쳐": 카드 이름을 신청 칩과 같게, 놀금은 켜져 있을 때만 */
  const kinds = [['연차', ['연차', '반차 오전', '반차 오후', '반반차 오전', '반반차 오후']], ['대체휴가', ['대체휴가']], ['여름휴가', ['여름휴가']], ['경조휴가', ['경조휴가', '배우자 출산휴가']], ['병가', ['병가']], ['기타 휴가', ['교육', '그 밖의 휴가']], ...(ngOn() && ngCfg() ? [['놀금', [`${ngEvery(ngCfg().weeks)} 금요일`, '두 회차 중 하루']]] : [])];
  const li = a => `<ul class="lgl">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const ev = [['결혼', '본인', '5일', '근무일 기준 (주말·연휴 빼고)'], ['', '자녀', '2일', ''], ['회갑', '조부모 · 부모 · 배우자 부모', '각 1일', ''], ['조상', '배우자 · 부모 · 배우자 부모 · 승중상', '각 5일', ''], ['', '자녀', '4일', ''], ['', '조부모 · 형제자매 · 배우자 형제자매', '각 3일', ''], ['탈상', '부모 · 배우자 부모', '각 1일', '']];
  const body = `<div class="lgd">
    <h3>휴가 구분</h3><div class="lgk">${kinds.map(([g, a]) => `<div class="lgkr"><b>${g}</b><span>${chips(a)}</span></div>`).join('')}</div>
    ${'' /* v82 12/31 LUX "아예 넣지 말아줘": 연차·이월 안내 뺌 */}
    <h3>병가 사용 방법</h3>${li(['연차를 먼저 모두 쓴 뒤 병가를 쓸 수 있어요.', '병가는 총 10일(근무일 기준)을 넘지 않는 게 원칙이에요. 10일까지는 유급이에요.', '10일을 넘으면 넘은 날은 무급으로 처리해요.', '병가를 쓰면 의사 진단서를 꼭 내야 해요.'])}
    <h3>배우자 출산휴가</h3>${li(['2025년 2월 개정된 규정을 따라요.', '총 20일 안에서 나눠 쓸 수 있어요. 한 번에 최대 5일, 4번까지예요 (5일 × 4번 = 20일).'])}
    <h3>경조휴가</h3><p class="note">경조휴가는 연차 말고 따로 줘요.</p>
    <div class="scroll"><table class="lgt"><thead><tr><th>구분</th><th>대상</th><th>일수</th><th>비고</th></tr></thead><tbody>${ev.map(r => `<tr>${r.map((x, i) => `<td${i === 3 ? ' class="note"' : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="note">본인 결혼·배우자 출산휴가는 근무일 기준이고, 나머지는 생긴 날 기준(주말·연휴 포함)이에요.</p>
    <h3>회사 휴무일</h3>${li(['EBS 창립기념일 (6/22) · 1일', 'EBS 가정의 날 (따로 정함) · 1일', '방송의 날 (9/3) · 1일', '고객사 정책에 따라요.'])}
    <h3>여름휴가 (7~9월) · 4일</h3>${li(['최대 5일 안에서 써요 (연차 1일 포함).', '1~4월 입사 4일 · 5~7월 입사 2일 · 8월 이후 입사 없음', '집중 사용 기간은 7~9월이에요 (권장).', '업무로 어쩔 수 없으면 그해 안에 다 쓰면 돼요.'])}
  </div>`;
  return `<div class="lvguide">${fold('lvguide', '휴가 구분·사용 방법', body, '', true)}</div>`;
}
VIEWS.leave = () => {
  if ((ngCfg() || !ngOn()) && S.lvType === 'fri') S.lvType = 'annual';
  const Y = curYr(), past = Y !== thisYr(), ym = S.lvM || (past ? (Y < thisYr() ? Y + '-12' : Y + '-01') : ymOf(today())), td = today(), b = balance(S.me, Y);
  /* v82 12/31 LUX "취소한 내역 삭제할 수 있게해줘", "지우기는 넣어줘": 숨긴 취소 내역은 내 목록에서만 빠져요(leave_hidden) */
  const lvHid = new Set((D.leave_hidden || []).filter(h => h.user_id === S.me).map(h => h.leave_id));
  const mine = D.leaves.filter(l => l.user_id === S.me && yrOf(l.from_date) === Y && !(l.status === 'cancelled' && lvHid.has(l.id))).sort((a, b) => b.from_date.localeCompare(a.from_date));
  const mineCan = mine.filter(l => l.status === 'cancelled');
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
${b.carry && isManager() ? `<div class="balr"><span>이월 연차</span><b>${num(b.carryLeft)}일</b><span class="note">${num(b.carry)}일 중 ${num(b.carryUsed)}일 사용 · ${today() <= Y + '-03-31' ? '3월 말까지 먼저 빠져요' : (b.carry - b.carryUsed > 1e-9 ? `3월 말에 ${num(b.carry - b.carryUsed)}일 사라졌어요` : '3월 말까지 모두 썼어요')}</span></div>` : ''}
      <div class="balr"><span>대체휴가</span><b>${num(b.cLeft)}일</b><span class="note">${b.cWait ? `대기 ${num(b.cWait)}일 · ` : ''}${b.soon.length ? `${fmt(b.soon[0].exp)}에 ${num(b.soon[0].left)}일 사라져요` : `발생 후 ${lvRule().months}개월 안에 써요`}${b.cExp > 1e-9 ? ` · 만료 ${num(b.cExp)}일` : ''}</span></div>
      <div class="balr"><span>여름휴가</span><b>${num(b.sLeft)}일</b><span class="note">${num(b.sAllow)}일 중 ${num(b.sUsed)}일 사용${M(S.me).hired && M(S.me).hired.slice(0, 4) === Y ? ' · 입사한 해 기준' : ''}</span></div></div>
    <div class="meter"><i style="width:${Math.max(0, Math.min(100, b.all / ((b.total + b.sAllow + b.cLeft) || 1) * 100))}%"></i></div>
    <p class="note">총 휴가 ${num(b.all)}일 = 남은 연차 ${num(b.aLeft)}일${b.carry && isManager() ? ` + 남은 이월 ${num(b.carryLeft)}일` : ''} + 남은 여름휴가 ${num(b.sLeft)}일 + 남은 대체휴가 ${num(b.cLeft)}일 · 반차 0.5일 · 반반차 0.25일(2시간) · 놀금은 빠지지 않아요</p>`; /* v82 12/31 LUX "해당 문구 빼주고": '휴가는 평일만 신청돼요' 뺌, 평일만 신청은 그대로 */
  const reqBody = `<form id="lvForm"><div class="seg lvseg" role="group" aria-label="휴가 종류"> ${lvChips()}</div>
      <div class="fields"><div><label class="l" for="lvF">${range ? '시작' : '날짜'}</label><input class="f" type="date" id="lvF" required></div>${range ? `<div><label class="l" for="lvT">끝</label><input class="f" type="date" id="lvT"></div>` : ''}</div>
      ${S.lvType === 'comp' ? `<p class="note">쓸 수 있는 대체휴가 ${num(Math.max(0, b.cLeft - b.cWait))}일 · 연속 ${lvRule().run}일까지 · 정기휴가와 합쳐 월 ${lvRule().month}일까지</p>` : ''}${LTx(S.lvType).p === 'a' && lvRule().first && b.cLeft - b.cWait > 1e-9 ? `<p class="note lvsp" id="lvSp">남은 대체휴가 ${num(b.cLeft - b.cWait)}일에서 먼저 빠져요</p>` : ''}
      ${S.lvType === 'sick' ? `<p class="note">연차를 먼저 모두 쓴 뒤 쓸 수 있어요. 10일(근무일)까지 유급이고, 의사 진단서를 꼭 내야 해요.${b.aLeft > 1e-9 ? ` 남은 연차가 ${num(b.aLeft)}일 있어요.` : ''}</p>` : ''}
      <label class="l" for="lvR">사유 (본인과 팀장만 봐요)</label><input class="f" id="lvR" placeholder="${S.lvType === 'sick' ? '증상·진료 예정 등' : '개인 일정'}">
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
        const cell = q => { const d = ng.rounds[q], n = ngWho(d).length, hol = !isWork(d); return `<span class="ngc1${hol ? ' hol' : ''}"><span class="ngi">${q + 1}회차</span><input class="f" type="date" data-ngmv="${q}" value="${esc(d)}" aria-label="${q + 1}회차 날짜"${d < td ? ' disabled' : ''}><span class="note">${hol ? '<b class="bad-t">공휴일</b>' : n ? `신청 ${n}명` : ''}</span>${d < td ? '' : `<button type="button" class="btn s gh ngpdel" data-ngpdel="${q}" data-ngn="1" aria-label="${q + 1}회차 지우기">${ic('x')}지우기</button>`}</span>`; }; /* v70 12/26 LUX "1회차 2회차 / 3회차 4회차 한줄 나열식": 지우기는 회차마다 날짜 칸 바로 뒤, 그 회차 하나만 */
        return vis.map(pr => { const past = ng.rounds[pr[pr.length - 1]] < td; return `<div class="ngr ngpair">${pr.map(cell).join('')}</div>`; }).join('') || '<p class="note">다가오는 회차가 없어요.</p>'; })()}
      ${(() => { const nx = addD(ng.rounds[ng.rounds.length - 1], 7 * ng.weeks); return `<button type="button" class="ngadd1" data-a="ngadd1">${ic('plus')}회차 더 만들기 <span class="note">${ng.rounds.length + 1}회차 · ${fmtW(nx)}</span></button>`; })()}</div>
      <p class="note">회차 옆 날짜를 눌러 바꿔요. 위 신청 카드의 "날짜 바꾸기"로도 바꿀 수 있어요. 그날 신청한 놀금도 함께 옮겨지고 신청한 사람에게 알림이 가요.</p>
      <details class="ngbulk"><summary>여러 회차 한 번에 만들기</summary><form id="ngMore"><label class="l">이어서 만들기 (${fmt(addD(ng.rounds[ng.rounds.length - 1], 7 * ng.weeks))}부터)</label>${rangeIn('ngm', '더 만들기')}</form></details>
</div>`; })() : '';
    return `${card}${own}${log}`; })(); // v54 (12/23 LUX): 사용기록은 맨 아래로
  const lvAct = l => l.type === 'fri' && LIVE(l) && l.from_date >= td ? `<button class="btn gh s" data-ngcan="${l.id}">놀금 취소</button>` : l.status === 'wait' ? `<button class="btn gh s" data-lvdel="${l.id}">신청 철회</button>` : l.status === 'ok' && l.to_date >= td ? `<button class="btn gh s" data-lvcan="${l.id}">${isRealManager() ? '휴가 취소' : '취소 요청'}</button>` : '';
  const mineBody = mine.length ? mine.slice(0, 12).map(l => { const r = rr(l.id); return `<div class="lrq"><div class="lrh"><span class="dt2">${lvRange(l)}</span>${lvTag(l.type, 1)}<span class="sp"></span>${lvPill(l.status)}${lvAct(l)}${l.status === 'cancelled' ? `<button type="button" class="lvhide" data-lvhide="${l.id}" title="목록에서 지우기" aria-label="목록에서 지우기"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1L1 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>` : ''}</div>
      ${l.status === 'no' && r.reject_reason ? `<div class="why bad-t">반려 사유: ${esc(r.reject_reason)}</div>` : ''}${(l.status === 'cancel_wait' || l.status === 'cancelled') && r.cancel_reason ? `<div class="why">취소 사유: ${esc(r.cancel_reason)}</div>` : ''}</div>`; }).join('') + '<p class="note">승인 전에는 바로 철회돼요. 승인된 휴가는 취소 사유를 적어 팀장 승인을 다시 받아요.</p>' + (mineCan.length > 1 ? `<button type="button" class="lvhideall" data-lvhide="all">취소된 내역 모두 지우기 (${mineCan.length}건)</button>` : '') : '<p class="note">신청한 휴가가 없어요.</p>';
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
      const crOn = carryCfg().on, crGone = Math.max(0, bb.carry - bb.carryUsed - bb.carryLeft);
      return `<details class="tlv${p.active === false ? ' moff' : ''}${crOn ? ' cr' : ''}"><summary><span class="tn">${pchip(u, p.name)}${p.active === false ? ` <span class="pill">비활성 · ${offLab(p)}</span>` : ''}</span>
        <span class="tc"><b class="${low ? 'bad-t' : ''}">${num(bb.aLeft)}</b><span class="note">/${num(bb.total)}</span></span>
        ${crOn ? `<span class="tc"${bb.carry ? ` title="이월 ${num(bb.carry)}일 중 ${num(bb.carryUsed)}일 사용${crGone > 1e-9 ? ` · 3월 말에 ${num(crGone)}일 사라짐` : ''}"` : ''}>${bb.carry ? `<b>${num(bb.carryLeft)}</b><span class="note">/${num(bb.carry)}</span>` : '<span class="note">-</span>'}</span>` : ''}
        <span class="tc"><b>${num(bb.sLeft)}</b><span class="note">/${num(bb.sAllow)}</span></span>
        <span class="tc"><b>${num(bb.cLeft)}</b></span>
        <span class="tc">${wait ? `<span class="pill info">${num(wait)}일</span>` : '<span class="note">-</span>'}</span>
        <span class="tc"><b>${num(bb.all)}</b><span class="note">일</span></span>
        <span class="tl note">${last ? `${esc(lvRange(last))} ${esc(LTx(last.type).n)}` : '아직 없어요'}</span></summary>
        <div class="tlb tlb2">${used.length ? lvHist(used, rr) : `<p class="note">${Y}년에 쓴 휴가가 없어요.</p>`}</div></details>`; };
    /* v65 12/25 LUX "팀원 사용 휴가내역 도 펼침 접기 해줘 기본은 접기", "전체 |파트1 |파트2|파트3 내가 속한 파트가 먼저보임", "테두리 라인없이 한줄씩", "이대로 넣어 줘" */
    const mp = multiPart(), tp = mp ? (S.tlvPart === 'all' || spaces().some(x => x.id === S.tlvPart) ? S.tlvPart : myPart()) : 'all';
    const ppl2 = tp === 'all' ? ppl : ppl.filter(m => partOf(m.user_id) === tp);
    const tabs = mp ? `<div class="tlvtabs">${partSel('tlvPart', tp)}</div>` : '';
    const grouped = mp && tp === 'all' ? spaces().map(x => { const L = ppl.filter(m => partOf(m.user_id) === x.id); return L.length ? `<div class="tlvgh"><i style="background:${spCol(x.id)}"></i><b>파트: ${esc(spLab(x.id))}</b><span class="note">${L.length}명</span></div>${L.map(row).join('')}` : ''; }).join('') : '';
    return `<details class="panel tlvp tlvfold" data-tlvf="1"${S.tlvOpen ? ' open' : ''}><summary class="tlvsum"><h2>팀원 휴가 사용내역 · ${Y}년</h2><span class="m">${ppl.length}명 · 관리자·팀장만 보여요</span></summary>${tabs}
      <div class="tlv th${carryCfg().on ? ' cr' : ''}"><div class="tsum"><span class="tn">팀원</span><span class="tc">연차 남음</span>${carryCfg().on ? '<span class="tc">이월 남음</span>' : ''}<span class="tc">여름 남음</span><span class="tc">대체 남음</span><span class="tc">승인 대기</span><span class="tc">총 남음</span><span class="tl">최근 사용</span></div></div>
      ${(grouped || ppl2.map(row).join('')) || '<p class="note">팀원이 없어요.</p>'}</details>`; })() : '';
  const ngCard = fold('ng', '놀금', ngBody, ng ? (() => { const m = D.leaves.filter(l => l.user_id === S.me && l.type === 'fri' && LIVE(l) && l.from_date >= td).sort((a, b) => a.from_date.localeCompare(b.from_date))[0]; return `<span class="sx">${m ? '내 다음 놀금 ' + esc(fmtW(m.from_date)) : '이번 묶음 신청 가능'}</span>`; })() : '');
  // 오른쪽 카드: '내 휴가'는 맨 위 고정, 나머지는 끌어서 순서를 바꿀 수 있어요 (이 브라우저에 저장)
  const movable = { req: () => fold('req', '휴가 신청', reqBody), ot: () => fold('ot', '야근·특근 신청', otBody),
    mine: () => fold('mine', `내 휴가 신청 · ${Y}년`, mineBody, upLv.length ? `<span class="sx">${upLv.slice(0, 2).map(l => esc(lvShort(l))).join(' · ')}${upLv.length > 2 ? ` 외 ${upLv.length - 2}건` : ''}</span>` : ''),
    myot: () => fold('myot', `내 야근·특근 · ${Y}년`, myOtBody, myOt.filter(o => o.status === 'wait').length ? `<span class="pill info">대기 ${myOt.filter(o => o.status === 'wait').length}</span>` : '', true) };
  const order = lvOrder().filter(k => movable[k]); Object.keys(movable).forEach(k => { if (!order.includes(k)) order.push(k); });
  return `${strip}${teamUse}<div class="grid gside lvgrid"><div class="grid lvleft"><div class="panel lvcal">${calHead('lvM', ym)}${lvPartOn() ? partSel('lvPart', lvPartK('lvPart')) : ''}
    ${monthCal(ym, leaveItems(null, lvPartOn() ? lvPartK('lvPart') : null), false /* v79 12/28 LUX "휴가 달력에 지각체크부분 빼줘": 근태 체크 + 버튼 뺌 (기록·DB는 그대로) */, 'leave')}
    ${lvPartOn() && lvPartK('lvPart') === 'all' ? `<p class="plg">${spaces().map(x => `<span><i style="background:${spCol(x.id)}"></i>파트: ${esc(spLab(x.id))}</span>`).join('')}<span class="note">이름 앞 동그라미 색이 파트예요.</span></p>` : ''}
    <p class="note">${isManager() ? '흐린 막대는 승인 대기예요.' : '내 신청 중 흐린 막대는 승인 대기예요.'}</p><p class="note">${isManager() ? ' 팀원에게는 다른 사람 휴가가 이름과 날짜로만 보여요. 사유는 본인과 관리자·팀장만 봐요.' : ''}</p></div>
    ${ngOn() ? `<div class="lvng">${ngCard}</div>` : ''}${lvGuide() /* v72 12/26 LUX "휴가구분을 위 달력 사이즈 크기만큼만": 왼쪽 칸 안, 달력과 같은 폭 */}</div>
  <div class="grid lvside">
    ${(() => { /* v65 12/25 LUX "넣어 줘": 오늘 휴가인 사람 + 오리. 사유는 안 보여요 */ const tl = D.leaves.filter(l => LIVE(l) && lvVis(l) && l.status !== 'wait' && l.from_date <= td && l.to_date >= td && (workdays(td, td) || !LTx(l.type).v)); const md = `${+td.slice(5, 7)}월 ${+td.slice(8, 10)}일`;
      return `<div class="panel lvtoday"><div class="ph"><h2>오늘 휴가</h2><span class="m">${md}</span></div>${tl.length ? `<div class="lvtd-dk">${lvDuck()}</div>${tl.map(l => `<div class="lvtd-r">${av(l.user_id)}<b>${esc(M(l.user_id).name)}</b><span class="lvtd-k">${esc(LTx(l.type).n)}</span></div>`).join('')}` : offEmpty(td)}</div>`; })()}
    <div class="lvbal">${fold('bal', `내 휴가 · ${Y}년`, balBody, `<span class="sx">${num(b.all)}일 남음${nextLv ? ` · 다음 ${esc(lvShort(nextLv))}` : ''}</span>`)}</div>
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
    return `<article class="nt"><div class="h">${n.must ? '<span class="must">필독</span>' : ''}<b>${esc(n.title)}</b><span class="note">${esc(M(n.author).name)} · ${fmtD(n.created_at)}</span>${canNote(n) ? `<span class="nact"><button class="btn gh s" data-nedit="${n.id}">수정</button><button class="btn gh s" data-ndel="${n.id}">삭제</button></span>` : ''}</div>
    <div class="body">${esc(n.body)}</div>
    <div class="srow"><span class="note">확인 ${rd.length}/${people().length}명 ${rd.length ? '· ' + rd.map(i => esc(M(i).name)).join(', ') : ''}</span>${mine ? '<span class="pill ok">확인했어요</span>' : `<button class="btn s pr" data-nread="${n.id}">확인했어요</button>`}</div></article>`; };
  const minRow = n => `<details class="mrow"><summary><span class="mt">${esc(n.title)}</span><span class="note">${fmt(n.meet_date || n.created_at.slice(0, 10))} · ${esc(M(n.author).name)}</span></summary>
    <div class="mbody">${n.attendees ? (() => { const nm = n.attendees.split(/[,\s·]+/).filter(Boolean), ids = people().filter(p => nm.includes(p.name)).map(p => p.user_id), rest = nm.filter(x => !people().some(p => p.name === x)); return `<div class="matt"><span class="note">참석자</span>${whoChips(ids, 'mrow', false)}${rest.length ? `<span class="note">${esc(rest.join(', '))}</span>` : ''}</div>`; })() : ''}<div class="body">${esc(n.body)}</div>
    ${n.decisions ? `<div class="lvq"><b>결정·할 일</b><div class="body" style="margin:4px 0 0">${esc(n.decisions)}</div><div class="mact" style="margin-top:8px"><button class="btn s so" data-mtask="${n.id}">할 일을 업무로 만들기</button></div></div>` : ''}
    ${canNote(n) ? `<div class="mact" style="margin-top:8px"><button class="btn gh s" data-nedit="${n.id}">수정</button><button class="btn gh s" data-ndel="${n.id}">삭제</button></div>` : ''}</div></details>`;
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
/* 12/27 읽음 기록(room_reads, 같은 방 참여자만 봄). 내 것은 이 브라우저에 남긴 시점과 비교해 더 늦은 쪽 */
const rdAt = (rid, u) => { const x = (D.room_reads || []).find(y => y.room_id === rid && y.user_id === u); let v = x ? x.read_at : ''; if (u === S.me) { const sd = dotSeen()['room:' + rid] || ''; if (sd > v) v = sd; } return v || ''; };
const roomLast = rid => { let L = null; for (const m of (D.team_msgs || [])) if (m.room_id === rid && (!L || String(m.created_at) > String(L.created_at))) L = m; return L; };
const myUnread = rid => { const since = rdAt(rid, S.me); return (D.team_msgs || []).filter(m => m.room_id === rid && m.author !== S.me && String(m.created_at || '') > since).length; };
const roomNew = id => myUnread(id) > 0;
const chatUnread = () => rooms().reduce((n, r) => n + myUnread(r.id), 0);
/* 카드 모서리 빨간 원: 그 방 마지막 메시지를 아직 안 읽은 참여자 수(보낸 사람·아직 가입 전·내보낸 팀원 빼고) */
const roomUnreadPpl = r => { const L = roomLast(r.id); if (!L) return 0; return roomPeople(r).filter(u => { const p = M(u); return u !== L.author && p && p.name && p.active !== false && !p.pending && rdAt(r.id, u) < String(L.created_at); }).length; };
function markRead(r) { if (!r || document.hidden || S.phase !== 'app') return; const L = roomLast(r.id); if (!L || String(L.created_at) <= rdAt(r.id, S.me) || S.rdPend === r.id) return;
  const now = new Date(Math.max(Date.now(), +new Date(L.created_at) + 1)).toISOString(); S.rdPend = r.id; dotSeen()['room:' + r.id] = now; try { localStorage.setItem('dots', JSON.stringify(S.dotSeen)); } catch (_) {}
  setTimeout(async () => { try { await BE.ups('room_reads', { room_id: r.id, user_id: S.me, read_at: now }, ['room_id', 'user_id']); } finally { S.rdPend = null; } }, 250); }
const popOpen = id => { try { return Date.now() - (+localStorage.getItem('chatPop:' + id) || 0) < 9000; } catch (_) { return false; } };
/* 카드를 누르면 PC는 따로 뜬 채팅창(?chat=방), 휴대폰·팝업이 막힌 때·예시 화면은 같은 화면에서 열어요 */
/* 12/27 LUX "채팅방 클릭하면 오른쪽에 클릭한 채팅방이 열리고", "단독창열기 버튼 클릭하면 지금처럼 단독창": PC는 오른쪽 칸, 휴대폰·따로 뜬 창은 같은 화면 */
const chatMob = () => !!(window.matchMedia && matchMedia('(max-width: 720px)').matches);
function draftSave() { const ta = document.getElementById('msgT'), r = S.room; if (!ta || !r) return; S.drafts = S.drafts || {}; S.drafts[r] = ta.value; ta.value = ''; }
function draftLoad() { const ta = document.getElementById('msgT'); if (ta && S.drafts && S.drafts[S.room]) ta.value = S.drafts[S.room]; }
function chatOpen(id) { draftSave(); S.room = id; S.msgMore = 0; S.stkOpen = false; S.mtOpen = false; S.msgTask = null; try { localStorage.setItem('room', id); } catch (_) {}
  if (!chatMob() && !S.pop) { S.chatSel = id; S.view = 'chats'; render(); setTimeout(() => { draftLoad(); msgScroll(); }, 0); return; }
  go('msg'); setTimeout(() => { draftLoad(); msgScroll(); }, 0); }
/* 12/27 LUX "그렇게 넣어줘": 오른쪽 칸 대화방 닫기(X, Esc). 이모티콘 창이 열려 있으면 Esc는 그것부터 닫아요 */
/* 12/28 LUX "이름 바꾸기는 텍스트 클릭하면 수정": 방 관리자가 방 제목을 누르면 그 자리에서 고쳐요(Enter·바깥 클릭 저장, Esc 취소) */
async function rnSave(cancel) { const i = document.getElementById('rnIn'); if (!i || S.rnBusy) return; const id = i.dataset.rid, r = (D.chat_rooms || []).find(x => x.id === id), nm = i.value.trim(); S.rnEdit = null;
  if (cancel || !r || !nm || nm === r.name) return render(); S.rnBusy = true; try { if (await BE.upd('chat_rooms', { id }, { name: nm })) toast('방 이름을 바꿨어요'); } finally { S.rnBusy = false; } render(); }
document.addEventListener('keydown', e => { if (e.target && e.target.id === 'rnIn') { if (e.key === 'Enter') { e.preventDefault(); rnSave(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); rnSave(true); } } }, true);
document.addEventListener('focusout', e => { if (e.target && e.target.id === 'rnIn') setTimeout(() => { if (document.getElementById('rnIn') && document.activeElement && document.activeElement.id !== 'rnIn') rnSave(); }, 0); });
function chatClose() { draftSave(); S.chatSel = null; S.stkOpen = false; S.mtOpen = false; render(); }
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.defaultPrevented || S.view !== 'chats' || !S.chatSel || S.modal || S.open || S.tour) return; const eb = document.getElementById('emBox'), mb = document.getElementById('mentBox'); if (S.stkOpen || S.mtOpen || (eb && !eb.hidden) || (mb && !mb.hidden)) return; chatClose(); });
function chatPop(id) { let w = null; try { const u = new URL(location.href); u.hash = ''; u.search = ''; if (BE.kind === 'demo') u.searchParams.set('demo', ''); u.searchParams.set('chat', id); w = window.open(u.toString(), 'duckchat_' + id, 'width=440,height=720,resizable=yes,scrollbars=yes'); } catch (_) {}
  if (!w) return toast('팝업이 막혀 있어요. 주소창 오른쪽에서 이 사이트의 팝업을 허용해 주세요'); try { w.focus(); } catch (_) {} draftSave(); S.chatSel = null; render(); }
const chatRooms = () => { const last = r => { const L = roomLast(r.id); return String(L ? L.created_at : r.created_at || ''); }; return rooms().slice().sort((a, b) => (b.is_all ? 1 : 0) - (a.is_all ? 1 : 0) || last(b).localeCompare(last(a))); };
/* 12/27 LUX "발자국 빼고 넣어줘"(chat-purple-sian): 방 대표 오리는 방마다 자동(업무·리액션 오리 0~23, 직급 옷 없음) */
const roomDk = r => { let h = 0; for (const ch of String(r.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 24; };
const roomDuck = (r, sz) => `<span class="crdk" style="width:${sz}px;height:${sz}px">${stkEl(roomDk(r), sz)}</span>`;
const crRow = r => { const ppl = roomPeople(r).filter(u => { const p = M(u); return p && p.name && p.active !== false; }), n = roomUnreadPpl(r), SL = 7, show = ppl.length > SL ? ppl.slice(0, SL - 1) : ppl;
  return `<button type="button" class="crrow" data-chat="${r.id}" aria-current="${S.chatSel === r.id || popOpen(r.id)}" aria-label="${esc(r.name)} 대화방 열기${n ? `, 안 읽은 사람 ${n}명` : ''}">${roomDuck(r, 48)}<span class="crb"><span class="crn">${esc(r.name)}</span><span class="crf">${show.map(u => av(u)).join('')}${ppl.length > SL ? '<span class="crmore" aria-hidden="true">···</span>' : ''}<span class="crc">${ppl.length}명</span></span></span>${n ? `<span class="crbad" aria-hidden="true">${n > 99 ? '99+' : n}</span>` : ''}</button>`; };
const crCard = r => { const ppl = roomPeople(r).filter(u => { const p = M(u); return p && p.name && p.active !== false; }), n = roomUnreadPpl(r), SL = 10, show = ppl.length > SL ? ppl.slice(0, SL - 1) : ppl;
  return `<button type="button" class="crcard" data-chat="${r.id}" aria-label="${esc(r.name)} 대화방 열기${n ? `, 안 읽은 사람 ${n}명` : ''}">${n ? `<span class="crbad" aria-hidden="true">${n > 99 ? '99+' : n}</span>` : ''}<span class="crn">${esc(r.name)}</span><span class="crav">${show.map(u => av(u)).join('')}${ppl.length > SL ? '<span class="crmore" aria-hidden="true">···</span>' : ''}</span><span class="crc">${ppl.length}명</span></button>`; };
const crGrid = () => { const q = (S.crq || '').trim(), l = chatRooms().filter(r => !q || String(r.name).includes(q)); return `${l.map(crRow).join('')}${q && !l.length ? '<p class="note crnone">찾는 대화방이 없어요.</p>' : ''}`; };
const car = o => `<svg class="i car${o ? ' o' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;
function roomEdit(r) { if (!r || r.created_by !== S.me) return; S.modal = { k: 'room', id: r.id, name: r.name, mem: (r.members || []).filter(u => u !== S.me) }; render(); setTimeout(() => { const i = document.getElementById('rmN'); if (i) { i.focus(); i.select(); } }, 0); }
/* 12/27 LUX "이대로 넣어줘": 왼쪽 메뉴는 '팀 채팅' 하나(내가 안 읽은 메시지 합계), 방 목록은 오른쪽 세로 카드 */
function chatNav() { const n = chatUnread(); return `<button class="nav" data-go="chats" aria-current="${S.view === 'chats' || S.view === 'msg'}">${emo('chat')}팀 채팅${n ? `<span class="cnt">${n > 99 ? '99+' : n}</span>` : ''}</button>`; }
VIEWS.chats = () => {
  if (!rooms().length) return `<div class="panel chats">${emptyDk('hifive', '아직 대화방이 없어요', '방을 만들고 함께 이야기할 팀원을 초대해 보세요', `<button class="btn pr" data-a="roomnew" style="margin-top:8px">${ic('plus')}방 만들기</button>`)}</div>`;
  const sel = !chatMob() && S.chatSel && rooms().find(r => r.id === S.chatSel); if (sel) S.room = sel.id; else S.chatSel = null;
  return `<div class="panel chats chatpane"><div class="crside"><div class="crhd"><h2>팀 채팅</h2><span class="crcnt">${rooms().length}</span><span style="flex:1"></span><button type="button" class="btn s pr" data-a="roomnew">${ic('plus')}방 만들기</button></div>
    <label class="search crs">${ic('search')}<input id="crq" placeholder="방 이름 검색" value="${esc(S.crq || '')}" autocomplete="off" aria-label="방 이름 검색"></label>
    <div class="crlist" id="crgrid">${crGrid()}</div></div>
    ${sel ? `<div class="crmain has">${(() => { S.msgInline = true; try { return VIEWS.msg(); } finally { S.msgInline = false; } })()}</div>` : `<div class="crmain"><img class="crduck" src="chat-duck.webp?v=75" alt=""><b>대화방을 골라 주세요</b><span>왼쪽에서 방을 누르면 여기에서 대화가 열려요</span></div>`}</div>`;
};
VIEWS.msg = () => {
  const r = curRoom();
  if (r) setTimeout(() => markRead(r), 0);
  if (!r) return `<div class="panel"><div class="empty">아직 들어간 대화방이 없어요. 대화방을 만들고 함께 이야기할 사람을 초대해 보세요.<div class="mact" style="justify-content:center;margin-top:12px"><button class="btn pr" data-a="roomnew">대화방 만들기</button></div></div></div>`;
  const adm = r.created_by === S.me;
  const all = (D.team_msgs || []).filter(m => m.room_id === r.id).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
  const lim = S.msgMore || 150, l = all.slice(-lim);
  let last = '', prevA = '', prevT = 0;
  const rows = l.map(m => { const dd = ds(new Date(m.created_at)), mine = m.author === S.me, t = +new Date(m.created_at);
    const sep = dd !== last ? `<div class="msep"><span>${fmtW(dd)}${dd === today() ? ' · 오늘' : ''}</span></div>` : '';
    const cont = !sep && prevA === m.author && t - prevT < 5 * 60000; last = dd; prevA = m.author; prevT = t;
    const h = new Date(m.created_at), tm = `${h.getHours() < 12 ? '오전' : '오후'} ${h.getHours() % 12 || 12}:${pad(h.getMinutes())}`;
    const sn = stkNum(m.body), body = (m.task_id ? mtCard(m.task_id) : '') + (sn >= 0 ? `<div class="mstkw">${stkEl(sn, 84)}</div>` : m.body ? `<div>${linkify(m.body).replace(/@([^\s@<]{1,12})/g, (x, n) => people().some(p => p.name === n) ? `<b class="mmen">@${n}</b>` : x)}</div>` : '');
    return `${sep}<div class="msg${mine ? ' me' : ''}${cont ? ' cont' : ''}">${mine || cont ? '' : `<div class="mhd">${pchip(m.author)}</div>`}<div class="mrow"><div class="mbub${sn >= 0 && !m.task_id ? ' mbstk' : ''}">${body}</div><span class="mtm">${tm}</span>${mine || adm ? `<button class="x mdel" data-msgdel="${m.id}" aria-label="메시지 지우기" title="지우기">${ic('x')}</button>` : ''}</div></div>`; }).join('');
  const ppl = roomPeople(r);
  return `<div class="panel mchat${S.pop ? ' popchat' : ''}"><div class="ph mhead">${S.pop || S.msgInline ? '' : `<button type="button" class="btn s gh mback" data-go="chats" aria-label="채팅방 목록으로"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>목록</button>`}<div class="mht">${adm && S.rnEdit === r.id ? `<input class="f rnin" id="rnIn" maxlength="30" value="${esc(r.name)}" aria-label="방 이름" data-rid="${r.id}">` : adm ? `<h2><button type="button" class="rnbtn" data-a="rnedit" title="눌러서 방 이름 바꾸기">${esc(r.name)}</button></h2>` : `<h2>${esc(r.name)}</h2>`}<div class="mppl"><span class="davs" title="${esc(ppl.map(u => M(u).name).join(', '))}">${ppl.slice(0, 8).map(u => av(u)).join('')}</span><span class="m">${ppl.length}명</span>${adm && !r.is_all ? `<button type="button" class="btn s so mpm" data-a="roomedit">${ic('plus')}초대·관리</button>` : ''}</div></div>
      <span class="a">${S.msgInline ? `<button class="btn s so mpop" data-a="chatpop" title="이 방을 따로 뜬 창으로 열어요"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>단독 창 열기</button>` : ''}${adm ? (r.is_all ? '' : `<button class="btn s gh dgt" data-a="roomdel">방 지우기</button>`) : r.is_all ? '' : `<button class="btn s gh" data-a="roomleave">나가기</button>`}${S.msgInline ? `<button type="button" class="x mclx" data-a="chatclose" aria-label="대화방 닫기" title="닫기 (Esc)">${ic('x')}</button>` : ''}</span></div>
    <div class="mlist" id="mlist">${all.length > lim ? `<div class="mmore"><button class="btn s gh" data-a="msgmore">이전 메시지 더 보기</button></div>` : ''}${rows || '<div class="empty">아직 메시지가 없어요. 첫 메시지를 남겨 보세요.</div>'}</div>
    ${S.msgTask && T(S.msgTask) ? `<div class="mtatt"><span class="note">보낼 업무</span>${mtCard(S.msgTask)}<button type="button" class="x" data-a="mtclear" aria-label="업무 빼기">${ic('x')}</button></div>` : ''}
    <form id="msgForm" class="mcomp"><span class="mtools"><span class="pkin"><button type="button" class="btn so stkbtn" data-a="stkopen" aria-expanded="${!!S.stkOpen}" title="오리 이모티콘" aria-label="오리 이모티콘 보내기">${stkEl(5, 26)}</button>${S.stkOpen ? `<div class="picker pop stkbox" id="stkBox">${stkBox()}</div>` : ''}</span><span class="pkin"><button type="button" class="btn so embtn" data-a="emopen" title="표정 이모티콘" aria-label="표정 이모티콘 넣기">😊</button><div class="picker pop embox" id="emBox" hidden><button type="button" class="pkx" data-a="pkclose" aria-label="닫기">${ic('x')}</button><div class="emtabs" role="tablist">${EMOJI_T.map((k, i) => `<button type="button" class="emt" data-emt="${esc(k)}" aria-selected="${i === 0}">${EMOJI[k][0]} ${esc(k)}</button>`).join('')}</div><div class="emgrid" id="emGrid">${emGrid(EMOJI_T[0])}</div></div></span></span><span class="pkin mtp"><button type="button" class="btn so mtbtn" data-a="mtopen" aria-expanded="${!!S.mtOpen}" title="업무를 골라 카드로 보내요">${ic('list')}업무 불러오기</button>${S.mtOpen ? mtPick() : ''}</span><span class="pkin mtin"><textarea id="msgT" rows="1" maxlength="${MSG_MAX}" placeholder="메시지 입력" title="Enter 보내기, Shift+Enter 줄바꿈, @이름으로 부르기" aria-label="메시지 입력 (Enter 보내기, Shift+Enter 줄바꿈)" autocomplete="off"></textarea><div class="picker pop mentbox" id="mentBox" hidden></div></span><button class="btn pr msend">보내기</button></form></div>`;
};
/* 12/25 LUX "카카오톡 처럼 채팅방 아이콘 ... 테마별 대표이미지 상단에 하나 아래 목록들", "2번 채팅창은 전신", "바로 보내기": 팀 채팅 오리 이모티콘. 그림 한 장(duck-stickers.webp, 12칸 x 7줄, 144px)에서 잘라 보여요. 누르면 바로 보내요 */
/* 12/27 LUX "이대로 고쳐줘": 시트 7장 84컷 더함(76~159, 기존 번호 그대로). 묶음 이름은 화면에 안 보임. LUX "안경 캐릭터 빼고": 안경 4컷(24~27)은 고르는 창에서만 뺌, 보낸 것은 그대로 보임 */
const STK_G = [['work', 0, 12], ['react', 12, 12], ['g1', 52, 12], ['g2', 40, 12], ['g3', 76, 12], ['g4', 88, 12], ['g5', 100, 12], ['g6', 112, 12], ['g7', 124, 12], ['g8', 28, 12], ['g9', 136, 12], ['g10', 148, 12], ['gf', 64, 12]], STK_N = 160, STK_RE = /^::duck:(\d{1,3})::$/;
const stkNum = b => { const m = STK_RE.exec(String(b || '')); const n = m ? +m[1] : -1; return n >= 0 && n < STK_N ? n : -1; };
const stkEl = (n, sz) => `<span class="stk" style="width:${sz}px;height:${sz}px;background-size:${12 * sz}px auto;background-position:-${(n % 12) * sz}px -${Math.floor(n / 12) * sz}px" aria-hidden="true"></span>`;
const msgPrev = b => stkNum(b) >= 0 ? '(오리 이모티콘)' : String(b || '');
const stkRecent = () => { try { return (JSON.parse(localStorage.getItem('stkRec') || '[]') || []).filter(n => n >= 0 && n < STK_N).slice(0, 24); } catch (_) { return []; } };
function stkBox() {
  const tab = S.stkTab || (stkRecent().length ? 'recent' : 'work'), g = STK_G.find(x => x[0] === tab), list = tab === 'recent' ? stkRecent() : g ? [...Array(g[2])].map((_, i) => g[1] + i) : [];
  return `<button type="button" class="pkx" data-a="pkclose" aria-label="닫기">${ic('x')}</button><div class="stktabs" role="tablist"><button type="button" class="stkt${tab === 'recent' ? ' on' : ''}" data-stkt="recent" role="tab" aria-selected="${tab === 'recent'}" aria-label="최근"><span class="stkclock"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span></button>${STK_G.map(([k, st]) => `<button type="button" class="stkt${tab === k ? ' on' : ''}" data-stkt="${k}" role="tab" aria-selected="${tab === k}">${stkEl(st, 40)}</button>`).join('')}</div>
    <div class="stkgrid">${list.length ? list.map(n => `<button type="button" class="stkb" data-stk="${n}" title="보내기">${stkEl(n, 64)}</button>`).join('') : '<p class="note">아직 보낸 오리가 없어요.</p>'}</div>`;
}
async function stkSend(n) {
  const room = curRoom(); if (!room) return;
  const r = await BE.ins('team_msgs', { room_id: room.id, author: S.me, body: `::duck:${n}::` }); if (!r) return;
  try { const l = [n, ...stkRecent().filter(x => x !== n)].slice(0, 24); localStorage.setItem('stkRec', JSON.stringify(l)); } catch (_) {}
  S.stkOpen = false; render(); setTimeout(() => { const ml = $('#mlist'); if (ml) ml.scrollTop = ml.scrollHeight; }, 30);
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-stkt],[data-stk]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (b.dataset.stkt) { S.stkTab = b.dataset.stkt; const box = $('#stkBox'); if (box) box.innerHTML = stkBox(); return; } stkSend(+b.dataset.stk); }, true);
VIEWS.assets = () => {
  if (S.acat !== '전체' && !acats().includes(S.acat)) S.acat = '전체';
  const cs = acats(), ci = c => { const i = cs.indexOf(c); return i < 0 ? 999 : i; };
  const l = D.assets.filter(a => S.acat === '전체' || a.cat === S.acat).sort((a, b) => ci(a.cat) - ci(b.cat) || aPos(a) - aPos(b) || a.title.localeCompare(b.title, 'ko'));
  const canMv = isOwner() && S.acat !== '전체';
  return `<div class="banner">브랜드 가이드, 로고, 폰트, 템플릿 같은 자주 쓰는 자료의 위치를 모아 둬요. 파일은 원래 있던 드라이브·피그마·사내 서버에 두고 링크만 걸어요.</div>
  <div class="fbar">${['전체', ...acats()].map(c => `<button class="fc" data-ac="${esc(c)}" aria-pressed="${S.acat === c}">${esc(c)}</button>`).join('')}${isOwner() ? `<button class="btn s gh" data-a="acedit" style="margin-left:auto">${ic('gear')}분류 편집</button>` : ''}</div>
  <div class="grid gside"><div class="asset">${l.map(a => `<div class="ac click" data-aopen="${a.id}"${canMv ? ` draggable="true" data-rd="a|${a.id}"` : ''} role="button" tabindex="0" aria-label="${esc(a.title)} 상세보기"><span class="pill p" style="align-self:flex-start">${esc(a.cat)}</span><b class="act">${esc(a.title)}</b>${a.note ? `<span class="note acn">${esc(a.note)}</span>` : ''}<span class="note">${esc(M(a.created_by).name)} · ${ago(a.created_at)}</span>${isLeader() || a.created_by === S.me ? `<button class="x" data-asdel="${a.id}" aria-label="지우기">${ic('x')}</button>` : ''}</div>`).join('') || '<div class="empty">자료가 없어요.</div>'}</div>
  <form class="panel" id="asForm"><div class="ph"><h2>자료 추가</h2></div>
    <label class="l" for="aC">분류</label><select class="f" id="aC">${acats().map(c => `<option>${esc(c)}</option>`).join('')}</select>
    <label class="l" for="aT">이름</label><input class="f" id="aT" required placeholder="예: EBSi 로고 세트">
    <label class="l" for="aU">링크 또는 사내 경로</label><input class="f" id="aU" placeholder="https:// 또는 \\\\서버\\폴더">
    <label class="l" for="aN">메모</label><textarea class="f" id="aN" rows="5" placeholder="언제 쓰는지, 주의할 점, 계정 안내 등 여러 줄로 적어도 돼요"></textarea>
    <div class="mact"><button class="btn pr">추가하기</button></div></form></div>`;
};

/* ================= 팀 설정 ================= */
/* v68 12/26 보안: 팀 설정 화면 코드는 관리자만 받는 서버 모듈(ext_module 3)에 있어요 */
/* 12/26 팀장·파트장의 '반복 업무' 화면은 그대로 여기서 (관리자 팀 설정만 서버 모듈 3) */
VIEWS.team = () => {
  if (isOwner()) return '<div class="empty">불러오는 중이에요…</div>';
  return `<div class="panel"><div class="ph"><h2>반복 업무</h2><span class="m">매주 같은 요일에 자동으로 업무 초안을 만들어요</span>${isLeader() && pendingRec() ? `<button class="btn s pr a" data-a="mkrec">이번 주 ${pendingRec()}건 만들기</button>` : ''}</div>
    ${D.recurring.map(r => `<div class="srow"><span><b>${esc(r.title)}</b> <span class="note">매주 ${'월화수목금'[r.weekday || 0]}요일 마감 · ${r.lead_days || 0}일 전 시작 · ${(r.assignees || []).map(i => esc(M(i).name)).join(', ') || '미배정'}${r.last_made ? ' · 마지막 ' + fmt(r.last_made) : ''}</span></span>${isLeader() ? `<span><button class="btn s gh" data-rect="${r.id}">${r.active ? '끄기' : '켜기'}</button><button class="btn s gh" data-recd="${r.id}">지우기</button></span>` : `<span class="pill">${r.active ? '켜짐' : '꺼짐'}</span>`}</div>`).join('') || '<p class="note">반복 업무가 없어요.</p>'}
    ${isLeader() ? `<form id="recForm" class="addrow"><input class="f" id="rcT" required placeholder="예: 주간 메인 배너 교체"><select class="f" id="rcW" style="flex:0 0 100px">${'월화수목금'.split('').map((d, i) => `<option value="${i}">${d}요일</option>`).join('')}</select><select class="f" id="rcP" style="flex:0 0 120px">${pOpts('', '담당 미정')}</select><input class="f" id="rcS" placeholder="하위 업무 (쉼표로 구분)"><button class="btn pr">추가</button></form>` : ''}</div>`;
};
/* ================= 휴가 이미지 (관리자만) ================= */
const LVI_MAX = 12;
const lviD = () => S.lviD || (S.lviD = JSON.parse(JSON.stringify(lvCfg())));
const nextMon = () => { const d = new Date(today() + 'T00:00:00Z'), w = d.getUTCDay(); d.setUTCDate(d.getUTCDate() + ((8 - w) % 7 || 7)); return d.toISOString().slice(0, 10); };
/* 올린 그림: 가장자리와 이어진 흰 배경을 지우고, 오리 칸 틀(300×210, 2배로 600×420)에 맞춰 아래 가운데로 */
async function lviPrep(file) {
  const url = URL.createObjectURL(file); let im; try { im = await loadImgUrl(url); } finally { URL.revokeObjectURL(url); }
  const sc = Math.min(1, 1200 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * sc)), h = Math.max(1, Math.round(im.naturalHeight * sc));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
  const dt = x.getImageData(0, 0, w, h), p = dt.data, seen = new Uint8Array(w * h), q = [], wh = i => p[i * 4 + 3] < 20 || (765 - p[i * 4] - p[i * 4 + 1] - p[i * 4 + 2] < 45);
  for (let i = 0; i < w; i++) q.push(i, (h - 1) * w + i); for (let j = 0; j < h; j++) q.push(j * w, j * w + w - 1);
  while (q.length) { const i = q.pop(); if (seen[i] || !wh(i)) continue; seen[i] = 1; p[i * 4 + 3] = 0; const cx = i % w, cy = (i - cx) / w; if (cx > 0) q.push(i - 1); if (cx < w - 1) q.push(i + 1); if (cy > 0) q.push(i - w); if (cy < h - 1) q.push(i + w); }
  x.putImageData(dt, 0, 0); let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (p[(j * w + i) * 4 + 3] > 40) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  if (x1 < 0) return null;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, TW = 600, TH = 420, k = Math.min((TH - 16) / bh, (TW - 16) / bw), ow = Math.round(bw * k), oh = Math.round(bh * k);
  const o = document.createElement('canvas'); o.width = TW; o.height = TH; const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(c, x0, y0, bw, bh, Math.round((TW - ow) / 2), TH - 8 - oh, ow, oh);
  const bl = t => new Promise(r => o.toBlob(r, t, 0.86)); let b = await bl('image/webp'); if (!b || b.type !== 'image/webp') b = await bl('image/png'); return b;
}
async function lviFile(file, set) {
  const d = lviD(); if (!file || !isOwner() || S.lviBusy) return; if (d.ups.length >= LVI_MAX) return toast(`올린 그림은 ${LVI_MAX}장까지예요. 하나를 지우고 올려 주세요`);
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return toast('PNG·JPG·WEBP 그림만 올릴 수 있어요');
  S.lviBusy = 1; render();
  try { const b = await lviPrep(file); if (!b) return toast('그림에서 오리를 찾지 못했어요. 배경이 흰색인 그림을 올려 주세요');
    if (b.size > 512 * 1024) return toast('그림이 너무 커요. 더 작은 그림으로 올려 주세요');
    const id = uid().replace(/[^a-z0-9]/g, '').slice(0, 12), path = `u/${id}.${b.type === 'image/webp' ? 'webp' : 'png'}`;
    if (!(await BE.leaveUp(path, b))) return; S.lviNew = [...(S.lviNew || []), path]; d.ups.push({ id, set, path }); toast('그림을 올렸어요. 저장을 누르면 휴가 화면에 쓰여요');
  } catch (_) { toast('그림을 읽지 못했어요. 다른 파일로 해 주세요'); } finally { S.lviBusy = 0; render(); }
}
async function lviSave() {
  const d = lviD(); if (d.mode === 'pick') { const st = $('#lviStart'); d.start = st && st.value ? st.value : (d.start || nextMon()); if (!d.picks.length) return toast('보여 줄 그림을 하나 이상 골라 주세요'); }
  const old = lvCfg().ups.map(u => u.path), keep = d.ups.map(u => u.path), v = { mode: d.mode, picks: d.picks, start: d.mode === 'pick' ? d.start : null, ups: d.ups };
  if (!(await BE.leaveImg(v))) return; await BE.leaveDel([...old, ...(S.lviNew || [])].filter(x => !keep.includes(x))); S.lviNew = []; S.lviD = null;
  toast(d.mode === 'pick' ? '휴가 이미지를 저장했어요. 고른 그림이 1주씩 나온 뒤 자동으로 돌아가요' : '휴가 이미지를 저장했어요'); render();
}

document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-tstab],[data-mnedit]'); if (!t || !isOwner()) return; e.preventDefault(); const d = t.dataset;
  if (d.tstab) { S.tsTab = d.tstab; render(); window.scrollTo(0, 0); return; }
  S.mnEdit = d.mnedit; render(); const el = document.querySelector(`[data-mrow="${d.mnedit}"] input[data-mf="name"]`); if (el) { el.focus(); el.select(); }
});
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lvim],[data-lvip],[data-lvidel]'); if (!b || !isOwner()) return; e.preventDefault(); const d = lviD();
  if (b.dataset.lvim) { d.mode = b.dataset.lvim === 'pick' ? 'pick' : 'auto'; if (d.mode === 'pick' && !d.start) d.start = nextMon(); return render(); }
  if (b.dataset.lvip) { const id = b.dataset.lvip; if (d.mode !== 'pick') { d.mode = 'pick'; if (!d.start) d.start = nextMon(); } const i = d.picks.indexOf(id); if (i >= 0) d.picks.splice(i, 1); else d.picks.push(id); return render(); }
  if (b.dataset.lvidel) { const id = b.dataset.lvidel; d.ups = d.ups.filter(u => u.id !== id); d.picks = d.picks.filter(x => x !== 'u:' + id); toast('올린 그림을 뺐어요. 저장을 누르면 지워져요'); return render(); } });

/* ================= 팀 아이콘 ================= */
/* 왼쪽 메뉴 로고와 브라우저 탭 아이콘이 같은 값(settings.features.teamIcon)을 써요.
   값은 시안 번호 '1'~'6' 또는 올린 이미지(data:image/...). 안 읽은 알림이 있으면 탭 아이콘에 빨간 원, 제목 앞에 (N). */
const TICON = {"cat": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFD9A8\"/><stop offset=\"1\" stop-color=\"#F5A54A\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFC8D6\"/><stop offset=\"1\" stop-color=\"#F59AB5\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><path d=\"M6 17L7.5 7.5L13 13Z\" fill=\"url(#f)\"/><path d=\"M26 17L24.5 7.5L19 13Z\" fill=\"url(#f)\"/><path d=\"M7.6 10.2L8.4 14L11 13Z\" fill=\"url(#e)\"/><path d=\"M24.4 10.2L23.6 14L21 13Z\" fill=\"url(#e)\"/><ellipse cx=\"16\" cy=\"23\" rx=\"12.5\" ry=\"11\" fill=\"url(#f)\"/><ellipse cx=\"11.6\" cy=\"21.3\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"12.049999999999999\" cy=\"20.7\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"20.4\" cy=\"21.3\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"20.849999999999998\" cy=\"20.7\" r=\"0.5890000000000001\" fill=\"#fff\"/><path d=\"M15 24.2h2l-1 1.1z\" fill=\"#F07CA0\"/><path d=\"M16 25.3q-1.3 1.3-2.6.5M16 25.3q1.3 1.3 2.6.5\" stroke=\"#8A4B1F\" stroke-width=\".7\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M5.5 23.5l4 .4M5.8 25.8l3.8-.6M26.5 23.5l-4 .4M26.2 25.8l-3.8-.6\" stroke=\"#8A4B1F\" stroke-width=\".55\" stroke-linecap=\"round\" opacity=\".7\"/></g></svg>", "dog": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFF1DC\"/><stop offset=\"1\" stop-color=\"#E9C79A\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#B57A47\"/><stop offset=\"1\" stop-color=\"#7E4E27\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><ellipse cx=\"16\" cy=\"23\" rx=\"12\" ry=\"11\" fill=\"url(#f)\"/><path d=\"M5.2 13.5c-3 2-2.5 8 0 10.5c2.2-1.2 3.6-6.6 2.6-10.2z\" fill=\"url(#e)\"/><path d=\"M26.8 13.5c3 2 2.5 8 0 10.5c-2.2-1.2-3.6-6.6-2.6-10.2z\" fill=\"url(#e)\"/><ellipse cx=\"16\" cy=\"26.2\" rx=\"5.2\" ry=\"3.8\" fill=\"#FFF8EE\"/><ellipse cx=\"11.8\" cy=\"20.8\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"12.25\" cy=\"20.2\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"20.2\" cy=\"20.8\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"20.65\" cy=\"20.2\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"16\" cy=\"24.4\" rx=\"1.9\" ry=\"1.3\" fill=\"#2A1E16\"/><circle cx=\"15.4\" cy=\"24\" r=\".4\" fill=\"#fff\" opacity=\".8\"/><path d=\"M16 25.7v1.2M16 26.9q-1.2 1-2.3.2M16 26.9q1.2 1 2.3.2\" stroke=\"#2A1E16\" stroke-width=\".6\" fill=\"none\" stroke-linecap=\"round\"/></g></svg>", "bear": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#C99266\"/><stop offset=\"1\" stop-color=\"#8A5732\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#F2D7BC\"/><stop offset=\"1\" stop-color=\"#D9B48E\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><circle cx=\"7.3\" cy=\"13\" r=\"3.7\" fill=\"url(#f)\"/><circle cx=\"24.7\" cy=\"13\" r=\"3.7\" fill=\"url(#f)\"/><circle cx=\"7.3\" cy=\"13\" r=\"1.8\" fill=\"#6A3F21\"/><circle cx=\"24.7\" cy=\"13\" r=\"1.8\" fill=\"#6A3F21\"/><ellipse cx=\"16\" cy=\"23\" rx=\"12.5\" ry=\"11\" fill=\"url(#f)\"/><ellipse cx=\"16\" cy=\"25.6\" rx=\"5\" ry=\"3.9\" fill=\"url(#e)\"/><ellipse cx=\"11.4\" cy=\"20.6\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"11.85\" cy=\"20.0\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"20.6\" cy=\"20.6\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"21.05\" cy=\"20.0\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"16\" cy=\"24\" rx=\"1.8\" ry=\"1.25\" fill=\"#2A1A10\"/><path d=\"M16 25.2v1.1M16 26.3q-1.1.9-2.1.2M16 26.3q1.1.9 2.1.2\" stroke=\"#2A1A10\" stroke-width=\".6\" fill=\"none\" stroke-linecap=\"round\"/></g></svg>", "rabbit": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#E6E1F2\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFD3E2\"/><stop offset=\"1\" stop-color=\"#F7A8C4\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><ellipse cx=\"11\" cy=\"8.5\" rx=\"2.6\" ry=\"7.5\" fill=\"url(#f)\" transform=\"rotate(-10 11 8.5)\"/><ellipse cx=\"21\" cy=\"8.5\" rx=\"2.6\" ry=\"7.5\" fill=\"url(#f)\" transform=\"rotate(10 21 8.5)\"/><ellipse cx=\"11\" cy=\"9\" rx=\"1.2\" ry=\"5.5\" fill=\"url(#e)\" transform=\"rotate(-10 11 9)\"/><ellipse cx=\"21\" cy=\"9\" rx=\"1.2\" ry=\"5.5\" fill=\"url(#e)\" transform=\"rotate(10 21 9)\"/><ellipse cx=\"16\" cy=\"24\" rx=\"12\" ry=\"10.5\" fill=\"url(#f)\"/><ellipse cx=\"11.8\" cy=\"22\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"12.25\" cy=\"21.4\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"20.2\" cy=\"22\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"20.65\" cy=\"21.4\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"9.2\" cy=\"25.3\" rx=\"1.8\" ry=\"1.1\" fill=\"#FFB3CC\" opacity=\".7\"/><ellipse cx=\"22.8\" cy=\"25.3\" rx=\"1.8\" ry=\"1.1\" fill=\"#FFB3CC\" opacity=\".7\"/><path d=\"M15.1 24.6h1.8l-.9 1z\" fill=\"#F27BA2\"/><path d=\"M16 25.6q-1 1-2 .3M16 25.6q1 1 2 .3\" stroke=\"#9A6B7E\" stroke-width=\".55\" fill=\"none\" stroke-linecap=\"round\"/></g></svg>", "panda": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#E4E2EC\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#3A3644\"/><stop offset=\"1\" stop-color=\"#15131C\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><circle cx=\"7.4\" cy=\"13\" r=\"3.6\" fill=\"url(#e)\"/><circle cx=\"24.6\" cy=\"13\" r=\"3.6\" fill=\"url(#e)\"/><ellipse cx=\"16\" cy=\"23\" rx=\"12.5\" ry=\"11\" fill=\"url(#f)\"/><ellipse cx=\"11.2\" cy=\"21\" rx=\"3\" ry=\"3.6\" fill=\"url(#e)\" transform=\"rotate(25 11.2 21)\"/><ellipse cx=\"20.8\" cy=\"21\" rx=\"3\" ry=\"3.6\" fill=\"url(#e)\" transform=\"rotate(-25 20.8 21)\"/><circle cx=\"11.5\" cy=\"20.8\" r=\"1.3\" fill=\"#fff\"/><circle cx=\"20.5\" cy=\"20.8\" r=\"1.3\" fill=\"#fff\"/><circle cx=\"11.7\" cy=\"21\" r=\".8\" fill=\"#111\"/><circle cx=\"20.3\" cy=\"21\" r=\".8\" fill=\"#111\"/><ellipse cx=\"16\" cy=\"25\" rx=\"1.7\" ry=\"1.15\" fill=\"#1A1820\"/><path d=\"M16 26.1v1M16 27.1q-1 .8-1.9.2M16 27.1q1 .8 1.9.2\" stroke=\"#1A1820\" stroke-width=\".55\" fill=\"none\" stroke-linecap=\"round\"/></g></svg>", "frog": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#B6F28A\"/><stop offset=\"1\" stop-color=\"#4FBF3A\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><circle cx=\"10\" cy=\"15\" r=\"4.6\" fill=\"url(#f)\"/><circle cx=\"22\" cy=\"15\" r=\"4.6\" fill=\"url(#f)\"/><ellipse cx=\"16\" cy=\"24\" rx=\"13\" ry=\"10\" fill=\"url(#f)\"/><circle cx=\"10\" cy=\"14.6\" r=\"2.9\" fill=\"#fff\"/><circle cx=\"22\" cy=\"14.6\" r=\"2.9\" fill=\"#fff\"/><ellipse cx=\"10.3\" cy=\"14.9\" rx=\"1.4\" ry=\"1.68\" fill=\"#16131F\"/><circle cx=\"10.75\" cy=\"14.3\" r=\"0.5319999999999999\" fill=\"#fff\"/><ellipse cx=\"21.7\" cy=\"14.9\" rx=\"1.4\" ry=\"1.68\" fill=\"#16131F\"/><circle cx=\"22.15\" cy=\"14.3\" r=\"0.5319999999999999\" fill=\"#fff\"/><path d=\"M9.5 24.5q6.5 4.5 13 0\" stroke=\"#24631A\" stroke-width=\".9\" fill=\"none\" stroke-linecap=\"round\"/><ellipse cx=\"8\" cy=\"22.5\" rx=\"1.8\" ry=\"1\" fill=\"#FF9FB8\" opacity=\".55\"/><ellipse cx=\"24\" cy=\"22.5\" rx=\"1.8\" ry=\"1\" fill=\"#FF9FB8\" opacity=\".55\"/></g></svg>", "pig": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7C5CFA\"/><stop offset=\"1\" stop-color=\"#6440F2\"/></linearGradient><radialGradient id=\"f\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFD7E3\"/><stop offset=\"1\" stop-color=\"#F49AB7\"/></radialGradient><radialGradient id=\"e\" cx=\".38\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFB7CC\"/><stop offset=\"1\" stop-color=\"#EE7FA4\"/></radialGradient><clipPath id=\"cl\"><rect width=\"32\" height=\"32\" rx=\"8\"/></clipPath></defs><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"url(#bg)\"/><g clip-path=\"url(#cl)\"><path d=\"M6.5 16L6 8.5L12.5 12.5Z\" fill=\"url(#e)\"/><path d=\"M25.5 16L26 8.5L19.5 12.5Z\" fill=\"url(#e)\"/><ellipse cx=\"16\" cy=\"23\" rx=\"12.5\" ry=\"11\" fill=\"url(#f)\"/><ellipse cx=\"11\" cy=\"20.5\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"11.45\" cy=\"19.9\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"21\" cy=\"20.5\" rx=\"1.55\" ry=\"1.8599999999999999\" fill=\"#16131F\"/><circle cx=\"21.45\" cy=\"19.9\" r=\"0.5890000000000001\" fill=\"#fff\"/><ellipse cx=\"16\" cy=\"25\" rx=\"4\" ry=\"2.9\" fill=\"url(#e)\"/><ellipse cx=\"14.6\" cy=\"25\" rx=\".75\" ry=\"1.05\" fill=\"#B24A6E\"/><ellipse cx=\"17.4\" cy=\"25\" rx=\".75\" ry=\"1.05\" fill=\"#B24A6E\"/></g></svg>"};
const TICON_IMG = { duck: 'data:image/png;base64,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' };
const TICON_N = {"duck": "오리", "cat": "고양이", "dog": "강아지", "bear": "곰", "rabbit": "토끼", "panda": "판다", "frog": "개구리", "pig": "돼지"};
const TICON_DEF = ["duck", "cat", "dog", "bear", "rabbit", "panda", "frog", "pig"];
const TI_MAX = 20; // v64 12/24 LUX "최대 20개까지"
/* 12/25 LUX "대시 해당 이벤트성 아이콘 이미지 적용 선택 할수 있게", "이대로 넣어 줘": 기본 제공 오리 24개. 그림 한 장(team-presets.webp, 6x4칸)에서 잘라 써요. 올린 아이콘 20개 한도와 따로 세요 */
const PRESET = [['p01', '설날'], ['p02', '하트'], ['p03', '벚꽃'], ['p04', '어린이날'], ['p05', '장마'], ['p06', '여름'], ['p07', '추석'], ['p08', '핼러윈'], ['p09', '리본'], ['p10', '네잎클로버'], ['p11', '생일'], ['p12', '크리스마스'], ['p13', '봄'], ['p14', '새싹'], ['p15', '어버이날'], ['p16', '단오'], ['p17', '현충일'], ['p18', '무더위'], ['p19', '무궁화'], ['p20', '태극기'], ['p21', '가을'], ['p22', '한글날'], ['p23', '첫눈'], ['p24', '연말']];
const PRESET_N = Object.fromEntries(PRESET), PRESET_BIG = {};
const CHIP_WORDS = ['메리', '새해', '설날', '추석', '생일', '축하', '사랑', '봄', '여름', '가을', '겨울', '첫눈', '화이팅', '감사', '한글날'];
let presetP = null;
function presetLoad() {
  if (presetP) return presetP;
  presetP = new Promise(ok => { const im = new Image(); im.onload = () => { try { const T = 320, cut = (i, sz) => { const c = document.createElement('canvas'); c.width = c.height = sz; c.getContext('2d').drawImage(im, (i % 6) * T, Math.floor(i / 6) * T, T, T, 0, 0, sz, sz); return c.toDataURL('image/png'); };
      PRESET.forEach(([k, n], i) => { TICON_IMG[k] = cut(i, 128); PRESET_BIG[k] = cut(i, T); TICON_N[k] = n; }); } catch (_) {} favUpdate.k = null; ok(true); try { render(); } catch (_) {} }; im.onerror = () => { presetP = null; ok(false); }; setTimeout(() => ok(!!PRESET_BIG.p01), 8000); im.src = 'team-presets.webp?v=1'; });
  return presetP;
}
const tiFromKey = k => PRESET_N[k] ? k : (tiList().find(x => ICK(x) === k) || null);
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
/* v65 12/24 LUX "하단 아이콘에 알림메세지가 잇으면 우상단 빨간 원 띄워주는거지??", "v65에 넣어줘": 설치 앱(작업 표시줄) 아이콘에 안 읽은 알림 수를 띄우고, 다 읽으면 지워요. 위치·색은 윈도우가 정해요 */
function appBadge(n) { try { if (!('setAppBadge' in navigator)) return; if (appBadge.n === n) return; appBadge.n = n; (n > 0 ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch (_) {} }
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
  document.title = S.pop ? (((D.chat_rooms || []).find(x => x.id === S.pop) || {}).name || '팀 채팅') + ' · 덕분에' : (n ? `(${n > 99 ? '99+' : n}) ` : '') + favUpdate.t;
  appBadge(n);
}
/* v64 12/24 LUX "이벤트 성으로 바뀌었으면", "특별한 날에 따라(생일자-생일축하이미지, 크리스마스 눈사람)", "2번도 시험해줘": 아이콘마다 사용 기간을 넣으면 그 기간에 보드·탭 아이콘이 바뀌고, 설치 앱 아이콘도 같은 그림 세트로 바꿔요 */
function hash32(x) { let h = 2166136261; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
const ICK = v => /^data:/.test(v || '') ? 'u' + hash32(v) : String(v || '');
const iconEv = () => (setting().features || {}).iconEv || {};
const kstDay = (off = 0) => new Date(Date.now() + 9 * 36e5 + off * 864e5).toISOString().slice(0, 10);
const mdIn = (md, a, b) => a <= b ? md >= a && md <= b : md >= a || md <= b;
const MD_RE = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, D_RE = /^\d{4}-\d{2}-\d{2}$/;
function evIconFor(off) { const it = evItemFor(off); return it ? it.v : null; }
/* v64 12/24 LUX "생일인경우 생일 날짜를 넣는게 아님", "생일, 추석, 설날 이런식으로": 아이콘마다 이벤트 종류를 골라요. 생일은 팀원 생일, 설날·추석은 해마다 양력 날짜를 계산(당일 앞뒤 하루), 직접 기간은 월-일 */
const EVT = [['', '없음'], ['range', '특정일'], ['seol', '설날'], ['chu', '추석'], ['bday', '생일']];
/* v72 12/27 LUX "매년 반복되는 공휴일과 절기는 그해 일자 전날에 자동 맞춰주고, 쓸날 종류에 넣어줘, 무더위는 초복중복말복에", "이대로 넣어줘", "현충일도 넣어줘":
   하루짜리는 전날과 당일, 대체공휴일이 붙으면 그날까지. 음력은 자동, 절기는 해의 위치로 계산, 무더위는 초복·중복·말복 */
const EVA = [['newyear', '신정', 'hol', 'md', '01-01', '신정'], ['samil', '삼일절', 'hol', 'md', '03-01', '3·1절'], ['labor', '노동절', 'hol', 'md', '05-01', '노동절'], ['child', '어린이날', 'hol', 'md', '05-05', '어린이날'], ['buddha', '부처님오신날', 'hol', 'lunar', [4, 8], '부처님오신날'], ['memorial', '현충일', 'hol', 'md', '06-06', '현충일'], ['consti', '제헌절', 'hol', 'md', '07-17', '제헌절'], ['liber', '광복절', 'hol', 'md', '08-15', '광복절'], ['found', '개천절', 'hol', 'md', '10-03', '개천절'], ['hangul', '한글날', 'hol', 'md', '10-09', '한글날'], ['xmas', '크리스마스', 'hol', 'md', '12-25', '성탄절'],
  ['ipchun', '입춘', 'term', 'sol', 315], ['boreum', '정월대보름', 'term', 'lunar', [1, 15]], ['chunbun', '춘분', 'term', 'sol', 0], ['dano', '단오', 'term', 'lunar', [5, 5]], ['haji', '하지', 'term', 'sol', 90], ['heat', '무더위', 'term', 'heat'], ['ipchu', '입추', 'term', 'sol', 135], ['chubun', '추분', 'term', 'sol', 180], ['dongji', '동지', 'term', 'sol', 270]];
const EVA_K = Object.fromEntries(EVA.map(x => [x[0], x])), EVN = Object.fromEntries([...EVT, ...EVA.map(x => [x[0], x[1]])]);
const EV_GROUPS = [['직접', ['', 'range']], ['공휴일', EVA.filter(x => x[2] === 'hol').map(x => x[0])], ['연휴', ['seol', 'chu']], ['절기·세시', EVA.filter(x => x[2] === 'term').map(x => x[0])], ['생일', ['bday']]];
/* 기본 제공 그림과 쓸 날 종류 기본 연결 (LUX "연결안 17가지 그대로") */
const EV_DEFMAP = { p24: 'newyear', p20: 'samil', p04: 'child', p17: 'memorial', p19: 'liber', p22: 'hangul', p12: 'xmas', p01: 'seol', p07: 'chu', p13: 'ipchun', p03: 'chunbun', p16: 'dano', p06: 'haji', p18: 'heat', p21: 'ipchu', p23: 'dongji', p11: 'bday' };
const CHIPP = [['tl', '왼쪽 위'], ['tr', '오른쪽 위'], ['bl', '왼쪽 아래'], ['br', '오른쪽 아래']]; // LUX "칩은 검은색 테두리 라인없고", "글씨 넣는 위치도 선택할 수 있게"
const lunarCache = {};
function lunarDay(y, lm, ld) { const key = y + '-' + lm + '-' + ld; if (key in lunarCache) return lunarCache[key];
  let out = null; try { const f = new Intl.DateTimeFormat('ko-KR-u-ca-dangi', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
    for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y + 1, 0, 1); t += 864e5) { const pt = f.formatToParts(new Date(t)), g = k => (pt.find(x => x.type === k) || {}).value || '', ms = g('month'); if (/윤|bis/.test(ms)) continue; if (parseInt(ms.replace(/\D/g, ''), 10) === lm && parseInt(g('day'), 10) === ld) { out = new Date(t).toISOString().slice(0, 10); break; } } } catch (_) {}
  return (lunarCache[key] = out); }
const dayAdd = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const subExt = (d, nm) => { let to = d; const H = HOL(); for (let k = 1; k <= 3; k++) { const dd = dayAdd(d, k), n = H[dd] || ''; if (/대체/.test(n) && n.includes(nm)) to = dd; } return to; };
function holWin(type, y) { const c = type === 'seol' ? lunarDay(y, 1, 1) : lunarDay(y, 8, 15); return c ? [dayAdd(c, -1), subExt(dayAdd(c, 1), type === 'seol' ? '설날' : '추석')] : null; }
/* 절기: 해의 황경이 그 도(deg)를 지나는 날(한국 시간) */
const sunLon = jd => { const T = (jd - 2451545) / 36525, r = Math.PI / 180, M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * r, L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T, C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M), om = (125.04 - 1934.136 * T) * r; return (((L0 + C - 0.00569 - 0.00478 * Math.sin(om)) % 360) + 360) % 360; };
const termCache = {};
function solarTerm(y, deg) { const key = y + ':' + deg; if (key in termCache) return termCache[key]; let out = null;
  const jdOf = t => t / 864e5 + 2440587.5 - 9 / 24, past = (a, b) => { const da = (deg - a + 360) % 360, db = (deg - b + 360) % 360; return da < 90 && db > 270; };
  for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y + 1, 0, 1); t += 864e5) { if (past(sunLon(jdOf(t)), sunLon(jdOf(t + 864e5)))) { out = new Date(t).toISOString().slice(0, 10); break; } }
  return (termCache[key] = out); }
/* 삼복: 하지 뒤 셋째·넷째 경일(초복·중복), 입추 뒤 첫 경일(말복) */
const gyeong = d => ((Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5) + 2440588 + 9) % 10) === 6;
function sambok(y) { const ha = solarTerm(y, 90), ip = solarTerm(y, 135); if (!ha || !ip) return []; const ks = []; let d = dayAdd(ha, 1); while (ks.length < 4) { if (gyeong(d)) ks.push(d); d = dayAdd(d, 1); } d = ip; while (!gyeong(d)) d = dayAdd(d, 1); return [ks[2], ks[3], d]; }
function autoWins(k, y) { const e = EVA_K[k]; if (!e) return []; const one = (d, nm) => d ? [[dayAdd(d, -1), nm ? subExt(d, nm) : d]] : [];
  if (e[3] === 'md') return one(`${y}-${e[4]}`, e[5]);
  if (e[3] === 'lunar') return one(lunarDay(y, e[4][0], e[4][1]), e[5]);
  if (e[3] === 'sol') return one(solarTerm(y, e[4]));
  if (e[3] === 'heat') return sambok(y).flatMap(d => one(d));
  return []; }
const winsNext = (k, today) => { for (const y of [+today.slice(0, 4), +today.slice(0, 4) + 1]) { const w = (k === 'seol' || k === 'chu') ? [holWin(k, y)].filter(Boolean) : autoWins(k, y), f = w.filter(x => x[1] >= today); if (f.length) return f; } return []; };
/* 예전(기간 칩) 저장 모양도 읽어요 */
function evItems() { const e = iconEv(); if (e.items) return e.items; const o = {}; (e.sched || []).forEach(x => { if (x && x.k) o[x.k] = { type: 'range', from: x.from, to: x.to }; }); if (e.bday) o[e.bday] = { ...(o[e.bday] || {}), type: 'bday' }; return o; }
function evItemFor(off) {
  const f = (D.settings && D.settings[0] && D.settings[0].features) || null; if (!f || !f.iconEv) return null;
  const day = kstDay(off), md = day.slice(5), y = +day.slice(0, 4), L = Array.isArray(f.teamIcons) ? f.teamIcons : TICON_DEF, find = k => L.find(x => ICK(x) === k) || (PRESET_N[k] ? k : null), items = evItems(), ent = Object.entries(items);
  const hit = pred => { for (const [k, it] of ent) if (it && pred(it)) { const v = find(k); if (v) return { k, v, it }; } return null; };
  /* 12/25 LUX "생일은 팀원 생일 정보 기입한 날에 맞춰서 전날 과 당일날 적용": 생일 전날·당일 이틀(설치 앱 하루 일찍 설정과 상관없이 같음)
     v72 12/27 겹치면: 올해만 정한 특정일 > 생일 > 설날·추석 연휴 > 공휴일 > 무더위·절기 > 매년 특정일 */
  const inAuto = it => { const e = EVA_K[it.type]; return e && [y - 1, y, y + 1].some(yy => autoWins(it.type, yy).some(w => day >= w[0] && day <= w[1])); };
  return hit(it => it.type === 'range' && it.once && D_RE.test(it.fromD || '') && D_RE.test(it.toD || '') && day >= it.fromD && day <= it.toD)
    || (S.bday && (S.bday.today || S.bday.tomorrow) && hit(it => it.type === 'bday'))
    || hit(it => (it.type === 'seol' || it.type === 'chu') && [y - 1, y, y + 1].some(yy => { const w = holWin(it.type, yy); return w && day >= w[0] && day <= w[1]; }))
    || hit(it => EVA_K[it.type] && EVA_K[it.type][2] === 'hol' && inAuto(it))
    || hit(it => EVA_K[it.type] && EVA_K[it.type][2] === 'term' && inAuto(it))
    || hit(it => it.type === 'range' && !it.once && MD_RE.test(it.from || '') && MD_RE.test(it.to || '') && mdIn(md, it.from, it.to));
}
const mdTxt = x => `${+x.slice(0, 2)}/${+x.slice(3)}`;
const evLabel = it => !it || !it.type ? '' : it.type === 'range' ? (it.once ? (D_RE.test(it.fromD || '') ? (it.toD < kstDay() ? '지남' : `${mdTxt(it.fromD.slice(5))}~${mdTxt(it.toD.slice(5))}`) : '특정일') : MD_RE.test(it.from || '') ? `${mdTxt(it.from)}~${mdTxt(it.to)}` : '특정일') : EVN[it.type];
const evDefLeft = () => { const items = evItems(), used = new Set(Object.values(items).map(x => x && x.type).filter(Boolean)); return Object.entries(EV_DEFMAP).filter(([k, ty]) => !(items[k] && items[k].type) && !used.has(ty)); };
function tiEvTag(v, i) { const it = evItems()[ICK(v)], lb = evLabel(it); return `<button type="button" class="tiev${lb ? ' on' : ''}${it && it.type === 'range' ? ' rg' : ''}" data-tiev="${esc(ICK(v))}" title="이 팀 아이콘을 쓸 날 정하기">${lb || '쓸 날'}</button>`; }
function tiEvPanel(l, ev) {
  const key = S.tiEv, v = key != null ? tiFromKey(key) : null;
  if (!v) return `<label class="tgrow s tiearly"><span class="tgt"><b>설치 앱 아이콘은 하루 일찍 바꾸기</b><span class="note">설치한 앱은 크롬이 확인하는 데 하루쯤 걸려서, 정한 날 하루 전에 미리 바꿔요</span></span><input type="checkbox" class="tg" data-tiearly="1" ${ev.early !== false ? 'checked' : ''} aria-label="설치 앱 아이콘 하루 일찍 바꾸기"></label>${evDefLeft().length ? `<div class="evdef"><span class="note">기본 제공 그림 ${evDefLeft().length}개를 어울리는 쓸 날(공휴일·절기·생일)에 한 번에 연결해요. 이미 정한 그림과 종류는 그대로 둬요.</span><button type="button" class="btn s so" data-a="evdefsave">기본 연결 저장</button></div>` : ''}`;
  const k = ICK(v), saved = evItems()[k] || {}, y = +kstDay().slice(0, 4);
  const d = S.tiEvD && S.tiEvD.k === k ? S.tiEvD : (S.tiEvD = { k, ...saved, type: saved.type || '', rep: saved.type === 'range' ? !saved.once : true, fd: saved.once ? saved.fromD : (saved.from ? `${y}-${saved.from}` : ''), td: saved.once ? saved.toD : (saved.to ? `${y}-${saved.to}` : '') });
  const t = d.type || '', hw = (t === 'seol' || t === 'chu') ? (holWin(t, y) && kstDay() <= holWin(t, y)[1] ? holWin(t, y) : holWin(t, y + 1)) : null, nm = PRESET_N[k] || tiName(v, l.indexOf(v));
  return `<div class="tievp"><div class="tievh">${tIconImg(v)}<b>${esc(nm)} · 쓸 날</b><span class="note">고른 그림은 정한 날에만 팀 아이콘으로 바뀌고, 지나면 기본 오리로 돌아가요</span></div>
    <div class="tievrow"><span class="tievl">쓸 날 종류</span><div class="evgrp" role="radiogroup" aria-label="쓸 날 종류">${EV_GROUPS.map(([gn, ks]) => `<div class="evgr"><span class="evgn">${gn}</span><div class="evtch">${ks.map(x => `<button type="button" class="evt${t === x ? ' on' : ''}" data-evt="${x}" role="radio" aria-checked="${t === x}">${EVN[x]}</button>`).join('')}</div></div>`).join('')}</div></div>
    ${EVA_K[t] ? (() => { const w = winsNext(t, kstDay()), f = x => `${mdTxt(x[0].slice(5))}~${mdTxt(x[1].slice(5))}`; return `<p class="note evx">${t === 'heat' ? '초복·중복·말복 세 번, 각각 전날과 당일에 바뀌어요.' : '전날과 당일에 바뀌어요. 대체공휴일이 붙으면 그날까지 이어져요.'} 해마다 날짜를 자동으로 계산해요.${w.length ? ` 다음은 ${w.map(f).join(', ')}이에요.` : ''}</p>`; })() : ''}
    ${t === 'range' ? `<div class="tievrow"><span class="tievl">날짜</span><div class="tievr"><input class="f" type="date" id="tiF" value="${esc(d.fd || '')}" aria-label="시작 날짜"><span class="note">~</span><input class="f" type="date" id="tiT" value="${esc(d.td || '')}" aria-label="끝 날짜"><label class="tgrow s tirep"><span class="tgt"><b>매년 반복</b></span><input type="checkbox" class="tg" id="tiRp" ${d.rep !== false ? 'checked' : ''} aria-label="매년 반복"></label></div></div>
      <p class="note evx">${d.rep !== false ? '해마다 같은 날짜에 바뀌어요.' : '올해 한 번만 바뀌고, 지나면 "지남"으로 보여요.'} 날짜를 넣지 않으면 적용되지 않아요.</p>` : ''}
    ${t === 'bday' ? `<p class="note evx">내 정보에 생일을 넣고 "팀 아이콘이 바뀌어도 괜찮아요"를 켠 팀원의 생일 전날과 당일, 이틀 동안 자동으로 바뀌어요. 날짜는 넣지 않아요. 누구 생일인지는 보이지 않아요.</p>` : ''}
    ${hw ? `<p class="note evx">음력이라 해마다 양력 날짜를 자동으로 계산해요. 연휴 내내 바뀌고, 대체공휴일이 붙으면 그날까지예요. 다음은 ${mdTxt(hw[0].slice(5))}~${mdTxt(hw[1].slice(5))}이에요.</p>` : ''}
    ${t ? `<div class="tievrow"><span class="tievl">로고 밑 문구</span><div class="tichips">${CHIP_WORDS.map(w => `<button type="button" class="fc${(d.chip || '') === w ? ' on' : ''}" data-tichip="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>
    <div class="tievrow"><span class="tievl"></span><div class="tievr"><input class="f" id="tiCh" maxlength="3" placeholder="3자까지" value="${esc(d.chip || '')}" aria-label="로고 밑 문구"><span class="note">정해 둔 문구를 누르거나 직접 적어요 · 3자까지 · 왼쪽 위 로고 밑에만 보여요. 비우면 글자 없이 그림만 바뀌어요</span></div></div>
    <label class="tgrow s"><span class="tgt"><b>띄울 문구 (선택)</b><span class="note">켜면 그날 보드 맨 위에 한 줄로 띄워요</span></span><input type="checkbox" class="tg" id="tiMo" ${d.msgOn ? 'checked' : ''} aria-label="띄울 문구 켜기"></label>
    ${d.msgOn ? `<input class="f evmsg" id="tiMs" maxlength="60" placeholder="예: 오늘은 우리 팀원의 생일이에요. 함께 축하해 주세요!" value="${esc(d.msg || '')}">` : ''}` : ''}
    <div class="mact" style="justify-content:flex-start"><button type="button" class="btn s pr" data-a="tievsave">저장</button><button type="button" class="btn s gh" data-a="tievclear">쓸 날 지우기</button><button type="button" class="btn s gh" data-a="tievclose">닫기</button></div>
    <p class="note">저장하면 설치 앱 아이콘 세트도 이 그림으로 만들어 둬요.</p></div>`;
}
function evDraft() { const d = { ...(S.tiEvD || {}) }, g = id => $('#' + id); if (g('tiF')) d.fd = g('tiF').value.trim(); if (g('tiT')) d.td = g('tiT').value.trim(); if (g('tiRp')) d.rep = g('tiRp').checked; if (g('tiMo')) d.msgOn = g('tiMo').checked; if (g('tiMs')) d.msg = g('tiMs').value; if (g('tiCh')) d.chip = g('tiCh').value; return (S.tiEvD = d); }
async function iconEvSave(ev, msg) { const f = setting().features || {}; const ok = await BE.upd('settings', { id: 1 }, { features: { ...f, iconEv: ev } }); if (ok && msg) toast(msg); return ok; }
/* 설치 앱 아이콘 세트: 그림 하나로 512·192·마스커블 512·아이폰 180을 만들어 수파베이스 공개 저장소 app-icons/<키>/ 에 올리고, 그 그림을 쓰는 manifest도 같이 올려요 */
function iconSrcUrl(v) { if (PRESET_BIG[v]) return PRESET_BIG[v]; if (TICON_IMG[v]) return TICON_IMG[v]; if (/^data:image\//.test(v || '')) return v; return TICON[v] ? svgUrl(TICON[v]) : TICON_IMG.duck; }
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
    const mHref = st && BE.kind === 'sb' ? appIconUrl(`${k}/manifest.json`) + '?v=' + st : 'manifest.webmanifest?v=70', aHref = st && BE.kind === 'sb' ? appIconUrl(`${k}/apple-touch-icon.png`) + '?v=' + st : 'apple-touch-icon.png';
    const lm = document.querySelector('link[rel="manifest"]'), la = document.querySelector('link[rel="apple-touch-icon"]');
    if (lm && lm.getAttribute('href') !== mHref) lm.setAttribute('href', mHref);
    if (la && la.getAttribute('href') !== aHref) la.setAttribute('href', aHref);
  } catch (_) {}
}
async function bdayRefresh() { if (BE.kind !== 'sb') return; const r = await BE.sb.rpc('birthday_flags'); if (!r.error && r.data) { const nb = { today: !!r.data.today, tomorrow: !!r.data.tomorrow }; if (!S.bday || S.bday.today !== nb.today || S.bday.tomorrow !== nb.tomorrow) { S.bday = nb; render(); } } }
/* v64 12/24 LUX "내정보에 본인 생일 넣는것 해줘, 양력 음력 선택", "선택사항": 본인만 넣고, 본인과 관리자만 봐요(서버). 음력은 해마다 양력 날짜로 바꿔 저장해요 */
async function bdLoad() { const m = S.modal; if (!m || m.k !== 'me') return; let r = null;
  if (BE.kind === 'sb') { const q = await BE.sb.from('member_birthdays').select('month,day,lunar,leap,team_icon').eq('user_id', S.me).maybeSingle(); if (q.error) { m.bdErr = true; } else r = q.data; } else r = S.demoBd || null;
  if (S.modal === m) { m.bd = r; m.bdOk = true; render(); } }
function bdFields(m) {
  if (!m.bdOk) return `<label class="l">생일 (선택)</label><p class="note">불러오는 중이에요…</p>`;
  const b = m.bd || {}, mo = b.month || '', dy = b.day || '';
  return `<label class="l" for="bdM">생일 (선택)</label><div class="bdrow"><select class="f" id="bdCal" aria-label="양력 음력"><option value="s"${b.lunar ? '' : ' selected'}>양력</option><option value="l"${b.lunar ? ' selected' : ''}>음력</option></select>
    <select class="f" id="bdM" aria-label="생일 월"><option value="">월</option>${[...Array(12)].map((_, i) => `<option value="${i + 1}"${+mo === i + 1 ? ' selected' : ''}>${i + 1}월</option>`).join('')}</select>
    <select class="f" id="bdD" aria-label="생일 일"><option value="">일</option>${[...Array(31)].map((_, i) => `<option value="${i + 1}"${+dy === i + 1 ? ' selected' : ''}>${i + 1}일</option>`).join('')}</select>
    <label class="note bdleap"><input type="checkbox" id="bdLeap"${b.leap ? ' checked' : ''}> 윤달 (음력만)</label></div>
    <label class="bdti"><input type="checkbox" id="bdTi"${b.team_icon ? ' checked' : ''}><span>내 생일에 팀 아이콘이 바뀌어도 괜찮아요<small class="note">이름은 보이지 않고 그림만 바뀌어요. 끄면 내 생일엔 바뀌지 않아요.</small></span></label>
    <p class="note">넣지 않아도 돼요. 지우려면 월을 "월"로 두고 저장해요.${m.bdErr ? ' 지금은 생일을 불러오지 못했어요.' : ''}</p>`;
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
const bdRead = () => ({ mo: +(($('#bdM') || {}).value || 0), dy: +(($('#bdD') || {}).value || 0), lunar: (($('#bdCal') || {}).value) === 'l', leapC: !!($('#bdLeap') || {}).checked, ti: !!($('#bdTi') || {}).checked });
async function bdSave(m, v) {
  if (!m.bdOk || m.bdErr) return true;
  const { mo, dy, lunar } = v, leap = lunar && v.leapC, b = m.bd;
  if (!mo) { if (!b) return true; if (BE.kind === 'sb') { const r = await BE.sb.from('member_birthdays').delete().eq('user_id', S.me); if (r.error) { toast('생일을 지우지 못했어요: ' + r.error.message); return false; } } else S.demoBd = null; return true; }
  if (!dy) { toast('생일 날짜(일)를 골라 주세요'); return false; }
  if (!lunar && dy > new Date(Date.UTC(2024, mo, 0)).getUTCDate()) { toast('그 달에는 없는 날짜예요'); return false; }
  if (lunar && dy > 30) { toast('음력은 30일까지예요'); return false; }
  if (b && b.month === mo && b.day === dy && !!b.lunar === lunar && !!b.leap === leap && !!b.team_icon === !!v.ti) return true;
  const y0 = new Date(Date.now() + 9 * 36e5).getUTCFullYear() - 1, sd = lunar ? lunarToSolar(mo, dy, leap, y0, 16) : solarDates(mo, dy, y0, 16);
  const row = { user_id: S.me, month: mo, day: dy, lunar, leap, solar_dates: sd, team_icon: !!v.ti, updated_at: new Date().toISOString() };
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
/* v65 12/24 LUX "아이폰설치 법/안드로이드 설치법 안내 각각 이미지와 설치방법 안내서", "위치는 내정보위 모바일 아이콘+", "텍스트는 수정가능하게", "링크주소도 같이 넣어주고", "2번으로", "모바일 앱아이콘 설치법", "이대로 넣어줘"
   그림에는 글자를 넣지 않고, 글은 모두 화면 글자로 둬서 관리자가 "문구 편집"으로 고쳐요(settings.features.mobGuide) */
const MOBG_DEF = {
  intro: '홈 화면에 아이콘을 만들어 두면 앱처럼 바로 열 수 있어요. 로그인은 한 번만 하면 돼요.',
  addr: '휴대폰에서 사파리(아이폰) 또는 크롬(안드로이드)을 열고, 주소창에 아래 주소를 입력해 접속해 주세요.',
  iosNote: '아이폰은 크롬이 아니라 꼭 사파리에서 해야 홈 화면에 추가돼요.',
  ios: [['사파리로 열기', '사파리에서 보드 주소를 열고 로그인해요'], ['공유 버튼 누르기', '아래쪽 네모에 화살표 모양 버튼이에요'], ['홈 화면에 추가', '안 보이면 메뉴를 아래로 내리거나 "더 보기"를 눌러요'], ['이름 확인 후 추가', '이름이 "덕분에"인지 보고 오른쪽 위 "추가"를 눌러요']],
  and: [['크롬으로 열기', '크롬에서 보드를 열고 오른쪽 위 점 세 개를 눌러요'], ['앱 설치 누르기', '"앱 설치" 또는 "홈 화면에 추가"를 눌러요'], ['설치 누르기', '이름이 "덕분에"인지 보고 설치를 눌러요'], ['홈 화면에서 열기', '오리 아이콘을 누르면 바로 열려요']]
};
const mobG = () => { const g = (setting().features || {}).mobGuide || {}, d = MOBG_DEF, st = (k) => (Array.isArray(g[k]) && g[k].length === d[k].length ? g[k].map((x, i) => [String((x || [])[0] || d[k][i][0]), String((x || [])[1] || d[k][i][1])]) : d[k]);
  return { intro: g.intro || d.intro, addr: g.addr || d.addr, iosNote: g.iosNote || d.iosNote, ios: st('ios'), and: st('and') }; };
const BOARD_URL = () => { try { return new URL('./', location.href).href; } catch (_) { return location.href; } };
const MOB_IC = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.8" width="10" height="18.4" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.5 18h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const MOBG_NEW_UNTIL = '2027-01-08';
const mobgNew = () => { try { return !localStorage.getItem('mobg1') && new Date().toISOString().slice(0, 10) < MOBG_NEW_UNTIL; } catch (_) { return false; } };
/* 그림: 휴대폰 틀 안에 회색 막대와 빨간 테두리만, 글자 없음 */
function mobPic(os, i) {
  const bar = (x, y, w, h = 16) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#E7E5F0"/>`, ln = (x, y, w) => `<rect x="${x}" y="${y - 3}" width="${w}" height="6" rx="3" fill="#C8C5D7"/>`, hl = (x, y, w, h) => `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="6" fill="none" stroke="#E5484D" stroke-width="3"/>`;
  const rows = (y0, n = 4) => [...Array(n)].map((_, k) => bar(14, y0 + k * 28, 92, 20)).join('');
  const P = {
    ios: [
      () => `${bar(10, 24, 100)}${ln(46, 32, 28)}${hl(10, 24, 100, 16)}${rows(52)}`,
      () => `${rows(30)}<rect x="8" y="176" width="104" height="24" fill="#EBEAF2"/><rect x="53" y="182" width="14" height="14" fill="none" stroke="#1E6EDC" stroke-width="2"/><path d="M60 178v12M56 182l4-4 4 4" fill="none" stroke="#1E6EDC" stroke-width="2"/>${hl(51, 177, 18, 21)}`,
      () => `<rect x="8" y="70" width="104" height="130" rx="10" fill="#fff" stroke="#DCDAE6"/>${ln(16, 88, 18)}${ln(16, 116, 30)}${ln(16, 144, 60)}${ln(16, 172, 30)}${hl(10, 136, 100, 16)}`,
      () => `${ln(32, 34, 52)}<rect x="94" y="28" width="16" height="12" rx="4" fill="#C8C5D7"/>${hl(92, 26, 20, 16)}<rect x="16" y="56" width="28" height="28" rx="7" fill="#FFD65A"/><rect x="52" y="62" width="54" height="16" rx="4" fill="none" stroke="#C8C5D7"/>${ln(56, 70, 26)}`
    ],
    and: [
      () => `${bar(10, 24, 86)}${ln(40, 32, 28)}<circle cx="106" cy="27" r="1.6" fill="#555"/><circle cx="106" cy="32" r="1.6" fill="#555"/><circle cx="106" cy="37" r="1.6" fill="#555"/>${hl(100, 24, 12, 16)}${rows(52)}`,
      () => `<rect x="30" y="24" width="84" height="126" rx="8" fill="#fff" stroke="#DCDAE6"/>${ln(38, 40, 22)}${ln(38, 68, 16)}${ln(38, 96, 50)}${ln(38, 124, 40)}${hl(32, 88, 80, 16)}${hl(32, 116, 80, 16)}`,
      () => `<rect x="10" y="70" width="100" height="80" rx="10" fill="#fff" stroke="#DCDAE6"/><rect x="20" y="82" width="24" height="24" rx="6" fill="#FFD65A"/>${ln(52, 94, 22)}<rect x="82" y="128" width="20" height="12" rx="4" fill="#C8C5D7"/>${hl(80, 126, 24, 16)}`,
      () => `${[0, 1, 2].map(k => [0, 1, 2].map(j => `<rect x="${14 + j * 34}" y="${40 + k * 40}" width="24" height="24" rx="6" fill="${k === 2 && j === 1 ? '#FFD65A' : '#E7E5F0'}"/>`).join('')).join('')}${hl(48, 120, 24, 24)}`
    ]
  };
  return `<svg class="mobpic" viewBox="0 0 120 210" aria-hidden="true"><rect x="1.5" y="1.5" width="117" height="207" rx="18" fill="#F8F7FD" stroke="#3C3C4B" stroke-width="3"/><rect x="45" y="8" width="30" height="6" rx="3" fill="#3C3C4B"/>${P[os][i]()}</svg>`;
}
function mobGuideBody(m) {
  const g = (m.edit && m.draft) || mobG(), os = m.os || 'ios', ed = !!m.edit && isOwner(), L = g[os], url = BOARD_URL();
  const cards = L.map(([t, d], i) => `<div class="mobc"><span class="mobn">${i + 1}</span>${mobPic(os, i)}${ed ? `<input class="f" data-mobt="${os}|${i}" maxlength="30" value="${esc(t)}" aria-label="${i + 1}단계 제목"><textarea class="f" data-mobd="${os}|${i}" rows="2" maxlength="80" aria-label="${i + 1}단계 설명">${esc(d)}</textarea>` : `<b>${esc(t)}</b><p>${esc(d)}</p>`}</div>`).join('');
  return `<div class="mobh"><h2>모바일 앱아이콘 설치</h2>${isOwner() ? `<button type="button" class="btn s ${ed ? 'gh' : ''}" data-a="${ed ? 'mobgx' : 'mobged'}">${ed ? '편집 그만' : '문구 편집'}</button>` : ''}</div>
    ${ed ? `<textarea class="f" id="mobIntro" rows="2" maxlength="120" aria-label="첫 안내 문구">${esc(g.intro)}</textarea>` : `<p class="note mobin">${esc(g.intro)}</p>`}
    <div class="mobaddr">${ed ? `<textarea class="f" id="mobAddr" rows="2" maxlength="120" aria-label="주소 안내 문구">${esc(g.addr)}</textarea>` : `<p>${esc(g.addr)}</p>`}<div class="mobu"><input class="f" readonly value="${esc(url)}" aria-label="보드 주소" id="mobUrl"><button type="button" class="btn s pr" data-a="mobcopy">주소 복사</button></div></div>
    <div class="mobtab" role="tablist">${[['ios', '아이폰'], ['and', '안드로이드']].map(([k, n]) => `<button type="button" role="tab" data-mobos="${k}" aria-selected="${os === k}">${n}</button>`).join('')}</div>
    <div class="mobgrid">${cards}</div>
    ${os === 'ios' ? (ed ? `<input class="f" id="mobNote" maxlength="80" value="${esc(g.iosNote)}" aria-label="아이폰 안내 줄">` : `<p class="mobnote">${esc(g.iosNote)}</p>`) : ''}
    <div class="mact">${ed ? `<button type="button" class="btn gh" data-a="mobgreset">기본 문구로</button><button type="button" class="btn pr" data-a="mobgsave">저장</button>` : `<button type="button" class="btn" data-a="mclose">닫기</button>`}</div>`;
}
function mobDraft() { const m = S.modal; if (!m || m.k !== 'mobg' || !m.edit) return; const g = m.draft || (m.draft = JSON.parse(JSON.stringify(mobG())));
  const v = id => { const e = $('#' + id); return e ? e.value : null; }; if (v('mobIntro') != null) g.intro = v('mobIntro'); if (v('mobAddr') != null) g.addr = v('mobAddr'); if (v('mobNote') != null) g.iosNote = v('mobNote');
  document.querySelectorAll('[data-mobt]').forEach(e => { const [o, i] = e.dataset.mobt.split('|'); g[o][+i][0] = e.value; });
  document.querySelectorAll('[data-mobd]').forEach(e => { const [o, i] = e.dataset.mobd.split('|'); g[o][+i][1] = e.value; }); return g; }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-mobos]'); if (!b || !S.modal || S.modal.k !== 'mobg') return; e.preventDefault(); mobDraft(); S.modal.os = b.dataset.mobos; render(); });
function tiPicker() {
  const l = tiList(), cur = baseIcon(), full = l.length >= TI_MAX, miss = TICON_DEF.filter(k => !l.includes(k)), ev = iconEv(), own = isOwner(), tab = S.tiTab || 'preset';
  if (!presetP) presetLoad();
  const tabs = `<div class="titabs" role="tablist"><button type="button" class="fc${tab === 'preset' ? ' on' : ''}" data-titab="preset" role="tab" aria-selected="${tab === 'preset'}">기본 제공 ${PRESET.length + 1}</button><button type="button" class="fc${tab === 'mine' ? ' on' : ''}" data-titab="mine" role="tab" aria-selected="${tab === 'mine'}">올린 아이콘 ${l.length}/${TI_MAX}</button></div>`;
  const preset = `<div class="tigrid tipre"><div class="tiw"><button type="button" class="tib" data-tibase="duck" aria-pressed="${cur === 'duck'}" title="기본 오리">${tIconImg('duck')}<span>기본 오리</span></button><span class="tiev on tibasechip">기본</span></div>
    ${PRESET.map(([k, n]) => `<div class="tiw"><button type="button" class="tib" data-tiev="${k}" aria-pressed="${S.tiEv === k}" title="${esc(n)} · 쓸 날 정하기">${tIconImg(k)}<span>${esc(n)}</span></button>${tiEvTag(k, 0)}</div>`).join('')}</div>
    <p class="note">그림을 누르고 쓸 날을 정하면 그날만 팀 아이콘으로 바뀌어요. 쓸 날이 없는 날엔 기본 오리가 보여요. 기본 제공 그림은 올린 아이콘 ${TI_MAX}개 한도와 따로 세요.</p>`;
  const mine = `<div class="tigrid">${l.map((v, i) => `<div class="tiw"><button type="button" class="tib" data-ti="${i}" aria-pressed="${cur === v}" title="${esc(tiName(v, i))}">${tIconImg(v)}<span>${esc(tiName(v, i))}</span></button>${l.length > 1 && v !== 'duck' ? `<button type="button" class="tidel" data-tidel="${i}" aria-label="${esc(tiName(v, i))} 지우기" title="목록에서 지우기">${ic('x')}</button>` : ''}${own ? tiEvTag(v, i) : ''}</div>`).join('')}
    ${full ? `<button type="button" class="tib tiup full" data-a="tifull" title="추가 등록"><span class="tiplus">+</span><span>추가 등록</span></button>` : `<label class="tib tiup" title="추가 등록"><input type="file" data-tifile="1" accept="image/*" hidden><span class="tiplus">+</span><span>추가 등록</span></label>`}</div>
    ${full ? `<p class="tifullmsg" role="alert">아이콘은 ${TI_MAX}개까지만 등록할 수 있어 더 이상 추가할 수 없어요. 새 아이콘을 올리려면 기존 아이콘 하나를 지워 주세요.</p>` : ''}
    <p class="note">누르면 바로 바뀌어요. 목록에는 ${TI_MAX}개까지 둘 수 있어요 (지금 ${l.length}개). 오리는 기본 아이콘이라 지울 수 없어요. 올린 이미지는 가운데를 정사각형으로 잘라 96px로 줄여요. 움직이는 GIF는 300KB까지 그대로 올라가고 ${TI_GIF_N}개까지 둘 수 있어요.${miss.length && !full ? ` <button type="button" class="lnk" data-a="tirestore">지운 기본 동물 다시 넣기 (${miss.length})</button>` : ''}</p>`;
  return `<div class="tiset"><div class="tinow">${tIconImg(null, 'tibig')}<span class="note">지금 아이콘</span></div><div class="timain">${tabs}${tab === 'preset' ? preset : mine}</div></div>
    ${own ? tiEvPanel(l, ev) : ''}`;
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
   장당 2MB까지, 올리기 전에 브라우저에서 줄여요(가로 2560px·1,600만 화소 넘으면 축소, WebP 85%, GIF는 그대로).
   파일은 비공개 저장소(task-images)에 두고, 로그인한 팀원만 1시간짜리 서명 링크로 봐요.
   올리기: 그 업무를 고칠 수 있는 사람 / 지우기: 올린 사람·업무 만든 사람·파트장 이상 (서버 정책에서도 같게 막아요).
   용량: 업무 하나에 2장·합계 3MB까지(첨부 칸은 하나씩 늘어나요). 전체는 무료 1GB를 1000MB로 보고, 900MB부터 관리자에게 경고, 950MB부터 서버가 새 업로드를 막아요. */
const IMG_MB = 1024 * 1024, IMG_MAX = 2 * IMG_MB, IMG_PER_TASK = 2, IMG_TASK_MAX = 3 * IMG_MB; // 12/26 LUX "3개였던것을 2개까지, 개당 2MB 최대 3MB": 업무당 2장, 장당 2MB, 합계 3MB (12/23엔 3장·3MB·5MB)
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
const urgMk = t => (t && t.is_test && isRealOwner() ? '<span class="testmk" title="테스트 업무 · 나만 보여요">테스트</span>' : '') + (t && t.pri === 'urgent' ? '<span class="urgmk" title="긴급" aria-label="긴급">급</span>' : '');
/* v68 12/26 LUX "테스트모드 넣어줘": 관리자만. 켜 둔 동안 만든 업무는 서버에서 관리자에게만 보이고, 알림은 다른 사람에게 가지 않고, 평가 계산에서 빠져요 */
const testOn = () => { try { return isRealOwner() && !previewing() && localStorage.getItem('dk_test') === '1'; } catch (e) { return false; } };
const testBanner = () => testOn() ? '<div class="banner w testbar">테스트 모드가 켜져 있어요. 지금 만드는 업무는 나만 보이고, 알림은 다른 사람에게 가지 않아요. <button type="button" class="btn s so" data-a="testoff">끄기</button></div>' : '';
const clip = t => urgMk(t) + clip0(t);
/* v68 12/26 LUX "첨부 이미지 View+에서 토글스위치 기능으로 넣어주고 기본설정은 off": 업무 리스트·보드 제목 옆 이미지 표시 */
const clipShow = () => prefRaw('clipShow') === true;
const clipSw = () => `<div class="note" style="margin-top:6px">제목 옆</div><label class="vmi"><input type="checkbox" class="tg" data-clipsw="1"${clipShow() ? ' checked' : ''}> 첨부 이미지 표시</label>`;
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
      // 남은 용량(장당 2MB, 업무 합계 3MB)에 맞을 때까지 화질·크기를 조금씩 낮춰요
      for (const [q, z] of [[.75, 1], [.65, 1], [.65, .8], [.6, .65], [.55, .5]]) {
        if (main.size <= budget) break;
        const cw = Math.max(1, Math.round(w * z)), ch = Math.max(1, Math.round(h * z)), c = document.createElement('canvas'); c.width = cw; c.height = ch;
        const g = c.getContext('2d'); if (enc === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); } g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, cw, ch);
        const b = await toBlob(c, enc, q); if (b && b.size < main.size) { main = b; type = b.type || enc; w = cw; h = ch; }
      }
    }
    if (!IMG_TYPES.test(type)) type = file.type;
    if (main.size > IMG_MAX) throw new Error(`${nm}: 줄여도 ${fsz(main.size)}라 2MB를 넘어요`);
    if (main.size > budget) throw new Error(`${nm}: 줄여도 ${fsz(main.size)}라 이 업무의 남은 용량(${fsz(budget)})을 넘어요. 업무당 합계 3MB까지예요`);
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
  if (taskUsed(taskId) >= IMG_TASK_MAX - 50 * 1024) return toast('이 업무의 이미지 합계가 3MB에 닿았어요. 하나를 지운 뒤 붙여 주세요');
  const cut = list.length > room; if (cut) list = list.slice(0, room);
  if (imgUsed() >= IMG_STOP) { S.modal = { k: 'info', title: '저장 공간이 거의 찼어요', lines: [`이미지 저장 공간 1GB 중 ${fsz(imgUsed())}를 쓰고 있어요. 950MB부터는 새 이미지를 올릴 수 없어요.`, '시안 리뷰의 "업무 이미지"에서 끝난 업무의 이미지를 내려받아 두고 지워 주세요.'] }; return render(); }
  S.imgBusy = { task: taskId, n: list.length, i: 0 }; render();
  const fails = []; let ok = 0, saved = 0;
  for (const f of list) {
    S.imgBusy.i++; render();
    try {
      const left = IMG_TASK_MAX - taskUsed(taskId); if (left < 50 * 1024) throw new Error(`${f.name || '이미지'}: 이 업무의 이미지 합계가 3MB에 닿아 더 붙일 수 없어요`);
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
  return `${ed ? '<p class="imtip">주요 업무의 대표 시안만 올려 주세요.</p>' : ''}<p class="note imnote">첨부 이미지 ${l.length}/${IMG_PER_TASK}장 · 합계 ${l.length ? fsz(tu) : '0MB'} / 3MB · 장당 2MB까지, 올리면 자동으로 줄여요${ed && !full ? ' · 끌어 놓기·붙여넣기(Ctrl+V)도 돼요' : ''}</p>
  ${near ? `<p class="note wtxt">이미지 저장 공간이 ${fsz(imgUsed())} 찼어요. 950MB부터는 새 이미지를 올릴 수 없어요.</p>` : ''}
  <div class="imgs"${ed ? ` data-imgdrop="${t.id}"` : ''}>
    ${l.map(x => `<div class="imt"><button type="button" class="imth" data-iview="${x.id}" aria-label="${esc(x.name || '첨부 이미지')} 크게 보기">${imgBox(x)}</button>${canImgDel(x) ? `${ed ? `<button type="button" class="irep" data-irep="${x.id}" title="교체" aria-label="이미지 교체">${ic('repeat')}<span>교체</span></button>` : ''}<button type="button" class="x" data-idel="${x.id}" aria-label="이미지 지우기">${ic('x')}</button>` : ''}</div>`).join('')}
    ${ed && !full ? `<label class="imadd${busy ? ' busy' : ''}">${busy ? `<span>올리는 중 ${S.imgBusy.i}/${S.imgBusy.n}</span>` : `${ic('plus')}<span>${l.length ? '추가' : '이미지 첨부'}</span>`}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-imgfile="${t.id}" ${busy ? 'disabled' : ''} hidden></label>` : ''}
    ${!l.length && !ed ? '<p class="note">붙인 이미지가 없어요.</p>' : ''}${ed && full && l.length ? `<p class="note">${l.length >= IMG_PER_TASK ? '2장을 모두 붙였어요.' : '합계 3MB를 다 썼어요.'} 바꾸려면 하나를 지운 뒤 붙여 주세요.</p>` : ''}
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
    <li>올릴 때 자동으로 줄여서 공간을 아껴요. 업무 하나에 2장, 합계 3MB까지라 한 업무가 공간을 많이 차지하지 않아요.</li>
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
document.addEventListener('change', e => { const el = e.target; if (!el || (el.id !== 'tiMo' && el.id !== 'tiRp') || S.tiEv == null) return; evDraft(); render(); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-tichip]'); if (!b || !isOwner() || S.tiEv == null) return; e.preventDefault(); const d = evDraft(); d.chip = d.chip === b.dataset.tichip ? '' : b.dataset.tichip; render(); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-tiev]'); if (!b || !isOwner()) return; e.preventDefault(); e.stopPropagation(); const i = b.dataset.tiev; S.tiEv = S.tiEv === i ? null : i; S.tiEvD = null; render(); }, true);
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-titab],[data-tibase]'); if (!b || !isOwner()) return; e.preventDefault(); e.stopPropagation(); if (b.dataset.titab) { S.tiTab = b.dataset.titab; S.tiEv = null; S.tiEvD = null; return render(); } const l = tiList(); tiSave(l.includes('duck') ? l : ['duck', ...l], 'duck', '기본 오리로 바꿨어요').then(() => render()); }, true);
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
  const st = ctx === 'drawer' && S.open && T(S.open);
  const chips = list.map((u, i) => `<span class="wch${i === 0 && list.length > 1 && ctx !== 'natt' ? ' main' : ''}">${mainMark(ctx, list, i, u, ed)}${av(u, 's')}${st && isSupT(st, u) ? '<span class="supc" title="다른 파트에서 지원">지원</span>' : ''}${ed ? `<button type="button" class="wn" data-wrep="${ctx}|${esc(u)}" title="다른 사람으로 바꾸기">${esc(M(u).name)}</button><button type="button" class="x" data-wdel="${ctx}|${esc(u)}" aria-label="${esc(M(u).name)} 빼기">${ic('x')}</button>` : `<span class="wn">${esc(M(u).name)}</span>`}</span>`).join('');
  return `<div class="whoc">${chips || '<span class="pill">미지정</span>'}${ed ? `<button type="button" class="btn s so" data-wadd="${ctx}">${list.length ? '+ 추가·변경' : (ctx === 'natt' ? '참석자 지정' : '담당자 지정')}</button>${list.length > 1 ? `<button type="button" class="btn s gh" data-wclear="${ctx}">모두 빼기</button>` : ''}` : ''}</div>`;
}
function supBlock(t) {
  if (!multiPart() || !isLeader()) return '';
  const rows = supRows(t), tp = tSp(t), pend = rows.filter(x => x.status === 'pending'), canDec = x => isManager() || myPart() === x.to_part;
  let h = '';
  pend.filter(canDec).forEach(x => { const pool = partPeople(x.to_part).filter(p => p.active !== false);
    h += `<div class="supreq"><div class="suph"><span class="pill supq">지원 요청</span><span class="note">${esc(spLabel(x.from_part || tp))} ${esc(M(x.requested_by).name)}</span></div>${x.memo ? `<p class="supmemo">${esc(x.memo)}</p>` : ''}<div class="suprow"><label class="note" for="supU_${x.id}">지원할 사람</label><select class="f" id="supU_${x.id}">${pool.map(p => `<option value="${esc(p.user_id)}">${esc(p.name)}</option>`).join('')}</select><button type="button" class="btn s" data-supno="${x.id}">거절</button><button type="button" class="btn s pr" data-supok="${x.id}">수락</button></div></div>`; });
  pend.filter(x => !canDec(x)).forEach(x => { h += `<p class="supst note">${esc(spLabel(x.to_part))}에 지원을 요청했어요 · 답을 기다리는 중${x.requested_by === S.me || isManager() ? ` <button type="button" class="btn s gh" data-supcan="${x.id}">요청 취소</button>` : ''}</p>`; });
  const dec = rows.filter(x => x.status === 'declined').sort((a, b) => String(a.decided_at || '').localeCompare(String(b.decided_at || ''))).pop();
  if (dec && !pend.length) h += `<p class="supst note">${esc(spLabel(dec.to_part))}에서 이번 지원을 거절했어요.</p>`;
  if (t.stage !== 'done' && canEdit(t)) { const oth = spaces().filter(x => x.id !== tp && !pend.some(r => r.to_part === x.id));
    if (oth.length) h += S.supForm === t.id ? `<div class="supform"><select class="f" id="supP" aria-label="요청할 파트">${oth.map(x => `<option value="${esc(x.id)}">${esc(spLabel(x.id))}</option>`).join('')}</select><input class="f" id="supM" maxlength="200" placeholder="메모 (예: 배너 3종 리사이즈 도와주세요)" aria-label="메모"><button type="button" class="btn s pr" data-supsend="${t.id}">요청 보내기</button><button type="button" class="btn s gh" data-supx="1">닫기</button></div>` : `<button type="button" class="btn s so" data-supform="${t.id}">다른 파트 지원 요청</button>`; }
  if (isOwner()) { const pool = people().filter(p => p.active !== false && partOf(p.user_id) !== tp && !(t.assignees || []).includes(p.user_id));
    if (pool.length) h += S.supAs === t.id ? `<div class="supform"><select class="f" id="supA" aria-label="지원할 사람">${pool.map(p => `<option value="${esc(p.user_id)}">${esc(p.name)} · ${esc(spLabel(partOf(p.user_id)))}</option>`).join('')}</select><button type="button" class="btn s pr" data-supas="${t.id}">지원 지정</button><button type="button" class="btn s gh" data-supx="1">닫기</button></div>` : `<button type="button" class="btn s so" data-supasf="${t.id}">+ 지원 지정</button>`; }
  return h ? `<div class="kv supkv" style="grid-column:1/-1;align-items:start"><span style="padding-top:6px">지원</span><div class="supbox">${h}</div></div>` : '';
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
    <div class="srow" style="margin:0"><span class="crumb">${esc(t.dept ? dName(t.dept).replace('·', ' / ') : '부서 없음')} / ${SN[t.stage]}</span><span><button class="x" data-a="close" aria-label="닫기">${ic('x')}</button></span></div>
    <div class="dhead">${tag(t.dept)}${isSupT(t, S.me) ? `<span class="pill supc">지원</span><span class="note">${esc(spLabel(tSp(t)))} 업무</span>` : ''}${fixes.length ? `<span class="pill bad">수정 ${fixes.length}회</span>` : '<span class="pill">수정 0회</span>'}</div><input class="title" id="dTitle" value="${esc(t.title)}" ${dis} aria-label="업무 이름">
    ${ed ? '' : supLock(t) ? '<div class="banner w" style="margin-bottom:10px">완료된 지원 업무라 읽기만 할 수 있어요. 댓글은 남길 수 있어요.</div>' : `<div class="banner w" style="margin-bottom:10px">${(t.assignees || []).length ? '다른 사람 업무라 읽기만 할 수 있어요. 댓글은 남길 수 있어요.' : `아직 담당자가 없는 업무예요. "내가 맡기"를 누르면 담당자가 되고 일정과 내용을 직접 정할 수 있어요. <button type="button" class="btn s pr" data-claim="${t.id}">내가 맡기</button>`}</div>`}
    <div class="seg" role="group" aria-label="진행 단계">${STAGES.map(([k, n]) => `<button class="st-${k}" data-stage-set="${k}" aria-pressed="${t.stage === k}" ${dis}><i></i>${n}</button>`).join('')}</div>
    <div class="kvs">
      <div class="kv" style="grid-column:1/-1;align-items:start"><span style="padding-top:6px">담당자</span><div>${whoChips(t.assignees || [], 'drawer', ed)}${!ed && !(t.assignees || []).length ? `<button type="button" class="btn s so" data-claim="${t.id}" style="margin-top:6px">내가 맡기</button>` : ''}${pickerHtml('drawer', t.assignees || [])}</div></div>
      ${supBlock(t)}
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
  } else if (m.k === 'mobg') {
    body = mobGuideBody(m);
  } else if (m.k === 'bdask') {
    const lu = m.cal === 'l';
    body = `<div class="bdask"><img class="bdaskdk" src="${DUCK.memo}" alt=""><h2>생일을 알려주세요</h2>
      <div class="bdcal" role="radiogroup" aria-label="양력 음력"><button type="button" class="evt${lu ? '' : ' on'}" data-bdcal="s" role="radio" aria-checked="${!lu}">양력</button><button type="button" class="evt${lu ? ' on' : ''}" data-bdcal="l" role="radio" aria-checked="${lu}">음력</button></div><input type="hidden" id="bdCal" value="${lu ? 'l' : 's'}">
      <div class="bdaskr"><select class="f" id="bdM" aria-label="생일 월"><option value="">월</option>${[...Array(12)].map((_, i) => `<option value="${i + 1}"${+m.mo === i + 1 ? ' selected' : ''}>${i + 1}월</option>`).join('')}</select><select class="f" id="bdD" aria-label="생일 일"><option value="">일</option>${[...Array(31)].map((_, i) => `<option value="${i + 1}"${+m.dy === i + 1 ? ' selected' : ''}>${i + 1}일</option>`).join('')}</select></div>
      ${lu ? `<label class="note bdleap"><input type="checkbox" id="bdLeap"${m.leap ? ' checked' : ''}> 윤달</label>` : ''}
      <label class="bdti"><input type="checkbox" id="bdTi"${m.ti ? ' checked' : ''}><span>내 생일에 팀 아이콘이 바뀌어도 괜찮아요<small class="note">이름은 보이지 않고 그림만 바뀌어요.</small></span></label></div>
      <div class="mact bdaskb"><button class="btn" data-a="bdlater">나중에</button><button class="btn pr" data-a="bdput">넣기</button></div>`;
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
      <div class="mepic"><span class="av xl${okImg(img) ? '' : ' dk'}" style="--a:${esc(okImg(img) ? (me.color || '#7C5CFA') : dkOf(me).t)}">${okImg(img) ? `<img src="${img}" alt="">` : dkFace(me)}</span>
        <span class="mepicb"><label class="btn s so" for="meImg">사진 바꾸기</label></span><input type="file" id="meImg" accept="image/png,image/jpeg,image/webp" class="vh">${okImg(img) ? '<button type="button" class="btn s gh" data-a="meimgdel">사진 빼기</button>' : ''}</div>
      <div class="fields"><div><label class="l" for="meN">이름</label><input class="f" id="meN" required maxlength="20" value="${esc(me.name)}"></div>
      <div><label class="l">표시 색</label><span class="swp"><button type="button" class="swb cur" style="--sw:${esc(m.col || me.color || '#7C5CFA')}" data-mecolopen="1" aria-label="색 고르기" aria-expanded="${!!m.colOpen}"></button>${m.colOpen ? `<span class="swpop" role="group" aria-label="색 고르기">${COLORS.map(c => `<button type="button" class="swb${c === (m.col || me.color) ? ' on' : ''}" style="--sw:${c}" data-mecol="${c}" aria-label="색 ${c}"></button>`).join('')}</span>` : ''}</span></div>
      <div><label class="l" for="meE">이메일</label><input class="f" id="meE" readonly value="${esc(S.email || me.email || '')}"></div>
      ${S.realRole === 'owner' || BE.kind === 'demo' ? `<div><label class="l" for="meR">역할</label><input class="f" id="meR" readonly value="${ROLE_N[S.role] || '팀원1'}"></div>` : ''}</div>
      ${bdFields(m)}
      ${tipsOn() ? `<p class="note mytips" style="margin-top:6px"><label class="bltg"><input type="checkbox" data-tipme="1"${prefRaw('tipsMe') !== false ? ' checked' : ''}><span>툴팁 보기</span></label><button type="button" class="btn s gh" data-a="tourre">사용법 다시 보기</button></p>` : ''}
      <label class="l" for="mePw">새 비밀번호 (바꿀 때만, 8자 이상)</label><input class="f" type="password" id="mePw" minlength="8" autocomplete="new-password" ${BE.kind === 'sb' ? '' : 'disabled placeholder="예시 화면에서는 바꾸지 않아요"'}>
      <p class="note">이메일과 역할은 팀장이 수파베이스 관리 화면에서 바꿔요.</p>
      <div class="donebox"><h3 class="h3">업무를 모두 끝냈을 때 그림</h3><p class="note">내 작업에 맡은 업무가 없을 때 나오는 오리예요. 나만 바뀌어요.</p>${doneSeg()}</div>
      <details class="pcfold" data-card="pcfold"${S.cards.pcfold ? ' open' : ''}><summary><h3 class="h3 pch3">PC 알림 <span class="note">· ${pcs}</span></h3></summary> <!-- v72 12/26 LUX "접었다 펴기": 기본 접힘, 이 컴퓨터에 기억 -->
      <div class="pcset"><label class="tgrow"><span class="tgt"><b>일괄 설정</b><span class="note">모든 알림을 한 번에 켜고 꺼요</span></span><input type="checkbox" class="tg" data-pcall="tog" ${pcGranted() && PCK.every(([k]) => pcPref()[k]) ? 'checked' : ''} ${typeof Notification === 'undefined' ? 'disabled' : ''} aria-label="PC 알림 일괄 설정"></label>
      <div class="pckinds">${PCK.map(([k, n, ds]) => `<label class="tgrow s"><span class="tgt"><b>${n}</b><span class="note">${ds}</span></span><input type="checkbox" class="tg" data-pck="${k}" ${pcGranted() && pcPref()[k] ? 'checked' : ''} ${typeof Notification === 'undefined' ? 'disabled' : ''} aria-label="${n} 알림"></label>`).join('')}</div></div>
      <div class="pctest"><div class="pcst"><span>브라우저 허용: <b class="${pcGranted() ? 'okt' : 'wt'}">${typeof Notification === 'undefined' ? '지원 안 함' : Notification.permission === 'granted' ? '허용됨' : Notification.permission === 'denied' ? '막힘' : '아직 안 물어봄'}</b></span>${BE.kind === 'sb' ? `<span>실시간 연결: <b class="${S.rt === 'SUBSCRIBED' ? 'okt' : 'wt'}">${S.rt === 'SUBSCRIBED' ? '연결됨' : '끊김 (1분마다 다시 받아요)'}</b></span>` : ''}</div><button type="button" class="btn s so" data-a="pctest">테스트 알림 보내기</button></div>
      <details class="pcgd"><summary>PC 알림 사용법 보기</summary>${pcGuide()}</details></details>
      <div class="mact">${BE.kind === 'sb' ? '<button type="button" class="btn gh" data-a="logout">로그아웃</button>' : ''}<button type="button" class="btn" data-a="mclose">닫기</button><button class="btn pr">저장</button></div></form>`;
  } else if (m.k === 'info') {
    body = `<h2>${esc(m.title)}</h2>${m.lines.map(x => `<p class="note" style="font-size:14px;color:var(--t2)">${esc(x)}</p>`).join('')}<div class="mact"><button class="btn pr" data-a="mclose">확인</button></div>`;
  } else if (m.k === 'depts') {
    body = deptBody(m);
  } else if (m.k === 'ticon') {
    body = `<h2>팀 아이콘 바꾸기</h2><p class="note">왼쪽 메뉴 로고와 브라우저 탭 아이콘이 함께 바뀌고, 팀 모두에게 같게 보여요.</p>${tiPicker()}<div class="mact"><button class="btn" data-a="mclose">닫기</button></div>`;
  } else if (m.k === 'pcguide') {
    body = `<h2>PC 알림 사용법</h2>${pcGuide()}<div class="mact">${typeof Notification !== 'undefined' && Notification.permission === 'default' ? '<button class="btn pr" data-a="pcnoti">알림 켜기</button>' : ''}<button class="btn" data-a="mclose">닫기</button></div>`;
  } else if (m.k === 'att') {
    /* v62 근태 체크 (12/24 LUX): 파트장 이상만. 팀원에게는 보이지 않아요(서버에서도 막음). 사유 있음은 점수에 넣지 않아요 */
    const day = m.day, ck = (D.att_checks || []).filter(c => c.day === day), ppl = people().filter(p => p.user_id !== S.me && p.user_id !== S.ownerId);
    const K = [['late10', '지각 10분↑'], ['late20', '지각 20분↑'], ['late30', '지각 30분↑'], ['early', '조퇴'], ['absent', '결근']];
    body = `<h2>근태 체크 · ${fmtW ? fmtW(day) : day}</h2><p class="note">사람마다 해당하는 칸을 누르면 바로 저장돼요. 다시 누르면 지워져요.</p>
    <div class="attl">${ppl.map(p => { const mine = ck.filter(c => c.user_id === p.user_id), ex = mine.length ? mine.every(c => c.excused) : !!(m.ex || {})[p.user_id];
      return `<div class="attr"><span class="attn">${av(p.user_id, 's')}${esc(p.name)}</span><span class="attk">${K.map(([k, n]) => `<button type="button" class="fc" data-attk="${esc(p.user_id)}|${k}" aria-pressed="${mine.some(c => c.kind === k)}">${n}</button>`).join('')}</span><label class="note attx"><input type="checkbox" data-attex="${esc(p.user_id)}"${ex ? ' checked' : ''}> 사유 있음</label></div>`; }).join('') || '<p class="note">체크할 사람이 없어요.</p>'}</div>
    <div class="mact" style="margin-top:12px"><button class="btn" data-a="mclose">닫기</button></div>`;
  } else if (m.k === 'room') {
    const rr0 = m.id ? (D.chat_rooms || []).find(x => x.id === m.id) : null, inRoom = rr0 ? roomPeople(rr0) : [];
    const ppl = people().filter(p => p.user_id !== S.me && (!m.inv || !inRoom.includes(p.user_id)));
    body = m.inv ? `<h2>초대하기</h2><p class="note">"${esc(m.name)}" 방에 초대할 사람을 골라요. 초대받으면 지난 대화도 보여요.</p>
    <label class="l">초대할 사람 <span class="note">${m.mem.length}명</span></label>
    ${ppl.length ? `<div class="pkgrid">${ppl.map(p => `<button type="button" class="pkc" data-rmp="${esc(p.user_id)}" aria-pressed="${m.mem.includes(p.user_id)}">${av(p.user_id, 's')}<span class="wn">${esc(p.name)}</span></button>`).join('')}</div>` : '<p class="note">모든 팀원이 이미 이 방에 있어요.</p>'}
    <div class="mact" style="margin-top:14px"><span style="flex:1"></span><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="rmsave"${ppl.length ? '' : ' disabled'}>초대</button></div>` : rr0 && rr0.is_all ? `<h2>방 이름 바꾸기</h2><p class="note">팀 전체 방은 모든 팀원이 자동으로 들어가요.</p>
    <label class="l" for="rmN">방 이름</label><input class="f" id="rmN" maxlength="30" value="${esc(m.name || '')}">
    <div class="mact" style="margin-top:14px"><span style="flex:1"></span><button class="btn" data-a="mclose">취소</button><button class="btn pr" data-a="rmsave">저장</button></div>` : `<h2>${m.id ? '초대·관리' : '대화방 만들기'}</h2><p class="note">${m.id ? '체크하면 초대하고, 체크를 풀면 그 사람은 방에서 나가요. 방 이름은 방 제목을 눌러서 바꿔요.' : '만든 사람이 방 관리자예요. 초대한 사람만 이 방을 보고 채팅할 수 있어요.'}</p>
    ${m.id ? `<input type="hidden" id="rmN" value="${esc(m.name || '')}">` : `<label class="l" for="rmN">방 이름</label><input class="f" id="rmN" maxlength="30" value="${esc(m.name || '')}" placeholder="예: 연말 이벤트 작업방">`}
    <label class="l">${m.id ? '참여자' : '초대할 사람'} <span class="note">${m.mem.length}명</span></label>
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
    const aEd = isLeader() || x && x.created_by === S.me; /* v73 12/27 LUX "제목명 바꿀수 있게 해줘", "A안": 제목 칸을 메모 위에, 저장 하나로 */
    body = x ? `<span class="pill p">${esc(x.cat)}</span>${aEd ? '' : `<h2 style="margin-top:8px">${esc(x.title)}</h2>`}
    ${aEd ? `<form id="aEdF" onsubmit="return false"><label class="l" for="aEdT" style="margin-top:10px">제목</label><input class="f aed-t" id="aEdT" maxlength="80" value="${esc(x.title || '')}"><label class="l" for="aEdN">메모</label><textarea class="f anote-ed" id="aEdN" rows="7" placeholder="언제 쓰는지, 주의할 점, 계정 안내 등 여러 줄로 적어도 돼요">${esc(x.note || '')}</textarea><div class="arow"><button type="button" class="btn s pr" data-a="asave">저장</button></div></form>` : x.note ? `<div class="anote">${esc(x.note)}</div>` : '<p class="note">메모가 없어요.</p>'}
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
    body = `<h2>팀공간 편집</h2><p class="note">이름 앞 아이콘을 누르면 왼쪽 메뉴에 보일 팥 음식 아이콘을 고를 수 있어요. 첫 팀공간은 지울 수 없어요. 업무가 들어 있는 팀공간도 지울 수 없어요. 휴가는 팀 전체 기록이라 모든 팀공간에서 같게 보여요.</p>
    ${m.list.map((o, i) => { const n = i === 0 ? D.tasks.filter(t => !t.space || t.space === o.id).length : D.tasks.filter(t => t.space === o.id).length; return `<div class="sprow"><button type="button" class="btn s gh spicb${m.pick === i ? ' on' : ''}" data-sppick="${i}" title="아이콘 고르기" aria-label="${esc(o.name)} 아이콘 고르기" aria-expanded="${m.pick === i}">${spIc(o)}</button><input class="f" data-spn="${i}" maxlength="40" value="${esc(o.name)}" aria-label="팀공간 이름"><span class="note">${o.off && i ? '꺼짐 · ' : ''}업무 ${n}건</span><button type="button" class="btn s gh" data-spdel="${i}" aria-label="${esc(o.name)} 지우기"${i === 0 || n ? ' disabled' : ''}>${ic('x')}</button></div>${m.pick === i ? `<div class="spicg" role="group" aria-label="아이콘 고르기"><button type="button" class="spic${!o.icon ? ' on' : ''}" data-spic="${i}|" title="기본 아이콘">${ic('board')}<span>기본</span></button>${PAT.map(([k, nm]) => `<button type="button" class="spic${o.icon === k ? ' on' : ''}" data-spic="${i}|${k}" title="${nm}">${patI(k)}<span>${nm}</span></button>`).join('')}</div>` : ''}`; }).join('')}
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
  /* v72 12/26 LUX "컨펌 알림은 없애줘", "알림함에도 남기지 말고 없애줘": 수정 요청 알림 안 보냄 */ void ok;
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
  if (!ngOn()) return toast('지금은 놀금을 쓰지 않아요');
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
const go = v => { S.doneRoll = (S.doneRoll || 0) + 1; S.stkOpen = false; S.view = v === 'cal' ? 'work' : v; if (v === 'cal') S.tab = 'calendar'; else if (v === 'work' && S.tab === 'calendar') S.tab = 'board'; S.open = null; render(); window.scrollTo(0, 0); };
document.addEventListener('click', async e => {
  { const eb = document.getElementById('emBox'); if (eb && !eb.hidden && !e.target.closest('.embox,.embtn')) eb.hidden = true; const mb = document.getElementById('mentBox'); if (mb && !mb.hidden && !e.target.closest('.mentbox,#msgT')) { mb.hidden = true; S.ment = null; } }
  if (S.vmenu && !e.target.closest('.vplus')) { S.vmenu = false; render(); }
  if (S.lvPop && !e.target.closest('.lvpw')) { S.lvPop = null; render(); }
  if (S.smenu && !e.target.closest('.vplus')) { S.smenu = false; render(); }
  if (S.gmenu && !e.target.closest('.vplus')) { S.gmenu = false; render(); }
  if (S.onOpen && !e.target.closest('.onl')) { S.onOpen = false; onlinePaint(); }
  if (S.mnav && e.target.closest('.side button.nav:not([data-sptog]):not([data-ytog]), .side [data-room]')) { S.mnav = false; const ap = document.getElementById('app'); if (ap) ap.classList.remove('mopen'); } // 모바일 메뉴: 화면을 고르면 닫아요
  const el = e.target.closest('[data-donem],[data-sppick],[data-spic],[data-psel],[data-lgrp],[data-ltg],[data-ltp],[data-supform],[data-supasf],[data-supx],[data-supsend],[data-supok],[data-supno],[data-supcan],[data-supas],[data-clipsw],[data-inv],[data-invre],[data-navm],[data-h1ed],[data-nvreset],[data-adel],[data-asdel],[data-tidel],[data-vcopy],[data-ngpdel],[data-lsall],[data-lsx],[data-lsdone],[data-myper],[data-myf],[data-brq],[data-ti],[data-y1],[data-ddel],[data-pcall],[data-pck],[data-msgdel],[data-mtpick],[data-ment],[data-emo],[data-emt],[data-roomed],[data-room],[data-chat],[data-psite],[data-attday],[data-attk],[data-rmpart],[data-dpart],[data-rmp],[data-dsdel],[data-dsadd],[data-dop],[data-dpop],[data-pkt],[data-bcol],[data-bsort],[data-tlvp],[data-kdel],[data-aopen],[data-acopy],[data-sptog],[data-ytog],[data-spgo],[data-ymenu],[data-yadd],[data-ydel],[data-spdel],[data-lcol],[data-a],[data-go],[data-tab],[data-open],[data-done],[data-f],[data-kpi],[data-ask],[data-stage-set],[data-who],[data-dfi],[data-calv],[data-nedit],[data-acdel],[data-ngap],[data-ngcan],[data-natt],[data-vas],[data-mcol],[data-mdel],[data-swopen],[data-mecolopen],[data-mecol],[data-plan],[data-nwplan],[data-fxdel],[data-sub],[data-subx],[data-lx],[data-cdel],[data-at],[data-nwho],[data-as],[data-tz],[data-tlm],[data-cm],[data-rq],[data-rtask],[data-rno],[data-rdel],[data-pass],[data-fix],[data-lt],[data-lvdel],[data-lvok],[data-lvno],[data-lvcan],[data-lvcok],[data-lvcno],[data-otdel],[data-otok],[data-otno],[data-nt],[data-nread],[data-ndel],[data-mtask],[data-ac],[data-adel],[data-mact],[data-rect],[data-recd],[data-ack],[data-seen],[data-wadd],[data-wrep],[data-wdel],[data-wclear],[data-pkx],[data-pkok],[data-fi]');
  if (!el) return;
  if (el.dataset.ti != null) return isOwner() ? tIconSave(el.dataset.ti) : undefined;
  if (el.dataset.tidel != null) return isOwner() ? tIconDel(el.dataset.tidel) : undefined;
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
  if (d.adel === undefined && d.asdel === undefined && d.aopen) { if (e.target.closest('[data-adel],[data-asdel]')) return; S.modal = { k: 'asset', id: d.aopen }; return render(); }
  if (d.ngpdel !== undefined) { if (!isOwner()) return; const c = ngCfg(); if (!c) return; const p0 = +d.ngpdel, idx = (d.ngn ? [p0] : [p0, p0 + 1]).filter(q => q < c.rounds.length), ds = idx.map(q => c.rounds[q]);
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
  if (d.donem) { prefSet('doneMode', d.donem === 'coffee' ? null : d.donem); S.doneRoll = (S.doneRoll || 0) + 1; return render(); }
  if (d.sppick !== undefined) { const m = S.modal; if (!m || m.k !== 'spedit' || !isOwner()) return; spRead(m); m.pick = m.pick === +d.sppick ? null : +d.sppick; return render(); }
  if (d.spic !== undefined) { const m = S.modal; if (!m || m.k !== 'spedit' || !isOwner()) return; spRead(m); const [i, k] = d.spic.split('|'), o = m.list[+i]; if (!o) return; if (k && PAT.some(p => p[0] === k)) o.icon = k; else delete o.icon; m.pick = null; return render(); }
  if (d.spdel !== undefined) { const m = S.modal; if (!m || m.k !== 'spedit' || !isOwner()) return; spRead(m); const o = m.list[+d.spdel]; if (+d.spdel === 0) return toast('첫 팀공간은 지울 수 없어요'); const n = D.tasks.filter(t => t.space === o.id).length; if (n) return toast(`${o.name}에 업무 ${n}건이 있어 지울 수 없어요`); m.list.splice(+d.spdel, 1); return render(); }
  if (d.tlvp) { S.tlvPart = d.tlvp; S.tlvOpen = true; return render(); }
  if (d.psel) { if (d.psel === 'tlvPart') { S.tlvPart = d.v; S.tlvOpen = true; } else if (d.psel === 'lvPart') S.lvPart = d.v; return render(); }
  if (d.bsort) { prefSet('bsort', d.bsort); S.smenu = false; return render(); }
  if (d.lgrp) { prefSet('lgrp', d.lgrp === 'stage' ? null : d.lgrp); S.gmenu = false; return render(); }
  if (d.bcol) { const on = bcfg(), k = d.bcol, nx = on.includes(k) ? on.filter(x => x !== k) : [...on, k]; prefSet('bcols', nx); return render(); }
  if (d.clipsw) { prefSet('clipShow', !clipShow()); return render(); }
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
  if (d.vas) { if (S.realRole !== 'owner') return; S.role = d.vas; S.modal = null; S.open = null; S.pick = null; if ((S.view === 'dash' && !isLeader()) || (d.vas !== 'owner' && ['team', 'perf'].includes(S.view)) || (S.view === 'review' && !canReview())) S.view = isLeader() ? 'dash' : 'my'; /* v68: 미리보기로 바꿀 때 그 직급이 못 여는 화면에 머물지 않게 */ render(); window.scrollTo(0, 0); return toast(d.vas === 'owner' ? '팀장 화면으로 돌아왔어요' : `${d.vas === 'leader' ? '파트장' : '팀원'} 화면으로 보고 있어요`); }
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
  if (d.lt) { S.lvType = d.lt; S.lvPop = null; return render(); }
  if (d.ltg) { S.lvPop = S.lvPop === d.ltg ? null : d.ltg; return render(); }
  if (d.ltp) { S.lvType = d.ltp; S.lvPop = null; if (d.lte != null) { S.lvEv = +d.lte; const f = ($('#lvF') || {}).value, r0 = ($('#lvR') || {}).value || '', e = LV_EV[S.lvEv]; render(); const tt = $('#lvT'), r = $('#lvR'); if (f && tt) tt.value = lvEvTo(f, S.lvEv); if (r && e && (!r0.trim() || LV_EV.some(x => x[0] === r0.trim()))) r.value = e[0]; return lvSpSync(); } return render(); }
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
  if (d.chat) return chatOpen(d.chat);
  if (d.attday && false && isLeader()) { S.modal = { k: 'att', day: d.attday, ex: {} }; return render(); }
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
  if (d.asdel) { e.stopPropagation(); /* v80 12/28 LUX "지울려고 클릭해도 안지워짐": 자료 카드 X가 알림 지우기(data-adel)와 같은 이름이라 알림 쪽이 먼저 받던 것 → 이름 나눔 */ const x = (D.assets || []).find(v => v.id === d.asdel), id = d.asdel; /* v81 12/28 LUX "확인 없이 바로 지워버리네" → 확인 창 */ S.modal = { k: 'confirm', title: `"${x ? x.title : '이 자료'}" 자료를 지울까요?`, sub: '모든 사람의 자료실에서 사라지고 되돌릴 수 없어요. 원래 파일은 그대로 남아요.', ok: '지우기', danger: 1, fn: async () => { if (await BE.del('assets', { id })) toast('자료를 지웠어요'); } }; return render(); }
  if (d.mact) { const m = M(d.mact); return BE.upd('members', { user_id: m.user_id }, m.active === false ? { active: true, left_at: null } : { active: false }); }
  if (d.supform) { S.supForm = d.supform; S.supAs = null; return render(); }
  if (d.supasf) { S.supAs = d.supasf; S.supForm = null; return render(); }
  if (d.supx) { S.supForm = null; S.supAs = null; return render(); }
  if (d.supsend) { const p = ($('#supP') || {}).value; if (!p) return; const ok = await BE.sup('support_request', { p_task: d.supsend, p_part: p, p_memo: ($('#supM') || {}).value || '' }); if (ok) { S.supForm = null; toast(`${spLabel(p)}에 지원을 요청했어요`); render(); } return; }
  if (d.supok) { const u = ($('#supU_' + d.supok) || {}).value; if (!u) return toast('지원할 사람을 골라 주세요'); const ok = await BE.sup('support_decide', { p_id: d.supok, p_accept: true, p_user: u }); if (ok) toast(`${M(u).name}님에게 지원 업무를 맡겼어요`); return; }
  if (d.supno) { const ok = await BE.sup('support_decide', { p_id: d.supno, p_accept: false, p_user: null }); if (ok) toast('지원 요청을 거절했어요'); return; }
  if (d.supcan) { const ok = await BE.sup('support_cancel', { p_id: d.supcan }); if (ok) toast('지원 요청을 취소했어요'); return; }
  if (d.supas) { const u = ($('#supA') || {}).value; if (!u) return; const ok = await BE.sup('support_assign', { p_task: d.supas, p_user: u }); if (ok) { S.supAs = null; toast(`${M(u).name}님을 지원으로 넣었어요`); render(); } return; }
  if (d.rect) { const r = D.recurring.find(x => x.id === d.rect); return BE.upd('recurring', { id: r.id }, { active: !r.active }); }
  if (d.recd) return BE.del('recurring', { id: d.recd });
});
async function act(a, el) {
  if (a === 'close') { S.open = null; return render(); }
  if (a === 'bdlater') { bdAskDone(); return; }
  if (a === 'bdput') { const m = S.modal; if (!m || m.k !== 'bdask') return; const v = bdRead(); if (!v.mo || !v.dy) return toast('월과 일을 골라 주세요'); if (await bdSave(m, v)) { toast('생일을 넣었어요'); bdAskDone(); } return; }
  if (a === 'mclose' && S.modal && S.modal.k === 'bdask') { bdAskDone(); return; }
  if (a === 'mclose') { S.modal = null; return render(); }
  if (a === 'mobguide') { try { localStorage.setItem('mobg1', '1'); } catch (_) {} S.mnav = false; S.modal = { k: 'mobg', os: /android/i.test(navigator.userAgent) ? 'and' : 'ios' }; return render(); }
  if (a === 'mobcopy') { const u = BOARD_URL(); try { await navigator.clipboard.writeText(u); toast('주소를 복사했어요'); } catch (_) { const e = $('#mobUrl'); if (e) { e.select(); } toast('주소를 길게 눌러 복사해 주세요'); } return; }
  if (a === 'mobged' && isOwner()) { S.modal.edit = true; S.modal.draft = JSON.parse(JSON.stringify(mobG())); return render(); }
  if (a === 'mobgx') { S.modal.edit = false; S.modal.draft = null; return render(); }
  if (a === 'mobgreset' && isOwner()) { const f = { ...(setting().features || {}) }; delete f.mobGuide; const ok = await BE.upd('settings', { id: 1 }, { features: f }); if (ok) { toast('기본 문구로 돌렸어요'); S.modal.edit = false; S.modal.draft = null; } return render(); }
  if (a === 'mobgsave' && isOwner()) { const g = mobDraft(), clean = x => String(x || '').trim(); if (!g) return;
    const out = { intro: clean(g.intro).slice(0, 120), addr: clean(g.addr).slice(0, 120), iosNote: clean(g.iosNote).slice(0, 80), ios: g.ios.map(([t, d]) => [clean(t).slice(0, 30), clean(d).slice(0, 80)]), and: g.and.map(([t, d]) => [clean(t).slice(0, 30), clean(d).slice(0, 80)]) };
    const ok = await BE.upd('settings', { id: 1 }, { features: { ...(setting().features || {}), mobGuide: out } }); if (ok) { toast('안내 문구를 저장했어요'); S.modal.edit = false; S.modal.draft = null; } return render(); }
  if (a === 'new') return openNew(el.dataset.stage ? { stage: el.dataset.stage } : {});
  if (a === 'toastx') { $('#toast').innerHTML = ''; return; }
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
    const list = spacesAll().map(sp => sp.id !== m.sid ? sp : { ...sp, years: (sp.years || []).map(o => o.y !== m.y ? o : (() => { const r = { ...o }; if (v) r[m.f] = v; else delete r[m.f]; return r; })()) });
    S.modal = null; await saveSpaces(list, '메뉴 이름을 바꿨어요'); return render(); }
  if (a === 'navnsave') { if (!isOwner() || !S.modal) return; const names = { ...(((setting().features || {}).navNames) || {}) }; document.querySelectorAll('[data-nvk]').forEach(i => { names[i.dataset.nvk] = i.value; }); S.modal = null; render(); await navSave(names); return render(); }
  if (a === 'aclear') { const n = inbox().length; S.modal = { k: 'confirm', title: `알림 기록 ${n}건을 모두 지울까요?`, sub: '내 알림만 지워지고, 같은 알림을 받은 다른 팀원의 알림은 그대로예요. 지운 알림은 되돌릴 수 없어요.', ok: '모두 지우기', danger: 1, fn: async () => { if (await BE.clearAct(null)) toast('알림 기록을 모두 지웠어요'); } }; return render(); }
  if (a === 'pctest') { // v25: 이 컴퓨터에 바로 시험 알림을 띄워요 (서버·팀원과 상관없음)
    if (typeof Notification === 'undefined') return toast('이 브라우저는 PC 알림을 지원하지 않아요');
    const fire = () => { try { pcSprLoad(); const ic = pcIcon(46), n = new Notification('테스트 알림이에요', { body: 'PC 알림이 잘 와요. 이 알림을 누르면 보드로 돌아가요.', tag: 'pctest' + Date.now(), ...(ic ? { icon: ic } : {}) }); n.onclick = () => { window.focus(); n.close(); }; toast('보냈어요. 화면 오른쪽 아래를 확인해 주세요. 안 보이면 윈도우 알림 설정과 집중 모드를 확인해 주세요'); } catch (_) { toast('알림을 띄우지 못했어요'); } };
    if (Notification.permission === 'granted') return fire();
    if (Notification.permission === 'denied') return toast('브라우저에서 알림이 막혀 있어요. 주소창 왼쪽 자물쇠 > 알림을 허용으로 바꾸고 새로고침해 주세요');
    return pcAsk(fire);
  }
  if (a === 'pcnoti') { if (S.modal && S.modal.k === 'pcguide') S.modal = null; return pcAsk(); }
  if (a === 'tifull') { S.tiFull = true; toast(`아이콘은 ${TI_MAX}개까지 등록할 수 있어요. 기존 아이콘 하나를 지워 주세요`); return render(); }
  if (a === 'tirestore') { const l = tiList(); return tiSave([...l, ...TICON_DEF.filter(k => !l.includes(k))].slice(0, TI_MAX), tIcon(), '기본 동물을 다시 넣었어요'); }
  /* 12/25 LUX "팀아이콘은 나만 변경가능하나 것으로 바꿔줘": 관리자만 (서버 set_team_icons도 관리자만) */
  if (a === 'testoff') { try { localStorage.setItem('dk_test', '0'); } catch (e) {} render(); return toast('테스트 모드를 껐어요'); }
  if (a === 'ticon') { if (!isOwner()) return; S.modal = { k: 'ticon' }; return render(); }
  if (a === 'lvisave') { if (!isOwner()) return; return lviSave(); }
  if (a === 'pcguide') { S.modal = { k: 'pcguide' }; return render(); }
  if (a === 'pcnlater') { try { localStorage.setItem('pcn', '1'); } catch (_) {} toast('내 정보에서 언제든 켤 수 있어요'); return render(); }
  if (a === 'asave') { const m = S.modal; if (!m || m.k !== 'asset') return; const x = D.assets.find(y => y.id === m.id); if (!x || !(isLeader() || x.created_by === S.me)) return; const v = (($('#aEdN') || {}).value || '').trim(), tt = (($('#aEdT') || {}).value || '').trim().slice(0, 80); if (!tt) return toast('제목을 적어 주세요');
    const ch = {}; if (v !== (x.note || '')) ch.note = v || null; if (tt !== (x.title || '')) ch.title = tt; if (!Object.keys(ch).length) return toast('바뀐 내용이 없어요');
    if (await BE.upd('assets', { id: x.id }, ch)) toast(ch.title && 'note' in ch ? '제목과 메모를 저장했어요' : ch.title ? '제목을 저장했어요' : '메모를 저장했어요'); return render(); }
  if (a === 'vplus') { S.vmenu = !S.vmenu; S.smenu = false; return render(); }
  if (a === 'onltog') { S.onOpen = !S.onOpen; return onlinePaint(); }
  if (a === 'stkopen') { S.stkOpen = !S.stkOpen; const eb = $('#emBox'); if (eb) eb.hidden = true; return render(); }
  if (a === 'pkclose') { pkClose(); return; }
  if (a === 'crfind') { const i = $('#crq'); if (i) i.focus(); return; }
  if (a === 'chatpop') { const r = curRoom(); if (r) chatPop(r.id); return; }
  if (a === 'chatclose') return chatClose();
  if (a === 'rnedit') { const r = curRoom(); if (!r || r.created_by !== S.me) return; S.rnEdit = r.id; render(); setTimeout(() => { const i = $('#rnIn'); if (i) { i.focus(); i.select(); } }, 0); return; }
  if (a === 'emopen') { const b = $('#emBox'); if (b) b.hidden = !b.hidden; if (b && !b.hidden && S.stkOpen) { S.stkOpen = false; const sb = $('#stkBox'); if (sb) sb.remove(); } return; }
  if (a === 'mtopen') { S.mtOpen = !S.mtOpen; S.mtq = ''; render(); if (S.mtOpen) setTimeout(() => { const i = $('#mtq'); if (i) i.focus(); }, 0); return; }
  if (a === 'mtclose') { S.mtOpen = false; return render(); }
  if (a === 'mtclear') { S.msgTask = null; return render(); }
  if (a === 'chattog') { S.chatOpen = S.chatOpen === false; try { localStorage.setItem('chatOpen', S.chatOpen ? '1' : '0'); } catch (_) {} return render(); }
  if (a === 'roomnew') { S.modal = { k: 'room', id: null, name: '', mem: [] }; return render(); }
  if (a === 'roomedit') { const r = curRoom(); return roomEdit(r); }
  if (a === 'roominv') { const r = curRoom(); if (!r || r.created_by !== S.me || r.is_all) return; S.modal = { k: 'room', id: r.id, name: r.name, mem: [], inv: 1 }; return render(); }
  if (a === 'rmall') { const m = S.modal; m.name = ($('#rmN') || {}).value || m.name; m.mem = people().filter(p => p.user_id !== S.me).map(p => p.user_id); return render(); }
  if (a === 'rmsave') { const m = S.modal, r0 = m.id ? (D.chat_rooms || []).find(x => x.id === m.id) : null;
    if (m.inv && r0) { if (!m.mem.length) return toast('초대할 사람을 한 명 이상 골라 주세요'); const add = m.mem.filter(u => !roomPeople(r0).includes(u)); if (await BE.upd('chat_rooms', { id: r0.id }, { members: uniq([...(r0.members || []), ...add]) })) { notify('chat', null, add, `${M(S.me).name}님이 대화방 "${r0.name}"에 초대했어요`); S.modal = null; toast(`${add.length}명을 초대했어요`); render(); } return; }
    const nm = (($('#rmN') || {}).value || '').trim(); if (!nm) return toast('방 이름을 적어 주세요');
    if (r0 && r0.is_all) { if (await BE.upd('chat_rooms', { id: r0.id }, { name: nm })) { S.modal = null; toast('저장했어요'); render(); } return; }
    if (!m.mem.length) return toast('초대할 사람을 한 명 이상 골라 주세요');
    if (m.id) { const add = m.mem.filter(u => !(r0 && roomPeople(r0).includes(u))); if (await BE.upd('chat_rooms', { id: m.id }, { name: nm, members: m.mem })) { if (add.length) notify('chat', null, add, `${M(S.me).name}님이 대화방 "${nm}"에 초대했어요`); S.modal = null; toast('저장했어요'); render(); } return; }
    const r = await BE.ins('chat_rooms', { name: nm, members: m.mem, created_by: S.me, sort: rooms().length }); if (!r) return;
    notify('chat', null, m.mem, `${M(S.me).name}님이 대화방 "${nm}"에 초대했어요`); S.modal = null; toast('대화방을 만들었어요'); render(); return chatOpen(r.id); }
  if (a === 'roomdel') { const r = curRoom(); if (!r || r.created_by !== S.me) return; S.modal = { k: 'confirm', title: `"${r.name}" 대화방을 지울까요?`, sub: '방과 그 안의 메시지가 모든 사람에게서 사라지고 되돌릴 수 없어요.', ok: '방 지우기', danger: 1, fn: async () => { if (await BE.del('chat_rooms', { id: r.id })) { D.team_msgs = (D.team_msgs || []).filter(x => x.room_id !== r.id); S.room = null; toast('대화방을 지웠어요'); S.chatSel = null; if (S.pop) { try { window.close(); } catch (_) {} } go('chats'); } } }; return render(); }
  if (a === 'roomleave') { const r = curRoom(); if (!r) return; S.modal = { k: 'confirm', title: `"${r.name}" 대화방에서 나갈까요?`, sub: '나가면 이 방이 보이지 않아요. 다시 들어오려면 방 관리자가 초대해야 해요.', ok: '나가기', danger: 1, fn: async () => { await BE.rpc('leave_room', { r: r.id }); D.chat_rooms = D.chat_rooms.filter(x => x.id !== r.id); S.room = null; toast('대화방에서 나왔어요'); S.chatSel = null; if (S.pop) { try { window.close(); } catch (_) {} } go('chats'); } }; return render(); }
  if (a === 'msgmore') { S.msgMore = (S.msgMore || 150) + 150; return render(); }
  if (a === 'breset') { prefSet('bcols', null); return render(); }
  if (a === 'lreset') { prefSet('lcols2', null); return render(); }
  if (a === 'smenu') { S.smenu = !S.smenu; S.vmenu = false; S.gmenu = false; return render(); }
  if (a === 'gmenu') { S.gmenu = !S.gmenu; S.vmenu = false; S.smenu = false; return render(); }
  if (a === 'nggedit') { if (!isOwner()) return; const g = ngGroups().map(x => x.slice()); S.modal = { k: 'ngg', g: g.length ? g : [[], []] }; return render(); }
  if (a === 'nggadd') { const m = S.modal; if (!m || m.k !== 'ngg') return; nggRead(m); m.g.push([]); return render(); }
  if (a === 'nggsave') { const m = S.modal; if (!m || m.k !== 'ngg' || !isOwner()) return; nggRead(m); const g = m.g.filter(x => x.length);
    const f = setting().features || {}, ng = { ...(f.nolgeum || {}) }; if (g.length) ng.groups = g; else delete ng.groups;
    S.modal = null; if (await BE.upd('settings', { id: 1 }, { features: { ...f, nolgeum: Object.keys(ng).length ? ng : null } })) toast('놀금 나눠 쓰기를 저장했어요'); return render(); }
  if (a === 'repview') { if (!isLeader()) return; S.modal = { k: 'rep' }; return render(); }
  if (a === 'acadd' || a === 'acsave') return acEdit(a);
  if (a === 'yren') { const m = S.modal; if (!m || m.k !== 'y1' || !isManager()) return; const v = String(($('#y1N') || {}).value || '').trim().slice(0, 40);
    const list = spacesAll().map(sp => sp.id !== m.sid ? sp : { ...sp, years: (sp.years || []).map(o => o.y !== m.y ? o : (() => { const r = { ...o }; if (v) r.name = v; else delete r.name; return r; })()) });
    S.modal = null; await saveSpaces(list, '연도 이름을 바꿨어요'); return render(); }
  if (a === 'ydelask') { const m = S.modal; if (!m || m.k !== 'y1' || !isManager()) return; const c = yearData(m.sid, m.y); if (c.t || c.l) return toast(`업무 ${c.t}건${c.l ? `·휴가 ${c.l}건` : ''}이 있어요. 폴더 안 기록을 모두 지워야 지울 수 있어요`); S.modal = { k: 'ydel', sid: m.sid, y: m.y }; return render(); }
  if (a === 'ydelok') { const m = S.modal; if (!m || m.k !== 'ydel' || !isManager() || m.busy) return; const pw = (($('#ydPw') || {}).value || ''); if (!pw) return toast('로그인 비밀번호를 넣어 주세요');
    const c = yearData(m.sid, m.y); if (c.t || c.l) { S.modal = null; render(); return toast(`업무 ${c.t}건${c.l ? `·휴가 ${c.l}건` : ''}이 있어 지우지 않았어요`); }
    m.busy = true; render(); const ok = await reauth(pw); m.busy = false;
    if (!ok) { m.err = '비밀번호가 맞지 않아요. 다시 넣어 주세요.'; return render(); }
    const list = spacesAll().map(sp => sp.id !== m.sid ? sp : { ...sp, years: (sp.years || []).filter(o => o.y !== m.y) });
    S.modal = null; await saveSpaces(list, `${m.y}년 폴더를 지웠어요`); return render(); }
  if (a === 'yaddok') { const m = S.modal; if (!m || m.k !== 'yadd' || !isManager()) return; const y = String(($('#yaY') || {}).value || '').trim(), nmv = String(($('#yaN') || {}).value || '').trim().slice(0, 40);
    if (!/^(20\d\d)$/.test(y)) return toast('연도는 2026처럼 네 자리로 적어 주세요');
    const list = spacesAll().map(sp => ({ ...sp, years: [...(sp.years || [])] })), sp = list.find(x => x.id === m.sid);
    if (sp.years.some(o => o.y === y)) return toast(`${y}년은 이미 있어요`);
    const at = sp.years.findIndex(o => o.y < y); sp.years.splice(at < 0 ? sp.years.length : at, 0, { y, ...(nmv ? { name: nmv } : {}) }); S.modal = null;
    if (await saveSpaces(list, `${nmv || y + '년'}을 만들었어요`)) { treeSet(sp.id, true); treeSet(sp.id + '|' + y, true); }
    return render(); }
  if (a === 'ysave') { const m = S.modal; if (!m || m.k !== 'yedit' || !isManager()) return; yRead(m);
    const list = spacesAll().map(sp => sp.id === m.sid ? { ...sp, years: m.list.map(o => { const r = { y: o.y }; if (o.name) r.name = o.name.slice(0, 40); if (o.work) r.work = o.work.slice(0, 20); if (o.leave) r.leave = o.leave.slice(0, 20); return r; }) } : sp);
    S.modal = null; await saveSpaces(list, m.gone.length ? `${m.gone.join(', ')}년을 지우고 이름을 저장했어요` : '연도 이름을 저장했어요'); return render(); }
  if (a === 'spedit') { if (!isOwner()) return; S.modal = { k: 'spedit', list: spacesAll().map(sp => ({ ...sp })) }; return render(); }
  if (a === 'spadd') { const m = S.modal; if (!m || m.k !== 'spedit' || !isOwner()) return; spRead(m); const v = String(($('#spNew') || {}).value || '').trim().slice(0, 40); if (!v) return toast('새 팀공간 이름을 적어 주세요');
    m.list.push({ id: 's' + uid().slice(0, 6), name: v, years: [{ y: thisYr() }] }); return render(); }
  if (a === 'spsave') { const m = S.modal; if (!m || m.k !== 'spedit' || !isOwner()) return; spRead(m); if (m.list.some(x => !x.name)) return toast('비어 있는 팀공간 이름이 있어요');
    S.modal = null; await saveSpaces(m.list.map(x => { const r = { id: x.id, name: x.name.slice(0, 40), years: x.years || [] }; if (x.icon && PAT.some(p => p[0] === x.icon)) r.icon = x.icon; if (x.off && x !== m.list[0]) r.off = true; return r; }), '팀공간을 저장했어요'); if (!spaces().some(x => x.id === S.space)) S.space = null; return render(); }
  /* v55 (12/23 LUX "마지막 회차 밑에 회차 더 만들기 버튼으로 지속 생성"): 한 회차씩 추가, 신청 없는 마지막 회차는 지우기 */
  if (a === 'ngadd1') { if (!isOwner()) return; const c = ngCfg(); if (!c) return; const nx = addD(c.rounds[c.rounds.length - 1], 7 * c.weeks); await ngSave([...c.rounds, nx], c.weeks, `${c.rounds.length + 1}회차를 ${fmtW(nx)}로 만들었어요${isWork(nx) ? '' : ' · 공휴일이라 날짜를 바꿔 주세요'}`); return; }
  if (a === 'ngdel1') { if (!isOwner()) return; const c = ngCfg(); if (!c || c.rounds.length < 2) return; const d = c.rounds[c.rounds.length - 1]; if (ngWho(d).length) return toast('신청한 사람이 있어 지울 수 없어요'); if (d < today()) return toast('지난 회차는 지울 수 없어요'); await ngSave(c.rounds.slice(0, -1), c.weeks, `${c.rounds.length}회차를 지웠어요`); return; }
  if (a === 'ngreset' && isOwner()) { const fut = D.leaves.filter(l => l.type === 'fri' && LIVE(l) && l.from_date >= today()).length;
    S.modal = { k: 'confirm', title: '놀금 일정을 지울까요?', sub: `회차 일정만 지워져요. 이미 신청·사용한 놀금 기록은 그대로 남고, 사용기록에는 "회차 밖"으로 보여요.${fut ? ` 앞으로 있을 놀금 신청 ${fut}건도 남아 있으니, 필요하면 휴가 승인에서 반려하거나 취소해 주세요.` : ''} 지운 뒤 첫 날짜부터 다시 만들 수 있어요.`, ok: '일정 지우기', danger: 1, fn: () => ngSave(null, 2, '놀금 일정을 지웠어요') }; return render(); }
  if (a === 'viewas') { if (S.realRole === 'owner') { S.modal = { k: 'viewas' }; render(); } return; }
  if (a === 'me') { S.modal = { k: 'me' }; render(); return bdLoad(); }
  /* 12/25 LUX "다시고르기 <- 텍스트형 버튼 ... 2번이상 변경안되게", "하루에 1번만 변경 가능합니다. 라는 안내메세지", "같이 해 줘": 하루 1번, 서버(pick_duck_face)에서 막아요 */
  if (a === 'dkre') { const me = M(S.me); if (!me || !me.user_id) return;
    if (BE.kind === 'sb') { const r = await BE.sb.rpc('pick_duck_face'); if (r.error) return toast(/하루에 1번/.test(r.error.message || '') ? '하루에 1번만 변경 가능합니다.' : '다시 고르지 못했어요: ' + r.error.message); const row = D.members.find(x => x.user_id === S.me); if (row) { row.duck_face = r.data; row.duck_face_at = kstDay(); } }
    else { const row = D.members.find(x => x.user_id === S.me); if (!row) return; if (row.duck_face_at === kstDay()) return toast('하루에 1번만 변경 가능합니다.'); let n; do { n = Math.floor(Math.random() * DKN); } while (n === dkOf(row).i); row.duck_face = n; row.duck_face_at = kstDay(); }
    toast('새 오리로 바꿨어요'); return render(); }
  if (a === 'meimgdel') { S.modal.img = null; return render(); }
  if (a === 'mok') { const fn = S.modal.fn; S.modal = null; render(); return fn && fn(); }
  if (a === 'tourre') { S.modal = null; render(); setTimeout(() => tourStart(true), 80); return; }
  if (a === 'evdefsave') { if (!isOwner()) return; const left = evDefLeft(); if (!left.length) return toast('더 연결할 기본 그림이 없어요'); if (!(await presetLoad())) return toast('기본 제공 그림을 불러오지 못했어요. 새로고침한 뒤 다시 눌러 주세요');
    const ev = { ...iconEv() }, items = { ...evItems() }; delete ev.sched; delete ev.bday; let n = 0;
    for (const [k, ty] of left) { toast(`설치 앱 아이콘 세트를 만드는 중이에요 (${n + 1}/${left.length})`); try { const st = await appIconBuild(k, null); ev.ready = { ...(ev.ready || {}), [k]: st }; items[k] = { type: ty }; n++; } catch (err) { toast('설치 앱 아이콘을 만들지 못했어요: ' + (err.message || err)); break; } }
    if (!n) return; ev.items = items; await iconEvSave(ev, `기본 그림 ${n}개를 쓸 날에 연결했어요`); return render(); }
  if (a === 'tievclose') { S.tiEv = null; S.tiEvD = null; return render(); }
  if (a === 'tievsave' || a === 'tievclear') { if (!isOwner()) return; const v = S.tiEv != null ? tiFromKey(S.tiEv) : null; if (!v) return; const k = ICK(v), ev = { ...iconEv() }, items = { ...evItems() }; delete items[k]; delete ev.sched; delete ev.bday;
    if (a === 'tievsave') { const d = evDraft(), t = d.type;
      if (t) { const it = { type: t };
        if (t === 'range') { const fd = d.fd || '', td = d.td || ''; if (!(D_RE.test(fd) && D_RE.test(td))) return toast('시작과 끝 날짜를 골라 주세요');
          if (d.rep !== false) { const f = fd.slice(5), t2 = td.slice(5); const clash = Object.values(items).find(x => x.type === 'range' && !x.once && (mdIn(f, x.from, x.to) || mdIn(t2, x.from, x.to) || mdIn(x.from, f, t2))); if (clash) return toast(`다른 아이콘의 날짜(${mdTxt(clash.from)}~${mdTxt(clash.to)})와 겹쳐요`); it.from = f; it.to = t2; }
          else { if (td < fd) return toast('끝 날짜가 시작 날짜보다 빨라요'); const clash = Object.values(items).find(x => x.type === 'range' && x.once && !(td < x.fromD || fd > x.toD)); if (clash) return toast(`다른 아이콘의 날짜(${mdTxt(clash.fromD.slice(5))}~${mdTxt(clash.toD.slice(5))})와 겹쳐요`); it.once = true; it.fromD = fd; it.toD = td; } }
        else { const dup = Object.entries(items).find(([, x]) => x.type === t); if (dup) return toast(`${EVN[t]} 팀 아이콘은 이미 정해져 있어요. 그 아이콘의 쓸 날을 먼저 지워 주세요`); }
        if (d.msgOn) { const m = (d.msg || '').trim(); if (!m) return toast('띄울 문구를 적거나 꺼 주세요'); it.msgOn = true; it.msg = m.slice(0, 60); }
        { const c = (d.chip || '').trim(); if ([...c].length > 3) return toast('로고 밑 문구는 3자까지예요'); if (c) { it.chipOn = true; it.chip = c; } }
        items[k] = it; toast('설치 앱 아이콘 세트를 만드는 중이에요');
        try { /* 12/25 LUX "이미지위에 검정색바탕 흰색글씨 올라가는 부분 넣기로 한거 없애줘": 아이콘 그림에는 칩을 그리지 않아요 */ if (PRESET_N[k] && !(await presetLoad())) return toast('기본 제공 그림을 불러오지 못했어요. 새로고침한 뒤 다시 저장해 주세요'); const st = await appIconBuild(v, null); ev.ready = { ...(ev.ready || {}), [k]: st }; } catch (err) { return toast('설치 앱 아이콘을 만들지 못했어요: ' + (err.message || err)); } } }
    ev.items = items; const ok = await iconEvSave(ev, a === 'tievsave' && items[k] ? '이 팀 아이콘을 쓸 날을 저장했어요' : '이 팀 아이콘을 쓸 날을 지웠어요'); if (ok) { S.tiEv = null; S.tiEvD = null; } return render(); }
  if (a === 'siango') { const id = S.modal && S.modal.id; S.modal = null; if (!id) return render(); S.open = id; S.sianOpen = true; render(); setTimeout(() => { const v = $('#vU'); if (v) { v.scrollIntoView({ block: 'center', behavior: 'smooth' }); v.focus(); } }, 60); return; }
  if (a === 'nudge') { for (const t of myTasks().filter(t => t.stage === 'confirm')) await notify('nudge', t.id, [t.confirmer || people().find(p => p.role === 'leader')?.user_id], `${M(S.me).name}님이 컨펌을 기다려요 · ${t.title} (${confirmDays(t)}일째)`); return toast('컨펌자에게 알렸어요'); }
  if (a === 'brcopy') { const t = `${fmtW(today())} ${M(S.me).name}님 업무 브리핑\n` + brText(myStats(), balance(S.me)).map(l => '· ' + l).join('\n'); try { await navigator.clipboard.writeText(t); toast('브리핑 문구를 복사했어요'); } catch (_) { toast('복사하지 못했어요'); } return; }
  if (a === 'copyrep') { const txt = weeklyText(); /* v68 12/26 LUX "버튼 빼줘": 업무 창 제목 복사 버튼 삭제 */ try { await navigator.clipboard.writeText(txt); toast('복사했어요'); } catch (_) { S.modal = { k: 'text', title: '복사가 막혔어요', sub: '아래 글을 직접 선택해 복사해 주세요.', ok: '닫기', ph: '', fn: () => {} }; render(); $('#mtx').value = txt; } return; }
  if (a === 'memo') { await BE.ups('lead_notes', { id: 1, body: val('memo'), updated_at: new Date().toISOString() }, ['id']); return toast('관리자 메모를 저장했어요'); }
  if (a === 'mkrec') return makeRecurring();
  if (a === 'deltask') { const t = T(S.open), tim = taskImgs(t.id); S.modal = { k: 'text', title: '업무를 지울까요?', sub: `"${t.title}"와 댓글${tim.length ? `, 첨부 이미지 ${tim.length}장이` : '이'} 모두 지워지고 되돌릴 수 없어요. 확인하려면 "지우기"라고 적어 주세요.`, ok: '지우기', ph: '지우기', fn: async x => { if (x.trim() !== '지우기') return toast('지우지 않았어요'); S.open = null; const di = taskImgs(t.id).filter(canImgDel); if (di.length) await BE.imgDel(di); await BE.del('tasks', { id: t.id }); toast('업무를 지웠어요'); } }; return render(); }
  if (a === 'clearq') { S.q = ''; return render(); }
  if (a === 'fclear') { S.q = ''; S.filter = 'all'; const qi = document.getElementById('q'); if (qi) qi.value = ''; return render(); }
  if (a === 'tltoday') { S.tlStart = null; S.yr = null; try { localStorage.removeItem('yr'); } catch (_) {} return render(); }
  if (a === 'logout') { await BE.sb.auth.signOut(); location.reload(); }
  if (a === 'relogin') { location.reload(); }
  if (a === 'appinst') { if (instEvt) { const ev = instEvt; instEvt = null; ev.prompt(); return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), safari = /^((?!chrome|android|crios|edg).)*safari/i.test(navigator.userAgent);
    S.modal = { k: 'info', title: '앱으로 설치하는 방법', sub: ios || safari ? '사파리에서 공유 버튼을 누르고 "홈 화면에 추가"(맥은 "Dock에 추가")를 눌러 주세요.' : '크롬이나 엣지에서 주소창 오른쪽의 설치 아이콘을 누르거나, 오른쪽 위 ⋮ 메뉴에서 "앱 설치"(또는 "저장 및 공유 > 앱 설치")를 눌러 주세요. 메뉴에 없으면 이미 설치돼 있을 수 있어요.'}; return render(); }
}
document.addEventListener('change', e => {
  const el = e.target, t = S.open && T(S.open);
  if (el.dataset.tifile) { if (isOwner()) tIconFile(el.files && el.files[0]); el.value = ''; return; }
  if (el.dataset.lvifile) { const f = el.files && el.files[0]; el.value = ''; return lviFile(f, el.dataset.lvifile === 's' ? 's' : 'r'); }
  if (el.id === 'lviStart' && S.lviD) { S.lviD.start = el.value; return render(); }
  if (el.dataset.ngmv != null && isOwner()) return ngMove(+el.dataset.ngmv, el.value);
  if (el.dataset && el.dataset.testsw) { try { localStorage.setItem('dk_test', el.checked ? '1' : '0'); } catch (e) {} render(); return toast(el.checked ? '테스트 모드를 켰어요. 지금부터 만드는 업무는 나만 보여요' : '테스트 모드를 껐어요'); }
  if (el.dataset && el.dataset.tipme) { prefSet('tipsMe', el.checked ? null : false); const b = document.getElementById('tipbox'); if (b) b.remove(); return toast(el.checked ? '툴팁을 켰어요' : '툴팁을 껐어요'); } /* v67 12/26 LUX "내정보에서 툴팁 보기 토글스위치로 온오프": 내 계정에만 저장 */
  if (el.id === 'ngSw' && isOwner()) { const on = el.checked; return BE.upd('settings', { id: 1 }, { features: { ...(setting().features || {}), nolgeumOff: !on } }).then(ok => ok && toast(on ? '놀금을 켰어요' : '놀금을 껐어요. 회차와 지난 기록은 그대로 보관돼요')); }
  if (el.id === 'carrySw' && isOwner()) { const on = el.checked; return BE.upd('settings', { id: 1 }, { features: { ...(setting().features || {}), carryOn: on } }).then(ok => ok && toast(on ? '이월 기능을 켰어요' : '이월 기능을 껐어요. 넣어 둔 일수는 그대로 보관돼요')); }
  if (el.id === 'carryMax' && isOwner()) { const v = Math.round(Number(el.value) * 2) / 2; if (!(v >= 0 && v <= 10)) { toast('최대 이월 일수는 0~10일 사이로 넣어 주세요'); return render(); } return BE.upd('settings', { id: 1 }, { features: { ...(setting().features || {}), carryMax: v } }); }
  if (el.dataset && el.dataset.carry && isOwner()) { const v = el.value === '' ? 0 : Math.round(Number(el.value) * 2) / 2, mx = carryCfg().max; if (!(v >= 0)) return render(); if (v > mx) { toast(`이월은 ${num(mx)}일까지 넣을 수 있어요`); return render(); } return BE.ups('member_carry', { user_id: el.dataset.carry, year: +curYr(), days: v }, ['user_id', 'year']); }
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
  if (el.id === 'lvF' && el.value && S.lvType === 'event' && LV_EV[S.lvEv]) { const tt = $('#lvT'); if (tt) tt.value = lvEvTo(el.value, S.lvEv); }
  if ((el.id === 'lvF' || el.id === 'lvT') && el.value) {
    if (!isWork(el.value) && !(el.id === 'lvT' && S.lvType === 'event')) { const n = HOL()[el.value]; el.value = ''; return toast(`${n ? n + '이라 ' : '주말이라 '}휴가로 신청할 수 없어요. 평일을 골라 주세요`); }
    const f = $('#lvF'), tt = $('#lvT'); if (f && tt && f.value && tt.value && tt.value < f.value) { tt.value = ''; return toast('끝 날짜는 시작 날짜와 같거나 뒤여야 해요'); }
    if (el.id === 'lvF' && tt && !tt.value) tt.min = el.value; lvSpSync(); return;
  }
  if (el.id === 'meImg' && el.files && el.files[0]) { const fl = el.files[0]; if (!/^image\/(png|jpeg|webp)$/.test(fl.type)) return toast('PNG·JPG·WEBP 사진만 올릴 수 있어요');
    const img = new Image(), url = URL.createObjectURL(fl);
    img.onload = () => { const c = document.createElement('canvas'), z = 128, r = Math.max(z / img.width, z / img.height); c.width = c.height = z; const g = c.getContext('2d'); g.drawImage(img, (z - img.width * r) / 2, (z - img.height * r) / 2, img.width * r, img.height * r); URL.revokeObjectURL(url); S.modal.img = c.toDataURL('image/jpeg', .82); render(); };
    img.onerror = () => toast('사진을 읽지 못했어요'); img.src = url; return; }
  if (t && el.closest('.drawer')) {
    const map = { dTitle: 'title', dDue: 'due', dStart: 'start_date', dPri: 'pri', dDept: 'dept', dConf: 'confirmer', dBlock: 'block', dMemo: 'memo' };
    if (map[el.id]) { const v = el.value.trim() || null; if (el.id === 'dTitle' && !v) return render(); const p = { [map[el.id]]: v }; patchTask(t.id, p, true); /* v72 컨펌자 지정 알림 안 보냄 (LUX) */; return; }
    if (el.dataset.subw !== undefined) return patchTask(t.id, { subtasks: t.subtasks.map((x, i) => i === +el.dataset.subw ? { ...x, who: el.value || null } : x) }, true);
    if (el.dataset.subd !== undefined) return patchTask(t.id, { subtasks: t.subtasks.map((x, i) => i === +el.dataset.subd ? { ...x, due: el.value || null } : x) }, true);
  }
  const row = el.closest('[data-mrow]');
  if (row && el.dataset.mf) { const f = el.dataset.mf; let v = el.value; if (f === 'annual') v = Number(v); if (f === 'summer') v = v === '' ? null : Number(v); if (f === 'hired') v = v || null; if (f === 'name') S.mnEdit = null; if (f === 'name' && !v.trim()) return render(); if (['annual', 'summer', 'hired'].includes(f)) return BE.ups('member_allow', { user_id: row.dataset.mrow, [f]: v }, ['user_id']); return BE.upd('members', { user_id: row.dataset.mrow }, { [f]: v }); }
});
const lvSpSync = () => { const e = $('#lvSp'), f = val('lvF'); if (!e || !f) return; const t = val('lvT') || f, n = leaveDays({ type: S.lvType, from_date: f, to_date: t < f ? f : t }), sp = lvSplit(S.me, n); e.textContent = !n ? '평일이 들어 있지 않아요' : sp ? `대체휴가 ${num(sp.c)}일${sp.a > 1e-9 ? ` + 연차 ${num(sp.a)}일` : ''}로 빠져요` : `연차에서 ${num(n)}일 빠져요`; };
const otSync = () => { S.ot = { d: val('otD'), s: ($('#otS') || {}).value ?? '', e: ($('#otE') || {}).value ?? '' }; const c = otCalc(S.ot.d, S.ot.s, S.ot.e), el = $('#otPrev'); if (el) el.innerHTML = c.h ? `${c.h}시간 (${esc(otLabel(c))}) → 대체휴가 <b>${num(c.days)}일</b>` : '날짜와 시간을 고르면 대체휴가가 계산돼요'; };
document.addEventListener('toggle', e => { if (e.target.dataset && e.target.dataset.tlvf) { S.tlvOpen = e.target.open; return; } const c = e.target.dataset && e.target.dataset.card; if (!c) return; S.cards[c] = e.target.open; try { localStorage.setItem('cards', JSON.stringify(S.cards)); } catch (_) {} }, true);
document.addEventListener('input', e => { if (e.target.id === 'msgT') { S.mentI = 0; return mentShow(e.target); } if (e.target.id === 'mtq') { S.mtq = e.target.value; clearTimeout(S.mtt); S.mtt = setTimeout(render, 150); return; } if (['otD', 'otS', 'otE'].includes(e.target.id)) otSync(); if (e.target.id === 'q' || e.target.id === 'wq') { S.q = e.target.value; if (S.view !== 'work') { S.view = 'work'; S.tab = 'list'; } clearTimeout(S.qt); S.qt = setTimeout(render, 200); } });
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
      if (to && to !== S.me) notify('review', t.id, [to], `'${t.title}' 시안이 올라왔어요 (v${v.length} · ${M(S.me).name}님)`); /* v72 12/26 LUX "컨펌자에게 시안리뷰 올라왔다고 알림만 남겨": 시안 올림 알림만 되살림, PC는 업무 줄로 */ return toast(`시안 v${v.length}을 올렸어요`); }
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
      if (!isWork(from) || (!isWork(to) && S.lvType !== 'event')) return toast('주말·공휴일은 휴가로 신청할 수 없어요. 평일을 골라 주세요');
      if (S.lvType === 'event' && !LV_EV[S.lvEv]) return toast('경조휴가 종류를 골라 주세요');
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
    case 'setForm': case 'scrForm': { const F = setting().features || {}, ft = { ...F }, ck = (id, k) => { const e = $('#' + id); if (e) ft[k] = !!e.checked; };
      ck('fReq', 'req'); ck('fRev', 'review'); ck('fConf', 'confirm'); ck('fAuto', 'autoLeave'); ck('fCompFirst', 'compFirst');
      if ($('#stc_' + STAGES[0][0])) ft.stageColors = Object.fromEntries(STAGES.map(([k]) => [k, ($('#stc_' + k) || {}).value || stageHex(k)]).filter(([k, v]) => v.toLowerCase() !== STAGE_HEX[k].toLowerCase()));
      if ($('#lrM')) { const c = (id, mx, dv) => Math.min(mx, Math.max(1, Math.round(+val(id)) || dv)); ft.leaveRule = { months: c('lrM', 24, 6), run: c('lrR', 20, 5), month: c('lrMo', 31, 5) }; }
      const patch = { features: ft };
      if ($('#sN')) patch.team_name = val('sN') || '팀';
      if ($('#sH')) { const hol = { ...KR_HOL }; val('sH').split('\n').forEach(l => { const m = l.trim().match(/^(\d{4}-\d{2}-\d{2})\s*(.*)$/); if (m) hol[m[1]] = m[2] || '휴일'; }); patch.holidays = hol; }
      const ok = await BE.upd('settings', { id: 1 }, patch); if (ok) toast('저장했어요'); return; }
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
document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-drag]'); if (c) { S.cdrag = c.dataset.drag; e.dataTransfer.setData('text/plain', c.dataset.drag); e.dataTransfer.effectAllowed = 'move'; } });
/* 12/25 LUX "업무카드 위아래 위치도 이동 가능하게, 개인마다 다르게": 같은 단계 안에서 끌면 내 화면 순서만 바뀌어요 */
const cdClr = () => document.querySelectorAll('.cdt,.cdb').forEach(x => x.classList.remove('cdt', 'cdb'));
document.addEventListener('dragover', e => { if (!S.cdrag) return; const t = T(S.cdrag), r = e.target.closest && e.target.closest('[data-drag]'); cdClr(); if (!t || !r || r.dataset.drag === S.cdrag) return; const col = r.closest('[data-col]'); if (!col || col.dataset.col !== t.stage) return; const b = r.getBoundingClientRect(); r.classList.add(e.clientY > b.top + b.height / 2 ? 'cdb' : 'cdt'); });
document.addEventListener('dragend', () => { S.cdrag = null; cdClr(); });
document.addEventListener('dragover', e => { const c = e.target.closest && e.target.closest('[data-col]'); if (c) { e.preventDefault(); document.querySelectorAll('.col.over').forEach(x => x !== c && x.classList.remove('over')); c.classList.add('over'); } });
document.addEventListener('dragleave', e => { const c = e.target.closest && e.target.closest('[data-col]'); if (c && !c.contains(e.relatedTarget)) c.classList.remove('over'); });
document.addEventListener('drop', e => { const c = e.target.closest && e.target.closest('[data-col]'); if (!c) return; e.preventDefault(); c.classList.remove('over'); const id = e.dataTransfer.getData('text/plain') || S.cdrag; S.cdrag = null; const r = e.target.closest('[data-drag]'), after = r && (r.classList.contains('cdb') || e.clientY > r.getBoundingClientRect().top + r.getBoundingClientRect().height / 2); cdClr(); const t = id && T(id); if (!t) return;
  if (c.dataset.col === t.stage) { if (!r || r.dataset.drag === id) return; const ids = [...c.querySelectorAll('[data-drag]')].map(x => x.dataset.drag).filter(x => x !== id); ids.splice(ids.indexOf(r.dataset.drag) + (after ? 1 : 0), 0, id); const co = Object.assign({}, prefRaw('corder') || {}); co[t.stage] = ids; prefSet('corder', co); if (bsortK() !== 'mine') { prefSet('bsort', 'mine'); toast('내 화면에서만 순서를 바꿨어요'); } return render(); }
  if (!canEdit(t)) return toast('이 업무는 단계를 바꿀 수 없어요'); setStage(id, c.dataset.col); });

/* ================= 로그인 (Supabase) ================= */
/* v65 12/25 LUX "1,2번 자리 © 2026 LUX. All rights reserved.": 로그인 화면 맨 아래 + 왼쪽 메뉴 맨 아래, 작은 회색 글씨 */
const COPYR = '© 2026 LUX. All rights reserved.';
function authScreen(inner) { S.phase = 'auth'; $('#app').innerHTML = `<div style="grid-column:1/-1;min-height:100vh;display:grid;place-items:center;align-content:center;gap:14px;padding:16px"><div class="panel" style="width:min(420px,100%);padding:28px"><div class="logo" style="margin-bottom:14px">${tIconImg()}</div>${inner}<p class="note" id="authMsg" role="status" style="margin-top:12px"></p></div><p class="copyr">${COPYR}</p></div>`; }
const authMsg = m => { const e = $('#authMsg'); if (e) e.textContent = m; };
function loginScreen() { authScreen(`<h1 class="lgbrand"><span class="lgbw"><span class="note">디자이너</span><span>덕분에</span></span></h1><p class="note">팀에서 받은 이메일과 비밀번호로 로그인해요.</p><form id="loginForm"><label class="l" for="em">이메일</label><input class="f" id="em" type="email" autocomplete="username" required><label class="l" for="pw">비밀번호</label><input class="f" id="pw" type="password" autocomplete="current-password" required><div class="mact"><button type="button" class="btn gh" id="forgot">비밀번호를 잊었어요</button><button class="btn pr">로그인</button></div></form>`);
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
    member_carry: [], leave_hidden: [],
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
      { id: 'cr1', name: '팀 전체', members: ['u_p1', 'u_p2', 'u_p3', 'u_p4', 'u_p5', 'u_p6'], sort: 0, created_by: 'u_lux', created_at: iso(400), is_all: true },
      { id: 'cr2', name: '연말 이벤트 작업방', members: ['u_p2', 'u_p3'], sort: 1, created_by: 'u_lux', created_at: iso(40) },
      { id: 'cr3', name: '파트장끼리', members: ['u_p1', 'u_lux'], sort: 2, created_by: 'u_p3', created_at: iso(30) }],
    room_reads: [],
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
  ['[data-go="leave"]', { m: '휴가를 신청하고 팀원 휴가 일정을 봐요. 승인되면 알림이 와요.', l: '휴가를 신청하고 팀원 휴가 일정을 봐요.' /* v66 12/26 LUX "파트장 툴팁에서 휴가 부분에 팀원들 근태를 관리해요에 대한 부분은 빼줘" */, g: '휴가 신청을 승인하고 팀 휴가 일정을 봐요.', o: '휴가 신청을 승인하고, 위쪽 스위치로 자동 승인을 켜고 꺼요.' }],
  ['[data-go="notice"]', { m: '팀 공지와 우리 파트 회의록을 봐요.', l: '팀 공지를 쓰고, 우리 파트 회의록을 쓰고 고쳐요.', g: '팀 공지와 모든 파트 회의록을 쓰고 고쳐요.' }],
  ['[data-go="msg"],[data-go="chat"]', { m: '팀원과 대화해요. 팀 전체 방과 우리 파트 방이 있어요.' }],
  ['[data-go="dash"]', { l: '우리 파트 업무 진행 상황과 마감이 가까운 업무를 봐요.', g: '모든 파트 업무 진행 상황과 마감이 가까운 업무를 봐요.', o: '모든 파트 진행 상황, 이번 주 리포트, 관리자 메모를 봐요.' }],
  ['[data-go="inbox"]', { m: '나에게 온 배정·컨펌·댓글 알림을 모아 봐요.' }],
  ['[data-go="assets"]', { m: '팀이 함께 쓰는 파일과 링크를 모아 둔 곳이에요.' }],
  ['[data-go="req"]', { m: '다른 부서에서 들어온 디자인 요청을 봐요.', l: '들어온 디자인 요청을 업무로 바꾸고 담당자를 정해요.' }],
  ['[data-go="review"]', { m: null, l: '첫 시안을 보고 점수를 남겨요.', o: '평가자들이 남긴 점수를 모아 보고 확정해요. 확정과 풀기는 관리자만 해요.' }],
  ['[data-go="team"]', { m: '매주 반복되는 업무를 등록해 두면 월요일에 자동으로 만들어져요.', o: '팀원 초대, 직급, 파트, 요청 부서, 메뉴 보이기 같은 팀 설정을 바꿔요.' }],
  ['[data-go="perf"]', { m: null, o: '업무 성과·디자인 역량·근태를 모아 보고 월 평가를 확정해요. 관리자에게만 보여요.' }],
  ['[data-navm]', { m: null, o: '메뉴 이름을 바꿔요. 팀 전체에 같게 보여요.' }],
  ['[data-a="new"]', { m: '새 업무를 만들어요. 제목, 요청 부서, 마감일만 넣어도 돼요.', l: '새 업무를 만들고 바로 담당자를 배정해요.' }],
  ['.tabs [data-tab="list"]', { m: '업무를 단계별 목록으로 봐요.' }],
  ['.tabs [data-tab="board"]', { m: '업무 카드를 끌어서 다른 단계에 놓으면 단계가 바뀌어요.' }],
  ['.tabs [data-tab="timeline"]', { m: '업무 기간을 막대로 보고 겹치는 일정을 확인해요.' }],
  ['.tabs [data-tab="calendar"]', { m: '마감일 기준으로 업무를 달력에 보여 줘요.' }],
  ['label.search', { m: '업무 제목이나 사람 이름으로 찾아요.' }],
  ['.attb', { m: null, l: '이 날짜의 근태를 기록해요.' }],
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
  ['[data-imgdrop],[data-imgfile]', { m: '대표 시안 이미지를 끌어다 놓거나 골라서 올려요. 장당 2MB, 2장까지예요.' }],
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
  ['[data-a="ticon"]', { m: '팀 아이콘을 바꿔요. 메뉴와 탭 아이콘에 같이 보여요.', o: '팀 아이콘을 바꾸고, 아이콘마다 생일·설날·추석·특정일 등 쓸 날을 정해요.' }],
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
  ['[data-a="mobguide"]', { m: '휴대폰 홈 화면에 덕분에 아이콘을 만드는 방법을 봐요.', o: '휴대폰 설치 방법을 보고, 안내 문구를 고쳐요.' }],
  ['[data-belltog]', { m: '받은 알림을 모아 봐요. 알림 카드를 끄면 목록에만 쌓여요.' }],
];
const TIP_SEL = TIPS.map(x => x[0]).join(',');
/* v65 12/24 LUX "상황에 맞게 각각 다른 표정 상황", "이거야, 넣어 줘": 툴팁마다 기능에 맞는 오리 상반신을 검정 말풍선 안에 (시안 tooltip-a-inside-sian.png) */
const TIP_DUCK = [['carry', /data-go="work"|data-go="assets"|data-a="new"|data-tab="board"|data-a="mkrec"/], ['jump', /data-go="leave"|data-lt\b/], ['memo', /data-go="msg"|data-tab="list"|data-navm|nwT|nwM|data-a="mtopen"|data-a="chattog"|#msgT|\.attb/],
  ['bye', /data-go="req"|data-a="me"|data-a="logout"|data-a="onltog"|data-a="invnew"/], ['draw', /data-go="review"|#vU|data-imgdrop/], ['fight', /urgk|nwP/],
  ['thumb', /nwC|\.seg|data-done|data-lvok|data-a="readall"/], ['hifive', /data-claim|data-a="roomnew"/], ['clap', /data-a="emopen"/], ['party', /data-a="appinst"|data-a="ticon"/],
  ['think', /data-go="cal"|data-go="dash"|data-go="team"|data-go="perf"|data-tab="timeline"|data-tab="calendar"|label\.search|nwK|nwD|nwS|data-a="vplus"|\.fc\[|data-calv|data-a="lnb"|data-a="undo"|data-a="deptedit"|data-a="spedit"|data-a="viewas"/]];
const TIP_CR = { draw: .9, memo: .78, carry: .78, jump: .66 };
const tipDuck = el => { for (const [sel] of TIPS) if (el.matches(sel)) { for (const [k, re] of TIP_DUCK) if (re.test(sel)) return k; return 'idea'; } return 'idea'; };
const tipsOn = () => feat('tips');
const tipText = el => { const ks = { owner: ['o', 'g', 'l', 'm'], manager: ['g', 'l', 'm'], leader: ['l', 'm'] }[S.role] || ['m'];
  for (const [sel, t] of TIPS) if (el.matches(sel)) { for (const k of ks) if (t[k] !== undefined) return t[k]; return null; } return null; };
let tipT = 0, tipEl = null;
let tipLast = 0;
const tipHide = () => { clearTimeout(tipT); tipEl = null; const b = document.getElementById('tipbox'); if (b) { b.remove(); tipLast = Date.now(); } };
function tipShow(el) { const txt = tipText(el); if (!txt || !el.isConnected) return; tipHide(); tipEl = el;
  const b = document.createElement('div'); b.id = 'tipbox'; b.setAttribute('role', 'tooltip'); const asDk = el.matches('[data-go="assets"]'); b.innerHTML = asDk ? `<span class="tipdk" aria-hidden="true"><img src="${DUCK.carry}" alt="" style="height:${Math.round(58 / (TIP_CR.carry || .62))}px"></span><span class="tiptx">${esc(txt)}</span>` : `<span class="tiptx">${esc(txt)}</span>`; /* v66 12/26 LUX "툴팁은 자료실만 오리캐릭터 이미지 남겨줘" */ document.body.appendChild(b);
  const r = el.getBoundingClientRect(), bw = b.offsetWidth, bh = b.offsetHeight, vw = innerWidth, vh = innerHeight;
  let x, y, side;
  if (el.closest('.rail,.side')) { side = 'r'; x = r.right + 10; y = r.top + r.height / 2 - bh / 2; }
  else { side = r.bottom + bh + 12 > vh ? 't' : 'b'; x = r.left + r.width / 2 - bw / 2; y = side === 'b' ? r.bottom + 8 : r.top - bh - 8; }
  x = Math.max(8, Math.min(x, vw - bw - 8)); y = Math.max(8, Math.min(y, vh - bh - 8));
  b.style.left = x + 'px'; b.style.top = y + 'px'; b.dataset.side = side;
  b.style.setProperty('--ax', side === 'r' ? (r.top + r.height / 2 - y) + 'px' : (r.left + r.width / 2 - x) + 'px'); }
document.addEventListener('mouseover', e => { if (!tipsOn() || prefRaw('tipsMe') === false || S.phase !== 'app' || (window.matchMedia && !matchMedia('(hover: hover)').matches)) return;
  const el = e.target.closest && e.target.closest(TIP_SEL); if (!el || el === tipEl) return; tipHide(); tipEl = el; tipT = setTimeout(() => tipShow(el), document.getElementById('tipbox') || Date.now() - tipLast < 600 ? 0 : 250); }); // LUX "설명툴팁 뜨는게 느린거 같아": 0.45초 → 0.25초, 메뉴 사이를 옮길 때는 바로
document.addEventListener('mouseout', e => { if (tipEl && !(e.relatedTarget && tipEl.contains(e.relatedTarget))) tipHide(); });
['mousedown', 'keydown', 'wheel'].forEach(ev => document.addEventListener(ev, tipHide, true));
/* v64 12/24 LUX 튜토리얼 ("튜토리얼은 로그인 들어올때만?? 보이는거지?", "새 기능도 짚어줘"): 각자 처음 들어올 때 한 번, 화면을 어둡게 하고 기능을 하나씩 비춰 설명해요.
   버전이 올라가 새 기능이 생기면 다음 접속 때 그 기능만 한 번 짚어요. 직급별로 쓸 수 있는 것만. 팀 설정 툴팁 스위치를 따라가고, 휴대폰에서는 안 띄워요. 본 기록은 이 컴퓨터에 남아요 */
const TOUR_V = 65;
const TOUR = [
  [0, '[data-a="new"]', { m: '새 업무는 여기서 만들어요. 제목, 요청 부서, 마감일만 넣어도 돼요.', l: '새 업무를 만들고 바로 담당자를 배정해요.' }],
  [0, '.rail [data-go="my"],.side [data-go="my"]', { m: '내가 맡은 업무와 오늘 할 일을 여기서 한눈에 봐요.' }],
  [0, '[data-go="work"]', { m: '팀 업무를 리스트·보드·타임라인·캘린더로 봐요. 단계를 바꾸면 담당자와 컨펌자에게 알림이 가요.', l: '우리 파트 업무를 보고 담당자를 배정하고 컨펌해요.', g: '모든 파트 업무를 보고 담당자를 배정하고 컨펌해요.' }],
  [0, '[data-go="leave"]', { m: '휴가를 신청하고 팀원 휴가 일정을 봐요.', g: '휴가 신청을 승인하고 팀 휴가 일정을 봐요.' }],
  [0, '[data-go="notice"]', { m: '팀 공지와 회의록을 봐요.', l: '공지와 우리 파트 회의록을 쓰고 고쳐요.' }],
  [0, '[data-go="chats"],[data-go="msg"],[data-go="chat"],[data-a="chattog"]', { m: '팀원과 대화해요. 팀 전체 방과 파트 방이 있어요.' }],
  [0, '[data-go="inbox"]', { m: '나에게 온 배정·컨펌·댓글 알림이 여기 모여요.' }],
  [0, '[data-go="dash"]', { m: null, l: '파트 업무 진행 상황과 마감이 가까운 업무를 봐요.', g: '모든 파트 업무 진행 상황을 봐요.' }],
  [0, '[data-go="review"]', { m: null, l: '첫 시안을 보고 점수를 남겨요.', o: '평가자 점수를 모아 보고 확정해요.' }],
  [0, '[data-go="team"]', { m: '반복 업무를 등록해 두면 월요일에 자동으로 만들어져요.', o: '팀원 초대, 직급, 파트, 요청 부서 같은 팀 설정을 바꿔요.' }],
  [0, '[data-go="perf"]', { m: null, o: '업무 성과·디자인 역량·근태를 모아 보고 월 평가를 확정해요. 관리자에게만 보여요.' }],
  [0, '[data-a="me"]', { m: '내 정보에서 이름·사진을 바꾸고, 이 안내를 다시 볼 수 있어요.' }],
  [64, '[data-a="me"]', { m: '새 기능: 내 정보에 생일(양력·음력)을 넣을 수 있어요. 넣지 않아도 돼요.' }],
  [64, '[data-a="vplus"]', { m: '새 기능: View+에서 줄 앞 선택 체크박스를 켜고 끌 수 있어요.' }],
  [64, '[data-a="ticon"]', { m: null, o: '새 기능: 팀 아이콘마다 생일·설날·추석·특정일 등 쓸 날을 정하면 그날 팀 아이콘이 바뀌어요.' }],
  [65, '[data-a="mobguide"]', { m: '새 기능: 휴대폰 홈 화면에 덕분에 아이콘을 만드는 방법을 여기서 볼 수 있어요.' }],
  [65, '[data-belltog]', { m: '새 기능: 종 아이콘을 누르면 지난 알림을 한눈에 볼 수 있어요. 새 알림은 오른쪽 아래에 오리 카드로 잠깐 떠요.' }],
  [64, '[data-a="appinst"],.sbinst', { m: '보드를 앱으로 설치하면 바탕화면 아이콘으로 따로 된 창에서 열 수 있어요.' }],
];
/* 12/25 LUX "지금 가입된 1명도 추후 로그인시 적용해줘", "튜토리얼 부분도": 기록 이름을 바꿔 이미 본 사람도 v65 뒤 다음 접속에 처음부터 한 번 다시 봐요 */ const tourKey = () => 'tour2:' + (S.me || '');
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
/* v67 12/26 LUX "튜토리얼 에서 각 부분 설명할때 오리캐릭터(전신)", "상황설명에 맞는 캐릭터로", "세로 비율로 볼때 50%", "이크기에 위치만 상단 고정": 말풍선 왼쪽 위에 상황 맞는 오리 (시안 tour-duck-sian5) */
const TOUR_DK = [['data-a="new"', 43], ['data-go="my"', 20], ['data-go="work"', 0], ['data-go="leave"', 'sofa'], ['data-go="notice"', 29], ['data-go="msg"', 34], ['data-go="inbox"', 46], ['data-go="dash"', 32], ['data-go="review"', 25], ['data-go="team"', 54], ['data-go="perf"', 24], ['data-a="me"', 31]];
function tourDuck(st, news) {
  const hit = TOUR_DK.find(([k]) => String(st.sel || '').includes(k)), n = news || !hit ? 4 : hit[1];
  if (n === 'sofa') return '<span class="tourdk lv" aria-hidden="true"></span>';
  const r = Math.floor(n / 12), c = n % 12; return `<span class="tourdk" aria-hidden="true" style="background-position:${c / 11 * 100}% ${r / 13 * 100}%"></span>`;
}
function tourDraw() {
  const T = S.tour; let o = document.getElementById('tourov'); if (!T) { if (o) o.remove(); return; }
  const st = T.steps[T.i], el = st && tourVis(st.sel); if (!el) { if (T.i < T.steps.length - 1) { T.i++; return tourDraw(); } return tourEnd(); }
  if (!o) { o = document.createElement('div'); o.id = 'tourov'; document.body.appendChild(o); }
  const r = el.getBoundingClientRect(), pad = 6, last = T.i === T.steps.length - 1;
  o.innerHTML = `<div class="tourblk"></div><div class="tourspot" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px"></div>
    <div class="tourbub dk" role="dialog" aria-label="보드 사용법 안내">${tourDuck(st, T.news)}<div class="tourc"><div class="tourh">${T.news ? '새 기능' : '보드 사용법'} · ${T.i + 1}/${T.steps.length}</div><p>${esc(st.txt)}</p>
    <div class="tourb"><button type="button" class="lnk" data-tour="skip">${last ? '' : '건너뛰기'}</button><span>${T.i ? '<button type="button" class="btn s gh" data-tour="prev">이전</button>' : ''}<button type="button" class="btn s pr" data-tour="next">${last ? (T.news ? '끝' : "'덕분에' 시작하기") : '다음'}</button></span></div></div></div>`;
  const b = o.querySelector('.tourbub'), bw = b.offsetWidth || 280, bh = b.offsetHeight || 120, side = el.closest('.rail,.side') ? 'r' : (r.bottom + bh + 20 > innerHeight ? 't' : 'b');
  let x = side === 'r' ? r.right + 16 : r.left + r.width / 2 - bw / 2, y = side === 'r' ? r.top + r.height / 2 - bh / 2 : side === 'b' ? r.bottom + 14 : r.top - bh - 14;
  x = Math.max(10, Math.min(x, innerWidth - bw - 10)); y = Math.max(10, Math.min(y, innerHeight - bh - 10)); b.style.left = x + 'px'; b.style.top = y + 'px';
  const nb = o.querySelector('[data-tour="next"]'); if (nb) nb.focus();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-tour]'); if (!b || !S.tour) return; e.preventDefault(); e.stopPropagation(); const k = b.dataset.tour;
  if (k === 'skip') return tourEnd(); if (k === 'prev') { S.tour.i = Math.max(0, S.tour.i - 1); return tourDraw(); } if (S.tour.i >= S.tour.steps.length - 1) return tourEnd(); S.tour.i++; tourDraw(); }, true);
document.addEventListener('keydown', e => { if (S.tour && e.key === 'Escape') { e.preventDefault(); tourEnd(); } }, true);
addEventListener('resize', () => { if (S.tour) tourDraw(); });
/* 12/25 LUX "선택 + 한 번 권하기", "생일을 알려주세요 라고만", "지금 가입된 1명도 추후 로그인시 적용", "튜토리얼 보기 전에 띄워줘 먼저 띄워주고 튜토리얼로 넘어가줘": 생일이 비어 있고 "나중에"를 누르지 않은 사람에게 한 번, 처음 사용법 안내보다 먼저 */
const bdAskKey = () => 'bdask1:' + (S.me || '');
async function bdAskCheck() {
  try { if (S.phase !== 'app' || S.modal || S.tour || !S.me || localStorage.getItem(bdAskKey())) return tourCheck(); } catch (_) { return tourCheck(); }
  let has = true;
  /* 12/25 LUX "기입했는데 또 뜰필요는 없고": 생일이 계정에 있으면 어느 기기든 안 띄워요. "기입 안했다면" 휴대폰에서 한 번 더 뜨는 게 좋아서 "나중에" 기록은 기기마다 따로 남겨요 */
  if (BE.kind === 'sb') { const q = await BE.sb.from('member_birthdays').select('user_id').eq('user_id', S.me).maybeSingle(); if (q.error) return tourCheck(); has = !!q.data; } else has = !!S.demoBd;
  if (has) { try { localStorage.setItem(bdAskKey(), '1'); } catch (_) {} return tourCheck(); }
  if (S.phase !== 'app' || S.modal || S.tour) return;
  S.modal = { k: 'bdask', bdOk: true, bd: null, cal: 's' }; render();
}
function bdAskDone() { try { localStorage.setItem(bdAskKey(), '1'); } catch (_) {} if (S.modal && S.modal.k === 'bdask') S.modal = null; render(); setTimeout(tourCheck, 300); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-bdcal]'); if (!b || !S.modal || S.modal.k !== 'bdask') return; e.preventDefault(); const v = bdRead(); Object.assign(S.modal, { cal: b.dataset.bdcal, mo: v.mo || '', dy: v.dy || '', leap: v.leapC, ti: v.ti }); render(); });
function tourCheck() { if (S.phase !== 'app' || S.tour || !tipsOn() || S.modal) return; if (tourSeen() < TOUR_V) tourStart(false); }
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
async function boot() {
  if (DEMO) { BE = demoBackend(); S.me = 'u_lux'; S.role = 'owner'; S.ownerId = 'u_lux'; S.phase = 'app'; S.view = 'dash'; render(); loadExt(); return; }
  if (!window.supabase) { authScreen('<h1>불러오지 못했어요</h1><p class="note">Supabase 라이브러리를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.</p>'); return; }
  BE = sbBackend();
  // v30 (12/22 LUX "초대받은 사람은 입장화면은 어떻게 보여?"): 초대 메일로 처음 오면 환영 문구 + 비밀번호 두 번 입력
  let isInvite = /type=invite/.test(location.hash);
  const setPw = async () => { let em = ''; try { const { data: u } = await BE.sb.auth.getUser(); const us = u && u.user; em = (us && us.email) || ''; if (us && us.invited_at && !(us.user_metadata || {}).pw_set) isInvite = true; } catch (_) {}
    authScreen(`<h1>${isInvite ? "'덕분에'에 오신 걸 환영해요" : '비밀번호 다시 정하기'}</h1><p class="note">${isInvite ? `${esc(setting().team_name || '팀')} 업무 보드 "덕분에"에 초대받았어요. 앞으로 로그인할 때 쓸 비밀번호를 정해 주세요.` : '앞으로 로그인할 때 쓸 새 비밀번호를 정해 주세요.'}</p>${em ? `<p class="note">로그인 이메일: <b>${esc(em)}</b></p>` : ''}<form id="resetForm"><label class="l" for="np1">비밀번호 (8자 이상)</label><input class="f" id="np1" type="password" minlength="8" autocomplete="new-password" required><label class="l" for="np2">비밀번호 한 번 더</label><input class="f" id="np2" type="password" minlength="8" autocomplete="new-password" required><div class="mact"><button class="btn pr">저장하고 들어가기</button></div></form>`); };
  const linkErr = /error_code=|error_description=/.test(location.hash) ? decodeURIComponent((location.hash.match(/error_description=([^&]*)/) || [])[1] || '').replace(/\+/g, ' ') : '';
  const fromLink = /type=(recovery|invite)/.test(location.hash);
  BE.sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') setPw(); });
  const { data } = await BE.sb.auth.getSession();
  if (fromLink && data.session) return setPw();
  if (linkErr && !data.session) { history.replaceState(null, '', location.pathname); loginScreen(); return authMsg(/expired|invalid/i.test(linkErr) ? '메일의 링크가 만료됐거나 이미 쓰였어요. 팀장에게 초대 메일을 다시 보내 달라고 하거나, 이메일을 적고 "비밀번호를 잊었어요"를 눌러 새 링크를 받아 주세요.' : '메일의 링크로 들어오지 못했어요. 팀장에게 다시 보내 달라고 해 주세요.'); }
  start();
}
/* 12/27 LUX "다른곳을 클릭하거나 하면 닫히게 해줘, 닫기 버튼도 넣어주고": 오리 이모티콘·표정 이모티콘 창 바깥 클릭·Esc·닫기 버튼으로 닫기 */
function pkClose() { const eb = $('#emBox'); if (eb) eb.hidden = true; if (S.stkOpen) { S.stkOpen = false; const sb = $('#stkBox'); if (sb) sb.remove(); const bt = $('[data-a="stkopen"]'); if (bt) bt.setAttribute('aria-expanded', 'false'); } }
document.addEventListener('click', e => { const t = e.target; if (!t || !t.closest || !t.isConnected) return;
  if (S.stkOpen && !t.closest('#stkBox') && !t.closest('[data-a="stkopen"]')) { S.stkOpen = false; const sb = $('#stkBox'); if (sb) sb.remove(); const bt = $('[data-a="stkopen"]'); if (bt) bt.setAttribute('aria-expanded', 'false'); }
  const eb = $('#emBox'); if (eb && !eb.hidden && !t.closest('#emBox') && !t.closest('[data-a="emopen"]')) eb.hidden = true; }, true);
/* 12/27 따로 뜬 채팅창(?chat=방id): 열려 있다고 4초마다 남겨서 본창은 그 방 알림을 띄우지 않아요 */
S.pop = (() => { try { return new URLSearchParams(location.search).get('chat') || null; } catch (_) { return null; } })();
if (S.pop) { const hb = () => { try { localStorage.setItem('chatPop:' + S.pop, String(Date.now())); } catch (_) {} }; hb(); setInterval(hb, 4000); addEventListener('beforeunload', () => { try { localStorage.removeItem('chatPop:' + S.pop); } catch (_) {} }); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && (S.view === 'msg' || (S.view === 'chats' && S.chatSel))) markRead(curRoom()); });
document.addEventListener('input', e => { if (e.target && e.target.id === 'crq') { S.crq = e.target.value; const g = document.getElementById('crgrid'); if (g) g.innerHTML = crGrid(); } });
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const eb = $('#emBox'); if (S.stkOpen || (eb && !eb.hidden)) { e.stopPropagation(); pkClose(); } }, true);

/* v79 12/28 LUX "미배정클릭하면 팀원/파트원 목록 툴팁으로 뜬후 바로 지정가능하게", "시작일 마감 요청부서도", "이름들어간 아이콘 두세줄나열", "검색없음",
   "참조이미지처럼 시작-시안마감일을 한꺼번에 선택가능": 리스트 칸을 눌러 바로 정하기. 그 업무를 고칠 수 있는 파트장 이상만 눌려요(팀원 화면은 글자만). */
const QEK = { who: 'who', start: 'date', due: 'date', dept: 'dept' };
const qeOK = t => !!t && isLeader() && t.stage !== 'done' && canEdit(t);
function qeHtml() {
  const q = S.qe, t = q && T(q.id); if (!t) return '';
  if (q.k === 'who') {
    const tp = tSp(t), pool = partPeople(tp).filter(p => p.active !== false), cur = t.assignees || [];
    let h = `<div class="qeh">${multiPart() ? esc(spLabel(tp)) : '담당 지정'}</div><div class="qewho">${pool.map(p => `<button type="button" class="qeu${cur.includes(p.user_id) ? ' on' : ''}" data-qeu="${esc(p.user_id)}" aria-pressed="${cur.includes(p.user_id)}">${av(p.user_id, 's')}<span>${esc(p.name)}</span></button>`).join('') || '<span class="note">이 파트에 팀원이 없어요</span>'}</div><p class="qen">여러 명 고를 수 있어요. 다시 누르면 빠져요.</p>`;
    if (multiPart()) {
      const rows = supRows(t), pend = rows.filter(x => x.status === 'pending'), oth = spaces().filter(x => x.id !== tp && !pend.some(r => r.to_part === x.id));
      let sp = pend.map(x => `<p class="qen">${esc(spLabel(x.to_part))}에 지원을 요청했어요 · 답을 기다리는 중</p>`).join('');
      if (oth.length) sp += q.sup ? `<div class="qesup"><select class="f" id="qeSupP" aria-label="요청할 파트">${oth.map(x => `<option value="${esc(x.id)}">${esc(spLabel(x.id))}</option>`).join('')}</select><input class="f" id="qeSupM" maxlength="200" placeholder="메모 (예: 배너 3종 리사이즈 도와주세요)" aria-label="메모"><div class="qerow"><button type="button" class="btn s pr" data-qea="supsend">요청 보내기</button><button type="button" class="btn s gh" data-qea="supx">닫기</button></div></div>` : `<button type="button" class="qelink" data-qea="sup">${ic('plus')}다른 파트에 지원 요청</button>`;
      if (isOwner()) { const ap = people().filter(p => p.active !== false && partOf(p.user_id) !== tp && !cur.includes(p.user_id)); if (ap.length) sp += q.supAs ? `<div class="qesup"><select class="f" id="qeSupA" aria-label="지원할 사람">${ap.map(p => `<option value="${esc(p.user_id)}">${esc(p.name)} · ${esc(spLabel(partOf(p.user_id)))}</option>`).join('')}</select><div class="qerow"><button type="button" class="btn s pr" data-qea="supas">지원 지정</button><button type="button" class="btn s gh" data-qea="supx">닫기</button></div></div>` : `<button type="button" class="qelink" data-qea="supasf">${ic('plus')}다른 파트 사람 지원 지정</button>`; }
      if (sp) h += `<div class="qesep"></div>${sp}`;
    }
    return h;
  }
  if (q.k === 'dept') {
    const tr = dTree(), ps = multiPart() ? partSites(tSp(t)) : null, own = ps ? tr.filter(x => ps.includes(x.n)) : tr, cur = t.dept || '';
    const ch = (v, l) => `<button type="button" class="qed${cur === v ? ' on' : ''}" data-qedept="${esc(v)}">${esc(l)}</button>`;
    return `<div class="qeh">${multiPart() ? esc(spLabel(tSp(t))) + ' 요청 부서' : '요청 부서'}</div>${own.map(x => `<div class="qedg">${ch(x.n, x.n)}${x.subs.map(b => ch(x.n + '/' + b, b)).join('')}</div>`).join('') || '<p class="qen">요청 부서가 아직 없어요</p>'}<div class="qedg">${ch('', '없음')}</div>`;
  }
  const a = q.a, b = q.b, m = q.mon, y = +m.slice(0, 4), mo = +m.slice(5, 7), first = new Date(y, mo - 1, 1).getDay(), nd = new Date(y, mo, 0).getDate(), td = today();
  const lab = v => v ? `${+v.slice(5, 7)}월 ${+v.slice(8, 10)}일 (${'일월화수목금토'[new Date(v + 'T00:00').getDay()]})` : '';
  let cells = ''; for (let i = 0; i < first; i++) cells += '<span></span>';
  for (let dd = 1; dd <= nd; dd++) { const v = `${m}-${String(dd).padStart(2, '0')}`, w = (first + dd - 1) % 7, inr = a && b && v > a && v < b, en = v === a || v === b;
    cells += `<button type="button" class="qec${w === 0 || w === 6 ? ' we' : ''}${inr ? ' in' : ''}${en ? ' end' : ''}${v === a && b ? ' s' : ''}${v === b && a ? ' e' : ''}${v === td ? ' td' : ''}" data-qedd="${v}">${dd}</button>`; }
  return `<div class="qedt"><span class="qedf${!q.ph ? ' on' : ''}">${a ? '시작 ' + lab(a) : '시작일 고르기'}</span><span class="note">→</span><span class="qedf${q.ph ? ' on' : ''}">${b ? '시안 마감 ' + lab(b) : '시안 마감 고르기'}</span></div>
    <div class="qecalh"><b>${y}년 ${mo}월</b><span><button type="button" class="btn s gh" data-qea="today">오늘</button><button type="button" class="x" data-qem="-1" aria-label="이전 달"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" class="x" data-qem="1" aria-label="다음 달"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button></span></div>
    <div class="qecal">${[...'일월화수목금토'].map(w => `<span class="qew">${w}</span>`).join('')}${cells}</div>
    <div class="qerow qefoot"><button type="button" class="btn s gh" data-qea="nodue">마감 미정으로 두기</button><button type="button" class="btn s gh" data-qea="clear">모두 지우기</button></div>`;
}
function qePaint() {
  let el = document.getElementById('qePop'); if (el) el.remove();
  const q = S.qe; if (!q) return;
  const anc = document.querySelector(`[data-qe="${q.anc}"]`), t = T(q.id);
  if (!anc || !qeOK(t)) { S.qe = null; return; }
  el = document.createElement('div'); el.id = 'qePop'; el.className = 'qepop qe-' + q.k; el.setAttribute('role', 'dialog'); el.innerHTML = qeHtml(); document.body.appendChild(el); qePos();
}
function qePos() {
  const el = document.getElementById('qePop'), q = S.qe; if (!el || !q) return;
  const anc = document.querySelector(`[data-qe="${q.anc}"]`); if (!anc) return;
  const r = anc.getBoundingClientRect(), w = el.offsetWidth || 320, h = el.offsetHeight || 300, vw = window.innerWidth, vh = window.innerHeight;
  let left = Math.min(Math.max(8, r.left), vw - w - 8), top = r.bottom + 6; if (top + h > vh - 8 && r.top - h - 6 > 8) top = r.top - h - 6;
  el.style.left = left + 'px'; el.style.top = Math.max(8, top) + 'px';
}
window.addEventListener('scroll', qePos, true); window.addEventListener('resize', qePos);
function qeOpen(key) {
  const [k, id] = key.split('|'), t = T(id); if (!qeOK(t)) return;
  if (S.qe && S.qe.anc === key) { S.qe = null; return qePaint(); }
  const kind = QEK[k], o = { id, k: kind, anc: key };
  if (kind === 'date') { o.a = t.start_date || null; o.b = t.due || null; o.ph = 0; o.mon = String((k === 'due' ? t.due : t.start_date) || t.start_date || t.due || today()).slice(0, 7); }
  S.qe = o; qePaint();
}
async function qeSave(p, close) { const q = S.qe; if (!q) return; const ok = await patchTask(q.id, p); if (ok && close) S.qe = null; render(); }
document.addEventListener('click', async e => {
  const tg = e.target; if (!tg || !tg.closest) return;
  const b = tg.closest('[data-qe]');
  if (b) { e.preventDefault(); e.stopPropagation(); return qeOpen(b.dataset.qe); }
  const pop = document.getElementById('qePop');
  if (!pop || !S.qe) return;
  if (!pop.contains(tg)) { if (tg.isConnected) { S.qe = null; qePaint(); } return; }
  e.stopPropagation();
  const q = S.qe, t = T(q.id); if (!t) return;
  const x = tg.closest('[data-qeu],[data-qedd],[data-qem],[data-qea],[data-qedept]'); if (!x) return;
  e.preventDefault(); const d = x.dataset;
  if (d.qeu !== undefined) { const cur = t.assignees || [], u = d.qeu; return qeSave({ assignees: cur.includes(u) ? cur.filter(v => v !== u) : [...cur, u] }); }
  if (d.qedept !== undefined) return qeSave({ dept: d.qedept || null }, true);
  if (d.qem) { const [y, m] = q.mon.split('-').map(Number), n = new Date(y, m - 1 + (+d.qem), 1); q.mon = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`; return qePaint(); }
  if (d.qedd) { const v = d.qedd;
    if (!q.ph) { q.a = v; q.b = null; q.ph = 1; return qePaint(); }
    if (v < q.a) { q.a = v; return qePaint(); }
    q.b = v; return qeSave({ start_date: q.a, due: q.b }, true); }
  const a = d.qea;
  if (a === 'today') { q.mon = today().slice(0, 7); return qePaint(); }
  if (a === 'nodue') return qeSave({ start_date: q.a || t.start_date || null, due: null }, true);
  if (a === 'clear') return qeSave({ start_date: null, due: null }, true);
  if (a === 'sup') { q.sup = 1; q.supAs = 0; return qePaint(); }
  if (a === 'supasf') { q.supAs = 1; q.sup = 0; return qePaint(); }
  if (a === 'supx') { q.sup = 0; q.supAs = 0; return qePaint(); }
  if (a === 'supsend') { const pp = ($('#qeSupP') || {}).value; if (!pp) return; const ok = await BE.sup('support_request', { p_task: t.id, p_part: pp, p_memo: ($('#qeSupM') || {}).value || '' }); if (ok) { q.sup = 0; toast(`${spLabel(pp)}에 지원을 요청했어요`); render(); } return; }
  if (a === 'supas') { const u = ($('#qeSupA') || {}).value; if (!u) return; const ok = await BE.sup('support_assign', { p_task: t.id, p_user: u }); if (ok) { q.supAs = 0; toast(`${M(u).name}님을 지원으로 넣었어요`); render(); } return; }
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.qe) { S.qe = null; qePaint(); e.stopPropagation(); } }, true);

/* v79 12/28 LUX "사용목록을 좀더 눈에 잘 들어오게", "사용한 카드를 연차별 컬러로", "카드칩앞에 진한 라인은 없애줘", "2개월 단위 표시", "A안 1일 .25일 이런거는빼줘":
   두 달씩 한 줄(합계는 줄 머리에), 한 건 = 종류 색 카드(날짜+종류, 일수 없음), 최근 두 묶음만 펼치고 나머지는 "지난 달 더 보기" */
function lvHist(used, rr) {
  const G = new Map();
  [...used].sort((a, b) => String(b.from_date).localeCompare(String(a.from_date))).forEach(l => { const m = +String(l.from_date).slice(5, 7), a = m % 2 ? m : m - 1, k = `${a}~${a + 1}월`; if (!G.has(k)) G.set(k, []); G.get(k).push(l); });
  const sum = L => num(L.reduce((s, l) => s + (leaveDays(l) || 0), 0));
  const card = l => { const rs = (rr(l.id) || {}).reason || ''; return `<span class="tlc lv-${esc(l.type)}"${rs ? ` title="${esc(rs)}"` : ''}><span class="tlcd">${l.to_date !== l.from_date ? `${fmt(l.from_date)} ~ ${fmt(l.to_date)}` : fmtW(l.from_date)}</span><span class="tlck">${esc(LTx(l.type).n)}</span>${l.status === 'ok' ? '' : lvPill(l.status)}</span>`; };
  const line = ([k, L]) => `<div class="tlg"><div class="tlgh"><b>${k}</b><span class="note">${sum(L)}일</span></div><div class="tlgc">${L.map(card).join('')}</div></div>`;
  const all = [...G.entries()], open = all.slice(0, 2), rest = all.slice(2);
  return open.map(line).join('') + (rest.length ? `<details class="tlmore"><summary><b>지난 달 더 보기</b><span class="note">${rest.map(([k, L]) => `${k} ${sum(L)}일`).join(' · ')}</span><span class="tlmo">펼치기</span></summary>${rest.map(line).join('')}</details>` : '');
}

/* v82 12/30 LUX "팀원초대했는데 팀에 연결되지 않는다고 하며", "난 잘모르니 네가 알아서 문제없게해줘":
   초대가 실패하면(메일은 갔는데 팀 연결이 안 된 경우 포함) 이 컴퓨터에 기억해 두고, 관리자 팀 설정 위에 "연결 안 됨 · 다시 연결" 줄을 보여요 */
const invFails = () => { try { const o = JSON.parse(localStorage.getItem('dbInvFail') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (_) { return {}; } };
const invFailSave = o => { try { localStorage.setItem('dbInvFail', JSON.stringify(o)); } catch (_) {} };
function invFailSet(b, msg) { const o = invFails(); o[String(b.email).toLowerCase()] = { email: String(b.email).toLowerCase(), name: b.name, role: b.role || 'member', color: b.color || null, msg: String(msg || '').slice(0, 200), at: new Date().toISOString() }; invFailSave(o); }
function invFailDel(email) { const o = invFails(); delete o[String(email || '').toLowerCase()]; invFailSave(o); }
function invFailBanner() {
  if (!isOwner() || S.view !== 'team') return '';
  const o = invFails(); Object.values(o).forEach(x => { const m = (D.members || []).find(v => (v.email || '').toLowerCase() === x.email && !v.pending); if (m) delete o[x.email]; }); invFailSave(o);
  const L = Object.values(o); if (!L.length) return '';
  return L.map(x => `<div class="banner w invfail"><span><b>${esc(x.name)}</b> · ${esc(x.email)} · 초대 메일은 갔지만 팀에 연결되지 않았을 수 있어요${x.msg ? ` <span class="note">(${esc(x.msg)})</span>` : ''}</span><span class="ivfa"><button type="button" class="btn s pr" data-invre2="${esc(x.email)}">다시 연결</button><button type="button" class="btn s gh" data-invx="${esc(x.email)}">닫기</button></span></div>`).join('');
}
document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('[data-invre2],[data-invx]'); if (!b || !isOwner()) return;
  e.preventDefault(); e.stopPropagation();
  if (b.dataset.invx) { invFailDel(b.dataset.invx); return render(); }
  const x = invFails()[b.dataset.invre2]; if (!x) return render();
  b.disabled = true; b.textContent = '연결 중…';
  const id = await BE.rpc('link_member', { p_email: x.email, p_name: x.name, p_role: x.role, p_color: x.color || COLORS[0] });
  if (id) { invFailDel(x.email); await authLoad(true); render(); toast(`${x.name}님을 팀에 연결했어요`); } else { render(); }
}, true);

/* v82 12/31 취소된 휴가 목록에서 지우기: 확인 창을 꼭 거쳐요. 휴가 기록은 그대로 */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-lvhide]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const hid = new Set((D.leave_hidden || []).filter(h => h.user_id === S.me).map(h => h.leave_id));
  const can = D.leaves.filter(l => l.user_id === S.me && l.status === 'cancelled' && !hid.has(l.id));
  const ids = b.dataset.lvhide === 'all' ? can.map(l => l.id) : can.filter(l => l.id === b.dataset.lvhide).map(l => l.id);
  if (!ids.length) return render();
  S.modal = { k: 'confirm', title: ids.length > 1 ? `취소된 휴가 ${ids.length}건을 목록에서 지울까요?` : '취소된 휴가를 목록에서 지울까요?', sub: '내 휴가 신청 목록에서만 사라져요. 휴가 기록은 그대로 남아 남은 일수에는 영향이 없어요.', ok: '지우기', danger: 1,
    fn: async () => { const at = new Date().toISOString(); const ok = await BE.upsMany('leave_hidden', ids.map(id => ({ leave_id: id, user_id: S.me, hidden_at: at })), ['leave_id', 'user_id']); if (ok) toast(ids.length > 1 ? `취소된 내역 ${ids.length}건을 지웠어요` : '취소된 내역을 지웠어요'); } };
  render();
}, true);
boot();
}
