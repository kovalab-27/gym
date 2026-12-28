/* Тренировки: карта мышц и журнал. Данные хранятся только на устройстве (localStorage).
   Рисунок мышц: react-native-body-highlighter, (c) 2022 ELABBASSI Hicham, MIT. Полный текст лицензии в anatomy.js и index.html. */
'use strict';
const APP_VERSION = '1.0.0';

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
  chev: 'M6 9l6 6 6-6'
};
const ic = n => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + UI[n] + '"/></svg>';
const chev = () => '<svg class="ic cv" viewBox="0 0 24 24" aria-hidden="true"><path d="' + UI.chev + '"/></svg>';

/* ---------- muscles and exercises (перенесено из трекера «Привычки 2027») ---------- */
const MUS = {pecs:'Большая грудная',serratus:'Передняя зубчатая',delt_front:'Передняя дельта',delt_side:'Средняя дельта',delt_rear:'Задняя дельта',traps_upper:'Верхняя трапеция',traps_mid:'Средняя и нижняя трапеция',lats:'Широчайшая',teres:'Большая круглая',infraspinatus:'Подостная',erectors:'Разгибатели спины',biceps:'Бицепс',triceps:'Трицепс',brachioradialis:'Плечелучевая',forearm_flex:'Сгибатели предплечья',forearm_ext:'Разгибатели предплечья',abs:'Прямая мышца живота',obliques:'Косые мышцы живота',glute_max:'Большая ягодичная',glute_med:'Средняя ягодичная',adductors:'Приводящие',rectus_fem:'Прямая мышца бедра',vastus_lat:'Наружная широкая бедра',vastus_med:'Внутренняя широкая бедра',biceps_fem:'Двуглавая бедра',semi:'Полусухожильная и полуперепончатая',gastro:'Икроножная',soleus:'Камбаловидная',tibialis:'Передняя большеберцовая'};
const SHORT = {pecs:'грудь',serratus:'зубчатая',delt_front:'передняя дельта',delt_side:'средняя дельта',delt_rear:'задняя дельта',traps_upper:'верх трапеции',traps_mid:'середина трапеции',lats:'широчайшая',teres:'большая круглая',infraspinatus:'подостная',erectors:'разгибатели спины',biceps:'бицепс',triceps:'трицепс',brachioradialis:'плечелучевая',forearm_flex:'сгибатели предплечья',forearm_ext:'разгибатели предплечья',abs:'пресс',obliques:'косые',glute_max:'большая ягодичная',glute_med:'средняя ягодичная',adductors:'приводящие',rectus_fem:'прямая бедра',vastus_lat:'наружная широкая',vastus_med:'внутренняя широкая',biceps_fem:'двуглавая бедра',semi:'полусухожильная',gastro:'икроножная',soleus:'камбаловидная',tibialis:'большеберцовая'};
const GROUPS = [['Грудь и плечи',['pecs','serratus','delt_front','delt_side','delt_rear']],['Спина',['traps_upper','traps_mid','lats','teres','infraspinatus','erectors']],['Руки',['biceps','triceps','brachioradialis','forearm_flex','forearm_ext']],['Корпус',['abs','obliques']],['Ноги',['glute_max','glute_med','adductors','rectus_fem','vastus_lat','vastus_med','biceps_fem','semi','gastro','soleus','tibialis']]];
/* Справочник упражнений: split — доля нагрузки на мышцу в процентах, сумма 100. Проценты расставлены на глаз.
   Чтобы добавить упражнение, допиши строку. */
const EXERCISES = [
 {id:'bench',name:'Жим штанги лёжа',split:{pecs:55,triceps:25,delt_front:20}},
 {id:'incline_db',name:'Жим гантелей на наклонной',split:{pecs:50,delt_front:32,triceps:15,serratus:3}},
 {id:'pushup',name:'Отжимания',split:{pecs:50,triceps:22,delt_front:18,serratus:5,abs:5}},
 {id:'dips',name:'Отжимания на брусьях',split:{triceps:45,pecs:40,delt_front:15}},
 {id:'fly',name:'Разводка гантелей',split:{pecs:85,delt_front:15}},
 {id:'pullover',name:'Пуловер',split:{lats:45,pecs:25,teres:15,serratus:10,triceps:5}},
 {id:'ohp',name:'Жим штанги стоя',split:{delt_front:45,delt_side:20,triceps:20,traps_upper:10,abs:5}},
 {id:'db_press_seated',name:'Жим гантелей сидя',split:{delt_front:50,delt_side:20,triceps:15,pecs:10,traps_upper:5}},
 {id:'lateral',name:'Махи гантелями в стороны',split:{delt_side:75,traps_upper:15,delt_front:10}},
 {id:'rear_fly',name:'Разводка в наклоне',split:{delt_rear:60,traps_mid:25,infraspinatus:15}},
 {id:'face_pull',name:'Тяга к лицу',split:{delt_rear:45,traps_mid:25,infraspinatus:20,biceps:10}},
 {id:'ext_rot',name:'Наружная ротация с резиной',split:{infraspinatus:70,delt_rear:30}},
 {id:'curl',name:'Подъём штанги на бицепс',split:{biceps:75,brachioradialis:15,forearm_flex:10}},
 {id:'hammer',name:'Молотки с гантелями',split:{biceps:45,brachioradialis:40,forearm_flex:15}},
 {id:'reverse_curl',name:'Обратные сгибания',split:{brachioradialis:50,forearm_ext:40,biceps:10}},
 {id:'pushdown',name:'Разгибания на блоке',split:{triceps:90,forearm_ext:10}},
 {id:'french',name:'Французский жим',split:{triceps:95,forearm_ext:5}},
 {id:'wrist_curl',name:'Сгибания запястий',split:{forearm_flex:100}},
 {id:'farmer',name:'Прогулка фермера',split:{forearm_flex:35,traps_upper:30,forearm_ext:15,obliques:10,abs:5,glute_med:5}},
 {id:'crunch',name:'Скручивания',split:{abs:85,obliques:15}},
 {id:'plank',name:'Планка',split:{abs:55,obliques:20,erectors:10,serratus:10,delt_front:5}},
 {id:'leg_raise',name:'Подъём ног в висе',split:{abs:65,obliques:15,forearm_flex:10,rectus_fem:10}},
 {id:'russian_twist',name:'Русские скручивания',split:{obliques:70,abs:30}},
 {id:'side_plank',name:'Боковая планка',split:{obliques:65,glute_med:15,abs:10,delt_side:10}},
 {id:'woodchop',name:'Дровосек на блоке',split:{obliques:60,abs:20,serratus:10,delt_front:10}},
 {id:'shrug',name:'Шраги',split:{traps_upper:85,forearm_flex:15}},
 {id:'pullup',name:'Подтягивания',split:{lats:50,biceps:20,teres:12,traps_mid:10,brachioradialis:8}},
 {id:'row',name:'Тяга штанги в наклоне',split:{lats:35,traps_mid:25,teres:10,delt_rear:10,biceps:10,erectors:10}},
 {id:'db_row',name:'Тяга гантели одной рукой',split:{lats:45,teres:15,traps_mid:15,biceps:15,delt_rear:10}},
 {id:'lat_pulldown',name:'Тяга верхнего блока',split:{lats:55,biceps:20,teres:15,traps_mid:5,forearm_flex:5}},
 {id:'deadlift',name:'Становая тяга',split:{erectors:25,glute_max:25,biceps_fem:15,semi:10,traps_upper:10,forearm_flex:5,vastus_lat:5,adductors:5}},
 {id:'hyperext',name:'Гиперэкстензия',split:{erectors:55,glute_max:25,biceps_fem:10,semi:10}},
 {id:'squat',name:'Приседания со штангой',split:{glute_max:25,rectus_fem:20,vastus_lat:20,vastus_med:15,adductors:10,erectors:10}},
 {id:'lunge',name:'Выпады с гантелями',split:{glute_max:30,vastus_lat:15,vastus_med:15,rectus_fem:15,glute_med:10,adductors:5,semi:5,biceps_fem:5}},
 {id:'leg_press',name:'Жим ногами',split:{vastus_lat:25,vastus_med:25,rectus_fem:20,glute_max:20,adductors:10}},
 {id:'leg_ext',name:'Разгибания ног',split:{rectus_fem:40,vastus_lat:30,vastus_med:30}},
 {id:'hip_thrust',name:'Ягодичный мост',split:{glute_max:65,glute_med:10,biceps_fem:10,semi:10,erectors:5}},
 {id:'abduction',name:'Отведение ног в тренажёре',split:{glute_med:80,glute_max:20}},
 {id:'adduction',name:'Сведение ног в тренажёре',split:{adductors:100}},
 {id:'rdl',name:'Румынская тяга',split:{biceps_fem:30,glute_max:30,semi:25,erectors:15}},
 {id:'leg_curl',name:'Сгибания ног',split:{biceps_fem:50,semi:40,gastro:10}},
 {id:'calf_raise',name:'Подъём на носки стоя',split:{gastro:70,soleus:30}},
 {id:'seated_calf',name:'Подъём на носки сидя',split:{soleus:80,gastro:20}},
 {id:'tib_raise',name:'Подъём носков на себя',split:{tibialis:100}},
 {id:'box_jump',name:'Прыжки на тумбу',split:{gastro:25,glute_max:20,rectus_fem:15,vastus_lat:15,vastus_med:10,soleus:10,tibialis:5}},
 {id:'jump_rope',name:'Скакалка',split:{gastro:40,soleus:25,tibialis:15,delt_side:10,forearm_flex:10}},
 {id:'run',name:'Бег',split:{gastro:20,rectus_fem:15,biceps_fem:15,glute_max:15,soleus:15,vastus_lat:10,tibialis:10}}
];
/* записи старого формата с крупными группами переводятся на отдельные мышцы */
const OLD = {chest:'pecs',shoulders:'delt_front',biceps:'biceps',triceps:'triceps',forearms:'forearm_flex',abs:'abs',obliques:'obliques',traps:'traps_upper',lats:'lats',lowerback:'erectors',glutes:'glute_max',quads:'vastus_lat',hamstrings:'biceps_fem',calves:'gastro'};
const BW = 30; /* условный вес для упражнений с собственным весом, кг */
const LV = {red:{c:'#ff453a',t:'Только что нагружена',d:'0–1 день'},orange:{c:'#ff9f0a',t:'Восстанавливается',d:'2–3 дня'},green:{c:'#32d74b',t:'Восстановилась',d:'4–7 дней'},gray:{c:'#5a5f6d',t:'Давно не было или не было',d:'больше 7 дней'}};
const VOL = [[0,[52,56,67]],[.2,[90,70,30]],[.45,[255,214,10]],[.75,[255,159,10]],[1,[255,69,58]]];
const LICENSE = 'MIT License\n\nCopyright (c) 2022 ELABBASSI Hicham\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.';

const exById = id => EXERCISES.find(e => e.id === id);
const okDate = k => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && !isNaN(parse(k));

function demoSet() {
  const t = parse(todayK());
  const D = [[0,'db_press_seated',4,10,18],[0,'lateral',3,15,8],[1,'pullup',4,8,0],[1,'row',4,10,50],[2,'squat',5,5,80],[2,'lunge',3,12,16],[3,'curl',3,12,25],[3,'french',3,12,20],[5,'bench',5,5,70],[5,'dips',3,10,0],[6,'leg_raise',3,12,0],[6,'crunch',3,20,0],[8,'rdl',4,8,60],[9,'calf_raise',4,15,40],[9,'shrug',3,12,30]];
  return D.map(([o, ex, s, r, w], i) => { const e = exById(ex); return {id:'demo' + pad(i), date:key(add(t, -o)), ex, name:e.name, sets:s, reps:r, weight:w, split:{...e.split}, demo:true, createdAt:Date.now() - o * 864e5}; });
}

/* ---------- storage: only on this device ---------- */
const LS = 'trenirovki-v1';
function loadDB() {
  try { const raw = localStorage.getItem(LS); if (!raw) return null; const d = JSON.parse(raw); return d && Array.isArray(d.workouts) ? d : null; }
  catch (e) { return null; }
}
let DB = loadDB();
const FIRST = !DB;
if (!DB) DB = {v:1, profile:{name:'', sex:'m'}, workouts:demoSet(), ui:{}};
DB.profile = Object.assign({name:'', sex:'m'}, DB.profile || {});
DB.ui = Object.assign({view:'front', mode:'rec', closed:['!tdemo'], hideInstall:false}, DB.ui || {});
let persistAsked = false, saveWarned = false;
function save() {
  try { localStorage.setItem(LS, JSON.stringify(DB)); }
  catch (e) { if (!saveWarned) { saveWarned = true; toast('Не удалось сохранить: память браузера заполнена или запрещена'); } return false; }
  if (!persistAsked && navigator.storage && navigator.storage.persist) { persistAsked = true; navigator.storage.persist().catch(() => {}); }
  return true;
}

/* ---------- state ---------- */
const T = {sex: DB.profile.sex === 'f' ? 'f' : 'm', view: DB.ui.view === 'back' ? 'back' : 'front', mode: DB.ui.mode === 'vol' ? 'vol' : 'rec', sub:'map', flash:[], selM:null, sheet:null, imp:null};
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
const wLoad = w => Math.max(1, (+w.sets || 0) * (+w.reps || 0) * ((+w.weight > 0) ? +w.weight : BW));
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
  const st = {}, td = todayK(), wk = key(add(parse(td), -6));
  for (const m in MUS) st[m] = {last:null, load:0, wk:0, hist:[]};
  for (const w of DB.workouts) {
    if (!okDate(w.date)) continue;
    const L = wLoad(w), sp = splitOf(w);
    for (const m in sp) {
      const s = st[m]; if (!s || !(sp[m] > 0)) continue;
      s.hist.push(w);
      const part = L * sp[m] / 100;
      if (w.date >= wk && w.date <= td) s.wk += part;
      if (!s.last || w.date > s.last) { s.last = w.date; s.load = 0; }
      if (w.date === s.last) s.load += part;
    }
  }
  const ref = Math.max(1, ...Object.values(st).map(s => s.load)), wref = Math.max(1, ...Object.values(st).map(s => s.wk));
  for (const m in st) {
    const s = st[m];
    s.days = s.last ? dayDiff(s.last) : null;
    s.lvl = s.days == null || s.days > 7 ? 'gray' : s.days <= 1 ? 'red' : s.days <= 3 ? 'orange' : 'green';
    s.int = s.lvl === 'gray' ? 0.75 : 0.5 + 0.5 * Math.min(1, s.load / ref);
    s.wf = s.wk / wref;
    s.hist.sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
  }
  return st;
}

/* ---------- body map ---------- */
const anatKey = (sex, view) => (sex === 'f' ? 'f' : 'm') + (view === 'front' ? 'f' : 'b');
const viewsOf = m => ['front', 'back'].filter(v => ANAT[anatKey(T.sex, v)].p.some(p => p[0] === m));
const zoneFill = s => T.mode === 'vol' ? {f:volColor(s.wf), o:1} : {f:LV[s.lvl].c, o:s.int};
function bodySvg(st) {
  const k = anatKey(T.sex, T.view), A = ANAT[k];
  let z = '', defs = '';
  A.p.forEach(([id, d, clip], i) => {
    if (id[0] === '_') { z += '<path class="bn" d="' + d + '"/>'; return; }
    const c = zoneFill(st[id]); let ca = '';
    if (clip) { const [x, y, w, h] = clip.split(' '); defs += '<clipPath id="cl' + k + i + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath>'; ca = ' clip-path="url(#cl' + k + i + ')"'; }
    z += '<path class="z' + (T.flash.includes(id) ? ' fl' : '') + (T.selM === id ? ' sel' : '') + '" data-m="' + id + '"' + ca + ' d="' + d + '" style="fill:' + c.f + ';fill-opacity:' + c.o.toFixed(2) + '"><title>' + esc(MUS[id]) + '</title></path>';
  });
  return '<svg viewBox="' + A.vb + '" role="img" aria-label="Карта мышц, вид ' + (T.view === 'front' ? 'спереди' : 'сзади') + '">' + (defs ? '<defs>' + defs + '</defs>' : '') + '<path class="bo" d="' + A.o + '"/>' + z + '</svg>';
}
function legend() {
  if (T.mode === 'vol') return '<div class="vleg"><span>0</span><i style="background:linear-gradient(90deg,' + VOL.map(([p, c]) => hex(c) + ' ' + p * 100 + '%').join(',') + ')"></i><span>максимум</span></div><p class="mutd" style="margin:6px 16px 0">Сумма нагрузки за последние 7 дней: подходы × повторения × вес, разложенные по мышцам. Самая нагруженная мышца красная.</p>';
  return '<div class="tleg">' + Object.entries(LV).map(([k, v]) => '<div><i style="background:' + v.c + '"></i><span><b>' + v.d + '</b> · ' + v.t.toLowerCase() + '</span></div>').join('') + '</div><p class="mutd" style="margin:6px 16px 0">Цвет показывает, сколько дней прошло с нагрузки, яркость показывает, насколько тяжёлой она была.</p>';
}

/* ---------- render ---------- */
const closedSet = () => new Set(DB.ui.closed || []);
const isC = id => id[0] === '!' ? !closedSet().has(id) : closedSet().has(id);
const card = (id, title, sub, body) => '<div class="card' + (isC(id) ? ' closed' : '') + '"><button class="ch" data-a="sec" data-s="' + id + '" aria-expanded="' + !isC(id) + '"><div><h2>' + title + '</h2>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>' + chev() + '</button><div class="cb">' + body + '</div></div>';
const seg = (a, cur, opts) => '<div class="tseg">' + opts.map(([v, t]) => '<button data-a="' + a + '" data-v="' + v + '" class="' + (cur === v ? 'on' : '') + '" aria-pressed="' + (cur === v) + '">' + t + '</button>').join('') + '</div>';

function render() {
  $('hSmall').textContent = DB.profile.name ? 'Привет, ' + DB.profile.name : 'Восстановление мышц';
  $('sub').innerHTML = [['map','Карта'],['hist','История'],['more','Ещё']].map(([v, t]) => '<button data-a="sub" data-v="' + v + '" class="' + (T.sub === v ? 'on' : '') + '" aria-pressed="' + (T.sub === v) + '">' + t + '</button>').join('');
  const el = $('body');
  if (T.sub === 'hist') renderHist(el); else if (T.sub === 'more') renderMore(el); else renderMap(el);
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
  el.innerHTML = installNote() +
    (demoN && ws.length > demoN ? '' : demoN ? '<div class="note"><span>Сейчас на карте демо-тренировки за 10 дней, чтобы было видно, как окрашиваются мышцы. Когда начнёшь записывать свои, демо можно убрать.</span><div class="nr"><button data-a="pick">Записать свою</button><button class="gh" data-a="undemo">Убрать демо</button></div></div>' : '') +
    '<div class="trow">' + seg('sex', T.sex, [['m','Мужчина'],['f','Женщина']]) + seg('view', T.view, [['front','Спереди'],['back','Сзади']]) + '</div>' +
    '<div class="trow">' + seg('mode', T.mode, [['rec','Восстановление'],['vol','Нагрузка за 7 дней']]) + '</div>' +
    '<div class="bodyw" id="bodyw">' + bodySvg(st) + '</div>' + legend() +
    '<p class="mutd" style="margin:4px 16px 0">Нажми на мышцу, чтобы увидеть упражнения. Мелкие мышцы удобнее открыть из списка ниже.</p>' +
    (!ws.length ? '<div class="empty"><b>Пока нет ни одной тренировки.</b><span class="mutd" style="margin:0">Запиши первую или загрузи демо за 10 дней, чтобы посмотреть, как окрашивается карта.</span><div class="acts"><button class="btn" data-a="pick">Записать</button><button class="btn gh" data-a="reset" data-go="1">Загрузить демо</button></div></div>' : '') +
    '<div class="sumrow">' + ['red','orange','green','gray'].map(l => '<div><i style="background:' + LV[l].c + '"></i><b>' + sum[l] + '</b><span>' + LV[l].t.toLowerCase() + '</span></div>').join('') + '</div>' +
    GROUPS.map(([g, ms], gi) => card('tg' + gi, g, ms.filter(m => st[m].lvl === 'red').length + ' только что нагружены из ' + ms.length, '<div class="mchips">' + ms.map(m => { const s = st[m], c = zoneFill(s); return '<button class="mchip" data-a="mus" data-m="' + m + '"><i style="background:' + c.f + '"></i><b>' + MUS[m] + '</b><small>' + (T.mode === 'vol' ? (s.wk ? fmt(Math.round(s.wk)) : '0') : (s.last ? ago(s.days) : 'не было')) + '</small></button>'; }).join('') + '</div>')).join('') +
    card('!tdemo', 'Демо-данные', demoN ? 'сейчас в истории ' + demoN + ' демо-' + plural(demoN, 'запись', 'записи', 'записей') : 'демо-записей нет', '<p class="mutd" style="margin:0 0 10px">Демо — придуманные тренировки за 10 дней, чтобы карта сразу была разноцветной. «Убрать демо» оставит только твои записи. «Сбросить всё и вернуть демо» удалит все записи, и твои тоже.</p><div class="acts"><button class="btn gh" data-a="undemo">Убрать демо</button><button class="btn warn" data-a="reset">Сбросить всё и вернуть демо</button></div>') +
    '<p class="foot">Рисунок мышц основан на открытом наборе react-native-body-highlighter (MIT).</p>';
}

function renderHist(el) {
  const ws = [...DB.workouts].filter(w => okDate(w.date)).sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
  if (!ws.length) { el.innerHTML = '<div class="empty"><b>История пока пустая.</b><button class="btn" data-a="pick">Записать тренировку</button></div>'; return; }
  let html = '', cur = '';
  for (const w of ws) {
    if (w.date !== cur) { cur = w.date; const d = parse(cur); html += '<div class="hday">' + d.getDate() + ' ' + MG[d.getMonth()] + ', ' + ago(dayDiff(cur)) + '</div>'; }
    html += wCard(w, null);
  }
  el.innerHTML = html + '<div style="height:12px"></div>';
}
const wCard = (w, me) => { const sp = splitOf(w); return '<div class="wk"><div class="t"><b>' + esc(w.name || (exById(w.ex) || {}).name || 'Упражнение') + '</b><button class="xs" data-a="wdel" data-id="' + esc(w.id) + '">Удалить</button></div><span class="mutd" style="margin:0">' + esc(w.sets) + ' × ' + esc(w.reps) + (+w.weight > 0 ? ' × ' + esc(fmt(w.weight)) + ' кг' : ' · свой вес') + (w.demo ? ' · демо' : '') + '</span><div class="tags">' + Object.entries(sp).filter(([k]) => SHORT[k]).sort((a, b) => b[1] - a[1]).map(([k, v]) => '<span class="' + (k === me ? 'me' : '') + '">' + esc(SHORT[k]) + ' ' + v + '%</span>').join('') + '</div></div>'; };

function renderMore(el) {
  const own = DB.workouts.filter(w => !w.demo).length, demo = DB.workouts.length - own;
  let inst;
  if (isStandalone()) inst = '<p style="margin:0">Приложение уже установлено и работает без интернета.</p>';
  else if (isIOS) inst = '<ol class="steps"><li>Открой эту страницу в <b>Safari</b>.</li><li>Нажми <b>«Поделиться»</b> (квадрат со стрелкой вверх).</li><li>Выбери <b>«На экран „Домой“»</b> и нажми «Добавить».</li></ol><p class="mutd" style="margin:0">Записи из Safari в установленное приложение не переносятся. Если уже что-то записал, сохрани копию ниже и загрузи её в установленном приложении.</p>';
  else inst = (deferredInstall ? '<button class="btn" data-a="install">Установить приложение</button>' : '') + '<ol class="steps"><li>Открой эту страницу в <b>Chrome</b>.</li><li>Нажми меню <b>⋮</b> справа вверху.</li><li>Выбери <b>«Установить приложение»</b> или <b>«Добавить на главный экран»</b>.</li></ol>';
  el.innerHTML =
    '<div class="card"><div class="chh"><h2>Профиль</h2><small>Каждый пользуется на своём телефоне, записи у всех свои.</small></div><div class="cb sh">' +
      '<label class="f">Имя (по желанию)<input type="text" id="pName" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="Как тебя зовут" value="' + esc(DB.profile.name) + '"></label>' +
      '<div class="f">Фигура на карте' + seg('sex', T.sex, [['m','Мужчина'],['f','Женщина']]) + '</div></div></div>' +
    '<div class="card"><div class="chh"><h2>Установка на телефон</h2></div><div class="cb sh">' + inst + '</div></div>' +
    '<div class="card"><div class="chh"><h2>Данные</h2><small>' + own + ' ' + plural(own, 'своя запись', 'свои записи', 'своих записей') + (demo ? ', ' + demo + ' демо' : '') + '</small></div><div class="cb sh">' +
      '<p class="mutd" style="margin:0">Записи хранятся только в памяти этого телефона и никуда не отправляются. Время от времени сохраняй копию: если удалить приложение или очистить данные браузера, записи пропадут. Копией же можно перенести записи на другой телефон.</p>' +
      '<div class="acts"><button class="btn" data-a="export">Сохранить копию</button><button class="btn gh" data-a="importfile">Загрузить копию</button></div>' +
      '<div class="acts"><button class="btn gh" data-a="copy">Скопировать как текст</button><button class="btn gh" data-a="paste">Вставить из текста</button></div>' +
      '<div class="acts"><button class="btn warn" data-a="wipe">Удалить все записи</button></div></div></div>' +
    '<div class="card"><div class="chh"><h2>О приложении</h2><small>Версия ' + APP_VERSION + '</small></div><div class="cb sh">' +
      '<p class="mutd" style="margin:0">Цвет мышцы показывает, сколько дней прошло с нагрузки. Нагрузка считается как подходы × повторения × вес и раскладывается по мышцам в процентах из справочника упражнений. Проценты примерные. Для упражнений с собственным весом берётся условные ' + BW + ' кг.</p>' +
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
  T.sheet = null; T.imp = null;
  $('sheet').classList.remove('open'); $('sheet').setAttribute('aria-hidden', 'true');
  if (T.selM) { T.selM = null; const bw = $('bodyw'); if (bw) bw.innerHTML = bodySvg(mState()); }
}
function closeSheet() {
  if (!T.sheet) return;
  hideSheet();
  if (history.state && history.state.sheet) history.back();
}
window.addEventListener('popstate', () => { if (T.sheet) hideSheet(); });

function openMuscle(m) {
  if (!MUS[m]) return;
  T.selM = m;
  const st = mState(), s = st[m], L = LV[s.lvl], c = zoneFill(s);
  const exs = EXERCISES.filter(e => e.split[m] > 0).sort((a, b) => b.split[m] - a.split[m]).slice(0, 8);
  const ld = s.last ? parse(s.last) : null, vs = viewsOf(m);
  const bw = $('bodyw'); if (bw) bw.innerHTML = bodySvg(st);
  openSheet('<div class="shh"><span class="d" style="background:' + c.f + '">' + ic('gym') + '</span><div><h3>' + MUS[m] + '</h3><span class="stb" style="--c:' + L.c + '">' + L.t + '</span></div></div>' +
    '<div class="stats"><div><b>' + (ld ? ago(s.days) : '—') + '</b><small>последняя нагрузка</small></div><div><b>' + fmt(Math.round(s.load)) + '</b><small>объём в тот день</small></div><div><b>' + fmt(Math.round(s.wk)) + '</b><small>за 7 дней</small></div></div>' +
    '<p class="mutd" style="margin:0">' + (ld ? 'Последний раз: ' + ld.getDate() + ' ' + MG[ld.getMonth()] + '. ' : 'Нагрузки на эту мышцу пока не было. ') + (vs.length ? 'На карте видна ' + (vs.length === 2 ? 'спереди и сзади' : vs[0] === 'front' ? 'спереди' : 'сзади') + '.' : 'На этом рисунке её не видно, она только в списке.') + '</p>' +
    (vs.length && !vs.includes(T.view) ? '<button class="btn gh" data-a="showon" data-v="' + vs[0] + '">Показать на карте ' + (vs[0] === 'front' ? 'спереди' : 'сзади') + '</button>' : '') +
    '<div><div class="mutd" style="margin:0 0 6px;font-weight:700">Упражнения</div><div class="exl">' + (exs.length ? exs.map(e => '<div class="ex"><b>' + esc(e.name) + '</b><span class="sp">' + splitTxt(e.split, m) + '</span><button data-a="log" data-ex="' + e.id + '">Записать</button></div>').join('') : '<p class="mutd">В справочнике пока нет упражнений на эту мышцу.</p>') + '</div></div>' +
    (s.hist.length ? '<div><div class="mutd" style="margin:0 0 6px;font-weight:700">Последние тренировки</div>' + s.hist.slice(0, 5).map(w => { const d = parse(w.date); return '<div class="hday" style="padding:6px 2px 4px">' + d.getDate() + ' ' + MG[d.getMonth()] + '</div>' + wCard(w, m); }).join('') + '</div>' : ''), 'mus');
}
function openPicker(qs) {
  const q = (qs || '').toLowerCase().trim();
  const list = EXERCISES.filter(e => !q || e.name.toLowerCase().includes(q) || Object.keys(e.split).some(k => MUS[k].toLowerCase().includes(q) || SHORT[k].includes(q)));
  if (T.sheet === 'pick' && $('pkList')) { $('pkList').innerHTML = pkRows(list); return; }
  openSheet('<h3>Записать тренировку</h3><label class="f">Поиск по упражнению или мышце<input type="text" id="wSearch" autocomplete="off" placeholder="например, жим или дельта" value="' + esc(qs || '') + '"></label><div class="exl" id="pkList">' + pkRows(list) + '</div>', 'pick');
}
const pkRows = list => list.map(e => '<button class="pk" data-a="log" data-ex="' + e.id + '"><b>' + esc(e.name) + '</b><span>' + splitTxt(e.split, null) + '</span></button>').join('') || '<p class="mutd">Ничего не нашлось.</p>';
function openLog(exId) {
  const e = exById(exId) || EXERCISES[0];
  const prev = DB.workouts.filter(w => w.ex === e.id && !w.demo).sort((a, b) => b.date.localeCompare(a.date))[0];
  const stp = (id, label, v, st) => '<div class="frow"><span>' + label + '</span><div class="stp"><button data-a="step" data-f="' + id + '" data-n="-' + st + '" aria-label="Меньше">−</button><input type="number" inputmode="decimal" id="' + id + '" value="' + v + '" aria-label="' + label + '"><button data-a="step" data-f="' + id + '" data-n="' + st + '" aria-label="Больше">+</button></div></div>';
  openSheet('<h3>Запись тренировки</h3><label class="f">Упражнение<select id="wEx">' + [...EXERCISES].sort((a, b) => a.name.localeCompare(b.name, 'ru')).map(x => '<option value="' + x.id + '"' + (x.id === e.id ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') + '</select></label>' +
    '<div class="fbox">' + stp('wSets', 'Подходы', prev ? prev.sets : 3, 1) + stp('wReps', 'Повторения', prev ? prev.reps : 10, 1) + stp('wWeight', 'Вес, кг', prev ? prev.weight : 0, 2.5) + '</div>' +
    '<label class="f">Дата<input type="date" id="wDate" value="' + todayK() + '" max="' + todayK() + '"></label>' +
    '<div><div class="mutd" style="margin:0 0 6px;font-weight:700">Куда пойдёт нагрузка</div><div id="wPrev"></div></div>' +
    '<p class="mutd" style="margin:0">Вес 0 значит упражнение с собственным весом.</p>' +
    '<div class="acts"><button class="btn gh" data-a="close">Отмена</button><button class="btn" data-a="wsave">Сохранить</button></div>', 'log');
  logPreview();
}
const num = id => Number(String(($(id) || {}).value || '').replace(',', '.')) || 0;
function logPreview() {
  const p = $('wPrev'); if (!p) return;
  const e = exById($('wEx').value); if (!e) return;
  const L = num('wSets') * num('wReps') * (num('wWeight') > 0 ? num('wWeight') : BW);
  p.innerHTML = Object.entries(e.split).sort((a, b) => b[1] - a[1]).map(([k, v]) => '<div class="pv"><span>' + esc(MUS[k]) + '</span><span class="pb"><i style="width:' + v + '%"></i></span><b>' + v + '%</b></div>').join('') + '<p class="mutd" style="margin:6px 0 0">Объём: ' + fmt(Math.round(L)) + ' кг·повт.</p>';
}
function saveWorkout() {
  const e = exById($('wEx').value); if (!e) return;
  const sets = Math.round(num('wSets')), reps = Math.round(num('wReps')), weight = Math.max(0, num('wWeight'));
  let date = $('wDate').value;
  if (!(sets >= 1) || !(reps >= 1)) { toast('Нужно хотя бы 1 подход и 1 повторение'); return; }
  if (!okDate(date) || date > todayK()) date = todayK();
  const w = {id:'w' + uid(), date, ex:e.id, name:e.name, sets, reps, weight, split:{...e.split}, demo:false, createdAt:Date.now()};
  DB.workouts.push(w); save();
  hideSheet(); if (history.state && history.state.sheet) history.back();
  T.sub = 'map'; T.flash = Object.keys(e.split);
  const top = Object.entries(e.split).sort((a, b) => b[1] - a[1])[0][0], vs = viewsOf(top);
  if (vs.length && !vs.includes(T.view)) setView(vs[0]);
  render(); window.scrollTo({top:0, behavior:'smooth'});
  clearTimeout(flashT); flashT = setTimeout(() => { T.flash = []; }, 1600);
  toast('Записано: ' + e.name, 'Отменить', () => { DB.workouts = DB.workouts.filter(x => x.id !== w.id); save(); render(); });
}
function openWelcome() {
  DB.ui.welcomed = true; save();
  openSheet('<h3>Привет! Это журнал тренировок</h3>' +
    '<p style="margin:0">Записывай упражнения, а карта мышц покажет, что нагружено и что уже восстановилось.</p>' +
    '<label class="f">Как тебя зовут (по желанию)<input type="text" id="wName" maxlength="30" autocomplete="off" enterkeyhint="done" value="' + esc(DB.profile.name) + '"></label>' +
    '<div class="f">Какую фигуру показывать<div class="seg"><label><input type="radio" name="wSex" value="m"' + (T.sex !== 'f' ? ' checked' : '') + '>Мужчина</label><label><input type="radio" name="wSex" value="f"' + (T.sex === 'f' ? ' checked' : '') + '>Женщина</label></div></div>' +
    '<p class="mutd" style="margin:0">Записи хранятся только на этом телефоне. Сейчас на карте демо-тренировки, их можно убрать одной кнопкой.' + (isIOS && !isStandalone() ? ' Совет: сначала поставь приложение на экран «Домой» (Поделиться → На экран „Домой“) и пользуйся уже оттуда: записи из Safari туда не переносятся.' : '') + '</p>' +
    '<button class="btn" data-a="welcome">Начать</button>', 'welcome');
}

/* ---------- export / import ---------- */
const exportObj = () => ({app:'trenirovki', format:1, exportedAt:new Date().toISOString(), profile:{...DB.profile}, workouts:DB.workouts.map(w => ({...w}))});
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
  return {id:String(w.id || 'w' + uid()).slice(0, 48), date:w.date, ex:e ? e.id : String(w.ex || '').slice(0, 48), name:String(w.name || (e && e.name) || 'Упражнение').slice(0, 80), sets, reps, weight:Math.max(0, +w.weight || 0), split, demo:!!w.demo, createdAt:+w.createdAt || parse(w.date).getTime()};
}
function readImport(text) {
  let o;
  try { o = JSON.parse(String(text || '').trim().replace(/^\uFEFF/, '')); } catch (e) { toast('Не получилось прочитать: это не похоже на копию тренировок'); return; }
  const arr = Array.isArray(o) ? o : o && Array.isArray(o.workouts) ? o.workouts : null;
  if (!arr) { toast('В этом файле нет списка тренировок'); return; }
  const ws = arr.map(cleanW).filter(Boolean);
  if (!ws.length) { toast('В файле не нашлось ни одной подходящей тренировки'); return; }
  T.imp = {ws, profile:o && o.profile && typeof o.profile === 'object' ? o.profile : null, skipped:arr.length - ws.length};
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
  const b = ev.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a;
  switch (a) {
    case 'close': closeSheet(); break;
    case 'sub': T.sub = b.dataset.v; render(); window.scrollTo(0, 0); break;
    case 'sex': setSex(b.dataset.v); render(); break;
    case 'view': setView(b.dataset.v); render(); break;
    case 'mode': T.mode = b.dataset.v; DB.ui.mode = T.mode; save(); render(); break;
    case 'sec': { const s = new Set(DB.ui.closed || []); s.has(b.dataset.s) ? s.delete(b.dataset.s) : s.add(b.dataset.s); DB.ui.closed = [...s]; save(); const c = b.closest('.card'); c.classList.toggle('closed', isC(b.dataset.s)); b.setAttribute('aria-expanded', String(!isC(b.dataset.s))); break; }
    case 'showon': setView(b.dataset.v); closeSheet(); T.sub = 'map'; render(); break;
    case 'mus': openMuscle(b.dataset.m); break;
    case 'pick': openPicker(''); break;
    case 'log': openLog(b.dataset.ex); break;
    case 'step': { const i = $(b.dataset.f); if (!i) return; const v = num(b.dataset.f) + Number(b.dataset.n); i.value = Math.max(0, Math.round(v * 10) / 10); logPreview(); break; }
    case 'wsave': saveWorkout(); break;
    case 'wdel': {
      if (!arm(b, 'Точно?')) return;
      const id = b.dataset.id, i = DB.workouts.findIndex(x => x.id === id); if (i < 0) return;
      const [w] = DB.workouts.splice(i, 1); save();
      if (T.sheet === 'mus') closeSheet();
      render();
      toast('Удалено: ' + (w.name || 'тренировка'), 'Отменить', () => { DB.workouts.push(w); save(); render(); });
      break;
    }
    case 'reset': {
      if (!b.dataset.go && !arm(b, 'Точно? Удалит все записи')) return;
      const old = DB.workouts; DB.workouts = demoSet(); save(); T.sub = 'map'; render();
      toast('Демо загружено', old.length ? 'Отменить' : '', old.length ? () => { DB.workouts = old; save(); render(); } : null);
      break;
    }
    case 'undemo': {
      const old = DB.workouts; if (!old.some(w => w.demo)) { toast('Демо-записей нет'); return; }
      DB.workouts = old.filter(w => !w.demo); save(); render();
      toast('Демо убрано, твои записи остались', 'Отменить', () => { DB.workouts = old; save(); render(); });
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
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'wSearch') openPicker(e.target.value);
  if (/^w(Sets|Reps|Weight)$/.test(e.target.id)) logPreview();
});
document.addEventListener('change', e => {
  if (e.target.id === 'wEx') logPreview();
  if (e.target.id === 'pName') { DB.profile.name = e.target.value.trim().slice(0, 30); save(); $('hSmall').textContent = DB.profile.name ? 'Привет, ' + DB.profile.name : 'Восстановление мышц'; }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && T.sheet) closeSheet();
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

/* ---------- install and offline ---------- */
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (T.sub !== 'hist') render(); });
window.addEventListener('appinstalled', () => { deferredInstall = null; render(); });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  const hadController = !!navigator.serviceWorker.controller;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      const offer = w => toast('Есть новая версия приложения', 'Обновить', () => w.postMessage('skip'));
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing; if (!w) return;
        w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
      });
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(err => console.warn('service worker', err));
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading || !hadController) return; reloading = true; location.reload(); });
  });
}

/* ---------- start ---------- */
if (FIRST) save();
render();
if (FIRST || !DB.ui.welcomed) openWelcome();
