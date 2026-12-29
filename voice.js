/* Gym: голосовой ввод тренировки.
   Человек диктует текст микрофоном клавиатуры (или кнопкой «Говорить», где браузер это умеет),
   а разбор идёт прямо в приложении по правилам, без интернета и сторонних сервисов.
   Перед сохранением всё показывается на проверку, ничего не пишется в журнал без подтверждения.
   VP.parse(text, exercises, opts) — чистая функция, её можно проверять отдельно (training-app-build/voicetest.js). */
'use strict';
const VP = (() => {
  /* ---------- числа словами ---------- */
  const NW = {};
  const addN = (v, kind, ...ws) => ws.forEach(w => { NW[w] = {v, kind}; });
  addN(0, 'U', 'ноль', 'нуль');
  addN(1, 'U', 'один', 'одного', 'одному');
  addN(2, 'U', 'два', 'две', 'двух', 'двум', 'пару', 'пара', 'парочку');
  addN(3, 'U', 'три', 'трех', 'трем');
  addN(4, 'U', 'четыре', 'четырех', 'четырем');
  [[5, 'пять'], [6, 'шесть'], [7, 'семь'], [8, 'восемь', 'восьми'], [9, 'девять'], [10, 'десять'], [11, 'одиннадцать'], [12, 'двенадцать'], [13, 'тринадцать'], [14, 'четырнадцать'], [15, 'пятнадцать'], [16, 'шестнадцать'], [17, 'семнадцать'], [18, 'восемнадцать'], [19, 'девятнадцать']]
    .forEach(([v, w, alt]) => addN(v, v < 10 ? 'U' : 'D', w, alt || w.replace(/ь$/, 'и')));
  addN(20, 'T', 'двадцать', 'двадцати'); addN(30, 'T', 'тридцать', 'тридцати'); addN(40, 'T', 'сорок', 'сорока');
  addN(50, 'T', 'пятьдесят', 'пятидесяти', 'полтинник'); addN(60, 'T', 'шестьдесят', 'шестидесяти'); addN(70, 'T', 'семьдесят', 'семидесяти');
  addN(80, 'T', 'восемьдесят', 'восьмидесяти'); addN(90, 'T', 'девяносто', 'девяноста');
  addN(100, 'H', 'сто', 'ста', 'сотка', 'сотку', 'сотки', 'сотке', 'соткой', 'сотня', 'сотню', 'сотней'); addN(200, 'H', 'двести', 'двухсот'); addN(300, 'H', 'триста', 'трехсот');
  addN(400, 'H', 'четыреста', 'четырехсот'); addN(500, 'H', 'пятьсот', 'пятисот'); addN(600, 'H', 'шестьсот', 'шестисот');
  addN(700, 'H', 'семьсот', 'семисот'); addN(800, 'H', 'восемьсот', 'восьмисот'); addN(900, 'H', 'девятьсот', 'девятисот');
  addN(1.5, 'X', 'полтора', 'полторы');
  const NEXT = {H: 'TDU', T: 'U'};

  /* ---------- служебные слова ---------- */
  const U_W = /^(кг|кгс|кило|килограмм[а-я]*|кил)$/, U_R = /^(раз|раза|разок|повтор[а-я]*|повт|сек|секунд[а-я]*)$/, U_S = /^(подход[а-я]*|сет|сета|сетов|сеты|серии|серий|серия)$/;
  const CONN = {на: 'на', x: 'на', х: 'на', по: 'по', с: 'с', со: 'с', весом: 'с', вес: 'с', плюс: 'плюс', добавкой: 'плюс', отягощением: 'плюс'};
  const DELIM_W = new Set(['потом', 'затем', 'дальше', 'после', 'и', 'а', 'также', 'еще', 'ещё', 'следом', 'далее', 'после этого']);
  const FILLER = new Set(('сделал сделала делал делала сделали было был была были у меня я мы ну вот так значит короче это всего где-то где то примерно около рабочий рабочих рабочие рабочим ' +
    'разминка разминки разминочный разминочные разминку легко тяжело нормально хорошо отлично первый второй третий четвертый пятый шестой седьмой последний последние последнем первом втором третьем ' +
    'сначала начал начала начали закончил закончила тоже самое то же итак ок окей тренировка тренировки тренировку тренировке своим собственным свой весом вес чистых чисто примерно ' +
    'подхода подходе повторе потом еще ещё').split(' '));
  const STOP = new Set(['с', 'со', 'на', 'в', 'во', 'к', 'ко', 'по', 'и', 'до', 'из', 'за', 'от', 'под', 'над', 'у', 'о', 'об', 'для', 'при', 'без']);
  const DAYS = {понедельник: 1, вторник: 2, среда: 3, среду: 3, четверг: 4, пятница: 5, пятницу: 5, суббота: 6, субботу: 6, воскресенье: 0};

  /* ---------- синонимы упражнений: как их называют в зале ---------- */
  const SYN = {
    bench: ['жим лежа', 'жим', 'жал', 'жала', 'жали', 'жим штанги', 'жим штанги лежа', 'бенч', 'жим на горизонтальной', 'жим на горизонтальной скамье'],
    bench_pause: ['жим с паузой', 'жим лежа с паузой', 'паузный жим'], bench_cg: ['узкий жим', 'жим узким', 'жим узким хватом'], bench_wide: ['широкий жим', 'жим широким хватом'],
    bench_spoto: ['спото', 'спото пресс'], bench_larsen: ['ларсен', 'жим ларсена'], floor_press: ['жим с пола'], pin_press: ['жим с бруска', 'жим с упоров', 'брусок'],
    incline_bench: ['жим на наклонной', 'наклонный жим', 'жим под углом', 'жим штанги под углом'], decline_bench: ['жим головой вниз', 'жим на обратной наклонной'],
    db_bench: ['жим гантелей', 'жим гантелей лежа', 'гантели лежа', 'жал гантели', 'жим гантелями'], incline_db: ['жим гантелей под углом', 'гантели на наклонной', 'жим гантелей на наклонной'],
    machine_chest: ['жим в тренажере', 'жим от груди'],
    hammer_chest: ['жим в хаммере', 'хаммер', 'жим хаммер', 'хаммер на грудь', 'жим в рычажном', 'рычажный жим', 'жим в хамере', 'хамер'], hammer_incline: ['хаммер под углом', 'жим в хаммере под углом', 'хаммер на наклоне', 'жим в хаммере на верх груди'], hammer_shoulder: ['хаммер вверх', 'жим в хаммере вверх', 'хаммер на плечи', 'жим в хаммере сидя', 'жим вверх в хаммере'], smith_bench: ['жим в смите', 'смит'],
    pushup: ['отжимания', 'отжимание', 'отжимания от пола', 'отжимался', 'отжималась'], pushup_knee: ['отжимания с колен'], dips: ['брусья', 'отжимания на брусьях', 'брусьях'],
    fly: ['разводка', 'разводка гантелей', 'разводка лежа'], cable_fly: ['кроссовер', 'сведение в кроссовере', 'сведения в кроссовере'], pec_deck: ['бабочка', 'бабочке'], pullover: ['пуловер'],
    ohp: ['армейский жим', 'армейка', 'жим стоя', 'жим над головой', 'жим штанги стоя', 'армейский'], push_press: ['швунг', 'жимовой швунг'],
    db_press_seated: ['жим гантелей сидя', 'жим сидя'], arnold: ['арнольд', 'жим арнольда'], machine_shoulder: ['жим вверх в тренажере'],
    lateral: ['махи', 'махи в стороны', 'махи гантелями', 'разведения в стороны', 'махи на среднюю дельту'], cable_lateral: ['махи на блоке'], front_raise: ['подъем перед собой', 'махи перед собой'],
    upright_row: ['протяжка', 'тяга к подбородку'], rear_fly: ['разводка в наклоне', 'махи в наклоне', 'задняя дельта', 'на заднюю дельту'], reverse_pec_deck: ['обратная бабочка'],
    face_pull: ['фейс пул', 'фейспул', 'тяга к лицу', 'тяга каната к лицу'], shrug: ['шраги', 'шраги со штангой'], db_shrug: ['шраги с гантелями'],
    pullup: ['подтягивания', 'подтягивание', 'подтягиваний', 'подтягивался', 'подтягивалась', 'подтянулся', 'турник', 'подтягивания прямым'], chinup: ['подтягивания обратным', 'подтягивания обратным хватом'],
    lat_pulldown: ['верхний блок', 'тяга верхнего блока', 'вертикальная тяга', 'тяга верхнего', 'верхняя тяга'], close_pulldown: ['верхний блок узким', 'тяга верхнего блока узким'],
    straight_arm: ['пуловер на блоке'], row: ['тяга в наклоне', 'тяга штанги в наклоне', 'тяга штанги к поясу', 'тяга к поясу'], pendlay: ['пендли', 'тяга пендли'],
    db_row: ['тяга гантели', 'тяга гантели в наклоне', 'тяга гантели одной рукой'], cable_row: ['нижний блок', 'тяга нижнего блока', 'горизонтальная тяга', 'горизонтальный блок', 'тяга горизонтального блока'],
    tbar_row: ['т гриф', 'т-гриф', 'тяга т грифа', 'тяга т-грифа'], chest_row: ['тяга с упором', 'тяга с упором грудью'], machine_row: ['тяга в тренажере', 'рычажная тяга', 'тяга в хаммере', 'хаммер тяга'], inverted_row: ['австралийские', 'австралийские подтягивания'],
    deadlift: ['становая', 'становая тяга', 'тяга', 'тянул', 'тянула', 'тянули', 'становуха', 'становую', 'становой', 'классическая тяга', 'тяга классика', 'классика'], sumo: ['сумо', 'тяга сумо', 'становая сумо'],
    deadlift_pause: ['тяга с паузой', 'становая с паузой'], deficit_dl: ['тяга с дефицитом', 'тяга с подставки', 'дефицит', 'становая с дефицитом'], block_pull: ['тяга с плинтов', 'с плинтов', 'тяга с блоков', 'плинты'],
    trap_bar: ['трэп гриф', 'трэп-гриф', 'трап гриф', 'трап-гриф', 'тяга в трэп грифе', 'трэпбар'], rdl: ['румынская тяга', 'румынка', 'румынская', 'румынскую'], sldl: ['тяга на прямых ногах', 'мертвая тяга', 'мертвую тягу', 'мертвая'],
    good_morning: ['гуд морнинг', 'гудморнинг', 'наклоны со штангой', 'наклоны'], hyperext: ['гиперэкстензия', 'гиперэкстензии', 'гипер'], reverse_hyper: ['обратная гиперэкстензия', 'обратная гипер'],
    hip_thrust: ['ягодичный мост', 'хип траст', 'хиптраст', 'мост со штангой', 'ягодичный мостик со штангой'], glute_bridge: ['ягодичный мостик', 'мостик'], kickback_cable: ['отведение ноги назад', 'отведения ноги'], kb_swing: ['махи гирей', 'свинг', 'свинги', 'гиря'],
    squat: ['присед', 'приседания', 'приседание', 'при сед', 'приседал', 'приседала', 'приседе', 'приседы', 'присед со штангой', 'приседания со штангой', 'сквот', 'присяд', 'приседали'], squat_pause: ['присед с паузой', 'приседания с паузой', 'паузный присед'],
    box_squat: ['присед на ящик', 'присед на тумбу', 'приседания на ящик', 'бокс'], pin_squat: ['присед с упоров', 'приседания с упоров'], ssb_squat: ['ssb', 'безопасный гриф', 'присед с безопасным грифом'],
    front_squat: ['фронтальный присед', 'фронтальные приседания', 'фронталка', 'фронтальные'], goblet_squat: ['гоблет', 'гоблет присед'], bw_squat: ['приседания без веса', 'приседания с собственным весом'],
    hack_squat: ['гакк', 'гак', 'гакк присед', 'гакк машина', 'гак машина'], smith_squat: ['присед в смите', 'приседания в смите'], leg_press: ['жим ногами', 'платформа', 'жим платформы', 'жим ног'],
    bulgarian: ['болгарские', 'болгарские выпады', 'болгарские приседания', 'болгарка', 'болгарский сплит'], lunge: ['выпады', 'выпады с гантелями'], walking_lunge: ['выпады в ходьбе', 'выпады в движении'], step_up: ['зашагивания', 'зашагивание на тумбу'],
    leg_ext: ['разгибания ног', 'разгибание ног', 'разгибания ног сидя'], leg_curl: ['сгибания ног', 'сгибание ног', 'бицепс бедра', 'сгибания ног лежа'], seated_leg_curl: ['сгибания ног сидя'], nordic: ['нордические', 'нордик'],
    abduction: ['отведение ног', 'разведение ног', 'отведения'], adduction: ['сведение ног', 'сведения ног'], calf_raise: ['икры', 'подъем на носки', 'на носки', 'носки', 'икроножные'], seated_calf: ['икры сидя', 'носки сидя'],
    curl: ['бицепс', 'штанга на бицепс', 'подъем штанги на бицепс', 'сгибания со штангой', 'бицуха'], db_curl: ['гантели на бицепс', 'бицепс с гантелями', 'сгибания с гантелями'], preacher: ['скотт', 'скамья скотта', 'бицепс на скотте'],
    cable_curl: ['бицепс на блоке'], hammer: ['молотки', 'молоток', 'молотки с гантелями', 'молотки на бицепс'], reverse_curl: ['обратный хват на бицепс', 'сгибания обратным хватом'],
    pushdown: ['трицепс на блоке', 'разгибания на блоке', 'разгибание на блоке', 'трицепс', 'канат на трицепс'], overhead_ext: ['разгибания из-за головы', 'трицепс из-за головы', 'разгибание из-за головы'],
    french: ['французский жим', 'француз', 'французский'], jm_press: ['джей эм', 'jm', 'jm жим', 'джейэм'], farmer: ['фермер', 'прогулка фермера', 'фермерская прогулка', 'фермерская'], dead_hang: ['вис', 'вис на турнике'],
    crunch: ['скручивания', 'пресс', 'скручивание'], cable_crunch: ['скручивания на блоке', 'молитва'], leg_raise: ['подъем ног', 'подъемы ног', 'подъем ног в висе'], ab_wheel: ['ролик', 'ролик для пресса'],
    plank: ['планка', 'планку'], side_plank: ['боковая планка'], russian_twist: ['русские скручивания'], woodchop: ['дровосек'], pallof: ['паллоф', 'жим паллофа'],
    run: ['бег', 'пробежка'], bike: ['велосипед', 'велотренажер'], rower: ['гребля', 'гребной'], jump_rope: ['скакалка'], box_jump: ['прыжки на тумбу', 'прыжки']
  };

  /* ---------- сравнение слов ---------- */
  const SUF = ['иями', 'ями', 'ами', 'ого', 'его', 'ему', 'ому', 'ыми', 'ими', 'ией', 'ой', 'ей', 'ий', 'ый', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ую', 'юю', 'ия', 'ья', 'ов', 'ев', 'ам', 'ям', 'ах', 'ях', 'ом', 'ем', 'ию', 'ью', 'а', 'я', 'о', 'е', 'ы', 'и', 'у', 'ю', 'ь', 'й'];
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\b(?:h[ua]m+[ae]?r[a-z]*|hummer|hamer)\b/g, 'хаммер').replace(/(^|[^а-я])(?:хамм?[эе]р[а-я]*|хумм?ер[а-я]*|хамр[а-я]*)/g, '$1хаммер');
  const stem = w => { for (const s of SUF) if (w.endsWith(s) && w.length - s.length >= 3) return w.slice(0, -s.length); return w; };
  const words = s => norm(s).replace(/\([^)]*\)/g, m => ' ' + m.slice(1, -1) + ' ').replace(/[^a-zа-я0-9-]+/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w)).map(stem);
  function lev1(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  const tm = (a, b) => { if (a === b) return 1; const [s, l] = a.length <= b.length ? [a, b] : [b, a]; if (s.length >= 4 && l.startsWith(s)) return .9; if (s.length >= 5 && lev1(a, b)) return .8; return 0; };
  function score(Q, V) {
    let q = 0, qn = 0; const vh = new Set();
    for (const a of Q) { let best = 0, bi = -1; V.forEach((b, i) => { const m = tm(a, b); if (m > best) { best = m; bi = i; } }); if (best) { q += best; qn++; vh.add(bi); } }
    return {s: 2 * q - (V.length - vh.size), qn, vn: vh.size, vl: V.length};
  }
  let IDX = null, IDX_SRC = null;
  function index(exs) {
    if (IDX && IDX_SRC === exs) return IDX;
    IDX_SRC = exs;
    IDX = exs.map((e, i) => ({e, i, vs: [...(SYN[e.id] || []), e.name].map(words).filter(v => v.length)}));
    IDX.vocab = [...new Set(IDX.flatMap(x => x.vs.flat()))];
    return IDX;
  }
  /* Лучшее упражнение для слов Q. used — упражнения, которые человек уже записывал: при равенстве им приоритет. */
  function match(Q, exs, used) {
    if (!Q.length) return null;
    let best = null;
    const ix = index(exs), Qc = Q.filter(a => ix.vocab.some(b => tm(a, b))), qlen = Qc.length || Q.length; /* слова вроде «дошёл», «с блином» не снижают уверенность */
    for (const x of ix) {
      for (const V of x.vs) {
        const r = score(Q, V); if (!r.qn) continue;
        const s = r.s + (used && used.has(x.e.id) ? .3 : 0) + (x.e.custom ? .2 : 0);
        if (!best || s > best.s + 1e-9 || (Math.abs(s - best.s) < 1e-9 && x.i < best.i)) best = {e: x.e, s, i: x.i, conf: Math.min(1, r.qn / qlen), full: r.vn === r.vl};
      }
    }
    return best && best.s > 0 ? best : null;
  }

  /* ---------- разбор текста на кусочки ---------- */
  function tokens(text) {
    let s = norm(text).replace(/[×*]/g, ' x ').replace(/\+/g, ' плюс ').replace(/(\d)([a-zа-я])/g, '$1 $2').replace(/([a-zа-я])(\d)/g, '$1 $2');
    const raw = s.match(/\d+(?:[.,]\d{1,2}(?!\d))?|[a-zа-я]+(?:-[a-zа-я]+)*|[.,;:!?\n]/g) || [];
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const t = raw[i];
      if (/^\d/.test(t)) { out.push({k: 'n', v: parseFloat(t.replace(',', '.')), raw: t, dig: true}); continue; }
      if (/^[.,;:!?\n]$/.test(t)) { out.push({k: 'd', raw: t}); continue; }
      if (NW[t]) {
        let v = NW[t].v, kind = NW[t].kind, r = t;
        while (i + 1 < raw.length && NW[raw[i + 1]] && NEXT[kind] && NEXT[kind].includes(NW[raw[i + 1]].kind)) { i++; v += NW[raw[i]].v; kind = NW[raw[i]].kind; r += ' ' + raw[i]; }
        out.push({k: 'n', v, raw: r}); continue;
      }
      out.push({k: 'w', w: t, raw: t});
    }
    /* «с половиной», единицы измерения сразу после числа */
    for (let i = 0; i < out.length; i++) {
      const t = out[i]; if (t.k !== 'n') continue;
      if (out[i + 1] && out[i + 1].w === 'с' && out[i + 2] && /^половин/.test(out[i + 2].w || '')) { t.v += .5; t.raw += ' с половиной'; out.splice(i + 1, 2); }
      const u = out[i + 1] && out[i + 1].k === 'w' ? out[i + 1].w : '';
      if (U_W.test(u)) t.u = 'w'; else if (U_R.test(u)) t.u = 'r'; else if (U_S.test(u)) t.u = 's';
      if (t.u) { t.raw += ' ' + out[i + 1].raw; out.splice(i + 1, 1); }
    }
    return out;
  }

  function lastDow(dow, today) { const d = new Date(today); while (d.getDay() !== dow) d.setDate(d.getDate() - 1); return d; }
  function specials(t, today) {
    let date = null;
    const W = i => t[i] && t[i].k === 'w' ? t[i].w : '';
    for (let i = 0; i < t.length; i++) {
      const w = W(i); if (!w) continue;
      /* дата */
      if (w === 'сегодня' || w === 'вчера' || w === 'позавчера' || DAYS[w] != null) {
        const d = new Date(today);
        if (w === 'вчера') d.setDate(d.getDate() - 1); else if (w === 'позавчера') d.setDate(d.getDate() - 2); else if (DAYS[w] != null) d.setTime(lastDow(DAYS[w], today).getTime());
        date = d; const from = (W(i - 1) === 'в' || W(i - 1) === 'во') ? i - 1 : i; t.splice(from, i - from + 1); i = from - 1; continue;
      }
      /* запас повторов */
      if (/^отказ/.test(w)) { const from = ['до', 'в', 'на'].includes(W(i - 1)) ? i - 1 : i; t.splice(from, i - from + 1, {k: 'rir', v: 'f', raw: 'до отказа'}); i = from; continue; }
      if (/^запас/.test(w)) {
        let n = null, a = i, b = i;
        if (t[i + 1] && t[i + 1].k === 'n' && !t[i + 1].u) { n = t[i + 1]; b = i + 1; if (W(i - 1) === 'в') a = i - 1; }
        else if (W(i - 1) === 'в' && t[i - 2] && t[i - 2].k === 'n') { n = t[i - 2]; a = i - 2; }
        else if (t[i - 1] && t[i - 1].k === 'n') { n = t[i - 1]; a = i - 1; }
        else if (W(i - 1) === 'в') a = i - 1;
        const v = n ? (n.v <= 2 ? '12' : n.v <= 4 ? '34' : '5') : null;
        t.splice(a, b - a + 1, ...(v ? [{k: 'rir', v, raw: 'в запасе ' + n.raw}] : [])); i = a; continue;
      }
      /* «ещё подход», «плюс два подхода» */
      if (w === 'еще' || w === 'ещё' || w === 'плюс') {
        let j = i + 1; if (W(j) === 'еще' || W(j) === 'ещё') j++;
        let n = 0, end = -1;
        if (t[j] && t[j].k === 'n' && t[j].u === 's') { n = t[j].v; end = j; }
        else if (U_S.test(W(j))) { n = 1; end = j; }
        else if (t[j] && t[j].k === 'n' && t[j].v === 1 && U_S.test(W(j + 1))) { n = 1; end = j + 1; }
        if (end >= 0) {
          let k = end + 1; while (t[k] && t[k].k === 'd') k++;
          const item = t[k] && t[k].k === 'n' ? {k: 'd', raw: ','} : {k: 'add', v: n, raw: t.slice(i, end + 1).map(x => x.raw).join(' ')};
          t.splice(i, end - i + 1, item); continue;
        }
      }
    }
    /* список весов: «вес 20 40 60 80 100», «с весом 20, 40 и 60», «5 подходов по 12 на 20 40 60 80 100».
       Это вес каждого подхода, а не пары «вес на повторы». */
    const WMARK = /^(вес|веса|весом|весами|весе|весах)$/;
    for (let i = 0; i < t.length; i++) {
      const w = W(i), isW = WMARK.test(w), isNa = w === 'на';
      if (!isW && !isNa) continue;
      const vals = []; let j = i + 1, end = i;
      while (j < t.length) {
        const x = t[j];
        if (x.k === 'n' && (!x.u || x.u === 'w')) { vals.push(x.v); end = j; j++; continue; }
        if ((x.k === 'd' && x.raw !== '.' && x.raw !== '\n') || W(j) === 'и' || W(j) === 'потом' || W(j) === 'затем') { j++; continue; }
        break;
      }
      if (vals.length < (isW ? 2 : 3) || !vals.every(v => v > 0 && v <= 600)) continue;
      if (isNa) {
        /* «на» — только если повторы уже названы («по 12», «12 повторений») и веса растут или все от 20 кг */
        let k = i - 1, reps = false; while (k >= 0 && t[k].k !== 'w') { if (t[k].k === 'n' && t[k].u === 'r') reps = true; k--; }
        if (k >= 0 && t[k].w === 'по' && t[k + 1] && t[k + 1].k === 'n') reps = true;
        let kk = i - 1; while (kk >= 0 && t[kk].k !== 'w') kk--; if (!reps) { for (let q = kk + 1; q < i; q++) if (t[q].k === 'n' && t[q - 1] && t[q - 1].w === 'по') reps = true; }
        const up = vals.every((v, q) => !q || v >= vals[q - 1]);
        if (!reps || !(up || vals.every(v => v >= 20))) continue;
      }
      const from = W(i - 1) === 'с' || W(i - 1) === 'со' ? i - 1 : i;
      t.splice(from, end - from + 1, {k: 'wl', v: vals, raw: t.slice(from, end + 1).map(x => x.raw).join(' ')});
      i = from;
    }
    /* предлоги перед числами — связки; служебные слова убираем */
    const out = [];
    for (let i = 0; i < t.length; i++) {
      const x = t[i];
      if (x.k === 'w' && CONN[x.w] && t[i + 1] && t[i + 1].k === 'n') { t[i + 1].link = CONN[x.w]; t[i + 1].raw = x.raw + ' ' + t[i + 1].raw; if (CONN[x.w] === 'с' && out.length && out[out.length - 1].w === 'с') out.pop(); continue; }
      if (x.k === 'w' && CONN[x.w] && t[i + 1] && t[i + 1].k === 'w' && CONN[t[i + 1].w] && t[i + 2] && t[i + 2].k === 'n') { continue; }
      if (x.k === 'w' && DELIM_W.has(x.w)) { out.push({k: 'd', raw: x.raw}); continue; }
      if (x.k === 'w' && (FILLER.has(x.w) || U_W.test(x.w) || U_R.test(x.w) || U_S.test(x.w))) continue;
      out.push(x);
    }
    return {t: out, date};
  }

  /* ---------- раскладка чисел: вес, повторы, подходы ---------- */
  const OK = {w: v => v > 0 && v <= 600, r: v => v >= 1 && v <= 300 && Number.isInteger(v), s: v => v >= 1 && v <= 20 && Number.isInteger(v)};
  function assign(nums, kind) {
    const sl = {w: null, r: null, s: null}, who = nums.map(() => null), left = new Set();
    const put = (i, k) => { if (sl[k] == null) { sl[k] = nums[i].v; who[i] = k; return true; } return false; };
    nums.forEach((n, i) => { if (n.u && !put(i, n.u)) left.add(i); });
    nums.forEach((n, i) => { if (n.u && n.link === 'по') { const j = i - 1; if (j >= 0 && !who[j] && !left.has(j) && !nums[j].u && !nums[j].link) put(j, 's'); } });
    nums.forEach((n, i) => {
      if (who[i] || left.has(i) || n.u) return;
      if (n.link === 'по') {
        const j0 = i - 1;
        /* «три раза по десять»: первое число — подходы */
        const heavy = kind === 'w' && n.v > 30 && sl.w == null;
        if (j0 >= 0 && !heavy && nums[j0].u === 'r' && who[j0] === 'r' && sl.s == null) { sl.r = null; who[j0] = null; put(j0, 's'); }
        /* «по 30 на 10» — по 30 кг; «3х8 по 80» — по 80 кг */
        const wFirst = kind !== 'bw' && sl.w == null && ((nums[i + 1] && nums[i + 1].link === 'на' && !nums[i + 1].u) || (i >= 2 && !nums[i - 1].u && !nums[i - 2].u && !who[i - 1] && !who[i - 2]));
        if (wFirst || (heavy && sl.r != null)) put(i, 'w');
        else if (!put(i, 'r') && !(kind === 'bw') && !put(i, 'w')) left.add(i);
        const j = i - 1; if (j >= 0 && !who[j] && !left.has(j) && !nums[j].u && !nums[j].link) put(j, 's');
      } else if (n.link === 'с' || n.link === 'плюс') { if (!put(i, 'w')) left.add(i); }
    });
    if (kind === 'core' && nums.length === 1 && !nums[0].u && !nums[0].link) put(0, 'r');
    /* вес назван отдельно: если он после пары чисел, пара — подходы и повторы («пять на пять с сотней»), если до — повторы и подходы */
    const wi = who.indexOf('w');
    nums.forEach((n, i) => {
      if (who[i] || left.has(i)) return;
      const order = kind === 'bw' ? ['r', 's'] : wi >= 0 && i < wi ? ['s', 'r'] : ['w', 'r', 's'];
      const k = order.find(k => sl[k] == null); if (!k || !put(i, k)) left.add(i);
    });
    for (const k of ['w', 'r', 's']) if (sl[k] != null && !OK[k](sl[k])) { const i = who.indexOf(k); who[i] = null; left.add(i); sl[k] = null; }
    return {sl, who, left};
  }
  function canAccept(g, n, kind, afterDelim) {
    if (!g.nums.length) return true;
    if (kind === 'core') kind = 'w';
    const a0 = assign(g.nums, kind), a1 = assign(g.nums.concat([n]), kind);
    if (!n.u && !n.link && (kind === 'bw' || afterDelim) && a0.sl.r != null) return false;
    if (a1.left.size > a0.left.size) return false;
    /* «три по восемь»: число перед «по» становится подходами, поэтому его роль может поменяться */
    const last = g.nums.length - 1, po = n.link === 'по' && (!g.nums[last].u || g.nums[last].u === 'r') && !g.nums[last].link;
    /* вес назван после чисел («пять на пять с сотней»): маленькое число, принятое за вес, становится подходами */
    const wLate = !afterDelim && (n.u === 'w' || n.link === 'с' || n.link === 'по') && a0.sl.s == null;
    for (let i = 0; i < g.nums.length; i++) {
      if (a0.who[i] === a1.who[i] || (po && i === last)) continue;
      if (wLate && a0.who[i] === 'w' && !g.nums[i].u && g.nums[i].v <= 20 && Number.isInteger(g.nums[i].v)) continue;
      if (wLate && a0.who[i] === 'r' && !g.nums[i].u) continue;
      if (g.nums[i].link === 'по' && n.link === 'на') continue;
      return false;
    }
    return true;
  }
  const kindOf = e => !e ? 'w' : +e.bw > 0 ? 'bw' : (e.cat === 'Корпус' || e.cat === 'Кардио и прыжки') ? 'core' : 'w';

  /* ---------- главный разбор ---------- */
  function parse(text, exs, opts) {
    opts = opts || {};
    const today = opts.today ? new Date(opts.today) : new Date();
    const used = opts.used || null;
    const sp = specials(tokens(text), today), t = sp.t;
    const ents = []; let E = null, g = null, afterD = false;
    const newE = () => ({names: [], brk: [], groups: [], src: [], rir: null});
    const closeG = () => { if (g && (g.nums.length || g.add)) E.groups.push(g); g = null; };
    const closeE = () => { if (!E) return; closeG(); if (E.names.length || E.groups.length) ents.push(E); E = null; };
    for (const x of t) {
      if (x.k === 'd') { afterD = true; if (E) E.src.push(x.raw); continue; }
      if (x.k === 'w') {
        if (E && (E.groups.length || (g && g.nums.length))) { if (STOP.has(x.w)) { continue; } closeE(); }
        if (!E) E = newE();
        if (STOP.has(x.w) && !E.names.length) continue;
        if (afterD && E.names.length) E.brk.push(E.names.length);
        E.names.push(x.w); E.src.push(x.raw); afterD = false; continue;
      }
      if (!E) E = newE();
      E.src.push(x.raw);
      if (x.k === 'wl') { closeG(); E.wl = (E.wl || []).concat(x.v); afterD = false; continue; }
      if (x.k === 'rir') { const tgt = g && g.nums.length ? g : E.groups[E.groups.length - 1]; if (tgt) tgt.rir = x.v; else E.rir = x.v; afterD = false; continue; }
      if (x.k === 'add') { closeG(); const last = E.groups[E.groups.length - 1]; if (last) last.add = (last.add || 0) + x.v; else E.groups.push({nums: [], add: x.v}); afterD = false; continue; }
      if (x.k === 'n') {
        E._kind = E._kind || null;
        const kind = kindOf(E.names.length ? (match(E.names.map(stem).filter(w => !STOP.has(w)), exs, used) || {}).e : null);
        if (!g) g = {nums: []};
        else if (!canAccept(g, x, kind, afterD)) { closeG(); g = {nums: []}; }
        g.nums.push(x); afterD = false;
      }
    }
    closeE();
    /* числа сказаны раньше названия: «три подхода по восемь подтягиваний» */
    for (let i = 0; i < ents.length - 1; i++) {
      const a = ents[i], b = ents[i + 1];
      if (!a.names.length && a.groups.length && b.names.length) { b.groups = a.groups.concat(b.groups); b.src = a.src.concat(b.src); b.rir = b.rir || a.rir; if (a.wl) b.wl = a.wl.concat(b.wl || []); ents.splice(i, 1); i--; }
    }
    /* название разорвано запятой: «жим лёжа, присед 140 на 3» — два упражнения */
    const outE = [];
    for (const e of ents) {
      const Q = e.names.map(stem).filter(w => !STOP.has(w)), full = match(Q, exs, used);
      if (e.brk.length && (!full || full.conf < 1)) {
        const k = e.brk[0], L = e.names.slice(0, k).map(stem).filter(w => !STOP.has(w)), R = e.names.slice(k).map(stem).filter(w => !STOP.has(w));
        const ml = match(L, exs, used), mr = match(R, exs, used);
        if (ml && mr && ml.conf >= .5 && mr.conf >= .5) {
          outE.push({names: e.names.slice(0, k), groups: [], src: e.names.slice(0, k), rir: null, m: ml});
          outE.push(Object.assign({}, e, {names: e.names.slice(k), m: mr})); continue;
        }
      }
      e.m = full; outE.push(e);
    }
    const rows = [], left = [];
    outE.forEach((e, gi) => {
      /* слова совпали меньше чем на две трети — не подставляем упражнение молча, а предлагаем выбрать */
      const weak = e.m && e.m.conf < .6, ex = e.m && !weak ? e.m.e : null, kind = kindOf(ex), name = e.names.join(' ');
      const src = e.src.join(' ').replace(/\s+([.,;:!?])/g, '$1').replace(/\n/g, ' ').trim();
      if (!ex && !weak && !e.groups.length) { if (name) left.push(name); return; }
      const gs = [];
      for (const G of e.groups) {
        const a = assign(G.nums, kind);
        a.left.forEach(i => left.push(G.nums[i].raw + (name ? ' (' + name + ')' : '')));
        const r = {w: a.sl.w, r: a.sl.r, s: a.sl.s, rir: G.rir || e.rir || null, add: G.add || 0, fl: {}};
        const prev = gs[gs.length - 1];
        if (r.w != null && r.r == null && r.s == null && prev && prev.w == null && prev.r != null) { prev.w = r.w; continue; } /* «пять по пять … сто» */
        if (r.w == null && r.r == null && prev) { /* «три подхода» или «ещё подход» после подхода */
          if (r.s != null) { if (prev.fl.s === 'assumed' || prev.s == null) { prev.s = r.s; delete prev.fl.s; } else prev.s += r.s; }
          prev.add += r.add; if (r.rir) prev.rir = r.rir; continue;
        }
        gs.push(r);
        if (r.s == null) { r.s = 1; r.fl.s = 'assumed'; }
      }
      for (const r of gs) { if (r.add) { r.s += r.add; delete r.fl.s; } }
      /* список весов: по одному подходу на каждый вес с названными повторами */
      if (e.wl && e.wl.length) {
        const plain = gs.filter(r => r.w == null), keep = gs.filter(r => r.w != null);
        const rr = (plain.find(r => r.r != null) || {}).r, ss = (plain.find(r => r.s != null && !r.fl.s) || {}).s;
        const n = e.wl.length, odd = ss != null && ss !== n;
        gs.length = 0; keep.forEach(r => gs.push(r));
        e.wl.forEach(w => gs.push({w, r: rr == null ? null : rr, s: 1, rir: null, add: 0, fl: odd ? {s: 'wl'} : {}, wl: odd ? [ss, n] : null}));
      }
      /* одинаковые подходы подряд складываем: «сто на пять, сто на пять» */
      const merged = [];
      for (const r of gs) { const p = merged[merged.length - 1]; if (p && p.w === r.w && p.r === r.r && p.r != null && p.rir === r.rir) { p.s += r.s; delete p.fl.s; } else merged.push(r); }
      if (!merged.length) merged.push({w: null, r: null, s: 1, rir: e.rir, fl: {s: 'assumed'}});
      for (const r of merged) {
        const fl = r.fl;
        if (r.r == null) fl.r = 'missing';
        if (r.w == null) { if (kind !== 'bw' && kind !== 'core') fl.w = 'missing'; r.w = 0; }
        if (!ex) fl.ex = 'missing'; else if (!e.m.full && e.m.conf < 1) fl.ex = 'guess';
        rows.push({ex: ex ? ex.id : '', sug: weak ? e.m.e.id : '', heard: name, src, w: r.w, r: r.r, s: r.s, rir: r.rir || null, fl, g: gi, wl: r.wl || null});
      }
    });
    return {rows, left, date: sp.date};
  }
  /* несколько лучших упражнений для поиска: нечёткое совпадение по словам и синонимам */
  function rank(q, exs, k) {
    const Q = words(q); if (!Q.length) return [];
    const out = [];
    for (const x of index(exs)) { let b = null; for (const V of x.vs) { const r = score(Q, V); if (r.qn && (!b || r.s > b)) b = r.s; } if (b != null && b > 0) out.push([b, x.i, x.e]); }
    return out.sort((a, c) => c[0] - a[0] || a[1] - c[1]).slice(0, k || 8).map(x => x[2]);
  }
  return {parse, match, rank, words, tokens, norm, SYN};
})();
if (typeof module !== 'undefined') module.exports = VP;

/* ---------- экран надиктовки и проверки ---------- */
if (typeof document !== 'undefined') {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  const vEx = () => EXERCISES;
  const usedSet = () => new Set(DB.workouts.map(w => w.ex));
  const exOpts = sel => '<option value=""' + (sel ? '' : ' selected') + '>— выбери упражнение —</option>' + EX_CATS.concat(['Свои упражнения']).map(c => { const xs = EXERCISES.filter(x => x.cat === c); return xs.length ? '<optgroup label="' + esc(c) + '">' + xs.map(x => '<option value="' + x.id + '"' + (x.id === sel ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') + '</optgroup>' : ''; }).join('');
  const MIC = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>';
  window.VMIC = MIC;
  /* Два режима кнопки микрофона.
     1) Распознавание браузера (везде, где есть webkitSpeechRecognition, с 2.5.0 и в приложении с экрана «Домой» на iPhone):
        запись по кнопке, текст сразу появляется в поле, «Стоп» и «Отмена». На iPhone ему нужны Siri и Диктовка.
     2) Клавиатура: если распознавания нет. Кнопка тогда — <label> поля, нажатие само открывает клавиатуру,
        а крупная подсказка показывает, где на клавиатуре микрофон. Если распознавание не запустилось, показываем ту же подсказку
        с причиной, но ничего не запоминаем: следующее нажатие пробует снова. */
  /* С версии 2.5.0 распознавание браузера пробуем везде, и в приложении с экрана «Домой» на iPhone тоже. Клавиатура — если его нет вовсе или оно не сработало. */
  const kbOnly = () => !SR;
  let interim = '', wd = 0, quietT = 0;
  const micHtml = () => kbOnly()
    ? '<label for="vTxt" class="vmic" id="vMic" data-a="vmic" role="button" aria-label="Надиктовать голосом через клавиатуру">' + MIC + '</label>'
    : '<button class="vmic" id="vMic" data-a="vmic" aria-label="Надиктовать голосом">' + MIC + '</button>';
  window.openVoice = function () {
    if (DB.ui && DB.ui.srOff) { delete DB.ui.srOff; save(); } /* старый запрет из 2.4.0 больше не нужен */
    stopRec();
    openSheet('<h3>Надиктовать тренировку</h3>' +
      '<p class="mutd" style="margin:0">Нажми на микрофон и говори. Можно сразу несколько упражнений. Перед сохранением я покажу, что понял, и всё можно поправить.</p>' +
      '<div class="vstat" id="vStat" aria-live="polite" hidden></div>' +
      '<div class="vbox" id="vBox"><textarea id="vTxt" class="vtxt" autocomplete="off" aria-label="Что было на тренировке" placeholder="Нажми на микрофон справа и скажи, например: жим лёжа сто на пять, три подхода, присед сто сорок на три">' + esc(T.vText || '') + '</textarea>' +
      micHtml() + '</div>' +
      '<details><summary>Как говорить, чтобы я понял</summary><ul class="steps">' +
        '<li>Сначала упражнение, потом вес и повторы: «жим лёжа сто на пять».</li>' +
        '<li>Подходы: «три подхода», «на три» в конце («сто на пять на три») или «три по восемь».</li>' +
        '<li>Разные подходы просто подряд: «сто на пять, сто десять на три».</li>' +
        '<li>Свой вес: «подтягивания десять, восемь, шесть» или «подтягивания плюс двадцать на пять».</li>' +
        '<li>«Ещё подход» добавит подход к предыдущему.</li>' +
        '<li>«Вчера», «позавчера» или день недели поменяют дату.</li>' +
      '</ul></details>' +
      '<div class="acts"><button class="btn gh" data-a="close">Отмена</button><button class="btn" data-a="vparse">Разобрать</button></div>', 'voice');
  };
  /* kind: '' обычная подсказка, 'rec' идёт запись, 'kb' подсказка про клавиатуру, 'err' не получилось */
  function stat(html, kind) { const el = $('vStat'); if (!el) return; el.hidden = !html; el.innerHTML = html || ''; el.className = 'vstat' + (kind ? ' ' + kind : ''); }
  function micState(s) { const b = $('vMic'); if (b) { b.classList.toggle('on', s === 'on'); b.classList.toggle('wait', s === 'wait'); b.setAttribute('aria-label', s ? 'Остановить запись' : 'Надиктовать голосом'); } const x = $('vBox'); if (x) x.classList.toggle('rec', s === 'on'); }
  const KB_ICON = '<span class="kbmic">' + MIC + '</span>';
  function keyboardWay(why) {
    const ta = $('vTxt'); if (ta) { try { ta.focus(); const n = ta.value.length; ta.setSelectionRange(n, n); } catch (e) {} }
    const x = $('vBox'); if (x) { x.classList.remove('kb'); void x.offsetWidth; x.classList.add('kb'); }
    stat((why ? '<b>' + esc(why) + '</b><br>' : '') + 'Открой клавиатуру, нажав на поле, и нажми на ней значок ' + KB_ICON + ' (внизу, рядом с пробелом). Говори, текст будет появляться в поле. Закончишь — нажми «Разобрать».', why ? 'err' : 'kb');
  }
  /* Распознавание браузера не заработало: объясняем почему и ведём к микрофону клавиатуры.
     Ничего не запоминаем: следующее нажатие на микрофон снова попробует распознавание (например, после включения Siri). */
  const SIRI_HINT = 'На iPhone распознаванию в приложении нужны Siri и Диктовка: включи их в Настройки → Siri и в Настройки → Основные → Клавиатура → Диктовка, потом нажми на микрофон ещё раз.';
  function srFailed(why, siri) {
    keyboardWay(why + (siri && isIOS ? ' ' + SIRI_HINT : '') + ' Или надиктуй через клавиатуру:');
  }
  let srT0 = 0, srTick = 0;
  function srPanel() {
    stat('<div class="vrecp"><span class="vdot"></span><b id="vTime">0:00</b><span class="vlive">Слушаю…</span>' +
      '<button class="btn vstop" data-a="vstop">Стоп</button><button class="btn gh vcan" data-a="vcancel">Отмена</button></div>' +
      '<small id="vRecHint">Говори, текст появляется в поле.</small>', 'rec');
    srT0 = Date.now(); clearInterval(srTick);
    srTick = setInterval(() => { const t = $('vTime'); if (!rec || !t) { clearInterval(srTick); return; } t.textContent = mmss((Date.now() - srT0) / 1000); }, 250);
  }
  const recHint = h => { const el = $('vRecHint'); if (el) el.textContent = h; };
  function stopRec() {
    clearTimeout(wd); clearTimeout(quietT); clearInterval(srTick);
    const was = !!rec;
    if (rec) { const r = rec; rec = null; try { r.stop(); } catch (e) {} }
    interim = ''; micState('');
    const el = $('vStat'), ta = $('vTxt');
    if (el && el.classList.contains('rec')) stat(was && ta && ta.value.trim() ? 'Готово, текст в поле. Проверь и нажми «Разобрать» или надиктуй ещё.' : '');
  }
  /* «Отмена»: останавливаем и возвращаем текст, каким он был до нажатия на микрофон */
  function cancelRec() {
    const r = rec; if (!r) return;
    clearTimeout(wd); clearTimeout(quietT); clearInterval(srTick); rec = null;
    try { r.abort ? r.abort() : r.stop(); } catch (e) {}
    const ta = $('vTxt'); if (ta && r._base != null) { ta.value = r._base; T.vText = ta.value; }
    micState(''); stat('Запись отменена.');
  }
  function micTap() {
    if (rec) { stopRec(); return; }
    if (kbOnly()) { keyboardWay(''); return; }
    try {
      const r = new SR(); r.lang = 'ru-RU'; r.continuous = true; r.interimResults = true;
      let got = false, started = false;
      const base = (($('vTxt') || {}).value || '').trim(), N = x => VP.norm(x).replace(/[^a-zа-я0-9]+/g, ' ').trim();
      r._base = ($('vTxt') || {}).value || '';
      const listening = () => {
        if (rec !== r || started) return; started = true; clearTimeout(wd); micState('on'); srPanel();
        quietT = setTimeout(() => { if (rec === r && !got) recHint('Пока не слышу речь. Если говоришь, а текста нет, на iPhone это бывает со второй записи: закрой приложение смахиванием и открой снова. Или нажми «Отмена» и надиктуй через клавиатуру.'); }, 7000);
      };
      r.onstart = listening; r.onaudiostart = listening;
      /* Текст собираем заново из всех результатов: Safari на iPhone иногда повторяет уже сказанное целиком, такие повторы отбрасываем */
      r.onresult = ev => {
        listening();
        if (rec !== r) return;
        const ta = $('vTxt'); if (!ta) return; got = true; clearTimeout(quietT);
        const parts = []; let inter = '';
        for (let i = 0; i < ev.results.length; i++) {
          const t = String(ev.results[i][0].transcript || '').trim(); if (!t) continue;
          if (ev.results[i].isFinal) { const l = parts[parts.length - 1]; if (l && N(t).startsWith(N(l))) parts[parts.length - 1] = t; else if (!(l && N(l).endsWith(N(t)))) parts.push(t); }
          else inter = inter ? inter + ' ' + t : t;
        }
        let txt = parts.join(' ');
        if (inter && !N(txt).endsWith(N(inter))) txt = txt && N(inter).startsWith(N(txt)) ? inter : (txt ? txt + ' ' : '') + inter;
        ta.value = (base ? base + ' ' : '') + txt; T.vText = ta.value; ta.scrollTop = ta.scrollHeight;
        recHint('Говори дальше или нажми «Стоп».');
      };
      r.onerror = ev => {
        if (rec !== r) return; rec = null; clearTimeout(wd); clearTimeout(quietT); clearInterval(srTick); micState('');
        const e = ev && ev.error;
        if (e === 'aborted') { stat(got ? 'Готово, текст в поле. Проверь и нажми «Разобрать».' : ''); return; }
        if (e === 'no-speech') { stat('Ничего не услышал. Нажми на микрофон ещё раз и говори.', 'err'); return; }
        if (e === 'service-not-allowed') { srFailed('Распознавание речи на телефоне выключено (service-not-allowed).', true); return; }
        if (e === 'not-allowed') { srFailed('Нет разрешения на микрофон или распознавание речи (not-allowed). Разреши их, когда телефон спросит, или в Настройки → Safari.', true); return; }
        if (e === 'audio-capture') { srFailed('Микрофон не записывает (audio-capture). На iPhone это бывает со второй записи: закрой приложение смахиванием и открой снова.', false); return; }
        if (e === 'network') { srFailed('Распознаванию нужен интернет (network).', false); return; }
        srFailed('Распознавание речи не сработало (' + (e || 'ошибка') + ').', true);
      };
      r.onend = () => {
        if (rec !== r) return; rec = null; clearTimeout(wd); clearTimeout(quietT); clearInterval(srTick); micState('');
        if (!started) { srFailed('Распознавание речи не запустилось.', true); return; }
        stat(got ? 'Готово, текст в поле. Проверь и нажми «Разобрать» или надиктуй ещё.' : 'Ничего не услышал. Нажми на микрофон ещё раз и говори.', got ? '' : 'err');
      };
      rec = r; micState('wait'); stat('Включаю микрофон…', 'rec');
      r.start();
      /* телефон молчит и не начинает запись — распознавание здесь не работает (часто выключены Siri или Диктовка) */
      wd = setTimeout(() => { if (rec === r && !started) { rec = null; try { r.abort ? r.abort() : r.stop(); } catch (e) {} micState(''); srFailed('Распознавание речи не запустилось за 3 секунды.', true); } }, 3000);
    } catch (e) { rec = null; micState(''); srFailed('Распознавание речи не запустилось.', true); }
  }
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function doParse() {
    stopRec();
    const text = ($('vTxt') || {}).value || '';
    T.vText = text;
    if (!text.trim()) { toast('Сначала надиктуй или напиши тренировку'); return; }
    const p = VP.parse(text, vEx(), {used: usedSet()});
    if (!p.rows.length) { toast('Не нашёл в тексте ни одного упражнения. Попробуй начать с названия: «жим лёжа сто на пять»'); return; }
    T.vRows = p.rows; T.vLeft = p.left; T.vDate = p.date ? key(p.date) : todayK();
    if (T.vDate > todayK()) T.vDate = todayK();
    openReview();
  }
  /* ---------- выбор упражнения: поиск и группы мышц (общий для записи, надиктовки и проверки) ---------- */
  const XG = [['all', 'Все'], ['chest', 'Грудь'], ['shoulders', 'Плечи'], ['back', 'Спина'], ['arms', 'Руки'], ['legs', 'Ноги'], ['core', 'Корпус'], ['cardio', 'Кардио'], ['own', 'Свои']];
  const MG2 = {pecs: 'chest', serratus: 'chest', delt_front: 'shoulders', delt_side: 'shoulders', delt_rear: 'shoulders', traps_upper: 'back', traps_mid: 'back', lats: 'back', teres: 'back', infraspinatus: 'back', erectors: 'back', biceps: 'arms', triceps: 'arms', brachioradialis: 'arms', forearm_flex: 'arms', forearm_ext: 'arms', abs: 'core', obliques: 'core'};
  const grpOfM = m => MG2[m] || 'legs';
  const grpHas = (e, g) => g === 'all' || (g === 'own' ? !!e.custom : g === 'cardio' ? e.cat === 'Кардио и прыжки' : Object.keys(e.m).some(k => +e.m[k] >= 1 && grpOfM(k) === g));
  const splitW = x => VP.norm(x).split(/[^a-zа-я0-9]+/).filter(Boolean);
  function exSearch(q, g) {
    const list = EXERCISES.filter(e => grpHas(e, g)), n = VP.norm(q).trim();
    if (!n) return {list, fuzzy: false};
    const toks = splitW(n), hit = [];
    for (const e of list) {
      const nw = splitW(e.name), sw = splitW((VP.SYN[e.id] || []).join(' ')), mw = splitW(Object.keys(e.m).filter(k => +e.m[k] >= .5 && MUS[k]).map(k => MUS[k] + ' ' + SHORT[k]).join(' '));
      const all = nw.concat(sw, mw);
      if (!toks.every(t => all.some(w => w.startsWith(t)))) continue;
      const nm = VP.norm(e.name);
      hit.push([(nm.startsWith(n) ? 6 : 0) + (nm.includes(n) ? 3 : 0) + 2 * toks.filter(t => nw.some(w => w.startsWith(t))).length + toks.filter(t => sw.some(w => w.startsWith(t))).length, e]);
    }
    if (hit.length) return {list: hit.sort((a, b) => b[0] - a[0]).map(x => x[1]), fuzzy: false};
    return {list: VP.rank(q, list, 8), fuzzy: true};
  }
  const xRow = (e, cur) => '<button class="pk' + (e.id === cur ? ' cur' : '') + '" data-a="xpick" data-ex="' + e.id + '"><b>' + esc(e.name) + '</b><span>' + splitTxt(e.split, null) + '</span></button>';
  function xListHtml() {
    const x = T.xc, r = exSearch(x.q, x.g);
    if (!r.list.length) return '<p class="mutd" style="margin:0">Ничего не нашлось.' + (x.g !== 'all' ? ' Попробуй группу «Все».' : '') + (x.own ? ' Можно добавить своё упражнение.' : '') + '</p>';
    if (r.fuzzy) return '<p class="mutd" style="margin:0">Точно такого нет. Похожие:</p>' + r.list.map(e => xRow(e, x.cur)).join('');
    if (x.q || x.g !== 'all') return r.list.map(e => xRow(e, x.cur)).join('');
    const cats = [...new Set(r.list.map(e => e.cat))];
    return cats.map(c => '<div class="mutd" style="margin:8px 2px 0;font-weight:800">' + esc(c) + '</div>' + r.list.filter(e => e.cat === c).map(e => xRow(e, x.cur)).join('')).join('');
  }
  const xChips = () => '<div class="xchips" id="xChips">' + XG.filter(([g]) => g !== 'own' || EXERCISES.some(e => e.custom)).map(([g, t]) => '<button data-a="xgrp" data-v="' + g + '" class="' + (T.xc.g === g ? 'on' : '') + '" aria-pressed="' + (T.xc.g === g) + '">' + t + '</button>').join('') + '</div>';
  /* o: {title, cur, q, top (html над поиском), onPick(id), onBack(), back (подпись), own} */
  window.openExChooser = function (o) {
    T.xc = Object.assign({q: '', g: 'all', back: 'Назад'}, o);
    openSheet('<h3>' + esc(T.xc.title || 'Выбери упражнение') + '</h3>' + (T.xc.top || '') +
      '<input type="search" id="xSearch" class="xsearch" autocomplete="off" enterkeyhint="search" aria-label="Поиск упражнения" placeholder="Начни вводить: жим, присед, тяга, хаммер…" value="' + esc(T.xc.q) + '">' +
      xChips() + '<div class="exl" id="xList">' + xListHtml() + '</div>' +
      '<button class="btn gh" data-a="xback">' + esc(T.xc.back) + '</button>', 'xpick');
  };
  function xRefresh() { const l = $('xList'); if (l) l.innerHTML = xListHtml(); const c = $('xChips'); if (c) c.outerHTML = xChips(); }

  /* ---------- экран проверки: одно упражнение — одна карточка со строками подходов ---------- */
  const groupsOf = rows => { const gs = []; rows.forEach((r, i) => { let G = gs.find(x => x.g === r.g); if (!G) gs.push(G = {g: r.g, idx: []}); G.idx.push(i); }); return gs; };
  function cardHtml(G) {
    const rows = T.vRows, r0 = rows[G.idx[0]], e = exById(r0.ex), bw = e && +e.bw > 0, fl0 = r0.fl || {};
    const exCls = !e ? ' bad' : fl0.ex === 'guess' ? ' guess' : '';
    const sug = !e && r0.sug && exById(r0.sug);
    const hints = [];
    if (!e) hints.push(r0.heard ? 'Не нашёл «' + r0.heard + '» в справочнике, выбери упражнение.' : 'Выбери упражнение.');
    else if (fl0.ex === 'guess') hints.push('Не уверен в упражнении, проверь.');
    if (G.idx.some(i => (rows[i].fl || {}).r === 'missing')) hints.push('Не услышал повторы.');
    if (G.idx.some(i => (rows[i].fl || {}).w === 'missing')) hints.push('Не услышал вес.');
    if (G.idx.some(i => (rows[i].fl || {}).s === 'assumed')) hints.push('Где подходы не назвал, поставил 1.');
    const wlr = G.idx.map(i => rows[i]).find(r => r.wl);
    if (wlr) hints.push('Ты назвал подходов: ' + wlr.wl[0] + ', а весов: ' + wlr.wl[1] + '. Поставил по одному подходу на каждый вес, проверь.');
    const inp = (i, f, mode) => { const r = rows[i], fl = r.fl || {}, v = r[f]; return '<input class="' + (fl[f] === 'missing' ? 'bad' : fl[f] ? 'guess' : '') + '" type="number" inputmode="' + mode + '" data-vi="' + i + '" data-vf="' + f + '" aria-label="' + ({w: 'Вес', r: 'Повторы', s: 'Подходы'})[f] + '" value="' + (v == null || (f === 'w' && !v && fl.w) ? '' : esc(v)) + '">'; };
    return '<div class="vcard">' +
      (r0.src ? '<div class="vsrc">Услышал: «' + esc(r0.src) + '»</div>' : '') +
      '<button class="vexb' + exCls + '" data-a="vpick" data-g="' + G.g + '"><span>' + (e ? esc(e.name) : 'Выбрать упражнение') + '</span>' + chev() + '</button>' +
      (sug ? '<button class="vsug" data-a="vsug" data-g="' + G.g + '">Может, «' + esc(sug.name) + '»? Нажми, чтобы выбрать</button>' : '') +
      '<div class="vset vhead"><span>' + (bw ? 'Доп. вес, кг' : 'Вес, кг') + '</span><span>Повторы</span><span>Подходы</span><span></span></div>' +
      G.idx.map(i => '<div class="vset">' + inp(i, 'w', 'decimal') + inp(i, 'r', 'numeric') + inp(i, 's', 'numeric') + '<button class="vx" data-a="vdelset" data-i="' + i + '" aria-label="Убрать строку">×</button></div>').join('') +
      '<div class="vcf"><button class="xs" data-a="vaddset" data-g="' + G.g + '">+ ещё вес</button><button class="xs" data-a="vdelg" data-g="' + G.g + '">Убрать упражнение</button></div>' +
      (hints.length ? '<small class="vhint">' + esc(hints.join(' ')) + '</small>' : '') + '</div>';
  }
  function openReview() {
    const rows = T.vRows || [], gs = groupsOf(rows), n = gs.length, y = T.sheet === 'vreview' ? $('pn').scrollTop : (T.vScroll || 0);
    T.vScroll = 0;
    openSheet('<h3>Проверь, что я понял</h3>' +
      '<label class="f">Дата<input type="date" id="vDate" value="' + esc(T.vDate || todayK()) + '" max="' + todayK() + '"></label>' +
      (n ? gs.map(cardHtml).join('') : '<p class="mutd" style="margin:0">Все упражнения убраны.</p>') +
      (T.vLeft && T.vLeft.length ? '<div class="note amber" style="margin:0"><span><b>Это я не разобрал:</b> ' + esc(T.vLeft.map(x => '«' + x + '»').join(', ')) + '. Если там было что-то важное, поправь текст.</span></div>' : '') +
      '<div class="acts"><button class="btn gh" data-a="vback">Исправить текст</button><button class="btn" data-a="vsave"' + (n ? '' : ' disabled') + '>Сохранить ' + n + ' ' + plural(n, 'упражнение', 'упражнения', 'упражнений') + '</button></div>', 'vreview');
    if (y) $('pn').scrollTop = y;
  }
  function setGroupEx(g, id) { (T.vRows || []).forEach(r => { if (r.g === g) { r.ex = id; r.sug = ''; if (r.fl) delete r.fl.ex; } }); }
  function saveRows() {
    const rows = T.vRows || [];
    let date = ($('vDate') || {}).value || todayK(); if (!okDate(date) || date > todayK()) date = todayK();
    const bad = rows.findIndex(r => !exById(r.ex) || !(Math.round(+r.s) >= 1) || !(Math.round(+r.r) >= 1));
    if (bad >= 0) {
      const r = rows[bad], e = exById(r.ex); r.fl = r.fl || {};
      if (!(Math.round(+r.r) >= 1)) r.fl.r = 'missing'; if (!(Math.round(+r.s) >= 1)) r.fl.s = 'missing';
      T.vDate = date; openReview();
      toast(!e ? 'Выбери упражнение для «' + (r.heard || 'строки ' + (bad + 1)) + '»' : 'В «' + e.name + '» не хватает ' + (!(Math.round(+r.r) >= 1) ? 'повторов' : 'подходов'));
      return;
    }
    const t0 = Date.now(), added = []; let best = null;
    rows.forEach((r, i) => {
      const e = exById(r.ex);
      /* запас повторов на экране не спрашиваем: ставим обычный «1–2 в запасе», он не меняет расчёт восстановления */
      const w = {id: 'w' + uid(), date, ex: e.id, name: e.name, sets: Math.round(+r.s), reps: Math.round(+r.r), weight: Math.max(0, +r.w || 0), split: {...e.split}, m: {...e.m}, rir: '12', bw: e.bw || 0, bwKg: e.bw ? bodyKg() : 0, createdAt: t0 + i};
      const pr = prCheck(w); if (pr && (!best || pr.e - pr.prev > best.pr.e - best.pr.prev)) best = {w, pr};
      DB.workouts.push(w); added.push(w);
    });
    save(); T.vText = ''; T.vRows = null; T.vLeft = null;
    hideSheet(); if (history.state && history.state.sheet) history.back();
    T.sub = 'map'; T.flash = [...new Set(added.flatMap(w => Object.keys(w.split)))];
    render(); window.scrollTo({top: 0, behavior: 'smooth'});
    clearTimeout(flashT); flashT = setTimeout(() => { T.flash = []; }, 1600);
    const ids = new Set(added.map(w => w.id)), nEx = new Set(added.map(w => w.ex)).size;
    toast('Записано: ' + nEx + ' ' + plural(nEx, 'упражнение', 'упражнения', 'упражнений'), 'Отменить', () => { DB.workouts = DB.workouts.filter(x => !ids.has(x.id)); save(); render(); });
    afterSave(best ? best.w : added[added.length - 1], best ? best.pr : null);
  }
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-a=close]'); if (b && rec) stopRec(); }, true);
  window.addEventListener('popstate', () => { if (rec) stopRec(); });
  window.voiceClick = function (a, b) {
    switch (a) {
      case 'voice': openVoice(); break;
      case 'vmic': micTap(); break;
      case 'vstop': if (rec) stopRec(); break;
      case 'vcancel': if (rec) cancelRec(); break;
      case 'vparse': doParse(); break;
      case 'vback': openVoice(); break;
      case 'vpick': {
        const g = +b.dataset.g, r0 = (T.vRows || []).find(r => r.g === g); if (!r0) return;
        T.vDate = ($('vDate') || {}).value || T.vDate; T.vScroll = $('pn').scrollTop;
        openExChooser({title: 'Какое это упражнение?', cur: r0.ex, q: r0.ex ? '' : (r0.heard || ''), back: 'Назад к проверке',
          onPick: id => { setGroupEx(g, id); openReview(); }, onBack: () => openReview()});
        break;
      }
      case 'vsug': { const g = +b.dataset.g, r0 = (T.vRows || []).find(r => r.g === g); if (r0 && r0.sug) { T.vDate = ($('vDate') || {}).value || T.vDate; setGroupEx(g, r0.sug); openReview(); } break; }
      case 'vdelset': { const i = +b.dataset.i; if (T.vRows) T.vRows.splice(i, 1); openReview(); break; }
      case 'vdelg': { const g = +b.dataset.g; if (T.vRows) T.vRows = T.vRows.filter(r => r.g !== g); openReview(); break; }
      case 'vaddset': {
        const g = +b.dataset.g, rows = T.vRows || [], last = rows.map((r, i) => r.g === g ? i : -1).filter(i => i >= 0).pop(); if (last == null) return;
        const p = rows[last]; rows.splice(last + 1, 0, {ex: p.ex, sug: p.sug, heard: p.heard, src: '', w: p.w, r: p.r, s: 1, g, fl: {}});
        openReview(); break;
      }
      case 'vsave': saveRows(); break;
      case 'xgrp': if (T.xc) { T.xc.g = b.dataset.v; xRefresh(); } break;
      case 'xpick': if (T.xc && T.xc.onPick) T.xc.onPick(b.dataset.ex); break;
      case 'xback': if (T.xc && T.xc.onBack) T.xc.onBack(); else closeSheet(); break;
      case 'wexpick': { const cur = ($('wEx') || {}).value; openExChooser({cur, back: 'Назад', onPick: id => openLog(id), onBack: () => openLog(cur)}); break; }
    }
  };
  document.addEventListener('input', ev => {
    const el = ev.target;
    if (el.id === 'vTxt') { T.vText = el.value; return; }
    if (el.id === 'xSearch' && T.xc) { T.xc.q = el.value; const l = $('xList'); if (l) l.innerHTML = xListHtml(); return; }
    if (el.dataset && el.dataset.vf && T.vRows) {
      const r = T.vRows[+el.dataset.vi], f = el.dataset.vf; if (!r) return;
      if (f === 's' || f === 'r' || f === 'w') { r[f] = el.value === '' ? null : Number(String(el.value).replace(',', '.')); if (r.fl) delete r.fl[f]; el.classList.remove('bad', 'guess'); }
    }
  });
  document.addEventListener('change', ev => { if (ev.target.id === 'vDate') T.vDate = ev.target.value; });
}
