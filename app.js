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
const fmtW = s => s ? fmt(s) + ' (' + DOW[pd(s).getDay()] + ')' : '';
const monday = s => { const d = pd(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ds(d); };
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const uniq = a => [...new Set(a.filter(Boolean))];
const isUrl = u => /^https:\/\/\S+$/i.test(String(u || '').trim());
const ago = iso => { if (!iso) return ''; const m = Math.round((Date.now() - new Date(iso)) / 6e4); if (m < 1) return '방금'; if (m < 60) return m + '분 전'; const h = Math.round(m / 60); if (h < 24) return h + '시간 전'; const d = Math.round(h / 24); return d === 1 ? '어제' : d + '일 전'; };
const hm = iso => { const d = new Date(iso); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };

const ICON = {
  home:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', bell:'M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0',
  grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', board:'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z',
  inbox:'M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5', eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  cal:'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4', plane:'M21 3L3 10l7 3 3 7zM10 13l11-10', mega:'M3 10v4h4l8 5V5L7 10zM18 9a3 3 0 0 1 0 6',
  folder:'M3 6h6l2 2h10v11H3z', gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4',
  flag:'M5 21V4h11l-2 4 2 4H5', lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', link:'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  plus:'M12 5v14M5 12h14', x:'M6 6l12 12M18 6L6 18', search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4', check:'M5 12l5 5 9-10',
  tl:'M4 6h10M8 12h12M6 18h8', repeat:'M4 9a7 7 0 0 1 12-3l3 3M20 15a7 7 0 0 1-12 3l-3-3M19 4v5h-5M5 20v-5h5'
};
const ic = (k, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

const STAGES = [['todo','할 일'],['draft','시안 진행'],['confirm','컨펌 대기'],['fix','수정'],['mo','후속(MO)'],['done','완료'],['hold','보류']];
const SN = Object.fromEntries(STAGES);
const OPEN = k => k !== 'done' && k !== 'hold';
const PRI = [['urgent','긴급'],['high','높음'],['normal','보통'],['low','낮음']];
const PN = Object.fromEntries(PRI); const PR = {urgent:0, high:1, normal:2, low:3};
const LT = {annual:{n:'연차',v:1}, am:{n:'오전 반차',v:.5}, pm:{n:'오후 반차',v:.5}, fri:{n:'놀금',v:0}};
const DEPTC = {'고교':'hs','단추':'dc','수학':'ma','영어':'en','초등':'el','입시':'ip'};
const KINDS = {'이벤트':['PC 메인 시안','모바일 시안','배너','최종본 전달'], '팝업·공지':['팝업 시안','모바일 대응','최종본 전달'], '배너':['PC 배너','모바일 배너'], '아이콘·이미지':['시안','최종본 전달'], '페이지 UI':['화면 시안','개발 전달용 정리','검수']};
const ACATS = ['브랜드 가이드','로고·심볼','폰트','템플릿','아이콘·일러스트','사진·이미지','기타'];
const COLORS = ['#7C5CFA','#F59E0B','#3E63DD','#12A594','#E5485B','#B84CC8','#0A6FA8','#E86A33','#5E5A78'];

/* ================= 상태 ================= */
const CFG = window.BOARD_CONFIG || {};
const DEMO = !CFG.supabaseUrl || !CFG.supabaseAnonKey || /[?&]demo(=|&|$)/.test(location.search);
const TABLES = ['members','settings','tasks','comments','activity','inbox_reads','notices','notice_reads','leaves','leave_reasons','requests','assets','recurring','lead_notes'];
const D = Object.fromEntries(TABLES.map(t => [t, []]));
const S = { phase:'boot', view:'my', tab:'board', me:null, role:'none', filter:'all', q:'', tz:'week', tlStart:null, calM:null, lvM:null, calMine:false,
  open:null, modal:null, ntab:'notice', acat:'전체', rq:'new', lvType:'annual', email:'' };
let BE = null, toastT = null;

const M = id => D.members.find(m => m.user_id === id) || { user_id:id, name:'(알 수 없음)', color:'#9C98B8' };
const people = () => D.members.filter(m => m.active !== false).sort((a, b) => (a.role === 'leader' ? 0 : 1) - (b.role === 'leader' ? 0 : 1) || a.name.localeCompare(b.name, 'ko'));
const setting = () => D.settings[0] || { team_name:'공교육디자인팀', depts:Object.keys(DEPTC), holidays:{} };
const HOL = () => setting().holidays || {};
const isOwner = () => S.role === 'owner';
const isLeader = () => S.role === 'owner' || S.role === 'leader';
const canEdit = t => isLeader() || t.created_by === S.me || (t.assignees || []).includes(S.me) || t.confirmer === S.me;
const canDel = t => isLeader() || t.created_by === S.me;
const T = id => D.tasks.find(t => t.id === id);
const myTasks = () => D.tasks.filter(t => (t.assignees || []).includes(S.me));
const confirmDays = t => t.stage === 'confirm' && t.stage_at ? diff(t.stage_at, today()) : 0;
const wkFri = (td = today()) => addD(monday(addD(td, 2)), 4);
const late = t => OPEN(t.stage) && t.due && t.due < today();

/* ================= 작은 조각 ================= */
const av = (id, l) => { const m = M(id); return `<span class="av${l ? ' l' : ''}" style="--a:${esc(m.color || '#9C98B8')}" title="${esc(m.name)}">${esc((m.name || '?').slice(0, 1))}</span>`; };
const avs = ids => `<span class="avs">${(ids || []).map(i => av(i)).join('')}</span>`;
const stChip = k => `<span class="chip st-${k}"><i></i>${SN[k]}</span>`;
const tag = n => n ? `<span class="tag tg-${DEPTC[n] || 'gy'}">${esc(n)}</span>` : '';
const flag = p => `<span class="fl pr-${p}">${ic('flag')}${p === 'urgent' || p === 'high' ? `<b>${PN[p]}</b>` : ''}</span>`;
function dateChip(t, long) {
  if (t.stage === 'done') return `<span class="dt ok">${ic('cal')}${fmt(t.done_at || t.due)}</span>`;
  if (!t.due) return `<span class="dt">${ic('cal')}마감 미정</span>`;
  const d = diff(today(), t.due);
  if (d < 0) return `<span class="dt bad">${ic('cal')}${fmt(t.due)}${long ? ` · ${-d}일 지남` : ''}</span>`;
  if (d === 0) return `<span class="dt warn">${ic('cal')}오늘</span>`;
  if (d === 1) return `<span class="dt warn">${ic('cal')}내일</span>`;
  return `<span class="dt">${ic('cal')}${long ? fmtW(t.due) : fmt(t.due)}</span>`;
}
const subProg = t => { const s = t.subtasks || []; if (!s.length) return ''; const d = s.filter(x => x.done).length; return `<div class="prog"><span class="b"><i style="width:${Math.round(d / s.length * 100)}%"></i></span>하위 ${d}/${s.length}</div>`; };
const opts = (list, v) => list.map(([k, n]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('');
const pOpts = (v, none = '없음') => `<option value="">${none}</option>` + people().map(p => `<option value="${esc(p.user_id)}"${p.user_id === v ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
const dOpts = v => `<option value="">없음</option>` + (setting().depts || []).map(d => `<option${d === v ? ' selected' : ''}>${esc(d)}</option>`).join('');
const workdays = (a, b) => { let n = 0; for (let d = a; d <= b; d = addD(d, 1)) { const w = pd(d).getDay(); if (w && w < 6 && !HOL()[d]) n++; } return n; };
const leaveDays = l => l.type === 'annual' ? workdays(l.from_date, l.to_date) : LT[l.type].v;
const onLeave = (u, d) => D.leaves.some(l => l.user_id === u && l.status !== 'no' && l.from_date <= d && l.to_date >= d);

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
    async ins(t, row) { const r = { id: uid(), created_at: new Date().toISOString(), ...row }; if (t === 'tasks' && !r.created_by) r.created_by = S.me; D[t].push(r); done(); return r; },
    async upd(t, m, p) { D[t] = D[t].map(r => matchR(r, m) ? { ...r, ...p } : r); done(); return true; },
    async del(t, m) { D[t] = D[t].filter(r => !matchR(r, m)); done(); return true; },
    async ups(t, row, keys) { const m = Object.fromEntries(keys.map(k => [k, row[k]])); const i = D[t].findIndex(r => matchR(r, m)); if (i < 0) D[t].push(row); else D[t][i] = { ...D[t][i], ...row }; done(); return true; },
    async rpc(n, a) { if (n === 'link_member') { const id = 'u_' + uid().slice(0, 6); D.members.push({ user_id:id, email:a.p_email, name:a.p_name, role:a.p_role, color:a.p_color, annual:15, active:true }); done(); return id; } }
  };
}
function sbBackend() {
  const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
  const timers = {};
  const fetchT = async t => { const { data, error } = await sb.from(t).select('*'); if (!error) D[t] = data || []; };
  const bad = (r, what) => { if (r.error) { toast(what + ' 못했어요: ' + (r.error.message || '권한이 없어요')); return true; } return false; };
  const after = async t => { await fetchT(t); render(); };
  return { kind:'sb', sb,
    async loadAll() { await Promise.all(TABLES.map(fetchT)); },
    live() {
      const ch = sb.channel('board');
      TABLES.forEach(t => ch.on('postgres_changes', { event:'*', schema:'public', table:t }, () => { clearTimeout(timers[t]); timers[t] = setTimeout(() => after(t), 250); }));
      ch.subscribe();
    },
    async ins(t, row) { const r = await sb.from(t).insert(row).select().single(); if (bad(r, '저장하지')) return null; await after(t); return r.data; },
    async upd(t, m, p) { let q = sb.from(t).update(p); for (const [k, v] of Object.entries(m)) q = q.eq(k, v); const r = await q.select(); if (bad(r, '바꾸지')) return false; if (!r.data || !r.data.length) { toast('권한이 없어 바뀌지 않았어요'); return false; } await after(t); return true; },
    async del(t, m) { let q = sb.from(t).delete(); for (const [k, v] of Object.entries(m)) q = q.eq(k, v); const r = await q.select(); if (bad(r, '지우지')) return false; if (!r.data || !r.data.length) toast('권한이 없어 지워지지 않았어요'); await after(t); return true; },
    async ups(t, row, keys) { const r = await sb.from(t).upsert(row, { onConflict: keys.join(',') }); if (bad(r, '저장하지')) return false; await after(t); return true; },
    async rpc(n, a) { const r = await sb.rpc(n, a); if (bad(r, '처리하지')) return null; await after('members'); return r.data; }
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
  if (!canEdit(t)) { toast('이 업무는 담당자·만든 사람·컨펌자·팀장만 바꿀 수 있어요'); return; }
  const ok = await BE.upd('tasks', { id }, { ...p, updated_at: new Date().toISOString() });
  if (ok && !quiet && p.assignees) { const added = p.assignees.filter(x => !(t.assignees || []).includes(x)); if (added.length) notify('assign', id, added, `${M(S.me).name}님이 업무를 맡겼어요 · ${t.title}`); }
  return ok;
}
async function setStage(id, k, undo = true) {
  const t = T(id); if (!t || t.stage === k) return;
  const prev = { stage: t.stage, stage_at: t.stage_at, done_at: t.done_at || null };
  const ok = await patchTask(id, { stage: k, stage_at: today(), done_at: k === 'done' ? today() : null }, true);
  if (!ok) return;
  notify('stage', id, [...(t.assignees || []), t.confirmer], `${M(S.me).name}님이 단계를 바꿨어요 · ${t.title} → ${SN[k]}`);
  if (undo) toast(`${t.title} → ${SN[k]}`, () => patchTask(id, prev, true));
}
async function createTask(f) {
  const subs = (KINDS[f.kind] || []).map(x => ({ id: uid(), t: x, done: false, who: f.assignees[0] || null, due: f.due || null }));
  const row = { title: f.title, dept: f.dept || null, stage: 'todo', pri: f.pri, assignees: f.assignees, start_date: f.start_date || null, due: f.due || null,
    confirmer: f.confirmer || null, links: isUrl(f.link) ? [{ l: '시안 링크', u: f.link.trim() }] : [], subtasks: subs, kind: f.kind || null,
    request_id: f.request_id || null, created_by: S.me, stage_at: today(), rework: 0, versions: [], block: null };
  const r = await BE.ins('tasks', row);
  if (r) { notify('assign', r.id, f.assignees, `${M(S.me).name}님이 업무를 맡겼어요 · ${f.title}`); toast('새 업무를 만들었어요'); }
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
function navItems() {
  const unread = inbox().filter(a => a.new).length;
  const items = [['my','home','내 작업'],['inbox','bell','알림함',unread],['dash','grid','상황판',0,!isLeader()],['work','board','업무'],['req','inbox','요청 접수함',D.requests.filter(r => r.status === 'new').length],['review','eye','시안 리뷰'],['leave','plane','휴가'],['notice','mega','공지·회의록'],['assets','folder','자료실'],['team','gear','팀 설정']];
  return items.filter(x => !x[4]);
}
function render() {
  if (S.phase !== 'app') return;
  const a = document.activeElement, keep = a && a.id && /INPUT|TEXTAREA|SELECT/.test(a.tagName) ? { id: a.id, v: a.value, s: a.selectionStart, e: a.selectionEnd } : null;
  const kept = [...document.querySelectorAll('form [id]')].filter(x => x.form && x.form.id !== S.skip && /INPUT|TEXTAREA|SELECT/.test(x.tagName) && x.type !== 'password').map(x => [x.id, x.type === 'checkbox' ? x.checked : x.value, x.type === 'checkbox']);
  const st = setting(), me = M(S.me);
  if (S.view === 'dash' && !isLeader()) S.view = 'my';
  const rails = [['my','home','홈'],['work','board','업무'],['cal','cal','일정'],['leave','plane','휴가'],['notice','mega','공지']];
  const roleName = isOwner() ? '소유 팀장' : isLeader() ? '팀장' : '팀원';
  $('#app').innerHTML = `
  <nav class="rail" aria-label="빠른 이동"><div class="logo">${esc((st.team_name || '팀').slice(0, 1))}</div>
    ${rails.map(([k, i, n]) => `<button data-go="${k}" aria-current="${(k === 'cal' ? S.view === 'work' && S.tab === 'calendar' : S.view === k && !(k === 'work' && S.tab === 'calendar'))}">${ic(i)}${n}</button>`).join('')}
    <span class="me" title="${esc(me.name)}" style="background:${esc(me.color || '#7C5CFA')}">${esc((me.name || '?').slice(0, 1))}</span></nav>
  <aside class="side">
    <div class="team">${esc(st.team_name)} ${BE.kind === 'demo' ? `<button class="rolechip" data-a="role" title="예시 화면에서 팀장·팀원 화면을 바꿔 봐요">${roleName} ▾</button>` : `<span class="rolechip">${roleName}</span>`}</div>
    <label class="search">${ic('search')}<input id="q" placeholder="업무·사람 검색" value="${esc(S.q)}" aria-label="업무 검색"></label>
    ${navItems().map(([k, i, n, c]) => `<button class="nav" data-go="${k}" aria-current="${S.view === k}">${ic(i)}${n}${c ? `<span class="cnt">${c}</span>` : ''}</button>`).join('')}
    <div class="sec sp">내 정보</div>
    <div class="nav sp" style="cursor:default">${av(S.me)}${esc(me.name)}</div>
    ${BE.kind === 'sb' ? `<button class="nav sp" data-a="logout">로그아웃</button>` : ''}
  </aside>
  <main>
    <header class="top"><div><div class="crumb">${esc(st.team_name)} / ${crumb()}</div><h1>${title()}</h1></div>
      <div class="r">${avs(people().slice(0, 7).map(p => p.user_id))}<button class="btn pr" data-a="new">${ic('plus')}새 업무</button></div></header>
    ${S.view === 'work' ? `<div class="tabs" role="tablist">${[['list','리스트'],['board','보드'],['timeline','타임라인'],['calendar','캘린더']].map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${n}</button>`).join('')}</div>` : ''}
    <section class="view">${banner()}${VIEWS[S.view]()}</section>
  </main>`;
  renderDrawer(); renderModal();
  for (const [id, v, cb] of kept) { const x = document.getElementById(id); if (x && x.form) { if (cb) x.checked = v; else if (x.value !== v) x.value = v; } }
  if (keep) { const e = document.getElementById(keep.id); if (e) { e.value = keep.v; e.focus(); try { e.setSelectionRange(keep.s, keep.e); } catch (_) {} } }
}
const crumb = () => ({ my: esc(M(S.me).name), work: '26년 운영디자인', dash: '팀장 화면', team: '설정' })[S.view] || title();
const title = () => ({ my:'내 작업', inbox:'알림함', dash:'상황판', work:'업무', req:'요청 접수함', review:'시안 리뷰', leave:'휴가', notice:'공지·회의록', assets:'자료실', team:'팀 설정' })[S.view];
function banner() {
  if (BE.kind !== 'demo') return '';
  return `<div class="banner">예시 화면이에요. 이름·업무는 모두 가짜이고, 바꾼 내용은 이 창을 닫으면 사라져요. <button class="btn s so" data-a="role">${isLeader() ? '팀원 화면 보기' : '팀장 화면 보기'}</button></div>`;
}

/* ================= 내 작업 ================= */
function taskRow(t) {
  return `<div class="lrow" data-open="${t.id}"><button class="ck${t.stage === 'done' ? ' on' : ''}" data-done="${t.id}" aria-label="완료로 표시">${t.stage === 'done' ? ic('check') : ''}</button>
    ${flag(t.pri)}<span class="t">${esc(t.title)}</span><span class="meta">${tag(t.dept)}${stChip(t.stage)}${dateChip(t, true)}</span></div>`;
}
function inbox() {
  const r = D.inbox_reads.find(x => x.user_id === S.me), at = r ? r.read_at : '';
  return D.activity.filter(a => (a.targets || []).includes(S.me)).sort((a, b) => b.created_at.localeCompare(a.created_at)).map(a => ({ ...a, new: !at || a.created_at > at }));
}
const inbItem = a => `<div class="inb${a.new ? ' new' : ''}" ${a.task_id && T(a.task_id) ? `data-open="${a.task_id}"` : `data-go="${a.kind === 'leave' ? 'leave' : a.kind === 'notice' ? 'notice' : a.kind === 'request' ? 'req' : 'my'}"`}>${av(a.actor)}<div><b>${esc(a.text)}</b><span class="w">${ago(a.created_at)}</span></div></div>`;
const VIEWS = {};
VIEWS.my = () => {
  const mine = myTasks().filter(t => OPEN(t.stage)), td = today(), we = addD(wkFri(td), 2);
  const g = { 지연: mine.filter(t => t.due && t.due < td), 오늘: mine.filter(t => t.due === td), '이번 주': mine.filter(t => t.due > td && t.due <= we), 다음: mine.filter(t => t.due > we), '마감 미정': mine.filter(t => !t.due) };
  const col = { 지연: 'bad-t', 오늘: '', '이번 주': '' };
  const waiting = mine.filter(t => t.stage === 'confirm');
  const wmax = waiting.reduce((m, t) => Math.max(m, confirmDays(t)), 0);
  const ib = inbox(), up = D.leaves.filter(l => l.status !== 'no' && l.to_date >= td && l.from_date <= addD(td, 14)).sort((a, b) => a.from_date.localeCompare(b.from_date));
  const h = new Date().getHours(), hi = h < 11 ? '좋은 아침이에요' : h < 18 ? '안녕하세요' : '오늘도 수고했어요';
  return `<p class="lede">${hi}, ${esc(M(S.me).name)}님. 오늘 할 일 ${g.오늘.length}건${g.지연.length ? `, 지연 ${g.지연.length}건` : ''}이 있어요.</p>
  <div class="grid gside"><div>${Object.entries(g).map(([k, l]) => l.length ? `<div class="grp ${col[k] || ''}">${k} <span>${l.length}</span></div>${l.sort((a, b) => PR[a.pri] - PR[b.pri] || String(a.due).localeCompare(String(b.due))).map(taskRow).join('')}` : '').join('') || '<div class="empty">맡은 업무가 없어요. 위의 "새 업무"로 등록해 보세요.</div>'}</div>
  <div class="grid">
    <div class="panel"><div class="ph"><h2>알림함</h2>${ib.filter(a => a.new).length ? `<span class="pill bad">${ib.filter(a => a.new).length}</span>` : ''}<button class="btn gh a" data-a="readall">모두 읽음</button></div>${ib.slice(0, 5).map(inbItem).join('') || '<p class="note">새 알림이 없어요.</p>'}</div>
    <div class="panel"><div class="ph"><h2>다가오는 팀 휴가</h2><span class="m">2주</span></div>${up.slice(0, 6).map(l => `<div class="srow"><span style="display:flex;gap:8px;align-items:center">${av(l.user_id)}<b>${esc(M(l.user_id).name)}</b></span><span class="note">${l.from_date === l.to_date ? fmtW(l.from_date) : fmtW(l.from_date) + ' ~ ' + fmtW(l.to_date)}</span><span class="tag lv-${l.type}">${LT[l.type].n}</span></div>`).join('') || '<p class="note">2주 안에 잡힌 휴가가 없어요.</p>'}</div>
    ${waiting.length ? `<div class="dark"><div style="font-weight:700">컨펌 기다리는 내 업무</div><div class="v">${waiting.length}건 <small>· 가장 오래 ${wmax}일째</small></div><button class="btn pr s" style="margin-top:10px" data-a="nudge">컨펌자에게 알리기</button></div>` : ''}
  </div></div>`;
};
VIEWS.inbox = () => { const ib = inbox(); return `<div class="panel"><div class="ph"><h2>나에게 온 알림</h2><span class="m">배정·멘션·단계 변경·휴가 결과·필독 공지</span><button class="btn so s a" data-a="readall">모두 읽음</button></div>${ib.map(inbItem).join('') || '<p class="note">알림이 없어요.</p>'}</div>`; };

/* ================= 상황판 (팀장) ================= */
VIEWS.dash = () => {
  const td = today(), ws = monday(td), we = addD(ws, 6), open = D.tasks.filter(t => OPEN(t.stage));
  const lates = open.filter(late), dueT = open.filter(t => t.due === td), dueW = open.filter(t => t.due >= td && t.due <= wkFri(td));
  const c3 = open.filter(t => confirmDays(t) >= 3), lw = D.leaves.filter(l => l.status === 'wait');
  const avgLate = lates.length ? (lates.reduce((s, t) => s + diff(t.due, td), 0) / lates.length).toFixed(1) : 0;
  const by = (l, f) => { const o = {}; l.forEach(t => { const k = f(t); o[k] = (o[k] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => k + ' ' + v).join(' · '); };
  const kpis = [['지연', lates.length, `평균 ${avgLate}일 지남`, 'var(--badd)', 'late', 1], ['오늘 마감', dueT.length, by(dueT, t => SN[t.stage]) || '없어요', 'var(--warnd)', 'today'], ['이번 주 마감', dueW.length, '평일 기준', 'var(--p5)', 'week'], ['컨펌 3일+', c3.length, by(c3, t => t.dept || '부서 없음') || '없어요', 'var(--infod)', 'c3'], ['휴가 승인 대기', lw.length, lw.length ? fmt(lw[0].from_date) + ' 부터' : '없어요', 'var(--okd)', 'leave']];
  const issues = open.filter(t => late(t) || t.block).sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9'))).slice(0, 8);
  const days = [0, 1, 2, 3, 4].map(i => addD(wkFri(td), i - 4));
  const unassigned = open.filter(t => !(t.assignees || []).length).length;
  const wl = people().map(p => ({ p, n: open.filter(t => (t.assignees || []).includes(p.user_id) && (!t.start_date || t.start_date <= days[4])).length, lv: days.map(d => onLeave(p.user_id, d)) }));
  const stages = STAGES.filter(([k]) => OPEN(k)).map(([k, n]) => ({ k, n, c: open.filter(t => t.stage === k).length }));
  const tot = stages.reduce((s, x) => s + x.c, 0) || 1;
  const depts = (setting().depts || []).map(d => { const l = D.tasks.filter(t => t.dept === d && (OPEN(t.stage) || (t.done_at || '') >= addD(td, -30))); return { d, c: l.filter(t => OPEN(t.stage)).length, r: l.length ? (l.reduce((s, t) => s + (t.rework || 0), 0) / l.length) : 0 }; }).filter(x => x.c || x.r);
  const dmax = Math.max(1, ...depts.map(x => x.c));
  const rep = weekly();
  const memo = D.lead_notes[0];
  return `<p class="lede">${fmt(td)} ${DOW[pd(td).getDay()]}요일 · 이번 주 위험 신호</p>
  ${pendingRec() ? `<div class="banner w">이번 주 반복 업무 ${pendingRec()}건이 아직 만들어지지 않았어요. <button class="btn s pr" data-a="mkrec">지금 만들기</button></div>` : ''}
  <div class="grid g5">${kpis.map(([n, v, s, c, f, bad]) => `<button class="panel kpi${bad && v ? ' bad' : ''}" data-kpi="${f}" style="--d:${c}"><span class="k"><i></i>${n}</span><div class="v">${v}<small>건</small></div><div class="s">${esc(s)}</div></button>`).join('')}</div>
  <div class="grid g2">
    <div class="panel"><div class="ph"><h2>지연·이슈 업무</h2><span class="m">${lates.length}건 지연 · ${open.filter(t => t.block).length}건 막힘${unassigned ? ` · 미배정 ${unassigned}건` : ''}</span><button class="btn gh a" data-kpi="late">전체 보기</button></div>
      <div class="scroll"><table><thead><tr><th>업무</th><th>담당</th><th>단계</th><th>지남</th><th>막힌 이유</th></tr></thead><tbody>
      ${issues.map(t => `<tr class="click" data-open="${t.id}"><td>${flag(t.pri)} <b>${esc(t.title)}</b></td><td>${(t.assignees || []).length ? `<span style="display:flex;gap:6px;align-items:center">${av(t.assignees[0])}${esc(M(t.assignees[0]).name)}${t.assignees.length > 1 ? ' 외 ' + (t.assignees.length - 1) : ''}</span>` : '<span class="pill bad">미배정</span>'}</td><td>${stChip(t.stage)}</td><td class="bad-t"><b>${late(t) ? 'D+' + diff(t.due, td) : t.stage === 'hold' ? '보류' : '-'}</b></td><td>${t.block ? esc(t.block) : `<button class="btn s so" data-ask="${t.id}">사유 요청하기</button>`}</td></tr>`).join('') || '<tr><td colspan="5" class="note">지연되거나 막힌 업무가 없어요.</td></tr>'}
      </tbody></table></div></div>
    <div class="panel"><div class="ph"><h2>사람별 업무량</h2><span class="m">이번 주 진행 중 · 빗금은 휴가</span></div>
      ${wl.map(({ p, n, lv }) => `<div class="wl"><span class="n">${av(p.user_id)}${esc(p.name)}</span><div class="track"><span class="f${n >= 6 ? ' hi' : ''}" style="width:${Math.min(100, n / 6 * 100)}%"></span>${lv.map((x, i) => x ? `<span class="h" style="left:${i * 20}%"></span>` : '').join('')}</div><span class="c${n >= 6 ? ' hi' : ''}">${n}건</span></div>`).join('')}
      <p class="note">6건 이상이면 빨강으로 보여요.</p></div>
  </div>
  <div class="grid g3">
    <div class="panel"><div class="ph"><h2>단계 흐름</h2><span class="m">진행 중 ${open.length}건</span></div>
      <div class="stack">${stages.filter(s => s.c).map(s => `<i class="st-${s.k}" style="flex:${s.c}"></i>`).join('')}</div>
      ${stages.map(s => `<div class="srow">${stChip(s.k)}${s.k === 'confirm' && c3.length ? `<b class="bad-t" style="margin-left:auto;margin-right:16px">3일+ ${c3.length}건</b>` : ''}<b>${s.c}건</b></div>`).join('')}</div>
    <div class="panel"><div class="ph"><h2>요청 부서별</h2><span class="m">진행 중 · 평균 수정 회차(최근 30일)</span></div>
      ${depts.map(x => `<div class="dbar">${tag(x.d)}<div class="track"><span class="f" style="width:${x.c / dmax * 100}%"></span></div><b>${x.c}건</b><span class="${x.r >= 2.5 ? 'bad-t' : 'note'}" style="font-weight:700">${x.r.toFixed(1)}회</span></div>`).join('') || '<p class="note">부서가 붙은 업무가 없어요.</p>'}</div>
    <div class="panel"><div class="ph"><h2>이번 주 리포트</h2><button class="btn s so a" data-a="copyrep">리포트 복사</button></div>
      <p class="note">금요일 기준 완료·지연·다음 주 예정·휴가를 한 장으로 정리해 보고 메일에 붙여요.</p>
      ${[['완료', rep.done.length + '건', 'ok-t'], ['지연', rep.late.length + '건', 'bad-t'], ['다음 주 예정', rep.next.length + '건', ''], ['휴가', rep.lvP + '명 · ' + rep.lvD + '일', '']].map(([k, v, c]) => `<div class="rep"><span>${k}</span><b class="${c}">${v}</b></div>`).join('')}
      ${isOwner() ? `<div class="lock"><div class="h">${ic('lock')}팀장 메모 · 소유 팀장 계정 전용</div><p class="note">서버 권한으로 소유 팀장만 읽고 써요. 다른 팀장·팀원에게는 데이터가 오지 않아요.</p><textarea id="memo" placeholder="면담 메모, 다음 주 배정 계획 등">${esc(memo ? memo.body : '')}</textarea><div class="mact" style="margin-top:6px"><button class="btn s so" data-a="memo">메모 저장</button></div></div>` : ''}
    </div>
  </div>`;
};
function weekly() {
  const td = today(), ws = monday(td), we = addD(ws, 6), nws = addD(ws, 7), nwe = addD(ws, 11);
  const done = D.tasks.filter(t => t.stage === 'done' && t.done_at >= ws && t.done_at <= we);
  const lateL = D.tasks.filter(late), next = D.tasks.filter(t => OPEN(t.stage) && t.due >= nws && t.due <= nwe);
  const lv = D.leaves.filter(l => l.status === 'ok' && l.to_date >= ws && l.from_date <= we);
  return { ws, we, done, late: lateL, next, lv, lvP: uniq(lv.map(l => l.user_id)).length, lvD: lv.reduce((s, l) => s + leaveDays({ ...l, from_date: l.from_date < ws ? ws : l.from_date, to_date: l.to_date > we ? we : l.to_date }), 0) };
}
function weeklyText() {
  const r = weekly(), nm = t => `${t.title}${(t.assignees || []).length ? ' (' + t.assignees.map(i => M(i).name).join(', ') + ')' : ''}`;
  return [`[${setting().team_name}] 주간 현황 ${fmt(r.ws)}~${fmt(r.we)}`, '', `■ 완료 ${r.done.length}건`, ...r.done.map(t => '- ' + nm(t)), '', `■ 지연 ${r.late.length}건`, ...r.late.map(t => `- ${nm(t)} · ${fmt(t.due)} 마감, ${diff(t.due, today())}일 지남${t.block ? ' · ' + t.block : ''}`), '', `■ 다음 주 예정 ${r.next.length}건`, ...r.next.map(t => `- ${nm(t)} · ${fmtW(t.due)}`), '', `■ 휴가`, ...r.lv.map(l => `- ${M(l.user_id).name} ${LT[l.type].n} ${fmt(l.from_date)}${l.to_date !== l.from_date ? '~' + fmt(l.to_date) : ''}`)].join('\n');
}

/* ================= 업무: 리스트·보드·타임라인·캘린더 ================= */
function filtered() {
  const td = today(), q = S.q.trim().toLowerCase();
  return D.tasks.filter(t => {
    if (q && !(t.title + ' ' + (t.dept || '') + ' ' + (t.assignees || []).map(i => M(i).name).join(' ')).toLowerCase().includes(q)) return false;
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
const fbar = () => `<div class="fbar">${[['all','전체'],['mine','내 업무'],['late','지연'],['hot','긴급·높음'],['c3','컨펌 3일+'],['none','미배정']].map(([k, n]) => `<button class="fc" data-f="${k}" aria-pressed="${S.filter === k}">${n}</button>`).join('')}${S.q ? `<span class="pill p">검색: ${esc(S.q)} <button class="x" data-a="clearq" aria-label="검색 지우기">${ic('x')}</button></span>` : ''}</div>`;
VIEWS.work = () => {
  if (S.tab === 'list') return fbar() + listView();
  if (S.tab === 'timeline') return timeline();
  if (S.tab === 'calendar') return workCal();
  return fbar() + boardView();
};
function card(t) {
  const c = confirmDays(t), sub = t.subtasks || [];
  const w = c >= 3 ? `<span class="warnt">컨펌 ${c}일째</span>` : t.rework ? `<span class="warnt m">수정 ${t.rework}회</span>` : late(t) ? `<span class="warnt">${diff(t.due, today())}일 지남</span>` : '';
  return `<div class="card" draggable="${canEdit(t)}" data-open="${t.id}" data-drag="${t.id}"><div class="row">${tag(t.dept)}${w}</div><div class="t">${esc(t.title)}</div>${sub.length ? subProg(t) : ''}
    <div class="row">${(t.assignees || []).length ? avs(t.assignees) : '<span class="pill bad">미배정</span>'}${dateChip(t)}${flag(t.pri)}</div></div>`;
}
function boardView() {
  const l = filtered().sort((a, b) => PR[a.pri] - PR[b.pri] || String(a.due || '9').localeCompare(String(b.due || '9')));
  return `<div class="board">${STAGES.map(([k, n]) => { const c = l.filter(t => t.stage === k); const shown = k === 'done' ? c.sort((a, b) => String(b.done_at).localeCompare(String(a.done_at))).slice(0, 12) : c;
    return `<div class="col st-${k}" data-col="${k}"><div class="colh">${stChip(k)}<span class="n">${c.length}</span><button class="btn gh s" data-a="new" data-stage="${k}" aria-label="${n}에 업무 추가">${ic('plus')}</button></div>${shown.map(card).join('')}${k === 'done' && c.length > 12 ? `<p class="note">최근 12건만 보여요 · 리스트에서 전체 보기</p>` : ''}<button class="addt" data-a="new" data-stage="${k}">+ 업무 추가</button></div>`; }).join('')}</div>`;
}
function listView() {
  const l = filtered();
  return STAGES.map(([k]) => { const c = l.filter(t => t.stage === k).sort((a, b) => PR[a.pri] - PR[b.pri] || String(a.due || '9').localeCompare(String(b.due || '9'))); if (!c.length) return '';
    return `<details class="panel" ${k === 'done' || k === 'hold' ? '' : 'open'}><summary class="ph" style="cursor:pointer;margin:0">${stChip(k)}<span class="m">${c.length}건</span></summary><div class="scroll" style="margin-top:10px"><table><thead><tr><th>업무</th><th>담당</th><th>우선순위</th><th>마감</th><th>요청 부서</th><th>컨펌자</th></tr></thead><tbody>
    ${c.map(t => `<tr class="click" data-open="${t.id}"><td><b>${esc(t.title)}</b>${(t.subtasks || []).length ? ` <span class="note">하위 ${(t.subtasks || []).filter(s => s.done).length}/${t.subtasks.length}</span>` : ''}</td><td>${(t.assignees || []).length ? avs(t.assignees) : '<span class="pill bad">미배정</span>'}</td><td>${flag(t.pri)}${t.pri === 'normal' || t.pri === 'low' ? ' <span class="note">' + PN[t.pri] + '</span>' : ''}</td><td>${dateChip(t, true)}</td><td>${tag(t.dept)}</td><td>${t.confirmer ? esc(M(t.confirmer).name) : '<span class="note">-</span>'}</td></tr>`).join('')}</tbody></table></div></details>`; }).join('') || '<div class="empty">조건에 맞는 업무가 없어요.</div>';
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
    const lv = uidv ? D.leaves.filter(l => l.user_id === uidv && l.status !== 'no' && l.to_date >= start && l.from_date <= end) : [];
    const hatch = lv.map(l => { const a = l.from_date < start ? start : l.from_date, b = l.to_date > end ? end : l.to_date; return `<span class="bgc lv" style="left:${x(a)}px;width:${(diff(a, b) + 1) * dw}px" title="${esc(LT[l.type].n)}"></span>`; }).join('');
    const h = 46 + list.length * 40;
    return `<div style="position:relative">${hatch ? `<div style="position:absolute;left:220px;top:0;height:${h}px;width:${W}px" class="tlhatch">${hatch}</div>` : ''}
      <div class="tlrow p"><span class="nm">${uidv ? av(uidv) : ''}${esc(name)}<span class="c">${list.length}건</span></span><span class="days" style="width:${W}px"></span></div>
      ${list.map(t => { const s = t.start_date || addD(t.due, -2), a = s < start ? start : s, b = t.due > end ? end : t.due, vis = t.due >= start && s <= end;
        return `<div class="tlrow"><span class="nm" title="${esc(t.title)}">${esc(t.title)}</span><span class="days" style="width:${W}px">${vis ? `<span class="bar st-${t.stage}" data-open="${t.id}" style="left:${x(a)}px;width:${Math.max(dw, (diff(a, b) + 1) * dw - 4)}px" title="${esc(t.title)}">${esc(t.title)}</span>` : ''}${late(t) && t.due >= start && t.due < td ? `<span class="late" style="left:${x(t.due) + dw}px;width:${Math.max(0, diff(t.due, td) * dw - dw / 2)}px"></span>` : ''}</span></div>`; }).join('')}</div>`;
  };
  const open = D.tasks.filter(t => t.due && (OPEN(t.stage) || (t.done_at || '') >= start) && (!S.q || t.title.includes(S.q)));
  const groups = people().map(p => [p.user_id, p.name, open.filter(t => (t.assignees || []).includes(p.user_id))]).filter(g => g[2].length);
  const na = open.filter(t => !(t.assignees || []).length); if (na.length) groups.push(['', '미배정', na]);
  const noDue = D.tasks.filter(t => OPEN(t.stage) && !t.due).length;
  return `<div class="fbar">${[['day','일'],['week','주'],['month','월']].map(([k, n]) => `<button class="fc" data-tz="${k}" aria-pressed="${S.tz === k}">${n}</button>`).join('')}<button class="btn s" data-tlm="-7" aria-label="앞으로">‹</button><button class="btn s" data-a="tltoday">오늘로 이동</button><button class="btn s" data-tlm="7" aria-label="뒤로">›</button><span class="note" style="margin-left:auto">묶기: 담당자 · 색: 진행 단계 · 점선: 지난 마감${noDue ? ` · 마감 미정 ${noDue}건은 빠져요` : ''}</span></div>
  <div class="tlwrap"><div class="tlgrid" style="width:${220 + W}px">
    <div class="tlhd"><span class="nm">담당 · 업무</span><span class="days" style="width:${W}px;height:46px">${hd}</span></div>
    <div style="position:relative"><div style="position:absolute;left:220px;top:0;bottom:0;width:${W}px">${bg}${td >= start && td <= end ? `<span class="today" style="left:${x(td) + dw / 2}px"></span><span class="todayl" style="left:${x(td) + dw / 2}px">오늘</span>` : ''}</div>
    ${groups.map(g => rowsFor(...g)).join('') || '<div class="empty" style="margin:16px">이 기간에 마감이 잡힌 업무가 없어요.</div>'}</div>
  </div></div>`;
}
function monthGrid(ym, cell) {
  const [y, m] = ym.split('-').map(Number), first = new Date(y, m - 1, 1), s = addD(ds(first), -((first.getDay() + 6) % 7));
  const out = []; for (let i = 0; i < 42; i++) { const d = addD(s, i); if (i >= 35 && pd(d).getMonth() !== m - 1) break; out.push(d); }
  return `<div class="cal">${'월화수목금토일'.split('').map((d, i) => `<div class="dw${i === 6 ? ' sun' : ''}">${d}</div>`).join('')}${out.map(d => { const dd = pd(d), w = dd.getDay(), hol = HOL()[d];
    return `<div class="d${dd.getMonth() !== m - 1 ? ' out' : w === 0 || w === 6 ? ' we' : ''}"><span class="dn${w === 0 || hol ? ' red' : ''}">${d === today() ? `<span class="tdn">${dd.getDate()}</span>` : dd.getDate()}${hol ? ' ' + esc(hol) : ''}</span>${cell(d)}</div>`; }).join('')}</div>`;
}
const ymOf = d => d.slice(0, 7), ymAdd = (ym, n) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const calHead = (key, ym, extra = '') => `<div class="ph"><h2>${ym.slice(0, 4)}년 ${+ym.slice(5)}월</h2><button class="btn s" data-cm="${key}|-1" aria-label="이전 달">‹</button><button class="btn s" data-cm="${key}|0">오늘</button><button class="btn s" data-cm="${key}|1" aria-label="다음 달">›</button>${extra}</div>`;
function workCal() {
  const ym = S.calM || ymOf(today());
  const ts = D.tasks.filter(t => t.due && (!S.calMine || (t.assignees || []).includes(S.me)));
  return `<div class="panel">${calHead('calM', ym, `<label class="a note" style="display:flex;gap:6px;align-items:center;font-weight:700"><input type="checkbox" id="calMine" ${S.calMine ? 'checked' : ''}> 내 업무만</label>`)}
    ${monthGrid(ym, d => ts.filter(t => t.due === d).map(t => `<button class="ev st-${t.stage}${t.stage === 'done' ? ' dim' : ''}" data-open="${t.id}" title="${esc(t.title)}">${esc(t.title)}</button>`).join('') + D.leaves.filter(l => l.status !== 'no' && l.from_date <= d && l.to_date >= d && pd(d).getDay() % 6).map(l => `<span class="ev lv-${l.type}">${esc(M(l.user_id).name)} ${LT[l.type].n}</span>`).join(''))}</div>`;
}

/* ================= 요청 접수함 ================= */
VIEWS.req = () => {
  const l = D.requests.filter(r => S.rq === 'all' || r.status === S.rq).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const cnt = k => D.requests.filter(r => r.status === k).length;
  return `<div class="banner">다른 부서의 디자인 요청을 한곳에 받아요. 누구나 접수할 수 있고, 팀장이 업무로 만들면서 담당자를 정해요.</div>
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
  const wait = D.tasks.filter(t => t.stage === 'confirm').sort((a, b) => confirmDays(b) - confirmDays(a));
  const fixing = D.tasks.filter(t => t.stage === 'fix');
  const lastV = t => (t.versions || []).slice(-1)[0];
  const can = t => isLeader() || t.confirmer === S.me;
  return `<div class="banner">컨펌 대기 업무의 최신 시안을 모아 보고 바로 통과·수정 요청을 남겨요. 수정 요청은 피드백과 함께 수정 회차에 쌓여요.</div>
  <div class="panel"><div class="ph"><h2>컨펌 기다리는 시안</h2><span class="m">${wait.length}건 · 오래 기다린 순</span></div>
  ${wait.map(t => { const v = lastV(t), c = confirmDays(t); return `<div class="ri" style="box-shadow:none;border:1px solid var(--line)"><div><div class="h">${tag(t.dept)}<b class="click" data-open="${t.id}" style="cursor:pointer">${esc(t.title)}</b>${c >= 3 ? `<span class="pill bad">${c}일째</span>` : `<span class="pill">${c}일째</span>`}${t.rework ? `<span class="pill">수정 ${t.rework}회</span>` : ''}</div>
    <div class="note" style="margin:4px 0">담당 ${(t.assignees || []).map(i => esc(M(i).name)).join(', ') || '미배정'} · 컨펌자 ${t.confirmer ? esc(M(t.confirmer).name) : '미정'}</div>
    ${v ? `<div>${isUrl(v.u) ? `<a href="${esc(v.u)}" target="_blank" rel="noopener">${ic('link')} v${v.n} 시안 열기</a>` : `<b>v${v.n}</b>`}${v.note ? ` <span class="note">· ${esc(v.note)}</span>` : ''}</div>` : '<span class="note">올린 시안 버전이 없어요. 업무 상세에서 시안 링크를 버전으로 올려 주세요.</span>'}</div>
    <div class="a">${can(t) ? `<button class="btn s pr" data-pass="${t.id}|done">통과 · 완료</button><button class="btn s so" data-pass="${t.id}|mo">통과 · 후속</button><button class="btn s dg" data-fix="${t.id}">수정 요청</button>` : `<span class="note">컨펌자·팀장이 결정해요</span>`}</div></div>`; }).join('') || '<p class="note">컨펌 기다리는 업무가 없어요.</p>'}</div>
  <div class="panel"><div class="ph"><h2>수정 중</h2><span class="m">${fixing.length}건</span></div>${fixing.map(t => { const v = lastV(t); return `<div class="srow click" data-open="${t.id}" style="cursor:pointer"><span><b>${esc(t.title)}</b> <span class="note">수정 ${t.rework || 0}회</span></span><span class="note">${v && v.fb ? '피드백: ' + esc(v.fb) : ''}</span></div>`; }).join('') || '<p class="note">없어요.</p>'}</div>`;
};

/* ================= 휴가 ================= */
VIEWS.leave = () => {
  const ym = S.lvM || ymOf(today()), me = M(S.me), yr = today().slice(0, 4);
  const mine = D.leaves.filter(l => l.user_id === S.me).sort((a, b) => b.from_date.localeCompare(a.from_date));
  const used = mine.filter(l => l.status === 'ok' && l.from_date.startsWith(yr)).reduce((s, l) => s + leaveDays(l), 0);
  const pend = mine.filter(l => l.status === 'wait').reduce((s, l) => s + leaveDays(l), 0);
  const total = Number(me.annual ?? 15), left = total - used;
  const wait = D.leaves.filter(l => l.status === 'wait').sort((a, b) => a.from_date.localeCompare(b.from_date));
  const reason = id => (D.leave_reasons.find(r => r.leave_id === id) || {}).reason;
  const warns = l => { const o = D.leaves.filter(x => x.id !== l.id && x.status !== 'no' && x.from_date <= l.to_date && x.to_date >= l.from_date).map(x => M(x.user_id).name);
    const t = D.tasks.filter(t => OPEN(t.stage) && (t.assignees || []).includes(l.user_id) && t.due >= l.from_date && t.due <= l.to_date).map(t => t.title);
    return [o.length ? uniq(o).join(' · ') + '와 겹쳐요' : '', ...t.map(x => x + ' 마감과 겹쳐요')].filter(Boolean); };
  return `<div class="grid gside"><div class="panel">${calHead('lvM', ym)}
    ${monthGrid(ym, d => D.leaves.filter(l => l.status !== 'no' && l.from_date <= d && l.to_date >= d && pd(d).getDay() % 6 && !HOL()[d]).map(l => `<span class="ev lv-${l.type}${l.status === 'wait' ? ' dim' : ''}" title="${l.status === 'wait' ? '승인 대기' : '승인'}">${esc(M(l.user_id).name)} ${LT[l.type].n}${l.status === 'wait' ? ' (대기)' : ''}</span>`).join(''))}
    <p class="note">흐린 칸은 승인 대기예요. 팀 달력에는 이름·날짜·구분만 보이고 사유는 보이지 않아요.</p></div>
  <div class="grid">
    <div class="panel"><div class="ph"><h2>내 연차</h2><span class="m a">총 ${total}일 · 사용 ${used}일${pend ? ` · 대기 ${pend}일` : ''}</span></div><div><span class="big">${left}</span> <b>일 남음</b></div><div class="meter"><i style="width:${Math.max(0, Math.min(100, left / total * 100))}%"></i></div><p class="note">반차 0.5일 · 놀금은 연차에서 빠지지 않아요 · 주말·공휴일은 세지 않아요</p></div>
    <form class="panel" id="lvForm"><div class="ph"><h2>휴가 신청</h2></div>
      <div class="seg" role="group" aria-label="구분">${Object.entries(LT).map(([k, v]) => `<button type="button" data-lt="${k}" aria-pressed="${S.lvType === k}">${v.n}</button>`).join('')}</div>
      <div class="fields"><div><label class="l" for="lvF">시작</label><input class="f" type="date" id="lvF" required></div><div><label class="l" for="lvT">끝 ${S.lvType === 'annual' ? '' : '(하루)'}</label><input class="f" type="date" id="lvT" ${S.lvType === 'annual' ? '' : 'disabled'}></div></div>
      <label class="l" for="lvR">사유 (본인과 소유 팀장만 봐요)</label><input class="f" id="lvR" placeholder="개인 일정">
      <div class="mact"><button class="btn pr">신청하기</button></div></form>
    ${mine.length ? `<div class="panel"><div class="ph"><h2>내 신청</h2></div>${mine.slice(0, 8).map(l => `<div class="srow"><span><span class="tag lv-${l.type}">${LT[l.type].n}</span> ${fmtW(l.from_date)}${l.to_date !== l.from_date ? ' ~ ' + fmtW(l.to_date) : ''}</span><span>${l.status === 'ok' ? '<span class="pill ok">승인</span>' : l.status === 'no' ? '<span class="pill bad">반려</span>' : '<span class="pill info">대기</span>'}${(l.status === 'wait' || l.from_date > today()) ? ` <button class="btn gh s" data-lvdel="${l.id}">취소</button>` : ''}</span></div>`).join('')}</div>` : ''}
    ${isOwner() ? `<div class="panel"><div class="ph"><h2>승인 대기</h2>${wait.length ? `<span class="pill bad">${wait.length}</span>` : ''}<span class="pill p a">소유 팀장 전용</span></div>${wait.map(l => `<div class="lvq"><div style="display:flex;gap:8px;align-items:center">${av(l.user_id)}<b>${esc(M(l.user_id).name)}</b><span class="tag lv-${l.type}">${LT[l.type].n}</span></div><div class="note" style="margin-top:4px">${fmtW(l.from_date)}${l.to_date !== l.from_date ? ' ~ ' + fmtW(l.to_date) : ''} · ${leaveDays(l)}일</div>${reason(l.id) ? `<div class="rs">사유: ${esc(reason(l.id))}</div>` : ''}${warns(l).map(w => `<div class="warn">${esc(w)}</div>`).join('')}<div class="mact" style="margin-top:8px"><button class="btn s" data-lvok="${l.id}|no">반려</button><button class="btn s pr" data-lvok="${l.id}|ok">승인</button></div></div>`).join('') || '<p class="note">승인 기다리는 휴가가 없어요.</p>'}</div>` : ''}
  </div></div>`;
};

/* ================= 공지·회의록 ================= */
VIEWS.notice = () => {
  const l = D.notices.filter(n => n.kind === S.ntab).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const readers = id => D.notice_reads.filter(r => r.notice_id === id).map(r => r.user_id);
  const canWrite = S.ntab === 'minutes' || isLeader();
  return `<div class="fbar"><button class="fc" data-nt="notice" aria-pressed="${S.ntab === 'notice'}">공지</button><button class="fc" data-nt="minutes" aria-pressed="${S.ntab === 'minutes'}">회의록</button></div>
  <div class="grid gside"><div>${l.map(n => { const rd = readers(n.id), mine = rd.includes(S.me), can = isLeader() || (n.kind === 'minutes' && n.author === S.me);
    return `<article class="nt"><div class="h">${n.must ? '<span class="must">필독</span>' : ''}<b>${esc(n.title)}</b><span class="note">${esc(M(n.author).name)} · ${n.kind === 'minutes' && n.meet_date ? fmtW(n.meet_date) + ' 회의' : ago(n.created_at)}</span>${can ? `<button class="btn gh s" style="margin-left:auto" data-ndel="${n.id}">지우기</button>` : ''}</div>
    ${n.attendees ? `<div class="note" style="margin-top:4px">참석: ${esc(n.attendees)}</div>` : ''}<div class="body">${esc(n.body)}</div>
    ${n.decisions ? `<div class="lvq"><b>결정·할 일</b><div class="body" style="margin:4px 0 0">${esc(n.decisions)}</div><div class="mact" style="margin-top:8px"><button class="btn s so" data-mtask="${n.id}">할 일을 업무로 만들기</button></div></div>` : ''}
    ${n.kind === 'notice' ? `<div class="srow"><span class="note">확인 ${rd.length}/${people().length}명 ${rd.length ? '· ' + rd.map(i => esc(M(i).name)).join(', ') : ''}</span>${mine ? '<span class="pill ok">확인했어요</span>' : `<button class="btn s pr" data-nread="${n.id}">확인했어요</button>`}</div>` : ''}</article>`; }).join('') || `<div class="empty">${S.ntab === 'notice' ? '공지가 없어요.' : '회의록이 없어요.'}</div>`}</div>
  ${canWrite ? `<form class="panel" id="ntForm"><div class="ph"><h2>${S.ntab === 'notice' ? '공지 쓰기' : '회의록 쓰기'}</h2></div>
    <label class="l" for="nT">제목</label><input class="f" id="nT" required>
    ${S.ntab === 'minutes' ? `<div class="fields"><div><label class="l" for="nD">회의 날짜</label><input class="f" type="date" id="nD" value="${today()}"></div><div><label class="l" for="nA">참석</label><input class="f" id="nA" placeholder="이름"></div></div>` : ''}
    <label class="l" for="nB">내용</label><textarea id="nB"></textarea>
    ${S.ntab === 'minutes' ? `<label class="l" for="nX">결정·할 일 (한 줄에 하나)</label><textarea id="nX" placeholder="예: 1월 배너 톤 통일안 정리"></textarea>` : `<label class="note" style="display:flex;gap:6px;align-items:center;margin-top:10px"><input type="checkbox" id="nM"> 필독 공지 (모두에게 알림)</label>`}
    <div class="mact"><button class="btn pr">올리기</button></div></form>` : `<div class="panel"><p class="note">공지는 팀장이 올려요. 회의록 탭에서는 누구나 쓸 수 있어요.</p></div>`}</div>`;
};

/* ================= 자료실 ================= */
VIEWS.assets = () => {
  const l = D.assets.filter(a => S.acat === '전체' || a.cat === S.acat).sort((a, b) => a.cat.localeCompare(b.cat) || a.title.localeCompare(b.title, 'ko'));
  return `<div class="banner">브랜드 가이드, 로고, 폰트, 템플릿 같은 자주 쓰는 자료의 위치를 모아 둬요. 파일은 원래 있던 드라이브·피그마·사내 서버에 두고 링크만 걸어요.</div>
  <div class="fbar">${['전체', ...ACATS].map(c => `<button class="fc" data-ac="${esc(c)}" aria-pressed="${S.acat === c}">${esc(c)}</button>`).join('')}</div>
  <div class="grid gside"><div class="asset">${l.map(a => `<div class="ac"><span class="pill p" style="align-self:flex-start">${esc(a.cat)}</span>${isUrl(a.url) ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.title)}</a>` : `<b>${esc(a.title)}</b>`}${a.note ? `<span class="note">${esc(a.note)}</span>` : ''}${!isUrl(a.url) && a.url ? `<code class="note">${esc(a.url)}</code>` : ''}<span class="note">${esc(M(a.created_by).name)} · ${ago(a.created_at)}</span>${isLeader() || a.created_by === S.me ? `<button class="x" data-adel="${a.id}" aria-label="지우기">${ic('x')}</button>` : ''}</div>`).join('') || '<div class="empty">자료가 없어요.</div>'}</div>
  <form class="panel" id="asForm"><div class="ph"><h2>자료 추가</h2></div>
    <label class="l" for="aC">분류</label><select class="f" id="aC">${ACATS.map(c => `<option>${esc(c)}</option>`).join('')}</select>
    <label class="l" for="aT">이름</label><input class="f" id="aT" required placeholder="예: EBSi 로고 세트">
    <label class="l" for="aU">링크 또는 사내 경로</label><input class="f" id="aU" placeholder="https:// 또는 \\\\서버\\폴더">
    <label class="l" for="aN">메모</label><input class="f" id="aN" placeholder="언제 쓰는지, 주의할 점">
    <div class="mact"><button class="btn pr">추가하기</button></div></form></div>`;
};

/* ================= 팀 설정 ================= */
VIEWS.team = () => {
  const st = setting(), hol = Object.entries(HOL()).sort().map(([d, n]) => d + ' ' + n).join('\n');
  const own = isOwner();
  return `${own ? `<div class="panel"><div class="ph"><h2>팀원</h2><span class="m">역할(팀장 승격)·연차 일수는 소유 팀장만 바꿀 수 있어요</span></div>
    <div class="scroll"><table class="rtbl"><thead><tr><th>이름</th><th>이메일</th><th>역할</th><th>연차</th><th>색</th><th>상태</th><th></th></tr></thead><tbody>
    ${D.members.map(m => `<tr data-mrow="${esc(m.user_id)}"><td><input value="${esc(m.name)}" data-mf="name" aria-label="이름"></td><td class="note">${esc(m.email || '')}</td><td>${m.user_id === S.me ? '<span class="pill p">소유 팀장</span>' : `<select data-mf="role" aria-label="역할">${opts([['member','팀원'],['leader','팀장']], m.role)}</select>`}</td><td><input type="number" step=".5" min="0" value="${esc(m.annual ?? 15)}" data-mf="annual" aria-label="연차 일수" style="width:80px"></td><td><select data-mf="color" aria-label="색">${COLORS.map(c => `<option value="${c}"${c === m.color ? ' selected' : ''}>${c}</option>`).join('')}</select></td><td>${m.user_id === S.me ? '' : `<button class="btn s ${m.active === false ? 'so' : ''}" data-mact="${esc(m.user_id)}">${m.active === false ? '다시 켜기' : '쉬게 하기'}</button>`}</td><td>${av(m.user_id)}</td></tr>`).join('')}</tbody></table></div>
    <form id="linkForm" class="addrow" style="margin-top:14px"><input class="f" id="lkE" type="email" required placeholder="팀원 이메일 (Supabase에 계정이 있어야 해요)"><input class="f" id="lkN" required placeholder="이름"><select class="f" id="lkR" style="flex:0 0 110px">${opts([['member','팀원'],['leader','팀장']], 'member')}</select><button class="btn pr">팀원 연결</button></form>
    <p class="note">계정 만들기·비밀번호 초기화는 앱이 아니라 Supabase 관리 화면(Authentication)에서만 해요. 그래서 다른 팀장이 소유 팀장 계정을 건드릴 길이 없어요.</p></div>
  <form class="panel" id="setForm"><div class="ph"><h2>팀 정보</h2></div>
    <label class="l" for="sN">팀 이름</label><input class="f" id="sN" value="${esc(st.team_name)}">
    <label class="l" for="sD">요청 부서 (쉼표로 구분)</label><input class="f" id="sD" value="${esc((st.depts || []).join(', '))}">
    <label class="l" for="sH">공휴일 (한 줄에 "YYYY-MM-DD 이름")</label><textarea id="sH" rows="5">${esc(hol)}</textarea>
    <div class="mact"><button class="btn pr">저장</button></div></form>` : `<div class="panel"><p class="note">팀원 명단·역할·팀 정보는 소유 팀장만 바꿀 수 있어요.</p></div>`}
  <div class="panel"><div class="ph"><h2>반복 업무</h2><span class="m">매주 같은 요일에 자동으로 업무 초안을 만들어요</span>${isLeader() && pendingRec() ? `<button class="btn s pr a" data-a="mkrec">이번 주 ${pendingRec()}건 만들기</button>` : ''}</div>
    ${D.recurring.map(r => `<div class="srow"><span><b>${esc(r.title)}</b> <span class="note">매주 ${'월화수목금'[r.weekday || 0]}요일 마감 · ${r.lead_days || 0}일 전 시작 · ${(r.assignees || []).map(i => esc(M(i).name)).join(', ') || '미배정'}${r.last_made ? ' · 마지막 ' + fmt(r.last_made) : ''}</span></span>${isLeader() ? `<span><button class="btn s gh" data-rect="${r.id}">${r.active ? '끄기' : '켜기'}</button><button class="btn s gh" data-recd="${r.id}">지우기</button></span>` : `<span class="pill">${r.active ? '켜짐' : '꺼짐'}</span>`}</div>`).join('') || '<p class="note">반복 업무가 없어요.</p>'}
    ${isLeader() ? `<form id="recForm" class="addrow"><input class="f" id="rcT" required placeholder="예: 주간 메인 배너 교체"><select class="f" id="rcW" style="flex:0 0 100px">${'월화수목금'.split('').map((d, i) => `<option value="${i}">${d}요일</option>`).join('')}</select><select class="f" id="rcP" style="flex:0 0 120px">${pOpts('', '담당 미정')}</select><input class="f" id="rcS" placeholder="하위 업무 (쉼표로 구분)"><button class="btn pr">추가</button></form>` : ''}</div>
  ${BE.kind === 'sb' ? `<form class="panel" id="pwForm"><div class="ph"><h2>내 비밀번호 바꾸기</h2></div><div class="addrow"><input class="f" type="password" id="pw1" autocomplete="new-password" minlength="8" required placeholder="새 비밀번호 8자 이상"><button class="btn so">바꾸기</button></div></form>` : ''}
  <div class="panel"><div class="ph"><h2>권한 요약</h2></div><div class="scroll"><table><thead><tr><th>할 수 있는 일</th><th>소유 팀장</th><th>다른 팀장</th><th>팀원</th></tr></thead><tbody>
    ${[['업무 등록 · 자기 업무 진행','O','O','O'],['다른 사람 업무 수정 · 담당 배정','O','O','읽기 · 댓글만'],['요청을 업무로 만들기 · 반복 업무','O','O','접수만'],['공지 작성 / 회의록 작성','O / O','O / O','X / O'],['휴가 신청(본인) · 팀 휴가 달력','O','O','O'],['다른 사람 휴가 사유 · 휴가 승인','O','X','X'],['팀원 명단 · 팀장 승격 · 연차 일수','O','X','X'],['팀장 메모','O','X','X'],['업무 평가','이 앱에 없음 (별도 팀장 전용 앱)','','']].map(r => `<tr>${r.map((c, i) => `<td${i ? ' style="text-align:center"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="note">모든 칸은 화면이 아니라 Supabase 데이터베이스 권한 규칙(RLS)으로 막혀 있어요.</p></div>`;
};

/* ================= 업무 상세 서랍 ================= */
function renderDrawer() {
  const t = S.open && T(S.open);
  if (!t) { $('#drawer').innerHTML = ''; S.open = null; return; }
  const ed = canEdit(t), dis = ed ? '' : 'disabled';
  const cms = D.comments.filter(c => c.task_id === t.id).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const subs = t.subtasks || [], dn = subs.filter(s => s.done).length;
  const mention = s => esc(s).replace(/@([^\s@]{1,12})/g, (m, n) => people().some(p => p.name === n) ? `<span class="mn">@${n}</span>` : m);
  const vers = t.versions || [];
  $('#drawer').innerHTML = `<div class="scrim" data-a="close"></div><aside class="drawer" role="dialog" aria-modal="true" aria-label="업무 상세">
    <div class="srow" style="margin:0"><span class="crumb">${esc(t.dept || '부서 없음')} / ${SN[t.stage]}</span><span><button class="btn gh s" data-a="copylink">제목 복사</button><button class="x" data-a="close" aria-label="닫기">${ic('x')}</button></span></div>
    ${tag(t.dept)}<input class="title" id="dTitle" value="${esc(t.title)}" ${dis} aria-label="업무 이름">
    ${ed ? '' : '<div class="banner w" style="margin-bottom:10px">다른 사람 업무라 읽기만 할 수 있어요. 댓글은 남길 수 있어요.</div>'}
    <div class="seg" role="group" aria-label="진행 단계">${STAGES.map(([k, n]) => `<button class="st-${k}" data-stage-set="${k}" aria-pressed="${t.stage === k}" ${dis}><i></i>${n}</button>`).join('')}</div>
    <div class="kvs">
      <div class="kv" style="grid-column:1/-1"><span>담당자</span><div class="who">${people().map(p => `<button data-who="${esc(p.user_id)}" aria-pressed="${(t.assignees || []).includes(p.user_id)}" ${dis}>${av(p.user_id)}${esc(p.name)}</button>`).join('')}</div></div>
      <div class="kv"><span>마감일</span><span style="display:flex;gap:6px;align-items:center"><input class="f" type="date" id="dDue" value="${esc(t.due || '')}" ${dis} style="height:34px">${late(t) ? `<span class="dt bad">${diff(t.due, today())}일 지남</span>` : ''}</span></div>
      <div class="kv"><span>시작일</span><input class="f" type="date" id="dStart" value="${esc(t.start_date || '')}" ${dis} style="height:34px"></div>
      <div class="kv"><span>우선순위</span><select class="f" id="dPri" ${dis} style="height:34px">${opts(PRI, t.pri)}</select></div>
      <div class="kv"><span>요청 부서</span><select class="f" id="dDept" ${dis} style="height:34px">${dOpts(t.dept)}</select></div>
      <div class="kv"><span>컨펌자</span><select class="f" id="dConf" ${dis} style="height:34px">${pOpts(t.confirmer)}</select></div>
      <div class="kv"><span>수정 회차</span><span style="display:flex;gap:6px;align-items:center"><button class="btn s" data-rw="-1" ${dis} aria-label="수정 회차 줄이기">−</button><b>${t.rework || 0}회</b><button class="btn s" data-rw="1" ${dis} aria-label="수정 회차 늘리기">+</button></span></div>
    </div>
    <label class="block"><b>막힌 이유</b><input id="dBlock" value="${esc(t.block || '')}" placeholder="막힌 게 있으면 적어 주세요 (예: 문구 확정 대기)" ${dis}></label>
    <div class="h3">하위 업무 <span class="m">${dn}/${subs.length}</span>${subs.length ? `<span class="prog" style="width:160px"><span class="b"><i style="width:${dn / subs.length * 100}%"></i></span></span>` : ''}</div>
    ${subs.map((s, i) => `<div class="sub${s.done ? ' done' : ''}"><button class="ck${s.done ? ' on' : ''}" data-sub="${i}" ${dis} aria-label="하위 업무 완료">${s.done ? ic('check') : ''}</button><span class="t">${esc(s.t)}</span><select data-subw="${i}" ${dis} aria-label="하위 담당">${pOpts(s.who, '담당')}</select><input type="date" data-subd="${i}" value="${esc(s.due || '')}" ${dis} aria-label="하위 마감"><button class="x" data-subx="${i}" ${dis} aria-label="하위 업무 지우기">${ic('x')}</button></div>`).join('')}
    ${ed ? `<form class="addrow" id="subForm"><input class="f" id="subT" placeholder="하위 업무 추가" required><button class="btn so">추가</button></form>` : ''}
    <div class="h3">시안 버전 <span class="m">컨펌 대기로 올리면 컨펌자에게 알림이 가요</span></div>
    ${vers.map(v => `<div class="ver"><span class="vn">v${v.n}</span><div>${isUrl(v.u) ? `<a href="${esc(v.u)}" target="_blank" rel="noopener">${esc(v.note || '시안 열기')}</a>` : esc(v.note || '')}<div class="note">${esc(M(v.by).name)} · ${v.at ? hm(v.at) : ''}${v.fb ? ' · 피드백: ' + esc(v.fb) : ''}</div></div>${v.result === 'fix' ? '<span class="pill bad">수정 요청</span>' : v.result === 'ok' ? '<span class="pill ok">통과</span>' : '<span class="pill info">검토 중</span>'}</div>`).join('') || '<p class="note">아직 올린 시안이 없어요.</p>'}
    ${ed ? `<form class="addrow" id="verForm"><input class="f" id="vU" placeholder="시안 링크 https://" required><input class="f" id="vN" placeholder="메모 (예: PC·MO 2안)"><button class="btn so">컨펌 요청</button></form>` : ''}
    <div class="h3">파일·링크</div>
    <div class="links">${(t.links || []).map((l, i) => `<div class="lk">${isUrl(l.u) ? `<a href="${esc(l.u)}" target="_blank" rel="noopener">${ic('link')} ${esc(l.l || '링크')}</a>` : `<b>${esc(l.l || '경로')}</b>`}<span class="u">${esc(l.u)}</span>${ed ? `<button class="x" data-lx="${i}" aria-label="링크 지우기">${ic('x')}</button>` : ''}</div>`).join('') || '<p class="note">피그마·드라이브·사내 서버 경로를 붙여 두세요.</p>'}</div>
    ${ed ? `<form class="addrow" id="linkAdd"><input class="f" id="lL" placeholder="이름 (예: PC_v2)"><input class="f" id="lU" placeholder="https:// 또는 사내 경로" required><button class="btn so">붙이기</button></form>` : ''}
    <div class="h3">댓글 <span class="m">${cms.length}</span></div>
    ${cms.map(c => `<div class="cm">${av(c.author)}<div style="flex:1"><b>${esc(M(c.author).name)}</b><span class="w">${ago(c.created_at)}</span><div class="tx">${mention(c.body)}</div></div>${c.author === S.me || isLeader() ? `<button class="x" data-cdel="${c.id}" aria-label="댓글 지우기">${ic('x')}</button>` : ''}</div>`).join('')}
    <form class="cbox" id="cmForm"><textarea id="cmT" placeholder="댓글 쓰기 · @이름으로 팀원 부르기" required></textarea><button class="btn pr">보내기</button></form>
    <div class="mlist">${people().map(p => `<button type="button" class="btn s gh" data-at="${esc(p.name)}">@${esc(p.name)}</button>`).join('')}</div>
    <div class="note" style="margin-top:16px">만든 사람 ${esc(M(t.created_by).name)} · ${t.created_at ? hm(t.created_at) : ''}${t.request_id ? ' · 요청 접수함에서 옴' : ''}</div>
    ${canDel(t) ? `<div class="mact"><button class="btn dg" data-a="deltask">업무 지우기</button></div>` : ''}
  </aside>`;
}

/* ================= 모달 ================= */
function renderModal() {
  const m = S.modal; if (!m) { $('#modal').innerHTML = ''; return; }
  let body = '';
  if (m.k === 'new') {
    const f = m.f || {};
    body = `<form id="newForm"><h2>새 업무</h2><p class="note">${isLeader() ? '담당자를 여러 명 정할 수 있어요.' : '내 이름이 담당자에 꼭 들어가요. 다른 사람을 함께 넣을 수 있어요.'}</p>
      <label class="l" for="nwT">업무 이름</label><input class="f" id="nwT" required value="${esc(f.title || '')}" placeholder="예: 1월 프로모션 배너">
      <div class="fields"><div><label class="l" for="nwK">업무 성격 (하위 업무 자동)</label><select class="f" id="nwK"><option value="">없음</option>${Object.keys(KINDS).map(k => `<option>${esc(k)}</option>`).join('')}</select></div>
      <div><label class="l" for="nwD">요청 부서</label><select class="f" id="nwD">${dOpts(f.dept)}</select></div>
      <div><label class="l" for="nwP">우선순위</label><select class="f" id="nwP">${opts(PRI, f.pri || 'normal')}</select></div>
      <div><label class="l" for="nwC">컨펌자</label><select class="f" id="nwC">${pOpts(f.confirmer || '')}</select></div>
      <div><label class="l" for="nwS">시작일</label><input class="f" type="date" id="nwS" value="${esc(f.start_date || '')}"></div>
      <div><label class="l" for="nwE">마감일</label><input class="f" type="date" id="nwE" value="${esc(f.due || '')}"></div></div>
      <label class="l">담당자</label><div class="who">${people().map(p => `<button type="button" data-nwho="${esc(p.user_id)}" aria-pressed="${(m.who || []).includes(p.user_id)}">${av(p.user_id)}${esc(p.name)}</button>`).join('')}</div>
      <label class="l" for="nwL">시안 링크 (https, 선택)</label><input class="f" id="nwL" value="${esc(f.link || '')}" placeholder="https://">
      <div class="mact"><button type="button" class="btn" data-a="mclose">닫기</button><button class="btn pr">만들기</button></div></form>`;
  } else if (m.k === 'text') {
    body = `<form id="textForm"><h2>${esc(m.title)}</h2><p class="note">${esc(m.sub || '')}</p><textarea id="mtx" required placeholder="${esc(m.ph || '')}"></textarea><div class="mact"><button type="button" class="btn" data-a="mclose">닫기</button><button class="btn pr">${esc(m.ok || '보내기')}</button></div></form>`;
  } else if (m.k === 'role') {
    body = `<h2>누구 화면으로 볼까요?</h2><p class="note">예시 화면에서만 바꿀 수 있어요. 실제 앱에서는 로그인한 계정으로 정해져요.</p><div class="grid" style="margin-top:12px">${D.members.map(p => `<button class="btn" data-as="${esc(p.user_id)}" style="justify-content:flex-start;height:44px">${av(p.user_id)}${esc(p.name)} <span class="note">${p.user_id === 'u_lux' ? '소유 팀장' : p.role === 'leader' ? '팀장' : '팀원'}</span></button>`).join('')}</div><div class="mact"><button class="btn" data-a="mclose">닫기</button></div>`;
  }
  $('#modal').innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="scrim" data-a="mclose"></div><div class="box">${body}</div></div>`;
  const fi = $('#modal input:not([type=hidden]),#modal textarea'); if (fi && !$('#modal').contains(document.activeElement)) fi.focus();
}
function openNew(f = {}) { S.modal = { k: 'new', f, who: f.assignees || (isLeader() ? [] : [S.me]) }; render(); }

/* ================= 이벤트 ================= */
const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
const go = v => { S.view = v === 'cal' ? 'work' : v; if (v === 'cal') S.tab = 'calendar'; else if (v === 'work' && S.tab === 'calendar') S.tab = 'board'; S.open = null; render(); window.scrollTo(0, 0); };
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-a],[data-go],[data-tab],[data-open],[data-done],[data-f],[data-kpi],[data-ask],[data-stage-set],[data-who],[data-rw],[data-sub],[data-subx],[data-lx],[data-cdel],[data-at],[data-nwho],[data-as],[data-tz],[data-tlm],[data-cm],[data-rq],[data-rtask],[data-rno],[data-rdel],[data-pass],[data-fix],[data-lt],[data-lvdel],[data-lvok],[data-nt],[data-nread],[data-ndel],[data-mtask],[data-ac],[data-adel],[data-mact],[data-rect],[data-recd]');
  if (!el) return;
  const d = el.dataset;
  if (d.done) { e.stopPropagation(); const t = T(d.done); if (t) setStage(t.id, t.stage === 'done' ? 'todo' : 'done'); return; }
  if (d.ask) { e.stopPropagation(); const t = T(d.ask); await notify('ask', t.id, t.assignees || [], `${M(S.me).name}님이 막힌 이유를 적어 달라고 해요 · ${t.title}`); toast('담당자에게 사유를 요청했어요'); return; }
  if (d.a) return act(d.a, el);
  if (d.go) return go(d.go);
  if (d.tab) { S.tab = d.tab; return render(); }
  if (d.open !== undefined && d.open) { S.open = d.open; return render(); }
  if (d.f) { S.filter = d.f; return render(); }
  if (d.kpi) { if (d.kpi === 'leave') return go('leave'); S.view = 'work'; S.tab = 'list'; S.filter = { late: 'late', today: 'today', week: 'week', c3: 'c3' }[d.kpi]; return render(); }
  const t = S.open && T(S.open);
  if (d.stageSet && t) return setStage(t.id, d.stageSet);
  if (d.who && t) { const a = t.assignees || []; return patchTask(t.id, { assignees: a.includes(d.who) ? a.filter(x => x !== d.who) : [...a, d.who] }); }
  if (d.rw && t) return patchTask(t.id, { rework: Math.max(0, (t.rework || 0) + Number(d.rw)) }, true);
  if (d.sub !== undefined && t) { const s = (t.subtasks || []).map((x, i) => i === +d.sub ? { ...x, done: !x.done } : x); return patchTask(t.id, { subtasks: s }, true); }
  if (d.subx !== undefined && t) return patchTask(t.id, { subtasks: (t.subtasks || []).filter((x, i) => i !== +d.subx) }, true);
  if (d.lx !== undefined && t) return patchTask(t.id, { links: (t.links || []).filter((x, i) => i !== +d.lx) }, true);
  if (d.cdel) return BE.del('comments', { id: d.cdel });
  if (d.at) { const a = $('#cmT'); if (a) { a.value += (a.value && !a.value.endsWith(' ') ? ' ' : '') + '@' + d.at + ' '; a.focus(); } return; }
  if (d.nwho) { const w = S.modal.who || []; S.modal.who = w.includes(d.nwho) ? w.filter(x => x !== d.nwho) : [...w, d.nwho]; el.setAttribute('aria-pressed', S.modal.who.includes(d.nwho)); return; }
  if (d.as) { S.me = d.as; S.role = d.as === 'u_lux' ? 'owner' : M(d.as).role === 'leader' ? 'leader' : 'member'; S.modal = null; S.view = isLeader() ? 'dash' : 'my'; S.filter = 'all'; return render(); }
  if (d.tz) { S.tz = d.tz; return render(); }
  if (d.tlm) { S.tlStart = addD(S.tlStart || addD(monday(today()), -7), +d.tlm); return render(); }
  if (d.cm) { const [k, n] = d.cm.split('|'); S[k] = +n ? ymAdd(S[k] || ymOf(today()), +n) : ymOf(today()); return render(); }
  if (d.rq) { S.rq = d.rq; return render(); }
  if (d.rtask) { const r = D.requests.find(x => x.id === d.rtask); return openNew({ title: r.title, dept: r.dept, due: r.want_due, link: r.link, request_id: r.id }); }
  if (d.rno) { S.modal = { k: 'text', title: '요청 반려', sub: '반려 사유를 적으면 접수한 사람에게 알림이 가요.', ok: '반려하기', ph: '예: 이번 달은 일정이 꽉 차 2월로 다시 요청해 주세요', fn: async x => { const r = D.requests.find(y => y.id === d.rno); await BE.upd('requests', { id: r.id }, { status: 'no', reply: x }); notify('request', null, [r.created_by], `요청이 반려됐어요 · ${r.title}`); } }; return render(); }
  if (d.rdel) return BE.del('requests', { id: d.rdel });
  if (d.pass) { const [id, k] = d.pass.split('|'), x = T(id), v = (x.versions || []).map((y, i, a) => i === a.length - 1 ? { ...y, result: 'ok' } : y); await patchTask(id, { versions: v }, true); return setStage(id, k); }
  if (d.fix) { const x = T(d.fix); S.modal = { k: 'text', title: '수정 요청', sub: x.title + ' · 피드백은 담당자에게 알림으로 가고 수정 회차가 1 늘어요.', ok: '수정 요청 보내기', ph: '무엇을 어떻게 고칠지', fn: async fb => { const v = (x.versions || []).map((y, i, a) => i === a.length - 1 ? { ...y, result: 'fix', fb } : y); await patchTask(x.id, { versions: v, rework: (x.rework || 0) + 1, stage: 'fix', stage_at: today() }, true); notify('fix', x.id, x.assignees || [], `${M(S.me).name}님이 수정을 요청했어요 · ${x.title}: ${fb}`); } }; return render(); }
  if (d.lt) { S.lvType = d.lt; return render(); }
  if (d.lvdel) { await BE.del('leaves', { id: d.lvdel }); return toast('휴가 신청을 취소했어요'); }
  if (d.lvok) { const [id, st] = d.lvok.split('|'), l = D.leaves.find(x => x.id === id); await BE.upd('leaves', { id }, { status: st, decided_by: S.me, decided_at: new Date().toISOString() }); notify('leave', null, [l.user_id], `${M(S.me).name}님이 휴가를 ${st === 'ok' ? '승인' : '반려'}했어요 · ${fmt(l.from_date)} ${LT[l.type].n}`); return; }
  if (d.nt) { S.ntab = d.nt; return render(); }
  if (d.nread) return BE.ups('notice_reads', { notice_id: d.nread, user_id: S.me, read_at: new Date().toISOString() }, ['notice_id', 'user_id']);
  if (d.ndel) return BE.del('notices', { id: d.ndel });
  if (d.mtask) { const n = D.notices.find(x => x.id === d.mtask); const first = (n.decisions || '').split('\n').map(s => s.trim()).filter(Boolean)[0] || n.title; return openNew({ title: first }); }
  if (d.ac) { S.acat = d.ac; return render(); }
  if (d.adel) return BE.del('assets', { id: d.adel });
  if (d.mact) { const m = M(d.mact); return BE.upd('members', { user_id: m.user_id }, { active: m.active === false }); }
  if (d.rect) { const r = D.recurring.find(x => x.id === d.rect); return BE.upd('recurring', { id: r.id }, { active: !r.active }); }
  if (d.recd) return BE.del('recurring', { id: d.recd });
});
async function act(a, el) {
  if (a === 'close') { S.open = null; return render(); }
  if (a === 'mclose') { S.modal = null; return render(); }
  if (a === 'new') return openNew(el.dataset.stage ? { stage: el.dataset.stage } : {});
  if (a === 'undo') { const u = S.undo; S.undo = null; $('#toast').innerHTML = ''; if (u) await u(); return; }
  if (a === 'role') { S.modal = { k: 'role' }; return render(); }
  if (a === 'readall') return BE.ups('inbox_reads', { user_id: S.me, read_at: new Date().toISOString() }, ['user_id']);
  if (a === 'nudge') { for (const t of myTasks().filter(t => t.stage === 'confirm')) await notify('nudge', t.id, [t.confirmer || people().find(p => p.role === 'leader')?.user_id], `${M(S.me).name}님이 컨펌을 기다려요 · ${t.title} (${confirmDays(t)}일째)`); return toast('컨펌자에게 알렸어요'); }
  if (a === 'copyrep' || a === 'copylink') { const txt = a === 'copyrep' ? weeklyText() : (T(S.open) || {}).title; try { await navigator.clipboard.writeText(txt); toast('복사했어요'); } catch (_) { S.modal = { k: 'text', title: '복사가 막혔어요', sub: '아래 글을 직접 선택해 복사해 주세요.', ok: '닫기', ph: '', fn: () => {} }; render(); $('#mtx').value = txt; } return; }
  if (a === 'memo') { await BE.ups('lead_notes', { id: 1, body: val('memo'), updated_at: new Date().toISOString() }, ['id']); return toast('팀장 메모를 저장했어요'); }
  if (a === 'mkrec') return makeRecurring();
  if (a === 'deltask') { const t = T(S.open); S.modal = { k: 'text', title: '업무를 지울까요?', sub: `"${t.title}"와 댓글이 모두 지워지고 되돌릴 수 없어요. 확인하려면 "지우기"라고 적어 주세요.`, ok: '지우기', ph: '지우기', fn: async x => { if (x.trim() !== '지우기') return toast('지우지 않았어요'); S.open = null; await BE.del('tasks', { id: t.id }); toast('업무를 지웠어요'); } }; return render(); }
  if (a === 'clearq') { S.q = ''; return render(); }
  if (a === 'tltoday') { S.tlStart = null; return render(); }
  if (a === 'logout') { await BE.sb.auth.signOut(); location.reload(); }
}
document.addEventListener('change', e => {
  const el = e.target, t = S.open && T(S.open);
  if (el.id === 'calMine') { S.calMine = el.checked; return render(); }
  if (t && el.closest('.drawer')) {
    const map = { dTitle: 'title', dDue: 'due', dStart: 'start_date', dPri: 'pri', dDept: 'dept', dConf: 'confirmer', dBlock: 'block' };
    if (map[el.id]) { const v = el.value.trim() || null; if (el.id === 'dTitle' && !v) return render(); const p = { [map[el.id]]: v }; patchTask(t.id, p, true); if (el.id === 'dConf' && v) notify('confirm', t.id, [v], `${M(S.me).name}님이 컨펌자로 지정했어요 · ${t.title}`); return; }
    if (el.dataset.subw !== undefined) return patchTask(t.id, { subtasks: t.subtasks.map((x, i) => i === +el.dataset.subw ? { ...x, who: el.value || null } : x) }, true);
    if (el.dataset.subd !== undefined) return patchTask(t.id, { subtasks: t.subtasks.map((x, i) => i === +el.dataset.subd ? { ...x, due: el.value || null } : x) }, true);
  }
  const row = el.closest('[data-mrow]');
  if (row && el.dataset.mf) { const f = el.dataset.mf; let v = el.value; if (f === 'annual') v = Number(v); if (f === 'name' && !v.trim()) return render(); return BE.upd('members', { user_id: row.dataset.mrow }, { [f]: v }); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { S.q = e.target.value; if (S.view !== 'work') { S.view = 'work'; S.tab = 'list'; } clearTimeout(S.qt); S.qt = setTimeout(render, 200); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (S.modal) { S.modal = null; render(); } else if (S.open) { S.open = null; render(); } } if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); $('#q')?.focus(); } if (e.key === 'Enter' && e.target.classList.contains('lrow')) e.target.click(); });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, t = S.open && T(S.open);
  S.skip = f.id; setTimeout(() => { if (S.skip === f.id) S.skip = null; }, 1500);
  switch (f.id) {
    case 'newForm': {
      const who = S.modal.who || []; if (!isLeader() && !who.includes(S.me)) return toast('내 이름이 담당자에 들어가야 해요');
      const nf = { title: val('nwT'), kind: val('nwK'), dept: val('nwD'), pri: val('nwP'), confirmer: val('nwC'), start_date: val('nwS'), due: val('nwE'), assignees: who, link: val('nwL'), request_id: S.modal.f.request_id };
      if (nf.start_date && nf.due && nf.start_date > nf.due) return toast('시작일이 마감일보다 늦어요');
      const stage = S.modal.f.stage; S.modal = null; const r = await createTask(nf);
      if (r && stage && stage !== 'todo') await BE.upd('tasks', { id: r.id }, { stage, stage_at: today() });
      if (r && nf.request_id) await BE.upd('requests', { id: nf.request_id }, { status: 'task', task_id: r.id });
      if (r && nf.request_id) { const q = D.requests.find(x => x.id === nf.request_id); if (q) notify('request', r.id, [q.created_by], `요청이 업무가 됐어요 · ${q.title}`); }
      if (r) { S.open = r.id; render(); } return;
    }
    case 'textForm': { const fn = S.modal.fn, x = val('mtx'); S.modal = null; render(); return fn && fn(x); }
    case 'subForm': return t && patchTask(t.id, { subtasks: [...(t.subtasks || []), { id: uid(), t: val('subT'), done: false, who: (t.assignees || [])[0] || null, due: t.due || null }] }, true);
    case 'linkAdd': return t && patchTask(t.id, { links: [...(t.links || []), { l: val('lL') || '링크', u: val('lU') }] }, true);
    case 'verForm': { if (!t) return; if (!isUrl(val('vU'))) return toast('시안 링크는 https:// 로 시작해야 해요');
      const v = [...(t.versions || []), { n: (t.versions || []).length + 1, u: val('vU'), note: val('vN'), by: S.me, at: new Date().toISOString(), result: null }];
      await patchTask(t.id, { versions: v, stage: 'confirm', stage_at: today() }, true);
      notify('review', t.id, [t.confirmer || people().find(p => p.role === 'leader')?.user_id], `${M(S.me).name}님이 컨펌을 요청했어요 · ${t.title} v${v.length}`); return toast('컨펌 대기로 올렸어요'); }
    case 'cmForm': { if (!t) return; const body = val('cmT'); const ment = people().filter(p => body.includes('@' + p.name)).map(p => p.user_id);
      const r = await BE.ins('comments', { task_id: t.id, author: S.me, body, mentions: ment });
      if (r) { if (ment.length) notify('mention', t.id, ment, `${M(S.me).name}님이 나를 멘션했어요 · ${t.title}: "${body.slice(0, 40)}"`); notify('comment', t.id, [...(t.assignees || []), t.confirmer].filter(x => !ment.includes(x)), `${M(S.me).name}님이 댓글을 남겼어요 · ${t.title}`); const a = $('#cmT'); if (a) a.value = ''; } return; }
    case 'reqForm': { const r = await BE.ins('requests', { title: val('rqT'), dept: val('rqD') || null, requester: val('rqP') || null, want_due: val('rqW') || null, body: val('rqB') || null, link: val('rqL') || null, status: 'new', created_by: S.me });
      if (r) { f.reset(); notify('request', null, people().filter(p => p.role === 'leader').map(p => p.user_id), `새 디자인 요청이 왔어요 · ${r.title}`); toast('요청을 접수했어요'); } return; }
    case 'lvForm': { const from = val('lvF'), to = S.lvType === 'annual' ? (val('lvT') || from) : from, rs = val('lvR'); if (!from) return; if (to < from) return toast('끝 날짜가 시작보다 빨라요');
      const r = await BE.ins('leaves', { user_id: S.me, type: S.lvType, from_date: from, to_date: to, status: isOwner() ? 'ok' : 'wait' });
      if (r) { if (rs) await BE.ups('leave_reasons', { leave_id: r.id, user_id: S.me, reason: rs }, ['leave_id']); if (!isOwner()) notify('leave', null, D.members.filter(m => m.role === 'leader').map(m => m.user_id), `${M(S.me).name}님이 휴가를 신청했어요 · ${fmt(from)} ${LT[S.lvType].n}`); toast(isOwner() ? '휴가를 등록했어요' : '휴가를 신청했어요. 승인되면 알림이 와요'); } return; }
    case 'ntForm': { const min = S.ntab === 'minutes', must = !min && $('#nM')?.checked;
      const r = await BE.ins('notices', { kind: S.ntab, title: val('nT'), body: val('nB'), must: !!must, meet_date: min ? val('nD') || null : null, attendees: min ? val('nA') || null : null, decisions: min ? val('nX') || null : null, author: S.me });
      if (r) { if (must) notify('notice', null, people().map(p => p.user_id), `${M(S.me).name}님이 필독 공지를 올렸어요 · ${r.title}`); toast('올렸어요'); } return; }
    case 'asForm': { const r = await BE.ins('assets', { cat: val('aC'), title: val('aT'), url: val('aU') || null, note: val('aN') || null, created_by: S.me }); if (r) toast('자료를 추가했어요'); return; }
    case 'setForm': { const hol = {}; val('sH').split('\n').forEach(l => { const m = l.trim().match(/^(\d{4}-\d{2}-\d{2})\s*(.*)$/); if (m) hol[m[1]] = m[2] || '휴일'; });
      const ok = await BE.upd('settings', { id: 1 }, { team_name: val('sN') || '팀', depts: val('sD').split(',').map(s => s.trim()).filter(Boolean), holidays: hol }); if (ok) toast('팀 정보를 저장했어요'); return; }
    case 'linkForm': { const r = await BE.rpc('link_member', { p_email: val('lkE'), p_name: val('lkN'), p_role: val('lkR'), p_color: COLORS[D.members.length % COLORS.length] }); if (r) { f.reset(); toast('팀원을 연결했어요'); } return; }
    case 'recForm': { const who = val('rcP'); const r = await BE.ins('recurring', { title: val('rcT'), weekday: +val('rcW'), assignees: who ? [who] : [], subtasks: val('rcS').split(',').map(s => s.trim()).filter(Boolean), pri: 'normal', lead_days: 2, active: true }); if (r) toast('반복 업무를 추가했어요'); return; }
    case 'pwForm': { const { error } = await BE.sb.auth.updateUser({ password: val('pw1') }); toast(error ? '바꾸지 못했어요: ' + error.message : '비밀번호를 바꿨어요'); if (!error) f.reset(); return; }
    case 'loginForm': return login();
    case 'resetForm': { const { error } = await BE.sb.auth.updateUser({ password: val('np1') }); if (error) return authMsg('바꾸지 못했어요: ' + error.message); history.replaceState(null, '', location.pathname); return start(); }
  }
});
/* 보드 끌어 놓기 */
document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-drag]'); if (c) { e.dataTransfer.setData('text/plain', c.dataset.drag); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const c = e.target.closest && e.target.closest('[data-col]'); if (c) { e.preventDefault(); document.querySelectorAll('.col.over').forEach(x => x !== c && x.classList.remove('over')); c.classList.add('over'); } });
document.addEventListener('dragleave', e => { const c = e.target.closest && e.target.closest('[data-col]'); if (c && !c.contains(e.relatedTarget)) c.classList.remove('over'); });
document.addEventListener('drop', e => { const c = e.target.closest && e.target.closest('[data-col]'); if (!c) return; e.preventDefault(); c.classList.remove('over'); const id = e.dataTransfer.getData('text/plain'); if (id) setStage(id, c.dataset.col); });

/* ================= 로그인 (Supabase) ================= */
function authScreen(inner) { S.phase = 'auth'; $('#app').innerHTML = `<div style="grid-column:1/-1;min-height:100vh;display:grid;place-items:center;padding:16px"><div class="panel" style="width:min(420px,100%);padding:28px"><div class="logo" style="margin-bottom:14px">공</div>${inner}<p class="note" id="authMsg" role="status" style="margin-top:12px"></p></div></div>`; }
const authMsg = m => { const e = $('#authMsg'); if (e) e.textContent = m; };
function loginScreen() { authScreen(`<h1>디자인 업무 보드</h1><p class="note">팀에서 받은 이메일과 비밀번호로 로그인해요.</p><form id="loginForm"><label class="l" for="em">이메일</label><input class="f" id="em" type="email" autocomplete="username" required><label class="l" for="pw">비밀번호</label><input class="f" id="pw" type="password" autocomplete="current-password" required><div class="mact"><button type="button" class="btn gh" id="forgot">비밀번호를 잊었어요</button><button class="btn pr">로그인</button></div></form>`);
  $('#forgot').onclick = async () => { const em = val('em'); if (!em) return authMsg('이메일을 먼저 적어 주세요'); const { error } = await BE.sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname }); authMsg(error ? '보내지 못했어요: ' + error.message : '비밀번호 재설정 메일을 보냈어요'); }; }
async function login() { const { error } = await BE.sb.auth.signInWithPassword({ email: val('em'), password: $('#pw').value }); if (error) return authMsg('로그인하지 못했어요. 이메일·비밀번호를 확인해 주세요'); start(); }
async function start() {
  const { data } = await BE.sb.auth.getSession();
  if (!data.session) return loginScreen();
  S.me = data.session.user.id; S.email = data.session.user.email;
  const r = await BE.sb.rpc('my_role'); S.role = r.data || 'none';
  if (S.role === 'none') return authScreen(`<h1>아직 팀에 연결되지 않았어요</h1><p class="note">${esc(S.email)} 계정으로 로그인했어요. 팀장에게 이 이메일로 팀원 연결을 부탁해 주세요.</p><div class="mact"><button class="btn" data-a="logout">로그아웃</button></div>`);
  await BE.loadAll(); BE.live(); S.phase = 'app'; S.view = isLeader() ? 'dash' : 'my'; render();
}

/* ================= 예시 데이터 ================= */
function makeDemo() {
  const d = n => addD(today(), n), now = Date.now(), iso = h => new Date(now - h * 36e5).toISOString();
  const fri = (() => { let x = monday(today()); return x; })();
  const mem = [['u_lux','LUX','leader','#7C5CFA'],['u_p1','김민지','member','#F59E0B'],['u_p2','박서연','member','#3E63DD'],['u_p3','이도윤','member','#12A594'],['u_p4','최하은','member','#E5485B'],['u_p5','정유진','member','#B84CC8'],['u_p6','한지우','member','#0A6FA8']]
    .map(([user_id, name, role, color]) => ({ user_id, name, role, color, annual: 15, active: true, email: user_id === 'u_lux' ? 'lux@example.com' : user_id + '@example.com' }));
  const tk = (id, title, dept, stage, pri, who, start, due, x = {}) => ({ id, title, dept, stage, pri, assignees: who, start_date: start, due, confirmer: 'u_lux', block: null, rework: 0, subtasks: [], links: [], versions: [], created_by: who[0] || 'u_lux', created_at: iso(200), stage_at: d(-2), done_at: stage === 'done' ? due : null, ...x });
  const sb = (arr, who) => arr.map(([t, done, w, du]) => ({ id: uid(), t, done, who: w || who, due: du }));
  const tasks = [
    tk('t1','1월 프로모션 배너','수학','draft','urgent',['u_p1','u_p6'],d(-7),d(-4),{ block:'수학부 문구 확정 대기 · 어제 요청함', rework:1, subtasks: sb([['PC 메인 배너 1920×400',true,'u_p1',d(-6)],['모바일 배너 750×300',true,'u_p6',d(-5)],['앱 팝업 640×860',false,'u_p6',d(-3)],['문구 반영 후 최종본 전달',false,'u_p1',d(0)]]), links:[{l:'1월프로모션_v2',u:'https://www.figma.com/'}], versions:[{n:1,u:'https://www.figma.com/',note:'PC·MO 1안',by:'u_p1',at:iso(80),result:'fix',fb:'메인 카피 크기 키워 주세요'}] }),
    tk('t2','합격예측 모의지원 만족도 조사','고교','confirm','high',['u_p3'],d(-9),d(-6),{ stage_at:d(-6), block:'컨펌자 휴가 중', versions:[{n:1,u:'https://www.figma.com/',note:'설문 화면 3종',by:'u_p3',at:iso(140),result:null}] }),
    tk('t3','학습지표 개선 공지 팝업','단추','todo','normal',['u_p4'],d(-3),d(-1)),
    tk('t4','정시 합격예측 2차 개선 디자인','입시','hold','high',['u_p5'],d(-10),d(3),{ block:'개발 일정 대기', rework:2 }),
    tk('t5','과목 정리에 따른 페이지 내 UI 수정','고교','todo','high',['u_p2'],d(-2),d(0),{ kind:'페이지 UI' }),
    tk('t6','초등 개인화 공지 팝업 이미지','단추','todo','normal',['u_p4'],null,null),
    tk('t7','여기는 우주 응답하라 시즌4','영어','draft','high',['u_p2'],d(-5),d(1),{ subtasks: sb([['키비주얼',true],['PC 상세',true],['모바일 상세',true],['배너 3종',false],['최종본 전달',false]],'u_p2') }),
    tk('t8','초등 프로필 아이콘 3종','초등','draft','normal',['u_p5','u_p6'],d(0),d(9),{ subtasks: sb([['아이콘 스케치',true],['컬러 3안',false],['최종본 전달',false]],'u_p5') }),
    tk('t9','정시 합격예측 팝업','고교','confirm','normal',['u_p4'],d(-4),d(1),{ stage_at:d(-1), versions:[{n:1,u:'https://www.figma.com/',note:'팝업 2안',by:'u_p4',at:iso(20),result:null}] }),
    tk('t10','EBSe 출석 이벤트 2차 수정','영어','fix','high',['u_p1'],d(-2),d(4),{ rework:2, subtasks: sb([['메인',true],['출석 달력',true],['보상 팝업',true],['모바일',true],['최종',false]],'u_p1'), versions:[{n:1,u:'https://www.figma.com/',note:'1차',by:'u_p1',at:iso(150),result:'fix',fb:'보상 문구 변경'},{n:2,u:'https://www.figma.com/',note:'2차',by:'u_p1',at:iso(30),result:'fix',fb:'달력 색 대비 올리기'}] }),
    tk('t11','1월 출석 이벤트 상세 페이지','수학','draft','normal',['u_p2'],d(-1),d(2)),
    tk('t12','고교포털 연말 이벤트 배너','고교','fix','normal',['u_p2'],d(0),d(7),{ rework:1 }),
    tk('t13','2027 무상교재 알림 방 이미지','입시','todo','low',['u_p2'],null,null),
    tk('t14','1월 출석 이벤트','수학','done','normal',['u_p6'],d(-8),d(-3),{ done_at:d(-2) }),
    tk('t15','고교포털 연말 이벤트','고교','done','normal',['u_p6'],d(-6),d(-1),{ done_at:d(-1) }),
    tk('t16','합격예측 만족도 결과 리포트 표지','고교','mo','normal',['u_p3'],d(-1),d(3)),
    tk('t17','영어 단어장 표지 리뉴얼','영어','done','normal',['u_p1'],d(-12),d(-9),{ done_at:d(-8), rework:1 }),
    tk('t18','수학 개념 강좌 썸네일','수학','todo','normal',[],null,d(5),{ created_by:'u_lux' }),
    tk('t19','학습지표 개선 공지 팝업 모바일','단추','draft','normal',['u_p3'],d(1),d(8))
  ];
  const leaves = [['l1','u_p4','annual',d(-12),d(-12),'ok'],['l2','u_p1','fri',d(-9),d(-9),'ok'],['l3','u_p3','annual',d(-4),d(-3),'ok'],['l4','u_p5','pm',d(2),d(2),'ok'],['l5','u_p3','annual',d(6),d(7),'ok'],['l6','u_p2','annual',d(6),d(6),'wait'],['l7','u_p1','annual',d(7),d(7),'wait'],['l8','u_p6','fri',d(6),d(6),'ok'],['l9','u_p4','am',d(9),d(9),'ok']]
    .map(([id, user_id, type, from_date, to_date, status]) => ({ id, user_id, type, from_date, to_date, status, created_at: iso(30) }));
  return {
    members: mem,
    settings: [{ id: 1, team_name: '공교육디자인팀', depts: ['고교','단추','수학','영어','초등','입시'], holidays: { '2026-12-25': '성탄절', '2027-01-01': '신정', '2027-03-01': '삼일절' } }],
    tasks, leaves,
    leave_reasons: [{ leave_id: 'l6', user_id: 'u_p2', reason: '가족 행사' }, { leave_id: 'l7', user_id: 'u_p1', reason: '개인 일정' }],
    comments: [{ id: 'c1', task_id: 't1', author: 'u_lux', body: '@김민지 수학부에서 문구 오늘 중 준다고 해요. 오면 바로 반영 부탁해요.', mentions: ['u_p1'], created_at: iso(20) }, { id: 'c2', task_id: 't1', author: 'u_p1', body: '네, 받으면 바로 최종본 올릴게요.', mentions: [], created_at: iso(19) }],
    activity: [
      { id: 'a1', kind: 'mention', task_id: 't7', actor: 'u_lux', targets: ['u_p2'], text: 'LUX님이 나를 멘션했어요 · 여기는 우주 응답하라 시즌4: "PC 시안 먼저 볼게요"', created_at: iso(.2) },
      { id: 'a2', kind: 'assign', task_id: 't12', actor: 'u_p3', targets: ['u_p2'], text: '이도윤님이 업무를 맡겼어요 · 고교포털 연말 이벤트 배너', created_at: iso(1) },
      { id: 'a3', kind: 'leave', task_id: null, actor: 'u_lux', targets: ['u_p2'], text: 'LUX님이 휴가를 승인했어요 · 지난달 연차', created_at: iso(5) },
      { id: 'a4', kind: 'stage', task_id: 't9', actor: 'u_p4', targets: ['u_lux'], text: '최하은님이 단계를 바꿨어요 · 정시 합격예측 팝업 → 컨펌 대기', created_at: iso(24) },
      { id: 'a5', kind: 'leave', task_id: null, actor: 'u_p2', targets: ['u_lux'], text: `박서연님이 휴가를 신청했어요 · ${fmt(d(6))} 연차`, created_at: iso(3) },
      { id: 'a6', kind: 'request', task_id: null, actor: 'u_p3', targets: ['u_lux'], text: '새 디자인 요청이 왔어요 · 3월 모의고사 안내 배너', created_at: iso(2) }],
    inbox_reads: [], notice_reads: [{ notice_id: 'n1', user_id: 'u_p1', read_at: iso(10) }, { notice_id: 'n1', user_id: 'u_p3', read_at: iso(9) }],
    notices: [
      { id: 'n1', kind: 'notice', title: '연말 휴무 · 업무 인수인계 안내', body: '12/31 오후부터 1/1까지 휴무예요.\n휴무 전날까지 진행 중 업무의 막힌 이유와 다음 담당자를 업무 상세에 적어 주세요.', must: true, author: 'u_lux', created_at: iso(22) },
      { id: 'n2', kind: 'notice', title: '시안 공유는 업무 상세의 "시안 버전"으로', body: '메신저로 따로 보내지 말고 업무 상세에서 시안 링크를 버전으로 올려 주세요. 컨펌자에게 자동으로 알림이 가요.', must: false, author: 'u_lux', created_at: iso(70) },
      { id: 'm1', kind: 'minutes', title: '주간 디자인 회의', meet_date: d(-3), attendees: 'LUX, 김민지, 박서연, 이도윤, 최하은, 정유진, 한지우', body: '1월 프로모션 일정과 고교부 요청 우선순위를 정리했어요.', decisions: '1월 배너 톤 통일안 정리\n고교부 팝업 템플릿 만들기', author: 'u_p3', created_at: iso(75) }],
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
async function boot() {
  if (DEMO) { BE = demoBackend(); S.me = 'u_lux'; S.role = 'owner'; S.phase = 'app'; S.view = 'dash'; render(); return; }
  if (!window.supabase) { authScreen('<h1>불러오지 못했어요</h1><p class="note">Supabase 라이브러리를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.</p>'); return; }
  BE = sbBackend();
  const setPw = () => authScreen(`<h1>비밀번호 정하기</h1><p class="note">앞으로 로그인할 때 쓸 비밀번호를 정해 주세요.</p><form id="resetForm"><label class="l" for="np1">새 비밀번호 (8자 이상)</label><input class="f" id="np1" type="password" minlength="8" autocomplete="new-password" required><div class="mact"><button class="btn pr">저장하고 들어가기</button></div></form>`);
  const fromLink = /type=(recovery|invite)/.test(location.hash);
  BE.sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') setPw(); });
  const { data } = await BE.sb.auth.getSession();
  if (fromLink && data.session) return setPw();
  start();
}
boot();
}
