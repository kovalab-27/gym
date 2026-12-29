/* Gym: карта мышц и журнал. Данные хранятся только на устройстве (localStorage).
   Рисунок мышц: react-native-body-highlighter, (c) 2022 ELABBASSI Hicham, MIT. Полный текст лицензии в anatomy.js и index.html. */
'use strict';
const APP_VERSION = '2.7.0';

/* ---------- helpers ---------- */
const MG = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const todayK = () => key(new Date());
const fmt = n => Number(n).toLocaleString('ru-RU', {maximumFractionDigits: 1});
const plural = (n, a, b, c) => { const m = Math.abs(n) % 10, h = Math.abs(n) % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const UI = {
  gym: 'M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12',
  chev: 'M6 9l6 6 6-6',
  body: 'M12 3.2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 9.5l5-1 5 1M12 8.5V15M9 21.5l3-6.5 3 6.5M7 9.5l-1.5 5M17 9.5l1.5 5',
  hist: 'M4 6.5h16v13.5H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4',
  stats: 'M5 20v-8M12 20V5M19 20v-5',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  back: 'M15 18l-6-6 6-6',
  plus: 'M12 5v14M5 12h14'
};
const ic = n => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + UI[n] + '"/></svg>';
const TABS = [['map', 'Карта', 'body', 'Карта мышц'], ['hist', 'История', 'hist', 'История'], ['stats', 'Итоги', 'stats', 'Итоги'], ['more', 'Ещё', 'more', 'Ещё']];
const chev = () => '<svg class="ic cv" viewBox="0 0 24 24" aria-hidden="true"><path d="' + UI.chev + '"/></svg>';

/* ---------- muscles and exercises (перенесено из трекера «Привычки 2027») ---------- */
const MUS = {pecs:'Большая грудная',serratus:'Передняя зубчатая',delt_front:'Передняя дельта',delt_side:'Средняя дельта',delt_rear:'Задняя дельта',traps_upper:'Верхняя трапеция',traps_mid:'Средняя и нижняя трапеция',lats:'Широчайшая',teres:'Большая круглая',infraspinatus:'Подостная',erectors:'Разгибатели спины',biceps:'Бицепс',triceps:'Трицепс',brachioradialis:'Плечелучевая',forearm_flex:'Сгибатели предплечья',forearm_ext:'Разгибатели предплечья',abs:'Прямая мышца живота',obliques:'Косые мышцы живота',glute_max:'Большая ягодичная',glute_med:'Средняя ягодичная',adductors:'Приводящие',rectus_fem:'Прямая мышца бедра',vastus_lat:'Наружная широкая бедра',vastus_med:'Внутренняя широкая бедра',biceps_fem:'Двуглавая бедра',semi:'Полусухожильная и полуперепончатая',gastro:'Икроножная',soleus:'Камбаловидная',tibialis:'Передняя большеберцовая'};
const SHORT = {pecs:'грудь',serratus:'зубчатая',delt_front:'передняя дельта',delt_side:'средняя дельта',delt_rear:'задняя дельта',traps_upper:'верх трапеции',traps_mid:'середина трапеции',lats:'широчайшая',teres:'большая круглая',infraspinatus:'подостная',erectors:'разгибатели спины',biceps:'бицепс',triceps:'трицепс',brachioradialis:'плечелучевая',forearm_flex:'сгибатели предплечья',forearm_ext:'разгибатели предплечья',abs:'пресс',obliques:'косые',glute_max:'большая ягодичная',glute_med:'средняя ягодичная',adductors:'приводящие',rectus_fem:'прямая бедра',vastus_lat:'наружная широкая',vastus_med:'внутренняя широкая',biceps_fem:'двуглавая бедра',semi:'полусухожильная',gastro:'икроножная',soleus:'камбаловидная',tibialis:'большеберцовая'};
const GROUPS = [['Грудь и плечи',['pecs','serratus','delt_front','delt_side','delt_rear']],['Спина',['traps_upper','traps_mid','lats','teres','infraspinatus','erectors']],['Руки',['biceps','triceps','brachioradialis','forearm_flex','forearm_ext']],['Корпус',['abs','obliques']],['Ноги',['glute_max','glute_med','adductors','rectus_fem','vastus_lat','vastus_med','biceps_fem','semi','gastro','soleus','tibialis']]];
/* Справочник упражнений лежит в data.js (BASE_EX), свои упражнения человека хранятся в DB.custom.
   Проценты для экрана считаются из ролей мышц (1, 0.5, 0.25). */
function pctOf(m) {
  const ks = Object.keys(m).filter(k => +m[k] > 0).sort((a, b) => m[b] - m[a]), sum = ks.reduce((a, k) => a + +m[k], 0) || 1, o = {};
  let tot = 0; ks.forEach(k => { o[k] = Math.round(m[k] / sum * 100); tot += o[k]; }); if (ks.length) o[ks[0]] += 100 - tot;
  return o;
}
const prepEx = e => Object.assign(e, {split: pctOf(e.m)});
let EXERCISES = BASE_EX.map(prepEx);
function refreshEx() { EXERCISES = BASE_EX.concat((DB.custom || []).map(c => prepEx({id:c.id, name:c.name, cat:'Свои упражнения', m:{...c.m}, bw:+c.bw || 0, custom:true}))); }
/* записи старого формата с крупными группами переводятся на отдельные мышцы */
const OLD = {chest:'pecs',shoulders:'delt_front',biceps:'biceps',triceps:'triceps',forearms:'forearm_flex',abs:'abs',obliques:'obliques',traps:'traps_upper',lats:'lats',lowerback:'erectors',glutes:'glute_max',quads:'vastus_lat',hamstrings:'biceps_fem',calves:'gastro'};
/* Свой вес по умолчанию, если в профиле не указан, кг. */
const BW_DEF = {m:75, f:60};
const bodyKg = () => +DB.profile.weight > 0 ? +DB.profile.weight : BW_DEF[DB.profile.sex === 'f' ? 'f' : 'm'];
/* Запас повторов (RIR): [ключ, подпись, сколько засчитывается подхода, множитель времени восстановления].
   Подходы с запасом 5+ засчитываются наполовину: рост мышц слабее вдали от отказа (Robinson и др., 2024).
   Отказ удлиняет восстановление примерно на сутки (Morán-Navarro и др., 2017); множители — наша оценка. */
const RIRS = [['f','До отказа',1,1.3],['12','1–2 в запасе',1,1],['34','3–4 в запасе',1,.85],['5','5+ в запасе',.5,.6]];
const rirOf = k => RIRS.find(r => r[0] === k) || RIRS[1];
/* Базовое время восстановления мышцы, часы: ноги и разгибатели спины дольше, мелкие мышцы быстрее
   (обзор Sousa и др., 2024; Pareja-Blanco и др., 2019). Точные числа — наша оценка по этим данным. */
const LOWER = new Set(['glute_max','glute_med','adductors','rectus_fem','vastus_lat','vastus_med','biceps_fem','semi','erectors']);
const BIG_UP = new Set(['pecs','lats','traps_mid','traps_upper','delt_front']);
const recBase = m => LOWER.has(m) ? 72 : BIG_UP.has(m) ? 48 : 36;
/* Чем больше рабочих подходов на мышцу за тренировку, тем дольше восстановление: 4 подхода ×1, 8 и больше ×1.4, 1 подход ×0.7. */
const volF = n => Math.min(1.4, Math.max(.7, .6 + .1 * n));
/* Рабочий диапазон подходов в неделю на мышцу для роста: от 10 (Schoenfeld и др., 2017) до примерно 20 (дальше прирост слабее, Pelland и др., 2024). */
const WK_LO = 10, WK_HI = 20;
const wkZone = n => n < 0.5 ? 'нагрузки не было' : n < 5 ? 'мало для роста' : n < WK_LO ? 'поддерживающий объём' : n <= WK_HI ? 'рабочий диапазон для роста' : 'много, следи за восстановлением';
const LV = {red:{c:'#ff453a',t:'Нагружена',d:'восстановлено меньше половины'},orange:{c:'#ff9f0a',t:'Восстанавливается',d:'больше половины'},green:{c:'#32d74b',t:'Восстановилась',d:'готова к нагрузке'},gray:{c:'#5a5f6d',t:'Давно не было',d:'больше 7 дней или не было'}};
const VOL = [[0,[52,56,67]],[.2,[90,70,30]],[.45,[255,214,10]],[.75,[255,159,10]],[1,[255,69,58]]];
const LICENSE = 'MIT License\n\nCopyright (c) 2022 ELABBASSI Hicham\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.';

const exById = id => EXERCISES.find(e => e.id === id);
const okDate = k => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && !isNaN(parse(k));

/* ---------- storage: only on this device ---------- */
const LS = 'trenirovki-v1';
function loadDB() {
  try { const raw = localStorage.getItem(LS); if (!raw) return null; const d = JSON.parse(raw); return d && Array.isArray(d.workouts) ? d : null; }
  catch (e) { return null; }
}
/* ---------- версии данных ----------
   SCHEMA — номер схемы данных. Если в новой версии меняется формат, поднимаем SCHEMA и дописываем шаг в MIGRATIONS.
   При запуске старые данные проходят все шаги по очереди, перед этим сырая копия сохраняется на телефоне.
   Импорт копий из старых версий идёт через те же шаги. Поля не удаляем, а переносим. Ключ хранилища LS не меняем никогда. */
const SCHEMA = 2;
const MIGRATIONS = {
  1: d => { /* v1 → v2: роли мышц, запас повторов, свой вес, свои упражнения */
    d.workouts = (d.workouts || []).filter(w => !w.demo).map(w => { const e = exById(w.ex); return Object.assign({}, w, {m: w.m || (e ? {...e.m} : null), rir: w.rir || '12', bw: w.bw != null ? w.bw : (e ? e.bw : 0)}); });
    d.custom = Array.isArray(d.custom) ? d.custom : [];
    d.profile = Object.assign({weight:''}, d.profile || {});
    d.ui = Object.assign({}, d.ui || {}, {seen: (d.ui && d.ui.seen) || {badges:[]}});
    return d;
  }
};
function migrate(d) {
  let v = +d.v || 1;
  while (v < SCHEMA) { const f = MIGRATIONS[v]; if (!f) break; d = f(d) || d; v++; d.v = v; }
  return d;
}
let DB = loadDB();
const FIRST = !DB;
if (DB && (+DB.v || 1) < SCHEMA) {
  try { localStorage.setItem(LS + '-backup-v' + (+DB.v || 1), JSON.stringify({savedAt:new Date().toISOString(), app:APP_VERSION, data:DB})); } catch (e) {}
  DB = migrate(DB); DB.ui = DB.ui || {}; DB.ui.migratedFrom = true;
}
if (!DB) DB = {v:SCHEMA, profile:{name:'', sex:'m', weight:''}, workouts:[], custom:[], ui:{seen:{badges:[]}}};
DB.workouts = (DB.workouts || []).filter(w => !w.demo);
DB.custom = Array.isArray(DB.custom) ? DB.custom : [];
DB.profile = Object.assign({name:'', sex:'m', weight:''}, DB.profile || {});
DB.ui = Object.assign({view:'front', mode:'rec', closed:[], hideInstall:false, seen:{badges:[]}}, DB.ui || {});
DB.ui.seen = Object.assign({badges:[]}, DB.ui.seen || {});
refreshEx();
const backups = () => Object.keys(localStorage).filter(k => k.startsWith(LS + '-backup-v')).sort();
let persistAsked = false, saveWarned = false;
function save() {
  try { localStorage.setItem(LS, JSON.stringify(DB)); }
  catch (e) { if (!saveWarned) { saveWarned = true; toast('Не удалось сохранить: память браузера заполнена или запрещена'); } return false; }
  if (!persistAsked && navigator.storage && navigator.storage.persist) { persistAsked = true; navigator.storage.persist().catch(() => {}); }
  return true;
}

/* ---------- state ---------- */
const T = {sex: DB.profile.sex === 'f' ? 'f' : 'm', view: DB.ui.view === 'back' ? 'back' : 'front', mode: DB.ui.mode === 'vol' ? 'vol' : 'rec', sub:'map', flash:[], selM:null, sheet:null, imp:null, day:null, editIds:null, lr:null, lrDirty:false, lrEx:null, histN:30};
let flashT = 0, deferredInstall = null;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

/* ---------- recovery math ---------- */
function splitOf(w) {
  const e = exById(w && w.ex); if (e) return e.split;
  const o = {}, sp = w && w.split && typeof w.split === 'object' ? w.split : {};
  for (const k in sp) { const id = MUS[k] ? k : OLD[k]; if (id && sp[k] > 0) o[id] = (o[id] || 0) + Number(sp[k]); }
  return o;
}
const wKg = w => (+w.bw > 0 ? +w.bw * (+w.bwKg > 0 ? +w.bwKg : bodyKg()) : 0) + (+w.weight > 0 ? +w.weight : 0);
const wLoad = w => Math.max(1, (+w.sets || 0) * (+w.reps || 0) * (wKg(w) || 1));
function coefOf(w) {
  if (w.m && typeof w.m === 'object') { const o = {}; for (const k in w.m) if (MUS[k] && +w.m[k] > 0) o[k] = +w.m[k]; if (Object.keys(o).length) return o; }
  const e = exById(w.ex); if (e) return {...e.m};
  const sp = splitOf(w), mx = Math.max(1, ...Object.values(sp)), o = {};
  for (const k in sp) { const r = sp[k] / mx; o[k] = r >= .75 ? 1 : r >= .35 ? .5 : .25; }
  return o;
}
/* Время записи известно, только если запись сделана в тот же день и не стоит ровно на полуночи (так помечены импортированные записи без времени). */
const realTs = w => { const c = +w.createdAt; if (!c) return null; const t = new Date(c); return key(t) === w.date && (t.getHours() || t.getMinutes() || t.getSeconds() || t.getMilliseconds()) ? c : null; };
const sessT = w => realTs(w) || parse(w.date).getTime() + 18 * 36e5;
const dayDiff = k => Math.max(0, Math.round((parse(todayK()) - parse(k)) / 864e5));
const ago = n => n === 0 ? 'сегодня' : n === 1 ? 'вчера' : n + ' ' + plural(n, 'день', 'дня', 'дней') + ' назад';
const splitTxt = (sp, me) => Object.entries(sp).filter(([k, v]) => MUS[k] && v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => (k === me ? '<em>' : '') + esc(SHORT[k]) + ' ' + v + '%' + (k === me ? '</em>' : '')).join(' · ');
const hex = a => '#' + a.map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
function volColor(f) {
  f = Math.max(0, Math.min(1, f));
  for (let i = 1; i < VOL.length; i++) { if (f <= VOL[i][0]) { const [a, ca] = VOL[i - 1], [b, cb] = VOL[i], t = (f - a) / (b - a); return hex(ca.map((x, j) => x + (cb[j] - x) * t)); } }
  return hex(VOL[VOL.length - 1][1]);
}
function mState() {
  const st = {}, td = todayK(), wk = key(add(parse(td), -6)), now = Date.now();
  for (const m in MUS) st[m] = {last:null, load:0, wk:0, hist:[], ses:{}};
  for (const w of DB.workouts) {
    if (!okDate(w.date)) continue;
    const L = wLoad(w), sp = splitOf(w), cf = coefOf(w), R = rirOf(w.rir);
    for (const m in cf) {
      const s = st[m]; if (!s) continue;
      s.hist.push(w);
      const eff = (+w.sets || 0) * cf[m] * R[2];
      if (w.date >= wk && w.date <= td) s.wk += eff;
      const part = L * (sp[m] || 0) / 100;
      if (!s.last || w.date > s.last) { s.last = w.date; s.load = 0; }
      if (w.date === s.last) s.load += part;
      if (dayDiff(w.date) <= 10) { const x = s.ses[w.date] || (s.ses[w.date] = {t:0, eff:0, r:0}); x.t = Math.max(x.t, sessT(w)); x.eff += eff; x.r = Math.max(x.r, R[3]); }
    }
  }
  const ref = Math.max(1, ...Object.values(st).map(s => s.load));
  for (const m in st) {
    const s = st[m]; let rem = 0, left = 0;
    for (const d in s.ses) { const x = s.ses[d], h = recBase(m) * volF(x.eff) * x.r, el = Math.max(0, (now - x.t) / 36e5), r = 1 - el / h; if (r > rem) { rem = r; left = h - el; } }
    delete s.ses;
    s.rem = Math.max(0, Math.min(1, rem)); s.left = Math.max(0, Math.ceil(left));
    s.days = s.last ? dayDiff(s.last) : null;
    s.lvl = s.days == null || s.days > 7 ? 'gray' : s.rem >= .5 ? 'red' : s.rem > 0 ? 'orange' : 'green';
    s.int = s.lvl === 'gray' ? 0.75 : 0.5 + 0.5 * Math.min(1, s.load / ref);
    s.wf = Math.min(1, s.wk / WK_HI);
    s.hist.sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
  }
  return st;
}

/* ---------- body map ---------- */
const anatKey = (sex, view) => (sex === 'f' ? 'f' : 'm') + (view === 'front' ? 'f' : 'b');
const viewsOf = m => ['front', 'back'].filter(v => ANAT[anatKey(T.sex, v)].p.some(p => p[0] === m));
const zoneFill = s => T.mode === 'vol' ? {f:volColor(s.wf), o:1} : {f:LV[s.lvl].c, o:s.int};
/* o: {view, fill(m) -> {f, o}, cls, title} — для экрана тренировки рисуем другим цветом и без выделения */
function bodySvg(st, o) {
  o = o || {};
  const view = o.view || T.view, k = anatKey(T.sex, view), A = ANAT[k], pre = (o.cls || 'm') + k;
  let z = '', defs = '';
  A.p.forEach(([id, d, clip], i) => {
    if (id[0] === '_') { z += '<path class="bn" d="' + d + '"/>'; return; }
    const c = o.fill ? o.fill(id) : zoneFill(st[id]); let ca = '';
    if (clip) { const [x, y, w, h] = clip.split(' '); defs += '<clipPath id="cl' + pre + i + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath>'; ca = ' clip-path="url(#cl' + pre + i + ')"'; }
    const sel = o.fill ? o.sel === id : T.selM === id;
    z += '<path class="z' + (!o.fill && T.flash.includes(id) ? ' fl' : '') + (sel ? ' sel' : '') + (c.none ? ' zn' : '') + '" data-m="' + id + '"' + ca + ' d="' + d + '" style="' + (c.none ? '' : 'fill:' + c.f + ';fill-opacity:' + c.o.toFixed(2)) + '">' + (o.mini ? '' : '<title>' + esc(MUS[id]) + '</title>') + '</path>';
  });
  if (o.mini) return '<svg viewBox="' + A.vb + '" aria-hidden="true" focusable="false"><path class="bo" d="' + A.o + '"/>' + (defs ? '<defs>' + defs + '</defs>' : '') + z + '</svg>';
  return '<svg viewBox="' + A.vb + '" role="img" aria-label="' + esc(o.title || 'Карта мышц') + ', вид ' + (view === 'front' ? 'спереди' : 'сзади') + '">' + (defs ? '<defs>' + defs + '</defs>' : '') + '<path class="bo" d="' + A.o + '"/>' + z + '</svg>';
}
/* общая карта: перед и зад рядом */
const bothSvg = st => ['front', 'back'].map(v => '<div class="bfv">' + bodySvg(st, {view: v}) + '<small>' + (v === 'front' ? 'Спереди' : 'Сзади') + '</small></div>').join('');
function legend() {
  if (T.mode === 'vol') return '<div class="vleg"><span>0</span><i style="background:linear-gradient(90deg,' + VOL.map(([p, c]) => hex(c) + ' ' + p * 100 + '%').join(',') + ')"></i><span>20+ подходов</span></div><p class="mutd" style="margin:6px 16px 0">Рабочие подходы на мышцу за 7 дней: основной мышце упражнения засчитывается целый подход, вспомогательной половина. Для роста мышц по исследованиям обычно хватает 10–20 подходов в неделю.</p>';
  return '<div class="tleg">' + Object.entries(LV).map(([k, v]) => '<div><i style="background:' + v.c + '"></i><span><b>' + v.t + '</b> · ' + v.d + '</span></div>').join('') + '</div><p class="mutd" style="margin:6px 16px 0">Цвет — оценка восстановления: ноги и спина восстанавливаются около 3 суток, грудь и широчайшие около 2, мелкие мышцы около полутора. Больше подходов удлиняет срок.</p>';
}

/* ---------- render ---------- */
const closedSet = () => new Set(DB.ui.closed || []);
const isC = id => id[0] === '!' ? !closedSet().has(id) : closedSet().has(id);
const card = (id, title, sub, body) => '<div class="card' + (isC(id) ? ' closed' : '') + '"><button class="ch" data-a="sec" data-s="' + id + '" aria-expanded="' + !isC(id) + '"><div><h2>' + title + '</h2>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>' + chev() + '</button><div class="cb">' + body + '</div></div>';
const seg = (a, cur, opts) => '<div class="tseg">' + opts.map(([v, t]) => '<button data-a="' + a + '" data-v="' + v + '" class="' + (cur === v ? 'on' : '') + '" aria-pressed="' + (cur === v) + '">' + t + '</button>').join('') + '</div>';

function render() {
  $('hSmall').textContent = 'Gym' + (DB.profile.name ? ' · Привет, ' + DB.profile.name : '');
  const tab = TABS.find(x => x[0] === T.sub) || TABS[0];
  $('hTitle').textContent = tab[3];
  $('tabs').innerHTML = TABS.map(([v, t, i]) => '<button data-a="sub" data-v="' + v + '" class="' + (T.sub === v ? 'act' : '') + '" aria-current="' + (T.sub === v ? 'page' : 'false') + '">' + ic(i) + '<span>' + t + '</span></button>').join('');
  const el = $('body');
  if (T.sub === 'hist') renderHist(el); else if (T.sub === 'stats') renderStats(el); else if (T.sub === 'more') renderMore(el); else renderMap(el);
  if (T.day) renderDay();
}

function installNote() {
  if (isStandalone() || DB.ui.hideInstall) return '';
  if (isIOS) return '<div class="note amber"><span><b>Поставь на экран «Домой».</b> В Safari нажми «Поделиться», затем «На экран „Домой“». Так приложение откроется без интернета, а записи не сотрутся сами. Записи из Safari в установленное приложение не переносятся, поэтому лучше установить сразу.</span><div class="nr"><button class="gh" data-a="hideinst">Понятно</button></div></div>';
  if (deferredInstall) return '<div class="note amber"><span><b>Установи как приложение:</b> появится иконка на экране, и оно будет работать без интернета.</span><div class="nr"><button data-a="install">Установить</button><button class="gh" data-a="hideinst">Не сейчас</button></div></div>';
  return '';
}

function renderMap(el) {
  const st = mState(), ws = DB.workouts, demoN = ws.filter(w => w.demo).length;
  const sum = {red:0, orange:0, green:0, gray:0}; for (const m in MUS) sum[st[m].lvl]++;
  const tdD = ws.some(w => w.date === todayK()) ? dayData(todayK()) : null;
  el.innerHTML = installNote() +
    (tdD ? '<button class="dcard today" data-a="day" data-d="' + tdD.date + '"><span class="dtx"><b>Сегодняшняя тренировка</b><span>' + esc(daySub(tdD)) + '</span></span><span class="go">Открыть' + chevR() + '</span></button>' : '') +
    '<div class="trow">' + seg('mode', T.mode, [['rec','Восстановление'],['vol','Нагрузка за 7 дней']]) + '</div>' +
    '<div class="bodyw" id="bodyw">' + bothSvg(st) + '</div>' + legend() +
    '<p class="mutd" style="margin:4px 16px 0">Нажми на мышцу, чтобы увидеть упражнения. Мелкие мышцы удобнее открыть из списка ниже.</p>' +
    (!ws.length ? '<div class="empty"><b>Пока нет ни одной тренировки.</b><span class="mutd" style="margin:0">Запиши первую, и мышцы на карте окрасятся.</span><div class="acts"><button class="btn" data-a="pick">Записать</button></div></div>' : '') +
    '<div class="sumrow">' + ['red','orange','green','gray'].map(l => '<div><i style="background:' + LV[l].c + '"></i><b>' + sum[l] + '</b><span>' + LV[l].t.toLowerCase() + '</span></div>').join('') + '</div>' +
    GROUPS.map(([g, ms], gi) => card('tg' + gi, g, ms.filter(m => st[m].lvl === 'red').length + ' только что нагружены из ' + ms.length, '<div class="mchips">' + ms.map(m => { const s = st[m], c = zoneFill(s); return '<button class="mchip" data-a="mus" data-m="' + m + '"><i style="background:' + c.f + '"></i><b>' + MUS[m] + '</b><small>' + (T.mode === 'vol' ? fmt(Math.round(s.wk * 2) / 2) + ' п.' : (s.last ? (s.left > 0 ? 'ещё ~' + s.left + ' ч' : ago(s.days)) : 'не было')) + '</small></button>'; }).join('') + '</div>')).join('') +
    '<p class="foot">Рисунок мышц основан на открытом наборе react-native-body-highlighter (MIT).</p>';
}

/* ---------- тренировка одного дня: нагрузка на мышцы ---------- */
const DAY_HI = 8; /* столько рабочих подходов на мышцу за тренировку — самый яркий цвет */
function dayData(date) {
  const ws = DB.workouts.filter(w => w.date === date).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  const eff = {}, by = {};
  let sets = 0, vol = 0;
  for (const w of ws) {
    const cf = coefOf(w), R = rirOf(w.rir);
    sets += +w.sets || 0;
    if (+w.weight > 0 || +w.bw > 0) vol += (+w.sets || 0) * (+w.reps || 0) * (wKg(w) || 0);
    for (const m in cf) { if (!MUS[m]) continue; const e = (+w.sets || 0) * cf[m] * R[2]; if (e <= 0) continue; eff[m] = (eff[m] || 0) + e; (by[m] || (by[m] = [])).push(w); }
  }
  const exs = []; for (const w of ws) { let g = exs.find(x => x.ex === w.ex && x.name === w.name); if (!g) exs.push(g = {ex: w.ex, name: w.name || (exById(w.ex) || {}).name || 'Упражнение', ws: []}); g.ws.push(w); }
  return {date, ws, eff, by, sets, vol: Math.round(vol), exs};
}
const dayFill = D => m => { const e = D.eff[m] || 0; return e > 0 ? {f: '#ff5b2e', o: .28 + .72 * Math.min(1, e / DAY_HI)} : {none: true}; };
const dayTitle = k => { const d = parse(k), n = dayDiff(k); return d.getDate() + ' ' + MG[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') + (n <= 1 ? ', ' + ago(n) : ', ' + DOW[d.getDay()]); };
const DOW = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const daySub = D => D.exs.length + ' ' + plural(D.exs.length, 'упражнение', 'упражнения', 'упражнений') + ' · ' + D.sets + ' ' + plural(D.sets, 'подход', 'подхода', 'подходов') + (D.vol ? ' · ' + fmt(D.vol) + ' кг' : '');
const topMus = (D, n) => Object.entries(D.eff).sort((a, b) => b[1] - a[1]).slice(0, n).map(([m]) => SHORT[m] || MUS[m]);
function renderHist(el) {
  const days = [...new Set(DB.workouts.filter(w => okDate(w.date)).map(w => w.date))].sort().reverse();
  if (!days.length) { el.innerHTML = '<div class="empty"><b>История пока пустая.</b><span class="mutd" style="margin:0">Каждая записанная тренировка появится здесь отдельной карточкой с человечком.</span><button class="btn" data-a="pick">Записать тренировку</button></div>'; return; }
  let html = '', month = '';
  for (const k of days.slice(0, T.histN)) {
    const d = parse(k), mk = d.getFullYear() + '-' + d.getMonth();
    if (mk !== month) { month = mk; html += '<div class="hday">' + MN[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') + '</div>'; }
    const D = dayData(k), f = dayFill(D);
    html += '<button class="dcard" data-a="day" data-d="' + k + '"><span class="dmini">' + bodySvg(null, {view: 'front', fill: f, cls: 'h' + k.replace(/-/g, ''), mini: true}) + bodySvg(null, {view: 'back', fill: f, cls: 'h' + k.replace(/-/g, ''), mini: true}) + '</span>' +
      '<span class="dtx"><b>' + esc(dayTitle(k)) + '</b><span>' + esc(daySub(D)) + '</span><small>' + esc(D.exs.slice(0, 3).map(x => x.name).join(', ') + (D.exs.length > 3 ? ' и ещё ' + (D.exs.length - 3) : '')) + '</small>' +
      '<span class="dtags">' + topMus(D, 3).map(t => '<i>' + esc(t) + '</i>').join('') + '</span></span>' + chevR() + '</button>';
  }
  if (days.length > T.histN) html += '<div class="p16"><button class="btn gh" style="width:100%" data-a="histmore">Показать ещё</button></div>';
  el.innerHTML = html + '<div style="height:12px"></div>';
}
const MN = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const chevR = () => '<svg class="ic go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const setTxt = w => (+w.bw > 0 ? 'свой вес' + (+w.weight > 0 ? ' + ' + fmt(w.weight) + ' кг' : '') : +w.weight > 0 ? fmt(w.weight) + ' кг' : 'без веса') + ' × ' + w.reps + (+w.sets > 1 ? ' × ' + w.sets + ' ' + plural(+w.sets, 'подход', 'подхода', 'подходов') : '');

/* ---------- экран тренировки: выезжает справа ---------- */
function openDay(k) {
  if (!okDate(k)) return;
  const was = T.day; T.day = k; T.daySel = null;
  renderDay();
  if (!was) { try { history.pushState({day: 1}, ''); } catch (e) {} }
}
function renderDay() {
  const el = $('push'); if (!T.day) { el.hidden = true; el.innerHTML = ''; document.body.classList.remove('pushed'); return; }
  const D = dayData(T.day);
  if (!D.ws.length) { closeDay(); return; }
  const f = dayFill(D), sel = T.daySel, y = el.hidden ? 0 : el.scrollTop;
  const fig = v => '<div class="dfv"><div class="dfig" data-v="' + v + '">' + bodySvg(null, {view: v, fill: f, sel, cls: 'd', title: 'Нагрузка тренировки'}) + '</div><small>' + (v === 'front' ? 'Спереди' : 'Сзади') + '</small></div>';
  const mus = Object.entries(D.eff).sort((a, b) => b[1] - a[1]);
  el.innerHTML = '<header class="hd"><button class="back" data-a="dayback">' + ic('back') + 'История</button><div class="hr"><div><small>Тренировка</small><h1>' + esc(dayTitle(T.day)) + '</h1></div></div></header>' +
    '<div class="dfigs">' + fig('front') + fig('back') + '</div>' +
    '<div class="vleg"><span>1 подход</span><i style="background:linear-gradient(90deg,rgba(255,91,46,.28),#ff5b2e)"></i><span>' + DAY_HI + '+ на мышцу</span></div>' +
    '<p class="mutd" style="margin:6px 16px 0">Здесь только эта тренировка. Нажми на мышцу, чтобы увидеть, какие упражнения её нагрузили. Общее восстановление на вкладке «Карта».</p>' +
    '<div class="dstat"><div><b>' + D.exs.length + '</b><small>' + plural(D.exs.length, 'упражнение', 'упражнения', 'упражнений') + '</small></div><div><b>' + D.sets + '</b><small>' + plural(D.sets, 'подход', 'подхода', 'подходов') + '</small></div><div><b>' + (D.vol ? fmt(D.vol) : '—') + '</b><small>тоннаж, кг</small></div></div>' +
    '<div class="grp"><div class="gt">Упражнения</div>' + D.exs.map(g => { let k = 0; return '<div class="dex"><div class="dexh"><b>' + esc(g.name) + (g.ws.find(w => w.scheme) ? ' <i class="sch">' + esc(schemeOf(g.ws.find(w => w.scheme).scheme)[1]) + '</i>' : '') + '</b><button class="xs" data-a="gedit" data-ids="' + esc(g.ws.map(w => w.id).join(',')) + '">Изменить</button></div>' + g.ws.map(w => { const a = k + 1; k += Math.max(1, +w.sets || 1); return '<div class="dset"><i>' + (a === k ? a : a + '–' + k) + '</i><span>' + esc(setTxt(w)) + '</span><button class="vx" data-a="wdel" data-id="' + esc(w.id) + '" aria-label="Удалить">×</button></div>'; }).join('') + '</div>'; }).join('') + '</div>' +
    '<div class="grp"><div class="gt">Мышцы в этой тренировке</div>' + mus.map(([m, e]) => '<button class="mrow" data-a="daymus" data-m="' + m + '"><span class="mn">' + esc(MUS[m]) + '</span><span class="pb"><i style="width:' + Math.round(Math.min(1, e / DAY_HI) * 100) + '%"></i></span><b>' + fmt(Math.round(e * 2) / 2) + ' п.</b></button>').join('') + '</div>' +
    '<div class="p16"><button class="btn gh" style="width:100%" data-a="dayadd">+ Добавить упражнение в этот день</button></div><div style="height:24px"></div>';
  el.hidden = false; document.body.classList.add('pushed');
  if (y) el.scrollTop = y;
}
function closeDay() {
  if (!T.day) return;
  T.day = null; T.daySel = null; renderDay();
  if (history.state && history.state.day) history.back();
}
function openDayMuscle(m) {
  if (!T.day || !MUS[m]) return;
  const D = dayData(T.day), ws = D.by[m] || [];
  T.daySel = m; renderDay();
  openSheet('<h3>' + esc(MUS[m]) + '</h3>' +
    (ws.length ? '<p class="mutd" style="margin:0">В этой тренировке: ' + fmt(Math.round((D.eff[m] || 0) * 2) / 2) + ' ' + plural(Math.round(D.eff[m] || 0), 'рабочий подход', 'рабочих подхода', 'рабочих подходов') + ' на эту мышцу.</p>' + ws.map(w => wCard(w, m)).join('')
      : '<p class="mutd" style="margin:0">В этой тренировке эта мышца не работала.</p>') +
    '<button class="btn gh" data-a="close">Закрыть</button>', 'dmus');
}
const wCard = (w, me) => { const sp = splitOf(w); return '<div class="wk"><div class="t"><b>' + esc(w.name || (exById(w.ex) || {}).name || 'Упражнение') + '</b><button class="xs" data-a="wdel" data-id="' + esc(w.id) + '">Удалить</button></div><span class="mutd" style="margin:0">' + esc(w.sets) + ' × ' + esc(w.reps) + (+w.bw > 0 ? ' · свой вес' + (+w.weight > 0 ? ' + ' + esc(fmt(w.weight)) + ' кг' : '') : +w.weight > 0 ? ' × ' + esc(fmt(w.weight)) + ' кг' : '') + '</span><div class="tags">' + Object.entries(sp).filter(([k]) => SHORT[k]).sort((a, b) => b[1] - a[1]).map(([k, v]) => '<span class="' + (k === me ? 'me' : '') + '">' + esc(SHORT[k]) + ' ' + v + '%</span>').join('') + '</div></div>'; };

function renderMore(el) {
  const own = DB.workouts.filter(w => !w.demo).length, demo = DB.workouts.length - own;
  let inst;
  if (isStandalone()) inst = '<p style="margin:0">Приложение уже установлено и работает без интернета.</p>';
  else if (isIOS) inst = '<ol class="steps"><li>Открой эту страницу в <b>Safari</b>.</li><li>Нажми <b>«Поделиться»</b> (квадрат со стрелкой вверх).</li><li>Выбери <b>«На экран „Домой“»</b> и нажми «Добавить».</li></ol><p class="mutd" style="margin:0">Записи из Safari в установленное приложение не переносятся. Если уже что-то записал, сохрани копию ниже и загрузи её в установленном приложении.</p>';
  else inst = (deferredInstall ? '<button class="btn" data-a="install">Установить приложение</button>' : '') + '<ol class="steps"><li>Открой эту страницу в <b>Chrome</b>.</li><li>Нажми меню <b>⋮</b> справа вверху.</li><li>Выбери <b>«Установить приложение»</b> или <b>«Добавить на главный экран»</b>.</li></ol>';
  el.innerHTML =
    '<div class="card"><div class="chh"><h2>Профиль</h2><small>Каждый пользуется на своём телефоне, записи у всех свои.</small></div><div class="cb sh">' +
      '<label class="f">Имя (по желанию)<input type="text" id="pName" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="Как тебя зовут" value="' + esc(DB.profile.name) + '"></label>' +
      '<div class="f">Фигура на карте' + seg('sex', T.sex, [['m','Мужчина'],['f','Женщина']]) + '</div>' +
      '<label class="f">Свой вес, кг (для подтягиваний, отжиманий и других упражнений с собственным весом)<input type="number" inputmode="decimal" id="pWeight" min="25" max="250" step="0.5" placeholder="' + BW_DEF[T.sex] + '" value="' + esc(DB.profile.weight || '') + '"></label></div></div>' +
    customCard() +
    '<div class="card"><div class="chh"><h2>Установка на телефон</h2></div><div class="cb sh">' + inst + '</div></div>' +
    '<div class="card"><div class="chh"><h2>Данные</h2><small>' + own + ' ' + plural(own, 'запись', 'записи', 'записей') + '</small></div><div class="cb sh">' +
      '<p class="mutd" style="margin:0">Записи хранятся только в памяти этого телефона и никуда не отправляются. Время от времени сохраняй копию: если удалить приложение или очистить данные браузера, записи пропадут. Копией же можно перенести записи на другой телефон.</p>' +
      '<div class="acts"><button class="btn" data-a="export">Сохранить копию</button><button class="btn gh" data-a="importfile">Загрузить копию</button></div>' +
      '<div class="acts"><button class="btn gh" data-a="copy">Скопировать как текст</button><button class="btn gh" data-a="paste">Вставить из текста</button></div>' +
      (backups().length ? '<p class="mutd" style="margin:0">Перед последним обновлением формата данных приложение сохранило резервную копию на этом телефоне.</p><div class="acts"><button class="btn gh" data-a="bkexport">Сохранить резервную копию в файл</button></div>' : '') +
      '<div class="acts"><button class="btn warn" data-a="wipe">Удалить все записи</button></div></div></div>' +
    '<div class="card"><div class="chh"><h2>О приложении</h2><small>Версия ' + APP_VERSION + '</small></div><div class="cb sh">' +
      '<p class="mutd" style="margin:0">Как считается: у каждого упражнения есть основные мышцы (целый подход), вспомогательные (половина подхода) и стабилизаторы (четверть). Это подход из исследований о подсчёте объёма. Восстановление — оценка по обзорам: ноги и спина около 72 часов, грудь и широчайшие около 48, мелкие мышцы около 36; много подходов удлиняет срок. Рекорды считаются по формуле Эпли. Источники в файле SOURCES.md на странице приложения.</p>' +
      '<div class="acts"><button class="btn gh" data-a="whatsnew">Что нового в версии ' + APP_VERSION + '</button></div>' +
      '<details><summary>Лицензия рисунка мышц (MIT)</summary><pre>' + esc('Рисунок мышц основан на react-native-body-highlighter.\n\n' + LICENSE) + '</pre></details></div></div>';
}

/* ---------- sheets ---------- */
function openSheet(html, type) {
  const was = T.sheet; T.sheet = type;
  $('pn').innerHTML = '<div class="grab" id="grab"><i></i></div><div class="sh">' + html + '</div>';
  $('sheet').classList.add('open'); $('sheet').setAttribute('aria-hidden', 'false'); $('pn').scrollTop = 0;
  if (!was) { try { history.pushState({sheet:1}, ''); } catch (e) {} }
}
function hideSheet() {
  if (!T.sheet) return;
  T.sheet = null; T.imp = null; T.editIds = null; T.lr = null; T.lrDirty = false; T.ls = ''; T.lsp = null;
  $('sheet').classList.remove('open'); $('sheet').setAttribute('aria-hidden', 'true');
  if (T.day && T.daySel) { T.daySel = null; renderDay(); }
  if (T.selM) { T.selM = null; const bw = $('bodyw'); if (bw) bw.innerHTML = bothSvg(mState()); }
}
function closeSheet() {
  if (!T.sheet) return;
  hideSheet();
  if (history.state && history.state.sheet) history.back();
}
window.addEventListener('popstate', () => { if (T.sheet) hideSheet(); else if (T.day) { T.day = null; T.daySel = null; renderDay(); } });

function openMuscle(m) {
  if (!MUS[m]) return;
  T.selM = m;
  const st = mState(), s = st[m], L = LV[s.lvl], c = zoneFill(s);
  let exs = EXERCISES.filter(e => e.m[m] >= .5); if (!exs.length) exs = EXERCISES.filter(e => e.m[m] > 0);
  exs = exs.sort((a, b) => b.m[m] - a.m[m] || b.split[m] - a.split[m]).slice(0, 10);
  const ld = s.last ? parse(s.last) : null, vs = viewsOf(m);
  const bw = $('bodyw'); if (bw) bw.innerHTML = bothSvg(st);
  openSheet('<div class="shh"><span class="d" style="background:' + c.f + '">' + ic('gym') + '</span><div><h3>' + MUS[m] + '</h3><span class="stb" style="--c:' + L.c + '">' + L.t + '</span></div></div>' +
    '<div class="stats"><div><b>' + (ld ? ago(s.days) : '—') + '</b><small>последняя нагрузка</small></div><div><b>' + fmt(Math.round(s.load)) + '</b><small>объём в тот день</small></div><div><b>' + fmt(Math.round(s.wk * 2) / 2) + '</b><small>подходов за 7 дней</small></div></div>' +
    '<p class="mutd" style="margin:0">' + (ld ? 'Последний раз: ' + ld.getDate() + ' ' + MG[ld.getMonth()] + '. ' + (s.left > 0 ? 'По оценке восстановится примерно через ' + s.left + ' ' + plural(s.left, 'час', 'часа', 'часов') + '. ' : 'По оценке уже восстановилась. ') : 'Нагрузки на эту мышцу пока не было. ') + 'За неделю: ' + wkZone(s.wk) + '. ' + (vs.length ? 'На карте видна ' + (vs.length === 2 ? 'спереди и сзади' : vs[0] === 'front' ? 'спереди' : 'сзади') + '.' : 'На этом рисунке её не видно, она только в списке.') + '</p>' +
    '<div><div class="mutd" style="margin:0 0 6px;font-weight:700">Упражнения</div><div class="exl">' + (exs.length ? exs.map(e => '<div class="ex"><b>' + esc(e.name) + '</b><span class="sp">' + splitTxt(e.split, m) + '</span><button data-a="log" data-ex="' + e.id + '">Записать</button></div>').join('') : '<p class="mutd">В справочнике пока нет упражнений на эту мышцу.</p>') + '</div></div>' +
    (s.hist.length ? '<div><div class="mutd" style="margin:0 0 6px;font-weight:700">Последние тренировки</div>' + s.hist.slice(0, 5).map(w => { const d = parse(w.date); return '<div class="hday" style="padding:6px 2px 4px">' + d.getDate() + ' ' + MG[d.getMonth()] + '</div>' + wCard(w, m); }).join('') + '</div>' : ''), 'mus');
}
function openPicker(qs) {
  openExChooser({title: 'Записать тренировку', q: qs || '', back: 'Закрыть', own: true,
    top: '<div class="acts"><button class="btn" data-a="voice">' + (window.VMIC || '') + 'Надиктовать</button><button class="btn gh" data-a="cnew">+ Своё упражнение</button></div>',
    onPick: id => openLog(id), onBack: () => closeSheet()});
}
const pkRow = e => '<button class="pk" data-a="log" data-ex="' + e.id + '"><b>' + esc(e.name) + '</b><span>' + splitTxt(e.split, null) + '</span></button>';
const pkRows = (list, q) => {
  if (!list.length) return '<p class="mutd">Ничего не нашлось. Можно добавить своё упражнение.</p>';
  if (q) return list.map(pkRow).join('');
  const cats = [...new Set(list.map(e => e.cat))];
  return cats.map(c => '<div class="mutd" style="margin:8px 2px 0;font-weight:800">' + esc(c) + '</div>' + list.filter(e => e.cat === c).map(pkRow).join('')).join('');
};
/* Запись упражнения: каждый подход — своя строка «вес × повторы» (2.7.0).
   В базе одинаковые подходы подряд хранятся одной записью с полем sets, разные — отдельными записями одной даты, как и раньше,
   поэтому старые записи, итоги, рекорды и карта мышц работают без переделки данных. */
const expand = ws => { const out = []; for (const w of ws) for (let i = 0; i < Math.max(1, Math.min(20, +w.sets || 1)); i++) out.push({w: +w.weight > 0 ? +w.weight : 0, r: +w.reps || ''}); return out; };
function lastRows(exId) {
  const ws = DB.workouts.filter(w => w.ex === exId && okDate(w.date)); if (!ws.length) return null;
  const d = ws.reduce((m, w) => w.date > m ? w.date : m, ''), day = ws.filter(w => w.date === d).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  return expand(day).slice(0, 12);
}
/* Схемы нагрузки (2.7.0): метка на упражнении и быстрое заполнение подходов. Необязательны, по умолчанию обычные подходы. */
const SCHEMES = [
  ['', 'Обычные', 'Одинаковые или любые подходы, как запишешь.'],
  ['prog', 'Прогрессивная', 'Вес растёт от подхода к подходу, повторы те же.'],
  ['pyr', 'Пирамида', 'Вес растёт, повторы падают, потом обратно вниз.'],
  ['rpyr', 'Обратная пирамида', 'Сначала самый тяжёлый подход, дальше вес падает, повторы растут.'],
  ['top', 'Топ-сет и бэк-офф', 'Один тяжёлый подход, потом подходы полегче.'],
  ['drop', 'Дроп-сет', 'Подходы подряд без отдыха, каждый раз вес ниже.']
];
const schemeOf = k => SCHEMES.find(x => x[0] === k) || SCHEMES[0];
const r25 = v => Math.max(0, Math.round(v * 2) / 2);
/* p: {w, st, n, r, rs} — вес, шаг веса, подходов, повторы, шаг повторов */
function fillScheme(k, p) {
  const n = Math.max(1, Math.min(12, Math.round(p.n) || 1)), out = [], R = v => Math.max(1, Math.round(v));
  if (k === 'prog') for (let i = 0; i < n; i++) out.push({w: r25(p.w + i * p.st), r: R(p.r)});
  else if (k === 'pyr') { const up = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const j = i < up ? i : n - 1 - i; out.push({w: r25(p.w + j * p.st), r: R(p.r - j * p.rs)}); } }
  else if (k === 'rpyr') for (let i = 0; i < n; i++) out.push({w: r25(p.w - i * p.st), r: R(p.r + i * p.rs)});
  else if (k === 'top') { out.push({w: r25(p.w), r: R(p.r)}); for (let i = 1; i < n; i++) out.push({w: r25(p.w - p.st), r: R(p.r + p.rs)}); }
  else if (k === 'drop') for (let i = 0; i < n; i++) out.push({w: r25(p.w - i * p.st), r: R(p.r)});
  else for (let i = 0; i < n; i++) out.push({w: r25(p.w), r: R(p.r)});
  return out;
}
function schemeDefaults(k) {
  const rows = T.lr || [], ws = rows.map(x => numv(x.w) || 0), r0 = Math.round(numv((rows[0] || {}).r)) || 8;
  const hi = Math.max(0, ...ws), lo = ws.length ? Math.min(...ws) : 0, st = hi >= 60 ? 10 : hi >= 20 ? 5 : 2.5;
  const n = Math.max(k === 'drop' ? 3 : 4, rows.length);
  if (k === 'prog' || k === 'pyr') return {w: lo || 20, st, n, r: r0, rs: k === 'pyr' ? 2 : 0};
  if (k === 'top') return {w: hi || 60, st, n, r: Math.min(r0, 5), rs: 2};
  return {w: hi || 40, st, n, r: r0, rs: k === 'rpyr' ? 2 : 0};
}
function schemeHtml() {
  const k = T.ls || '', sc = schemeOf(k);
  let h = '<div class="f">Схема нагрузки<div class="schips" data-noswipe>' + SCHEMES.map(([v, t]) => '<button class="' + (v === k ? 'on' : '') + '" data-a="lscheme" data-v="' + v + '" aria-pressed="' + (v === k) + '">' + t + '</button>').join('') + '</div></div><p class="mutd" style="margin:0">' + esc(sc[2]) + (k ? ' Схема не обязательна: это метка для истории, подходы можно поправить вручную.' : '') + '</p>';
  if (k) {
    const p = T.lsp || (T.lsp = schemeDefaults(k)), heavy = k === 'rpyr' || k === 'top' || k === 'drop';
    const fld = (id, label, v, mode) => '<label><span>' + label + '</span><input type="number" inputmode="' + mode + '" id="' + id + '" value="' + esc(v) + '"></label>';
    h += '<div class="sfill">' + fld('lsW', heavy ? 'Самый тяжёлый, кг' : 'Начальный вес, кг', p.w, 'decimal') + fld('lsSt', k === 'top' ? 'Бэк-офф легче на, кг' : 'Шаг веса, кг', p.st, 'decimal') + fld('lsN', 'Подходов', p.n, 'numeric') + fld('lsR', k === 'top' ? 'Повторы в топ-сете' : heavy && k === 'rpyr' ? 'Повторы в первом' : 'Повторы', p.r, 'numeric') +
      (k === 'pyr' || k === 'rpyr' || k === 'top' ? fld('lsRs', k === 'top' ? 'В бэк-оффе повторов больше на' : k === 'pyr' ? 'Повторов меньше на шаг' : 'Повторов больше на шаг', p.rs, 'numeric') : '') +
      '<button class="btn" data-a="lsfill">Заполнить подходы</button></div>';
  }
  return h;
}
/* editIds: записи одного упражнения за один день, которые правим вместе */
function openLog(exId, editIds) {
  if (editIds) { T.editIds = [].concat(editIds); T.lr = null; }
  const ed = (T.editIds || []).map(id => DB.workouts.find(w => w.id === id)).filter(Boolean).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  const e = exById(exId) || EXERCISES[0];
  if (!T.lr || (!T.lrDirty && T.lrEx !== e.id && !ed.length)) { T.lr = ed.length ? expand(ed) : lastRows(e.id) || [{w: 0, r: 8}, {w: 0, r: 8}, {w: 0, r: 8}]; T.lrDirty = false; T.ls = ed.length ? (schemeOf(ed[0].scheme)[0]) : ''; T.lsp = null; }
  T.lrEx = e.id;
  const tech = techOf(e.id), best = typeof bestOf === 'function' ? bestOf(e.id) : null;
  const dDef = ed.length ? ed[0].date : T.logDate && okDate(T.logDate) ? T.logDate : todayK();
  openSheet('<h3>' + (ed.length ? 'Изменить подходы' : 'Запись тренировки') + '</h3><div class="f">Упражнение<button class="vexb" data-a="wexpick"><span>' + esc(e.name) + '</span>' + chev() + '</button><input type="hidden" id="wEx" value="' + e.id + '"></div>' +
    (tech ? '<details class="tech"><summary>Техника и частые ошибки</summary><ol class="steps">' + tech.s.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol><p class="mutd" style="margin:6px 0 0"><b>Ошибки:</b> ' + tech.e.map(esc).join('; ') + '.</p></details>' : '') +
    '<div class="lbox"><div class="lrow lhd"><span></span><span>' + (e.bw ? 'Доп. вес, кг' : 'Вес, кг') + '</span><span></span><span>Повторы</span><span></span></div><div id="wRows"></div>' +
    '<div class="lacts"><button class="btn gh" data-a="laddset">+ подход</button></div>' +
    '<p class="mutd" style="margin:0">' + (ed.length ? 'Здесь все подходы этого упражнения за день.' : lastRows(e.id) ? 'Подставил подходы с прошлой тренировки.' : '') + ' Новый подход копирует предыдущий, поменяй в нём только то, что изменилось.</p></div>' +
    '<div id="wScheme" class="sh">' + schemeHtml() + '</div>' +
    '<label class="f">Дата<input type="date" id="wDate" value="' + dDef + '" max="' + todayK() + '"></label>' +
    '<div><div class="mutd" style="margin:0 0 6px;font-weight:700">Куда пойдёт нагрузка</div><div id="wPrev"></div></div>' +
    '<p class="mutd" style="margin:0">' + (e.bw ? 'Упражнение с собственным весом: в объём идёт ' + Math.round(e.bw * 100) + '% твоего веса (' + fmt(bodyKg()) + ' кг, меняется в «Ещё → Профиль») плюс доп. вес.' : '') + (best ? ' Твой рекорд: ' + fmt(best.w) + ' кг × ' + best.r + ', расчётный максимум ' + fmt(best.e) + ' кг.' : '') + '</p>' +
    '<div class="acts"><button class="btn gh" data-a="close">Отмена</button><button class="btn" data-a="wsave">Сохранить</button></div>', 'log');
  drawRows(); logPreview();
}
function drawRows(focus) {
  const el = $('wRows'); if (!el) return;
  const n = T.lr.length;
  el.innerHTML = T.lr.map((x, i) => '<div class="lrow"><b>' + (i + 1) + '</b><input type="number" inputmode="decimal" step="0.5" min="0" data-li="' + i + '" data-lf="w" value="' + esc(x.w) + '" aria-label="Подход ' + (i + 1) + ', вес"><span>×</span><input type="number" inputmode="numeric" min="1" data-li="' + i + '" data-lf="r" value="' + esc(x.r) + '" aria-label="Подход ' + (i + 1) + ', повторы"><button class="vx" data-a="ldelset" data-i="' + i + '" aria-label="Убрать подход ' + (i + 1) + '"' + (n < 2 ? ' disabled' : '') + '>×</button></div>').join('');
  if (focus != null) { const f = el.querySelector('[data-li="' + focus + '"][data-lf="w"]'); if (f) f.focus(); }
}
const numv = v => Number(String(v ?? '').replace(',', '.'));
const num = id => numv(($(id) || {}).value) || 0;
/* Запас повторов в записи больше не спрашиваем (2.3.0): новые записи получают обычное «1–2 в запасе», старые записи сохраняют своё значение и учитываются в расчёте. */
const curRir = () => '12';
function logPreview() {
  const p = $('wPrev'); if (!p || !T.lr) return;
  const e = exById($('wEx').value); if (!e) return;
  const n = T.lr.length, bwk = e.bw ? e.bw * bodyKg() : 0, R = rirOf(curRir());
  const L = T.lr.reduce((t, x) => t + (Math.round(numv(x.r)) || 0) * ((bwk + (numv(x.w) || 0)) || 1), 0);
  p.innerHTML = Object.entries(e.split).sort((a, b) => b[1] - a[1]).map(([k, v]) => '<div class="pv"><span>' + esc(MUS[k]) + '</span><span class="pb"><i style="width:' + v + '%"></i></span><b>' + fmt(Math.round(n * e.m[k] * R[2] * 2) / 2) + ' п.</b></div>').join('') +
    '<p class="mutd" style="margin:6px 0 0">Справа — сколько рабочих подходов засчитается мышце. Подходов: ' + n + ', объём: ' + fmt(Math.round(L)) + ' кг·повт.</p>';
}
/* одинаковые подходы подряд — одна запись с числом подходов */
function packRows(rows) {
  const out = [];
  for (const x of rows) { const p = out[out.length - 1]; if (p && p.w === x.w && p.r === x.r) p.s++; else out.push({w: x.w, r: x.r, s: 1}); }
  return out;
}
function saveWorkout() {
  const e = exById($('wEx').value); if (!e || !T.lr) return;
  const rows = [];
  for (const x of T.lr) {
    const r = Math.round(numv(x.r)), w = Math.max(0, Math.round((numv(x.w) || 0) * 100) / 100);
    if (!(r >= 1) || r > 300) { toast('В каждом подходе нужны повторения: от 1 до 300'); return; }
    if (!(w <= 1000)) { toast('Проверь вес: слишком большой'); return; }
    rows.push({w, r});
  }
  if (!rows.length) { toast('Добавь хотя бы один подход'); return; }
  let date = $('wDate').value;
  if (!okDate(date) || date > todayK()) date = todayK();
  const old = (T.editIds || []).map(id => DB.workouts.find(w => w.id === id)).filter(Boolean).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  const t0 = old.length ? (old[0].createdAt || Date.now()) : Date.now();
  const bwKg = e.bw ? (old.length && old[0].ex === e.id && old[0].bwKg ? old[0].bwKg : bodyKg()) : 0;
  const sch = schemeOf(T.ls)[0];
  const news = packRows(rows).map((x, i) => Object.assign({id:'w' + uid() + i, date, ex:e.id, name:e.name, sets:x.s, reps:x.r, weight:x.w, split:{...e.split}, m:{...e.m}, rir: old.length ? (old[0].rir || curRir()) : curRir(), bw:e.bw || 0, bwKg, createdAt:t0 + i}, sch ? {scheme: sch} : {}));
  const oldIds = new Set(old.map(w => w.id));
  const keep = DB.workouts.filter(w => !oldIds.has(w.id));
  let pr = null, prW = null;
  if (!old.length) for (const w of news) { const x = prCheck(w); if (x && (!pr || x.e > pr.e)) { pr = x; prW = w; } }
  DB.workouts = keep.concat(news); save();
  T.editIds = null; T.lr = null; T.ls = ''; T.lsp = null;
  hideSheet(); if (history.state && history.state.sheet) history.back();
  T.logDate = null;
  const undo = () => { DB.workouts = DB.workouts.filter(x => !news.some(n => n.id === x.id)).concat(old); save(); render(); };
  if (old.length) {
    if (T.day && T.day !== date && !DB.workouts.some(x => x.date === T.day)) T.day = date;
    render();
    toast('Подходы изменены', 'Отменить', undo);
    return;
  }
  const label = e.name + (rows.length > 1 ? ', ' + rows.length + ' ' + plural(rows.length, 'подход', 'подхода', 'подходов') : '');
  if (T.day) { if (T.day !== date) T.day = date; render(); toast('Записано: ' + label, 'Отменить', undo); afterSave(prW || news[0], pr); return; }
  T.sub = 'map'; T.flash = Object.keys(e.split);
  render(); window.scrollTo({top:0, behavior:'smooth'});
  clearTimeout(flashT); flashT = setTimeout(() => { T.flash = []; }, 1600);
  toast('Записано: ' + label, 'Отменить', undo);
  afterSave(prW || news[0], pr);
}
function openWelcome() {
  DB.ui.welcomed = true; save();
  openSheet('<h3>Привет! Это журнал тренировок</h3>' +
    '<p style="margin:0">Записывай упражнения, а карта мышц покажет, что нагружено и что уже восстановилось. За тренировки идут опыт, уровни и значки.</p>' +
    '<label class="f">Как тебя зовут (по желанию)<input type="text" id="wName" maxlength="30" autocomplete="off" enterkeyhint="done" value="' + esc(DB.profile.name) + '"></label>' +
    '<div class="f">Какую фигуру показывать<div class="seg"><label><input type="radio" name="wSex" value="m"' + (T.sex !== 'f' ? ' checked' : '') + '>Мужчина</label><label><input type="radio" name="wSex" value="f"' + (T.sex === 'f' ? ' checked' : '') + '>Женщина</label></div></div>' +
    '<p class="mutd" style="margin:0">Записи хранятся только на этом телефоне.' + (isIOS && !isStandalone() ? ' Совет: сначала поставь приложение на экран «Домой» (Поделиться → На экран „Домой“) и пользуйся уже оттуда: записи из Safari туда не переносятся.' : '') + '</p>' +
    '<button class="btn" data-a="welcome">Начать</button>', 'welcome');
}

/* ---------- export / import ---------- */
const exportObj = () => ({app:'trenirovki', format:1, v:SCHEMA, appVersion:APP_VERSION, exportedAt:new Date().toISOString(), profile:{...DB.profile}, custom:DB.custom.map(c => ({...c})), workouts:DB.workouts.map(w => ({...w}))});
async function exportFile() {
  const name = 'trenirovki-' + todayK() + '.json', text = JSON.stringify(exportObj(), null, 1);
  let file = null;
  try { file = new File([text], name, {type:'application/json'}); } catch (e) {}
  const touch = window.matchMedia && matchMedia('(pointer:coarse)').matches;
  if (file && touch && navigator.canShare && navigator.canShare({files:[file]})) {
    try { await navigator.share({files:[file], title:'Копия тренировок'}); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const blob = file || new Blob([text], {type:'application/json'});
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast('Файл ' + name + ' сохранён');
}
async function copyText() {
  const text = JSON.stringify(exportObj());
  try { await navigator.clipboard.writeText(text); toast('Скопировано. Вставь текст в заметку или сообщение себе'); return; } catch (e) {}
  openSheet('<h3>Копия как текст</h3><p class="mutd" style="margin:0">Скопировать автоматически не вышло. Выдели текст ниже и скопируй вручную.</p><label class="f">Текст копии<textarea id="cpTxt" readonly>' + esc(text) + '</textarea></label><button class="btn gh" data-a="close">Готово</button>', 'copy');
  const t = $('cpTxt'); if (t) { t.focus(); t.select(); }
}
function cleanW(w) {
  if (!w || typeof w !== 'object' || !okDate(w.date)) return null;
  const sets = Math.round(+w.sets), reps = Math.round(+w.reps);
  if (!(sets >= 1 && reps >= 1)) return null;
  const sp = splitOf(w), split = {};
  for (const k in sp) if (MUS[k] && sp[k] > 0) split[k] = Math.round(+sp[k] * 10) / 10;
  if (!Object.keys(split).length) return null;
  const e = exById(w.ex);
  const m = coefOf(w), rir = RIRS.some(r => r[0] === w.rir) ? w.rir : '12';
  return {id:String(w.id || 'w' + uid()).slice(0, 48), date:w.date, ex:e ? e.id : String(w.ex || '').slice(0, 48), name:String(w.name || (e && e.name) || 'Упражнение').slice(0, 80), sets, reps, weight:Math.max(0, +w.weight || 0), split, m, rir, bw:Math.max(0, Math.min(1.5, +w.bw || (e ? e.bw : 0) || 0)), bwKg:Math.max(0, +w.bwKg || 0), createdAt:+w.createdAt || parse(w.date).getTime(), ...(schemeOf(w.scheme)[0] ? {scheme: schemeOf(w.scheme)[0]} : {})};
}
function readImport(text) {
  let o;
  try { o = JSON.parse(String(text || '').trim().replace(/^\uFEFF/, '')); } catch (e) { toast('Не получилось прочитать: это не похоже на копию тренировок'); return; }
  if (o && !Array.isArray(o) && Array.isArray(o.workouts)) o = migrate(Object.assign({}, o, {v: +o.v || 1}));
  const arr = Array.isArray(o) ? o : o && Array.isArray(o.workouts) ? o.workouts : null;
  if (!arr) { toast('В этом файле нет списка тренировок'); return; }
  const ws = arr.map(cleanW).filter(Boolean);
  if (!ws.length) { toast('В файле не нашлось ни одной подходящей тренировки'); return; }
  const custom = o && Array.isArray(o.custom) ? o.custom.map(cleanC).filter(Boolean) : [];
  T.imp = {ws, custom, profile:o && o.profile && typeof o.profile === 'object' ? o.profile : null, skipped:arr.length - ws.length};
  const ds = ws.map(w => w.date).sort(), d1 = parse(ds[0]), d2 = parse(ds[ds.length - 1]);
  const have = new Set(DB.workouts.map(w => w.id)), fresh = ws.filter(w => !have.has(w.id)).length, imp = T.imp;
  openSheet('<h3>Загрузить копию</h3><p style="margin:0">В копии ' + ws.length + ' ' + plural(ws.length, 'тренировка', 'тренировки', 'тренировок') + ' с ' + d1.getDate() + ' ' + MG[d1.getMonth()] + ' ' + d1.getFullYear() + ' по ' + d2.getDate() + ' ' + MG[d2.getMonth()] + ' ' + d2.getFullYear() + '.' + (imp.skipped ? ' Ещё ' + imp.skipped + ' ' + plural(imp.skipped, 'запись', 'записи', 'записей') + ' не подошли и будут пропущены.' : '') + '</p>' +
    '<p class="mutd" style="margin:0">«Добавить к моим» оставит текущие записи и добавит новые из копии (' + fresh + '). «Заменить всё» сотрёт текущие записи на этом телефоне и поставит записи из копии.</p>' +
    '<div class="acts"><button class="btn" data-a="impmerge">Добавить к моим</button><button class="btn warn" data-a="impreplace">Заменить всё</button></div><button class="btn gh" data-a="close">Отмена</button>', 'import');
  T.imp = imp;
}
function applyImport(mode) {
  const imp = T.imp; if (!imp) return;
  let n;
  if (mode === 'replace') {
    DB.workouts = imp.ws;
    if (imp.profile) { if (typeof imp.profile.name === 'string') DB.profile.name = imp.profile.name.slice(0, 30); if (imp.profile.sex === 'f' || imp.profile.sex === 'm') { DB.profile.sex = imp.profile.sex; T.sex = imp.profile.sex; } }
    n = imp.ws.length;
  } else {
    const have = new Set(DB.workouts.map(w => w.id)), fresh = imp.ws.filter(w => !have.has(w.id));
    DB.workouts = DB.workouts.concat(fresh); n = fresh.length;
  }
  if (imp.custom && imp.custom.length) { const have = new Set(DB.custom.map(c => c.id)); DB.custom = DB.custom.concat(imp.custom.filter(c => !have.has(c.id))); refreshEx(); }
  save(); closeSheet(); T.sub = 'map'; render();
  toast(mode === 'replace' ? 'Загружено ' + n + ' ' + plural(n, 'тренировка', 'тренировки', 'тренировок') : 'Добавлено ' + n + ' ' + plural(n, 'тренировка', 'тренировки', 'тренировок'));
}

/* ---------- toast ---------- */
let toastT = 0, toastFn = null;
function toast(msg, label, fn) {
  toastFn = fn || null;
  $('tMsg').textContent = msg;
  const b = $('tBtn'); b.hidden = !fn; b.textContent = label || '';
  $('toast').classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), fn ? 6000 : 3500);
}
$('tBtn').addEventListener('click', () => { const f = toastFn; toastFn = null; $('toast').classList.remove('show'); if (f) f(); });

/* ---------- actions ---------- */
function setView(v) { T.view = v; DB.ui.view = v; save(); }
function setSex(v) { T.sex = v; DB.profile.sex = v; save(); }
function arm(b, text) { if (b.dataset.armed) return true; b.dataset.armed = '1'; const was = b.textContent; b.textContent = text; setTimeout(() => { if (b.isConnected) { b.dataset.armed = ''; b.textContent = was; } }, 3500); return false; }
document.addEventListener('click', ev => {
  const zone = ev.target.closest('#bodyw [data-m]');
  if (zone) { openMuscle(zone.dataset.m); return; }
  const dz = ev.target.closest('.dfig [data-m]');
  if (dz) { openDayMuscle(dz.dataset.m); return; }
  const b = ev.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a;
  switch (a) {
    case 'close': closeSheet(); break;
    case 'sub': if (T.day) closeDay(); T.sub = b.dataset.v; render(); window.scrollTo(0, 0); break;
    case 'day': openDay(b.dataset.d); break;
    case 'dayback': closeDay(); break;
    case 'daymus': openDayMuscle(b.dataset.m); break;
    case 'dayadd': T.logDate = T.day; openPicker(''); break;
    case 'histmore': T.histN += 30; render(); break;
    case 'wedit': { const w = DB.workouts.find(x => x.id === b.dataset.id); if (w) openLog(w.ex, [w.id]); break; }
    case 'gedit': { const ids = String(b.dataset.ids || '').split(',').filter(id => DB.workouts.some(x => x.id === id)); const w = DB.workouts.find(x => x.id === ids[0]); if (w) openLog(w.ex, ids); break; }
    case 'lscheme': { T.ls = schemeOf(b.dataset.v)[0]; T.lsp = T.ls ? schemeDefaults(T.ls) : null; const el = $('wScheme'); if (el) el.innerHTML = schemeHtml(); break; }
    case 'lsfill': {
      if (!T.ls) return;
      const p = {w: num('lsW'), st: num('lsSt'), n: num('lsN'), r: num('lsR'), rs: $('lsRs') ? num('lsRs') : 0};
      if (!(p.n >= 1) || !(p.r >= 1)) { toast('Нужны хотя бы 1 подход и 1 повторение'); return; }
      T.lsp = p; T.lr = fillScheme(T.ls, p); T.lrDirty = true; drawRows(); logPreview();
      toast('Подходы заполнены по схеме «' + schemeOf(T.ls)[1] + '». Поправь, если что-то было иначе');
      break;
    }
    case 'laddset': { if (!T.lr) return; const p = T.lr[T.lr.length - 1] || {w: 0, r: 8}; T.lr.push({w: p.w, r: p.r}); T.lrDirty = true; drawRows(T.lr.length - 1); logPreview(); break; }
    case 'ldelset': { if (!T.lr || T.lr.length < 2) return; T.lr.splice(+b.dataset.i, 1); T.lrDirty = true; drawRows(); logPreview(); break; }
    case 'sex': setSex(b.dataset.v); render(); break;
    case 'view': setView(b.dataset.v); render(); break;
    case 'mode': T.mode = b.dataset.v; DB.ui.mode = T.mode; save(); render(); break;
    case 'sec': { const s = new Set(DB.ui.closed || []); s.has(b.dataset.s) ? s.delete(b.dataset.s) : s.add(b.dataset.s); DB.ui.closed = [...s]; save(); const c = b.closest('.card'); c.classList.toggle('closed', isC(b.dataset.s)); b.setAttribute('aria-expanded', String(!isC(b.dataset.s))); break; }
    case 'showon': setView(b.dataset.v); closeSheet(); T.sub = 'map'; render(); break;
    case 'mus': openMuscle(b.dataset.m); break;
    case 'pick': T.logDate = null; openPicker(''); break;
    case 'log': openLog(b.dataset.ex); break;
    case 'wsave': saveWorkout(); break;
    case 'wdel': {
      if (!arm(b, 'Точно?')) return;
      const id = b.dataset.id, i = DB.workouts.findIndex(x => x.id === id); if (i < 0) return;
      const [w] = DB.workouts.splice(i, 1); save();
      if (T.sheet === 'mus' || T.sheet === 'dmus') closeSheet();
      render(); renderDay();
      toast('Удалено: ' + (w.name || 'тренировка'), 'Отменить', () => { DB.workouts.push(w); save(); render(); if (T.day) renderDay(); });
      break;
    }
    case 'welcome': {
      DB.profile.name = ($('wName').value || '').trim().slice(0, 30);
      setSex(document.querySelector('input[name=wSex]:checked')?.value === 'f' ? 'f' : 'm');
      save(); closeSheet(); render(); break;
    }
    case 'hideinst': DB.ui.hideInstall = true; save(); render(); break;
    case 'install':
      if (deferredInstall) { const p = deferredInstall; deferredInstall = null; p.prompt(); p.userChoice.finally(() => render()); }
      break;
    case 'export': exportFile(); break;
    case 'copy': copyText(); break;
    case 'importfile': $('fileIn').value = ''; $('fileIn').click(); break;
    case 'paste': openSheet('<h3>Вставить из текста</h3><label class="f">Вставь сюда скопированный текст копии<textarea id="psTxt" autocomplete="off" spellcheck="false"></textarea></label><div class="acts"><button class="btn gh" data-a="close">Отмена</button><button class="btn" data-a="pasteok">Загрузить</button></div>', 'paste'); break;
    case 'pasteok': readImport($('psTxt').value); break;
    case 'impmerge': applyImport('merge'); break;
    case 'impreplace': if (!arm(b, 'Точно? Текущие записи сотрутся')) return; applyImport('replace'); break;
    case 'wipe': {
      if (!arm(b, 'Точно? Сначала лучше сохранить копию')) return;
      const old = DB.workouts; DB.workouts = []; save(); render();
      toast('Все записи удалены', 'Отменить', () => { DB.workouts = old; save(); render(); });
      break;
    }
    default: featClick(a, b);
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'wSearch') openPicker(e.target.value);
  if (e.target.dataset && e.target.dataset.li != null && T.lr) { const x = T.lr[+e.target.dataset.li]; if (x) { x[e.target.dataset.lf] = e.target.value; T.lrDirty = true; logPreview(); } }
});
document.addEventListener('change', e => {
  if (e.target.id === 'wEx') openLog(e.target.value);
  if (e.target.name === 'wRir') logPreview();
  if (e.target.id === 'pWeight') { const v = Number(String(e.target.value).replace(',', '.')); DB.profile.weight = v >= 25 && v <= 250 ? v : ''; save(); toast(DB.profile.weight ? 'Свой вес: ' + fmt(DB.profile.weight) + ' кг' : 'Свой вес по умолчанию: ' + BW_DEF[T.sex] + ' кг'); }
  if (e.target.id === 'cName' || e.target.id === 'cBw') {}
  if (e.target.id === 'pName') { DB.profile.name = e.target.value.trim().slice(0, 30); save(); $('hSmall').textContent = DB.profile.name ? 'Привет, ' + DB.profile.name : 'Карта мышц и журнал'; }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (T.sheet) closeSheet(); else if (T.day) closeDay(); }
  if (e.key === 'Enter' && e.target.id === 'pName') e.target.blur();
  if (e.key === 'Enter' && e.target.id === 'wName') { e.preventDefault(); e.target.blur(); }
});
$('fileIn').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  if (f.size > 20 * 1024 * 1024) { toast('Файл слишком большой для копии тренировок'); return; }
  const r = new FileReader(); r.onload = () => readImport(r.result); r.onerror = () => toast('Не получилось открыть файл'); r.readAsText(f);
});

/* sheet: swipe down on the handle to close */
(() => {
  let y0 = null, dy = 0;
  const pn = $('pn');
  pn.addEventListener('pointerdown', e => { if (!e.target.closest('#grab')) return; y0 = e.clientY; dy = 0; pn.classList.add('drag'); try { pn.setPointerCapture(e.pointerId); } catch (_) {} });
  pn.addEventListener('pointermove', e => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); pn.style.transform = 'translateY(' + dy + 'px)'; });
  const end = () => { if (y0 == null) return; y0 = null; pn.classList.remove('drag'); pn.style.transform = ''; if (dy > 90) closeSheet(); };
  pn.addEventListener('pointerup', end); pn.addEventListener('pointercancel', end);
})();

/* свайп влево-вправо по экрану листает вкладки, как в «Привычках 2027»; на экране тренировки свайп вправо — назад */
(() => {
  let x0 = null, y0 = 0, t0 = 0, tgt = null;
  const skip = el => el.closest('input,textarea,select,.xchips,.chart,.sheet,.toast,.tabs,[data-noswipe]');
  document.addEventListener('touchstart', e => { if (e.touches.length !== 1 || T.sheet || skip(e.target)) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); tgt = e.target; }, {passive: true});
  document.addEventListener('touchend', e => {
    if (x0 == null) return;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * .6 || Date.now() - t0 > 700) return;
    if (T.day) { if (dx > 0) closeDay(); return; }
    const i = TABS.findIndex(x => x[0] === T.sub), j = i + (dx < 0 ? 1 : -1);
    if (j < 0 || j >= TABS.length) return;
    T.sub = TABS[j][0]; render(); window.scrollTo(0, 0);
  }, {passive: true});
})();

/* ---------- install and offline ---------- */
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (T.sub !== 'hist') render(); });
window.addEventListener('appinstalled', () => { deferredInstall = null; render(); });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  const hadController = !!navigator.serviceWorker.controller;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      /* Обновление ставится тихо: новая версия включается сама, без вопроса. */
      const offer = w => w.postMessage('skip');
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing; if (!w) return;
        w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
      });
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(err => console.warn('service worker', err));
    /* Перезагружаемся в новую версию только когда ничего не открыто: сразу после запуска или когда человек вернулся в приложение. */
    let reloading = false, pending = false;
    const reloadNow = () => { if (reloading) return; reloading = true; location.reload(); };
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading || !hadController) return;
      if (!T.sheet && !T.day && document.visibilityState === 'visible' && performance.now() < 8000) reloadNow(); else pending = true;
    });
    document.addEventListener('visibilitychange', () => { if (pending && document.visibilityState === 'visible' && !T.sheet && !T.day) reloadNow(); });
  });
}

/* ---------- start ---------- */
if (FIRST || DB.ui.migratedFrom) { delete DB.ui.migratedFrom; save(); }
render();
if (FIRST || !DB.ui.welcomed) { DB.ui.lastVer = APP_VERSION; save(); openWelcome(); }
else checkWhatsNew();
