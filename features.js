/* Gym: свои упражнения, рекорды, уровни, серии, значки, итоги, «Что нового».
   Файл грузится до app.js; функции вызываются только после старта приложения. */
'use strict';

/* ---------- что нового ----------
   Третий элемент записи — true, если версию показываем людям окном «Что нового» после обновления.
   По умолчанию не показываем: обновление ставится тихо, а окно включаем только для согласованных выпусков.
   Весь список всегда доступен в «Ещё → О приложении → Что нового». */
const CHANGELOG = [
  ['2.7.0', [
    'У каждого подхода свой вес: в записи подходы идут строками «вес × повторы», «+ подход» копирует предыдущий. Так записывается прогрессивная нагрузка, пирамида и любой другой порядок весов.',
    'На экране тренировки «Изменить» открывает все подходы упражнения за день, подходы пронумерованы.',
    'Новая иконка: человечек «Да!».',
    'Схемы нагрузки на выбор: прогрессивная, пирамида, обратная пирамида, топ-сет и бэк-офф, дроп-сет. Схема не обязательна: задаёшь вес, шаг и число подходов, и подходы заполняются сами.'
  ]],
  ['2.6.0', [
    'Новый вид, как в «Привычках 2027»: вкладки внизу, светлая и тёмная тема по настройке телефона, листание вкладок свайпом.',
    'На карте человечек спереди и сзади сразу, рядом. Фигура мужчины или женщины выбирается в «Ещё → Профиль».',
    'История по дням: у каждой тренировки свой человечек с её нагрузкой. Нажми на день, чтобы увидеть упражнения, итоги и мышцы этой тренировки.',
    'Записи можно изменять, а в прошедший день можно добавить упражнение.',
    'Надиктовка понимает список весов: «5 подходов по 12, вес 20 40 60 80 100». Хаммер узнаётся и латиницей.'
  ]],
  ['2.5.1', [
    'Надиктовка понимает список весов: «5 подходов по 12, вес 20 40 60 80 100»: пять подходов по 12 с этими весами.',
    'Хаммер узнаётся и латиницей (hammer, hummer) и с ошибками в написании.'
  ]],
  ['2.5.0', [
    'Надиктовка через распознавание речи телефона теперь включается и в приложении с экрана «Домой» на iPhone: текст появляется в поле по ходу речи.',
    'Во время записи видно красную точку, таймер, «Стоп» и «Отмена». «Отмена» возвращает текст, каким он был до записи.',
    'Если распознавание не включилось, приложение говорит почему (например, на iPhone выключены Siri или Диктовка) и предлагает микрофон клавиатуры.'
  ]],
  ['2.4.0', [
    'Кнопка микрофона показывает, что происходит: «Включаю микрофон…», затем красная кнопка и «Слушаю…», текст появляется в поле по ходу речи.',
    'Если распознавание в браузере не работает (как в приложении с экрана «Домой» на iPhone), кнопка открывает клавиатуру и крупно показывает, где на ней микрофон.',
    'Обновления ставятся тихо, окно «Что нового» показывается только для отдельных выпусков.'
  ]],
  ['2.3.0', [
    'Выбор упражнения с поиском: начни вводить название, например «жим», и останутся только подходящие. Есть быстрые фильтры по группам мышц: грудь, плечи, спина, руки, ноги, корпус.',
    'В справочнике появились жимы в Хаммере: от груди, под углом и вверх. «Тяга в Хаммере» тоже понимается.',
    'Надиктовка: одно упражнение на проверке — одна карточка, а разные веса — строки внутри неё.',
    'Если я не уверен в упражнении, не подставляю его молча, а прошу выбрать и предлагаю похожее.',
    'Поле «запас повторов» убрано из записи и из надиктовки. Новые записи сохраняются с обычным значением «1–2 в запасе», старые записи не меняются.'
  ]],
  ['2.2.0', [
    'У поля надиктовки появилась большая кнопка микрофона: нажми и говори.',
    'Где браузер умеет распознавать речь сам, запись идёт сразу по кнопке, текст появляется по ходу. Иначе кнопка открывает клавиатуру и подсказывает нажать её микрофон.',
    'На кнопке «Надиктовать» в окне записи теперь значок микрофона.'
  ]],
  ['2.1.0', [
    'Тренировку можно надиктовать: «Записать» → «Надиктовать», нажми микрофон на клавиатуре и скажи, например, «жим лёжа сто на пять, три подхода, присед сто сорок на три».',
    'Приложение само разбирает упражнения, вес, повторы и подходы, прямо на телефоне, без интернета и сторонних сервисов.',
    'Перед сохранением показывает, что поняло: всё можно поправить, а сомнительное подсвечено.',
    '«Вчера» или день недели меняют дату, «до отказа» и «два в запасе» ставят запас повторов.'
  ]],
  ['2.0.0', [
    'Приложение называется Gym и получило новую иконку с картой мышц.',
    'Демо-тренировки убраны: журнал начинается с чистого листа.',
    'В справочнике 120 упражнений, включая вариации приседа, жима и тяги, с техникой и частыми ошибками.',
    'Можно добавить своё упражнение и выбрать, какие мышцы оно нагружает.',
    'Нагрузка считается рабочими подходами: основной мышце целый подход, вспомогательной половина, как в исследованиях.',
    'Восстановление считается в часах и зависит от мышцы, числа подходов и запаса повторов.',
    'Свой вес в профиле: отжимания и подтягивания считаются от него.',
    'Уровни, опыт, серии недель, личные рекорды с салютом и значки. Есть и секретные.',
    'Раздел «Итоги»: неделя, месяц, график рекордов и мышцы, которые давно не нагружались.',
    'Старые записи переносятся в новый формат автоматически, перед этим на телефоне сохраняется резервная копия.'
  ]]
];
const verCmp = (a, b) => { const x = String(a || '0').split('.').map(Number), y = String(b || '0').split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
function openWhatsNew(from) {
  const items = CHANGELOG.filter(([v]) => !from || verCmp(v, from) > 0);
  const list = (items.length ? items : CHANGELOG.slice(0, 1)).map(([v, xs]) => '<div><div class="mutd" style="margin:0 0 6px;font-weight:800">Версия ' + v + '</div><ul class="steps">' + xs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>').join('');
  openSheet('<h3>Что нового</h3>' + list + '<p class="mutd" style="margin:0">Твои записи на месте: обновления их не трогают.</p><button class="btn" data-a="close">Понятно</button>', 'news');
}
function checkWhatsNew() {
  const was = DB.ui.lastVer;
  if (was === APP_VERSION) return;
  DB.ui.lastVer = APP_VERSION; save();
  const shown = CHANGELOG.filter(([v, , ann]) => ann && (!was || verCmp(v, was) > 0));
  if (!shown.length) return;
  openSheet('<h3>Что нового</h3>' + shown.map(([v, xs]) => '<div><div class="mutd" style="margin:0 0 6px;font-weight:800">Версия ' + v + '</div><ul class="steps">' + xs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>').join('') + '<p class="mutd" style="margin:0">Твои записи на месте: обновления их не трогают.</p><button class="btn" data-a="close">Понятно</button>', 'news');
}

/* ---------- свои упражнения ---------- */
function cleanC(c) {
  if (!c || typeof c !== 'object') return null;
  const name = String(c.name || '').trim().slice(0, 60); if (!name) return null;
  const m = {}; for (const k in (c.m || {})) if (MUS[k] && [1, .5, .25].includes(+c.m[k])) m[k] = +c.m[k];
  if (!Object.values(m).some(v => v === 1)) return null;
  return {id: /^c[\w-]{2,40}$/.test(String(c.id)) ? String(c.id) : 'c' + uid(), name, m, bw: [0, .65, 1].includes(+c.bw) ? +c.bw : 0};
}
function customCard() {
  return '<div class="card"><div class="chh"><h2>Свои упражнения</h2><small>' + (DB.custom.length ? DB.custom.length + ' ' + plural(DB.custom.length, 'упражнение', 'упражнения', 'упражнений') : 'пока нет') + '</small></div><div class="cb sh">' +
    DB.custom.map(c => '<div class="ex"><b>' + esc(c.name) + '</b><span class="sp">' + splitTxt(pctOf(c.m), null) + '</span><button class="gh" data-a="cdel" data-id="' + esc(c.id) + '">Удалить</button></div>').join('') +
    '<button class="btn gh" data-a="cnew">+ Добавить упражнение</button></div></div>';
}
const ROLE_NEXT = {0: .5, .5: 1, 1: 0};
const ROLE_TXT = {0: '', .5: 'помогает', 1: 'основная'};
function openCustom() {
  T.cm = T.cm || {};
  const body = GROUPS.map(([g, ms]) => '<div><div class="mutd" style="margin:6px 0 4px;font-weight:800">' + g + '</div><div class="mchips">' + ms.map(m => { const r = T.cm[m] || 0; return '<button class="mchip cm r' + String(r).replace('.', '') + '" data-a="crole" data-m="' + m + '"><i></i><b>' + MUS[m] + '</b><small>' + ROLE_TXT[r] + '</small></button>'; }).join('') + '</div></div>').join('');
  openSheet('<h3>Своё упражнение</h3><label class="f">Название<input type="text" id="cName" maxlength="60" autocomplete="off" value="' + esc(T.cName || '') + '" placeholder="например, жим с цепями"></label>' +
    '<div class="f">С собственным весом?<select id="cBw"><option value="0">Нет, только вес снаряда</option><option value="0.65"' + (T.cBw === .65 ? ' selected' : '') + '>Да, частично (как отжимания)</option><option value="1"' + (T.cBw === 1 ? ' selected' : '') + '>Да, весь вес (как подтягивания)</option></select></div>' +
    '<p class="mutd" style="margin:0">Нажимай на мышцы: первое нажатие — помогает (половина подхода), второе — основная (целый подход), третье — убрать. Нужна хотя бы одна основная.</p>' + body +
    '<div class="acts"><button class="btn gh" data-a="close">Отмена</button><button class="btn" data-a="csave">Сохранить</button></div>', 'custom');
}
function saveCustom() {
  const name = ($('cName').value || '').trim();
  if (!name) { toast('Напиши название упражнения'); return; }
  const c = cleanC({name, m: T.cm || {}, bw: +$('cBw').value});
  if (!c) { toast('Отметь хотя бы одну основную мышцу'); return; }
  DB.custom.push(c); refreshEx(); save();
  T.cm = {}; T.cName = ''; T.cBw = 0;
  toast('Добавлено: ' + c.name);
  openLog(c.id);
}

/* ---------- рекорды ---------- */
/* Расчётный максимум на 1 повтор по формуле Эпли: вес × (1 + повторы / 30). Надёжна примерно до 10–12 повторов. */
const NO_PR = new Set(['Кардио и прыжки']);
const prOk = w => { const e = exById(w.ex); return !(e && NO_PR.has(e.cat)) && +w.reps >= 1 && +w.reps <= 12 && wKg(w) > 0; };
const e1 = w => Math.round(wKg(w) * (1 + Math.min(12, +w.reps) / 30) * 10) / 10;
function bestOf(exId, before) {
  let b = null;
  for (const w of DB.workouts) { if (w.ex !== exId || !prOk(w) || (before && (w.createdAt || 0) >= before)) continue; const v = e1(w); if (!b || v > b.e) b = {e: v, w: wKg(w), r: +w.reps, d: w.date}; }
  return b;
}
function prCheck(w) {
  if (!prOk(w)) return null;
  const b = bestOf(w.ex), v = e1(w);
  return b && v > b.e + 0.05 ? {e: v, prev: b.e} : null;
}
/* Все рекорды по истории: каждый раз, когда расчётный максимум в упражнении превзошёл прошлый. */
function prEvents() {
  const best = {}, ev = [];
  [...DB.workouts].sort((a, b) => a.date.localeCompare(b.date) || (a.createdAt || 0) - (b.createdAt || 0)).forEach(w => {
    if (!prOk(w)) return; const v = e1(w), p = best[w.ex];
    if (p != null && v > p + 0.05) ev.push({w, e: v});
    if (p == null || v > p) best[w.ex] = v;
  });
  return {ev, best};
}

/* ---------- опыт, уровни, серии ---------- */
/* Опыт: 10 за запись упражнения + 5 за каждый подход (до 10) + 25 за рекорд. */
const LVL_T = ['Новичок', 'Новичок', 'Любитель', 'Любитель', 'Атлет', 'Атлет', 'Спортсмен', 'Спортсмен', 'Мастер железа', 'Мастер железа', 'Легенда зала'];
const xpNeed = L => 50 * L * (L + 1);
function gameState() {
  const pe = prEvents(), xp = DB.workouts.reduce((a, w) => a + 10 + 5 * Math.min(10, +w.sets || 0), 0) + 25 * pe.ev.length;
  let L = 0; while (xp >= xpNeed(L + 1)) L++;
  const lvl = L + 1, lo = xpNeed(L), hi = xpNeed(L + 1);
  /* недели с понедельника; неделя засчитана, если в ней 2 и больше тренировочных дня */
  const wkKey = k => { const d = parse(k), wd = (d.getDay() + 6) % 7; return key(add(d, -wd)); };
  const days = {}; DB.workouts.forEach(w => { if (okDate(w.date)) days[w.date] = 1; });
  const perWk = {}; Object.keys(days).forEach(d => { const k = wkKey(d); perWk[k] = (perWk[k] || 0) + 1; });
  const okWk = k => (perWk[k] || 0) >= 2;
  let cur = 0, wk = wkKey(todayK());
  if (!okWk(wk)) wk = key(add(parse(wk), -7));
  while (okWk(wk)) { cur++; wk = key(add(parse(wk), -7)); }
  let best = 0, run = 0; const ks = Object.keys(perWk).sort();
  if (ks.length) { for (let k = ks[0]; k <= wkKey(todayK()); k = key(add(parse(k), 7))) { run = okWk(k) ? run + 1 : 0; best = Math.max(best, run); } }
  return {xp, lvl, title: LVL_T[Math.min(LVL_T.length - 1, lvl - 1)], lo, hi, streak: cur, bestStreak: best, prs: pe.ev.length, best: pe.best, days: Object.keys(days).length, thisWk: perWk[wkKey(todayK())] || 0};
}

/* ---------- значки ---------- */
const maxW = (ids, g) => DB.workouts.reduce((a, w) => ids.includes(w.ex) ? Math.max(a, wKg(w)) : a, 0);
const hourOf = w => { const t = realTs(w); return t ? new Date(t).getHours() : null; };
const BADGES = [
  ['first', 'Первый шаг', 'Записать первую тренировку', (g) => DB.workouts.length >= 1],
  ['w10', 'Десятка', '10 записанных упражнений', (g) => DB.workouts.length >= 10],
  ['w50', 'Полсотни', '50 записанных упражнений', (g) => DB.workouts.length >= 50],
  ['w200', 'Двести', '200 записанных упражнений', (g) => DB.workouts.length >= 200],
  ['d30', 'Тридцать дней', '30 тренировочных дней', (g) => g.days >= 30],
  ['s4', 'Месяц без пропусков', '4 недели подряд по 2+ тренировки', (g) => g.bestStreak >= 4],
  ['s12', 'Квартал без пропусков', '12 недель подряд по 2+ тренировки', (g) => g.bestStreak >= 12],
  ['pr1', 'Первый рекорд', 'Побить свой расчётный максимум', (g) => g.prs >= 1],
  ['pr10', 'Коллекционер рекордов', '10 личных рекордов', (g) => g.prs >= 10],
  ['var20', 'Разносторонний', '20 разных упражнений', (g) => new Set(DB.workouts.map(w => w.ex)).size >= 20],
  ['b100', 'Сотка в жиме', 'Жим лёжа 100 кг', (g) => maxW(['bench', 'bench_pause', 'bench_cg', 'bench_wide', 'bench_spoto', 'bench_larsen'], g) >= 100],
  ['sq140', '140 в приседе', 'Присед со штангой 140 кг', (g) => maxW(['squat', 'squat_pause', 'box_squat', 'pin_squat', 'ssb_squat'], g) >= 140],
  ['dl200', 'Двести в тяге', 'Становая тяга 200 кг', (g) => maxW(['deadlift', 'sumo', 'deadlift_pause', 'deficit_dl'], g) >= 200],
  ['atlas', 'Полный атлас', 'Все 29 мышц нагружены за последние 7 дней', (g) => { const st = mState(); return Object.values(st).every(s => s.days != null && s.days <= 7); }],
  ['lvl5', 'Пятый уровень', 'Дойти до 5 уровня', (g) => g.lvl >= 5],
  ['early', 'Ранняя пташка', 'Секретный значок', (g) => DB.workouts.some(w => { const h = hourOf(w); return h != null && h >= 4 && h < 7; }), 1],
  ['owl', 'Ночная смена', 'Секретный значок', (g) => DB.workouts.some(w => { const h = hourOf(w); return h != null && (h >= 23 || h < 4); }), 1],
  ['answer', 'Ответ на главный вопрос', 'Секретный значок', (g) => DB.workouts.some(w => +w.weight === 42), 1],
  ['curious', 'Любопытный', 'Секретный значок', (g) => !!DB.ui.seen.egg, 1]
];
const earned = g => BADGES.filter(b => { try { return b[3](g); } catch (e) { return false; } }).map(b => b[0]);

/* ---------- празднование ---------- */
const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function confetti() {
  if (calm()) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr, x = c.getContext('2d');
  const cols = ['#ff453a', '#ff9f0a', '#ffd60a', '#32d74b', '#0a84ff', '#bf5af2'];
  const ps = Array.from({length: 140}, () => ({x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 18 * dpr, vy: (-Math.random() * 16 - 6) * dpr, s: (5 + Math.random() * 6) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[Math.random() * cols.length | 0]}));
  const t0 = performance.now();
  (function f(t) {
    const k = (t - t0) / 1900; x.clearRect(0, 0, W, H);
    for (const p of ps) { p.vy += .55 * dpr; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.globalAlpha = Math.max(0, 1 - k); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }
    if (k < 1) requestAnimationFrame(f); else c.remove();
  })(t0);
}
function celebrate(title, sub) {
  let el = $('cel'); if (!el) { el = document.createElement('div'); el.id = 'cel'; el.className = 'cel'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = '<b>' + esc(title) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '');
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(celebrate.t); celebrate.t = setTimeout(() => el.classList.remove('show'), 4200);
  confetti(); if (navigator.vibrate) try { navigator.vibrate([30, 40, 30]); } catch (e) {}
}
function checkRewards() {
  const g = gameState(), seen = DB.ui.seen, got = earned(g), fresh = got.filter(id => !seen.badges.includes(id));
  const out = [];
  if (seen.level && g.lvl > seen.level) out.push(['Новый уровень: ' + g.lvl, g.title]);
  seen.level = g.lvl;
  fresh.forEach(id => { const b = BADGES.find(x => x[0] === id); out.push(['Новый значок: ' + b[1], b[4] ? 'Секретный значок открыт' : b[2]]); });
  seen.badges = got.concat(seen.badges.filter(id => !got.includes(id)));
  save();
  return out;
}
function afterSave(w, pr) {
  const out = [];
  if (pr) out.push(['Новый рекорд!', w.name + ': расчётный максимум ' + fmt(pr.e) + ' кг (было ' + fmt(pr.prev) + ')']);
  out.push(...checkRewards());
  out.forEach((o, i) => setTimeout(() => celebrate(o[0], o[1]), 700 + i * 2600));
}

/* ---------- итоги ---------- */
function rangeStats(from, to) {
  const ws = DB.workouts.filter(w => okDate(w.date) && w.date >= from && w.date <= to);
  const mus = {}; let sets = 0, ton = 0; const days = new Set();
  ws.forEach(w => { days.add(w.date); sets += +w.sets || 0; ton += wLoad(w); const cf = coefOf(w), R = rirOf(w.rir); for (const m in cf) mus[m] = (mus[m] || 0) + (+w.sets || 0) * cf[m] * R[2]; });
  return {n: ws.length, days: days.size, sets, ton, mus};
}
const delta = (a, b, unit) => { if (!b) return ''; const d = Math.round((a - b) / b * 100); return ' <span class="dl ' + (d >= 0 ? 'up' : 'dn') + '">' + (d >= 0 ? '+' : '') + d + '%</span>'; };
const fmtT = t => t >= 10000 ? fmt(Math.round(t / 100) / 10) + ' т' : fmt(Math.round(t)) + ' кг';
function prChart(exId) {
  const pts = DB.workouts.filter(w => w.ex === exId && prOk(w)).map(w => ({d: w.date, e: e1(w)})).sort((a, b) => a.d.localeCompare(b.d));
  if (pts.length < 2) return '<p class="mutd" style="margin:0">Для графика нужно хотя бы две записи этого упражнения с весом.</p>';
  const byD = {}; pts.forEach(p => { byD[p.d] = Math.max(byD[p.d] || 0, p.e); });
  const ds = Object.keys(byD).sort(), t0 = parse(ds[0]).getTime(), t1 = Math.max(t0 + 864e5, parse(ds[ds.length - 1]).getTime());
  const vs = ds.map(d => byD[d]), lo = Math.min(...vs) * .95, hi = Math.max(...vs) * 1.03, W = 320, H = 150, P = 26;
  const X = d => P + (parse(d).getTime() - t0) / (t1 - t0) * (W - P - 8), Y = v => H - 18 - (v - lo) / (hi - lo || 1) * (H - 30);
  let run = 0; const best = ds.map(d => (run = Math.max(run, byD[d])));
  const line = ds.map((d, i) => (i ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(best[i]).toFixed(1)).join(' ');
  const dots = ds.map(d => '<circle cx="' + X(d).toFixed(1) + '" cy="' + Y(byD[d]).toFixed(1) + '" r="3"/>').join('');
  const fd = k => { const x = parse(k); return x.getDate() + ' ' + MG[x.getMonth()].slice(0, 3); };
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="График расчётного максимума"><text x="2" y="' + (Y(hi / 1.03) + 4) + '">' + Math.round(hi / 1.03) + '</text><text x="2" y="' + (Y(lo / .95) + 4) + '">' + Math.round(lo / .95) + '</text><path class="ln" d="' + line + '"/>' + dots + '<text x="' + P + '" y="' + (H - 2) + '">' + fd(ds[0]) + '</text><text x="' + (W - 8) + '" y="' + (H - 2) + '" text-anchor="end">' + fd(ds[ds.length - 1]) + '</text></svg><p class="mutd" style="margin:4px 0 0">Линия — лучший расчётный максимум на эту дату, точки — максимум в каждой тренировке.</p>';
}
function renderStats(el) {
  const g = gameState(), td = parse(todayK()), wd = (td.getDay() + 6) % 7;
  const wFrom = key(add(td, -wd)), lwFrom = key(add(td, -wd - 7)), lwTo = key(add(td, -wd - 1));
  const tw = rangeStats(wFrom, todayK()), lw = rangeStats(lwFrom, lwTo), mo = rangeStats(key(add(td, -29)), todayK());
  const topM = Object.entries(tw.mus).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([m, v]) => SHORT[m] + ' ' + fmt(Math.round(v * 2) / 2)).join(', ');
  const st = mState(), forgot = Object.keys(MUS).filter(m => st[m].days == null || st[m].days > 7).sort((a, b) => (st[b].days ?? 999) - (st[a].days ?? 999));
  const prList = Object.keys(g.best).map(id => ({id, e: g.best[id], ex: exById(id)})).filter(x => x.ex).sort((a, b) => b.e - a.e);
  T.prEx = T.prEx && g.best[T.prEx] != null ? T.prEx : (prList[0] || {}).id;
  const cal = Array.from({length: 30}, (_, i) => { const k = key(add(td, i - 29)), n = DB.workouts.filter(w => w.date === k).reduce((a, w) => a + (+w.sets || 0), 0); return '<i class="c' + (n ? n < 8 ? 1 : n < 16 ? 2 : 3 : 0) + '" title="' + k + ': ' + n + ' подходов"></i>'; }).join('');
  const got = new Set(DB.ui.seen.badges);
  el.innerHTML =
    '<div class="card"><div class="chh"><h2>Уровень ' + g.lvl + ' · ' + g.title + '</h2><small>' + fmt(g.xp) + ' опыта, до следующего уровня ' + fmt(g.hi - g.xp) + '</small></div><div class="cb sh"><div class="xpb"><i style="width:' + Math.round((g.xp - g.lo) / (g.hi - g.lo) * 100) + '%"></i></div>' +
      '<div class="stats"><div><b>' + g.streak + '</b><small>' + plural(g.streak, 'неделя', 'недели', 'недель') + ' подряд</small></div><div><b>' + g.bestStreak + '</b><small>лучшая серия</small></div><div><b>' + g.prs + '</b><small>' + plural(g.prs, 'рекорд', 'рекорда', 'рекордов') + '</small></div></div>' +
      '<p class="mutd" style="margin:0">Неделя в серии засчитывается, если в ней 2 и больше тренировочных дня. На этой неделе: ' + g.thisWk + '. Опыт: 10 за упражнение, 5 за подход, 25 за рекорд.</p></div></div>' +
    '<div class="card"><div class="chh"><h2>Эта неделя</h2><small>с понедельника, в сравнении с прошлой</small></div><div class="cb sh"><div class="stats"><div><b>' + tw.days + delta(tw.days, lw.days) + '</b><small>дней</small></div><div><b>' + tw.sets + delta(tw.sets, lw.sets) + '</b><small>подходов</small></div><div><b>' + fmtT(tw.ton) + '</b><small>объём' + delta(tw.ton, lw.ton) + '</small></div></div>' +
      '<p class="mutd" style="margin:0">' + (topM ? 'Больше всего рабочих подходов: ' + esc(topM) + '.' : 'На этой неделе тренировок пока нет.') + '</p></div></div>' +
    '<div class="card"><div class="chh"><h2>30 дней</h2><small>' + mo.days + ' ' + plural(mo.days, 'тренировочный день', 'тренировочных дня', 'тренировочных дней') + ', ' + mo.sets + ' ' + plural(mo.sets, 'подход', 'подхода', 'подходов') + ', ' + fmtT(mo.ton) + '</small></div><div class="cb sh"><div class="cal">' + cal + '</div><p class="mutd" style="margin:0">Каждая клетка — день, ярче — больше подходов.</p></div></div>' +
    '<div class="card"><div class="chh"><h2>Рекорды</h2><small>расчётный максимум на 1 повтор по формуле Эпли</small></div><div class="cb sh">' +
      (prList.length ? '<label class="f">Упражнение<select id="prEx">' + prList.map(x => '<option value="' + x.id + '"' + (x.id === T.prEx ? ' selected' : '') + '>' + esc(x.ex.name) + ' — ' + fmt(x.e) + ' кг</option>').join('') + '</select></label>' + prChart(T.prEx) : '<p class="mutd" style="margin:0">Рекорды появятся, когда запишешь упражнения с весом.</p>') + '</div></div>' +
    '<div class="card"><div class="chh"><h2>Давно не нагружались</h2><small>больше 7 дней или ни разу</small></div><div class="cb sh">' +
      (forgot.length ? '<div class="mchips">' + forgot.map(m => '<button class="mchip" data-a="mus" data-m="' + m + '"><i style="background:#5a5f6d"></i><b>' + MUS[m] + '</b><small>' + (st[m].days == null ? 'не было' : ago(st[m].days)) + '</small></button>').join('') + '</div>' : '<p class="mutd" style="margin:0">Все мышцы нагружались за последнюю неделю.</p>') + '</div></div>' +
    '<div class="card"><div class="chh"><h2>Значки</h2><small>' + BADGES.filter(b => got.has(b[0])).length + ' из ' + BADGES.length + '</small></div><div class="cb sh"><div class="bdg">' +
      BADGES.map(b => { const ok = got.has(b[0]); return '<div class="' + (ok ? 'ok' : '') + '"><b>' + (ok || !b[4] ? esc(b[1]) : '???') + '</b><small>' + (ok || !b[4] ? esc(b[2]) : 'Секретный значок') + '</small></div>'; }).join('') + '</div></div></div>' +
    '<div style="height:12px"></div>';
}
document.addEventListener('change', e => { if (e.target.id === 'prEx') { T.prEx = e.target.value; render(); } if (e.target.id === 'cBw') T.cBw = +e.target.value; });
document.addEventListener('input', e => { if (e.target.id === 'cName') T.cName = e.target.value; });

/* ---------- пасхалка: 7 нажатий на название ---------- */
let eggN = 0, eggT = 0;
document.addEventListener('click', e => {
  if (!e.target.closest('.hd h1')) return;
  const now = Date.now(); eggN = now - eggT < 700 ? eggN + 1 : 1; eggT = now;
  if (eggN >= 7) { eggN = 0; if (!DB.ui.seen.egg) { DB.ui.seen.egg = 1; save(); checkRewards(); celebrate('Ты нашёл пасхалку!', 'Значок «Любопытный» твой'); } else celebrate('Лёгкий вес!', 'Ну что, ещё подход?'); }
});

/* ---------- действия ---------- */
function featClick(a, b) {
  switch (a) {
    case 'cnew': T.cm = {}; T.cName = ''; T.cBw = 0; openCustom(); break;
    case 'crole': { const m = b.dataset.m; T.cm[m] = ROLE_NEXT[T.cm[m] || 0]; if (!T.cm[m]) delete T.cm[m]; const pn = $('pn'), y = pn.scrollTop; openCustom(); pn.scrollTop = y; break; }
    case 'csave': saveCustom(); break;
    case 'cdel': {
      if (!arm(b, 'Точно? Записи останутся')) return;
      const i = DB.custom.findIndex(c => c.id === b.dataset.id); if (i < 0) return;
      const [c] = DB.custom.splice(i, 1); refreshEx(); save(); render();
      toast('Удалено: ' + c.name, 'Отменить', () => { DB.custom.push(c); refreshEx(); save(); render(); });
      break;
    }
    case 'whatsnew': openWhatsNew(null); break;
    default: if (typeof voiceClick === 'function') voiceClick(a, b); break;
    case 'bkexport': {
      const k = backups().pop(); if (!k) return;
      const blob = new Blob([localStorage.getItem(k)], {type: 'application/json'}), url = URL.createObjectURL(blob), el = document.createElement('a');
      el.href = url; el.download = 'gym-backup-' + k.split('-backup-')[1] + '.json'; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
      break;
    }
  }
}
