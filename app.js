'use strict';
/* =========================================================
   مساحتي — تطبيق شخصي، كله على التليفون، من غير أي نت.
   ========================================================= */

/* ---------------- ثوابت ---------------- */
var KEY = 'salma.dash.v1';
var CORRUPT_KEY = 'salma.dash.v1.corrupt';
var SCHEMA = 1;
var THEME_IDS = ['original', 'night', 'olive', 'plum', 'sea', 'rose', 'sand'];
var SIZE_IDS = ['sm', 'md', 'lg'];
var CUP_ML = 250, WATER_TARGET = 12, CHARITY_RATE = 0.10;
var CATS = ['أكل وشرب', 'مواصلات', 'بيت', 'فواتير', 'صحة', 'تعليم', 'هدايا', 'خروجات', 'تاني'];
var PRAYERS = [
  { k: 'fajr', label: 'الفجر' },
  { k: 'dhuhr', label: 'الظهر' },
  { k: 'asr', label: 'العصر' },
  { k: 'maghrib', label: 'المغرب' },
  { k: 'isha', label: 'العشاء' }
];
var GOAL_GROUPS = ['شخصي', 'صحة', 'تعلّم', 'بيت', 'تاني'];

/* ---------------- أدوات صغيرة ---------------- */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function pad2(n) { return String(n).padStart(2, '0'); }
function uid() { return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4); }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
function toNum(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : 0; }
function nowISO() { return new Date().toISOString(); }
function nf(n, d) {
  n = isFinite(n) ? n : 0;
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: d == null ? 0 : d }).format(n);
}
function money(n) { return nf(Math.round((isFinite(n) ? n : 0) * 100) / 100, 2) + ' ج.م'; }
function pct(a, b) { return b > 0 ? clamp(Math.round((a / b) * 100), 0, 100) : 0; }
function pctS(n) { return '<span dir="ltr">' + n + '%</span>'; }

/* ---------------- تواريخ ---------------- */
var AR_M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
var AR_D = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function dk(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function pk(k) { var p = String(k).split('-'); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1); }
function shiftKey(k, n) { var d = pk(k); d.setDate(d.getDate() + n); return dk(d); }
function monthKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1); }
function mkLabel(mk) { var p = String(mk).split('-'); return AR_M[(+p[1] || 1) - 1] + ' ' + p[0]; }
function shiftMonth(mk, n) {
  var p = mk.split('-'), d = new Date(+p[0], (+p[1] || 1) - 1 + n, 1);
  return monthKey(d);
}
function niceDate(k) { var d = pk(k); return AR_D[d.getDay()] + ' ' + d.getDate() + ' ' + AR_M[d.getMonth()] + ' ' + d.getFullYear(); }
function shortDate(k) { var d = pk(k); return d.getDate() + ' ' + AR_M[d.getMonth()]; }
function weekKey(d) {
  d = d || new Date();
  var c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  var dow = (c.getDay() + 1) % 7;
  c.setDate(c.getDate() - dow);
  return dk(c);
}
function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }

/* ---------------- تخزين ---------------- */
function blank() {
  return {
    v: SCHEMA,
    createdAt: nowISO(),
    updatedAt: nowISO(),
    habits: [],
    wirds: [],
    days: {},
    goals: [],
    savings: { target: 0, months: 0, start: '', deposits: [] },
    income: [],
    expenses: [],
    charity: [],
    work: [],
    courses: [],
    workshops: [],
    books: [],
    subjects: [],
    dishes: [],
    weights: [],
    sleeps: [],
    listens: [],
    cookingTarget: 0,
    lastBackup: '',
    ui: { tab: 'home', month: monthKey(), moneyMonth: monthKey() }
  };
}
function asArr(x) { return Array.isArray(x) ? x : []; }
function s1(v, d) { return typeof v === 'string' ? v : (v == null ? (d || '') : String(v)); }
function n1(v, d) { var n = Number(v); return isFinite(n) ? n : (d || 0); }
function b1(v) { return v === true; }
function dstr(v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ''; }
function tstr(v) { return typeof v === 'string' && /^\d{1,2}:\d{2}$/.test(v) ? v : ''; }
function cleanList(list, shape) {
  return asArr(list).map(function (it) {
    if (!it || typeof it !== 'object') return null;
    var o = { id: s1(it.id) || uid(), createdAt: s1(it.createdAt) || nowISO() };
    for (var k in shape) {
      var t = shape[k];
      o[k] = t === 's' ? s1(it[k]) : t === 'n' ? n1(it[k]) : t === 'b' ? b1(it[k]) : t === 'd' ? dstr(it[k]) : t === 't' ? tstr(it[k]) : t === 'a' ? (Array.isArray(it[k]) ? it[k] : []) : (it[k] == null ? '' : it[k]);
    }
    return o;
  }).filter(Boolean);
}
function cleanDays(raw) {
  var out = {};
  if (!raw || typeof raw !== 'object') return out;
  Object.keys(raw).forEach(function (k) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
    var d = raw[k];
    if (!d || typeof d !== 'object') return;
    var day = {
      habits: {},
      water: clamp(n1(d.water), 0, 40),
      note: s1(d.note),
      prayers: {},
      wirds: {},
      tasks: cleanList(d.tasks, { text: 's', note: 's', done: 'b' })
    };
    if (d.habits && typeof d.habits === 'object') {
      Object.keys(d.habits).forEach(function (h) { if (d.habits[h]) day.habits[h] = true; });
    }
    if (d.prayers && typeof d.prayers === 'object') {
      Object.keys(d.prayers).forEach(function (p) {
        if (d.prayers[p] && PRAYERS.some(function (x) { return x.k === p; })) day.prayers[p] = true;
      });
    }
    if (d.wirds && typeof d.wirds === 'object') {
      Object.keys(d.wirds).forEach(function (w) { if (d.wirds[w]) day.wirds[w] = true; });
    }
    out[k] = day;
  });
  return out;
}
function normalize(raw) {
  var s = blank();
  if (!raw || typeof raw !== 'object') return s;
  s.createdAt = s1(raw.createdAt, s.createdAt);
  s.updatedAt = s1(raw.updatedAt, s.updatedAt);
  s.habits = cleanList(raw.habits, { label: 's' });
  s.wirds = cleanList(raw.wirds, { label: 's' });
  s.days = cleanDays(raw.days);
  s.goals = cleanList(raw.goals, { title: 's', group: 's', type: 's', target: 'n', current: 'n', note: 's' });
  var sv = raw.savings && typeof raw.savings === 'object' ? raw.savings : {};
  s.savings = {
    target: n1(sv.target),
    months: n1(sv.months),
    start: dstr(sv.start),
    deposits: cleanList(sv.deposits, { amount: 'n', date: 'd', note: 's' })
  };
  s.income = cleanList(raw.income, { amount: 'n', date: 'd', source: 's', note: 's' });
  s.expenses = cleanList(raw.expenses, { amount: 'n', date: 'd', category: 's', note: 's' });
  s.charity = cleanList(raw.charity, { amount: 'n', date: 'd', to: 's', note: 's' });
  s.work = cleanList(raw.work, { text: 's', note: 's', done: 'b', follow: 'd' });
  s.courses = cleanList(raw.courses, { name: 's', total: 'n', done: 'n', note: 's', log: 'a' });
  s.courses.forEach(function (c) { c.log = cleanList(c.log, { date: 'd', text: 's' }); });
  s.workshops = cleanList(raw.workshops, { name: 's', date: 'd', status: 's', note: 's', total: 'n', done: 'n' });
  s.books = cleanList(raw.books, { title: 's', total: 'n', read: 'n', note: 's' });
  s.subjects = cleanList(raw.subjects, { name: 's', resources: 's', target: 'n', done: 'n', week: 's' });
  s.dishes = cleanList(raw.dishes, { name: 's', skill: 's', date: 'd', note: 's' });
  s.weights = cleanList(raw.weights, { kg: 'n', date: 'd' });
  s.sleeps = cleanList(raw.sleeps, { date: 'd', bed: 't', wake: 't' });
  s.listens = cleanList(raw.listens, { title: 's', url: 's', kind: 's', total: 'n', done: 'n', finished: 'b', log: 'a' });
  s.cookingTarget = n1(raw.cookingTarget);
  s.lastBackup = s1(raw.lastBackup);
  var ui = raw.ui && typeof raw.ui === 'object' ? raw.ui : {};
  s.ui = {
    tab: s1(ui.tab, 'home') || 'home',
    month: /^\d{4}-\d{2}$/.test(s1(ui.month)) ? ui.month : monthKey(),
    moneyMonth: /^\d{4}-\d{2}$/.test(s1(ui.moneyMonth)) ? ui.moneyMonth : monthKey(),
    theme: THEME_IDS.indexOf(s1(ui.theme)) >= 0 ? ui.theme : 'original',
    size: SIZE_IDS.indexOf(s1(ui.size)) >= 0 ? ui.size : 'md'
  };
  return s;
}
function load() {
  var raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { return blank(); }
  if (!raw) return blank();
  try {
    return normalize(JSON.parse(raw));
  } catch (e) {
    try { localStorage.setItem(CORRUPT_KEY, raw); } catch (_) {}
    setTimeout(function () { toast('كان في الحفظ السابق مشكلة، وبدأنا صفحة جديدة، والنسخة القديمة محفوظة على الجهاز'); }, 800);
    return blank();
  }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { toast('تعذّر الحفظ، قد تكون مساحة الهاتف ممتلئة'); }
}
function touch() { state.updatedAt = nowISO(); save(); }

var state = load();
var tab = (state.ui && state.ui.tab) || 'home';

/* ---------------- أيقونات ---------------- */
var S = '<svg viewBox="0 0 24 24" aria-hidden="true">';
var ICON = {
  x: S + '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
  pencil: S + '<path d="M4.5 19.5h4L19 9l-4-4L4.5 15.5z"/><path d="M13.5 6.5l4 4"/></svg>',
  trash: S + '<path d="M5 7.5h14M9.5 7.5V5.5h5v2M7 7.5l1 11.5h8l1-11.5"/></svg>',
  check: S + '<path d="M5 12.5l4.6 4.6L19 7"/></svg>',
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c3.5 0 5.9-2.4 5.9-5.5 0-4.2-4.2-5.6-4.2-9.4-2 .8-3.2 2.6-3.2 4.4 0 1.2-.8 1.7-1.5 1.1-.9-.8-1.4-2-1.4-2.8C6.4 10 6.1 11.7 6.1 13.5 6.1 18 8.5 21 12 21z"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  tasks: S + '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.2l2.4 2.4 4.6-5"/></svg>',
  goals: S + '<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="3.1"/>',
  savings: S + '<ellipse cx="12" cy="7" rx="6.5" ry="2.8"/><path d="M5.5 7v5c0 1.5 2.9 2.8 6.5 2.8s6.5-1.3 6.5-2.8V7"/><path d="M5.5 12v5c0 1.5 2.9 2.8 6.5 2.8s6.5-1.3 6.5-2.8v-5"/></svg>',
  budget: S + '<rect x="3.4" y="6.4" width="17.2" height="12.2" rx="3.2"/><path d="M3.4 10.6h17.2"/><path d="M15.6 14.8h2.4"/>',
  charity: S + '<path d="M12 20.2C9.8 18.5 3.6 14.2 3.6 9.9A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 8.4 1.9c0 4.3-6.2 8.6-8.4 10.3z"/>',
  health: S + '<path d="M3.5 12.5h4l1.6-3.4 2.6 7 1.8-4.2 1.3 2.4h5.7"/>',
  work: S + '<rect x="3.4" y="7.6" width="17.2" height="11.6" rx="2.8"/><path d="M9 7.6V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.6"/><path d="M3.4 12.4h17.2"/>',
  courses: S + '<path d="M3 9.4 12 5l9 4.4-9 4.4z"/><path d="M7 11.6v4.6c0 1.2 2.2 2.2 5 2.2s5-1 5-2.2v-4.6"/>',
  workshops: S + '<rect x="4" y="5.2" width="16" height="15" rx="3.2"/><path d="M8.2 3.4v3.2M15.8 3.4v3.2M4 9.8h16"/>',
  reading: S + '<path d="M12 6.6C10.4 5.4 8 5 4.6 5.2v12.4c3.4-.2 5.8.2 7.4 1.4 1.6-1.2 4-1.6 7.4-1.4V5.2C16 5 13.6 5.4 12 6.6z"/><path d="M12 6.6V19"/>',
  learning: S + '<path d="M9 17.4h6M10 20.4h4"/><path d="M12 3.4a5.6 5.6 0 0 1 3.4 10.1c-.5.4-.8 1-.8 1.6v.3H9.4v-.3c0-.6-.3-1.2-.8-1.6A5.6 5.6 0 0 1 12 3.4z"/>',
  cooking: S + '<path d="M4.5 10.5h15v3.6a4.4 4.4 0 0 1-4.4 4.4H8.9a4.4 4.4 0 0 1-4.4-4.4z"/><path d="M3 10.5h18"/><path d="M9 7.6c0-1.2 1-1.4 1-2.6M13.5 7.6c0-1.2 1-1.4 1-2.6"/>',
  log: S + '<rect x="4" y="5.2" width="16" height="15" rx="3.2"/><path d="M8.2 3.4v3.2M15.8 3.4v3.2M4 9.8h16"/><path d="M8.4 13.6h3.2"/>',
  plus: S + '<path d="M12 5.5v13M5.5 12h13"/></svg>',
  minus: S + '<path d="M5.5 12h13"/></svg>',
  download: S + '<path d="M12 4v10.5M8 11l4 4 4-4"/><path d="M4.5 19.5h15"/></svg>',
  upload: S + '<path d="M12 15.5V5M8 9l4-4 4 4"/><path d="M4.5 19.5h15"/></svg>'
};

/* ---------------- تنبيه صغير ---------------- */
var toastT;
function toast(msg) {
  var t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(function () { t.hidden = true; }, 2400);
}

/* ---------------- الشيت (نافذة تحت) ---------------- */
function openSheet(o) {
  sheetPaint = null;
  var root = $('#sheet-root');
  root.innerHTML = '<div class="sheet-wrap"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '">' +
    '<div class="grab"></div>' +
    '<div class="sheet-h"><h2>' + esc(o.title) + '</h2><button class="iconbtn" data-act="close-sheet" aria-label="إغلاق">' + ICON.x + '</button></div>' +
    (o.sub ? '<p class="sheet-sub">' + esc(o.sub) + '</p>' : '') +
    '<div class="sheet-body">' + o.body + '</div></div></div>';
  document.body.classList.add('no-scroll');
  var wrap = root.firstElementChild;
  wrap.addEventListener('click', function (e) { if (e.target === wrap) closeSheet(); });
  if (o.onMount) o.onMount(root);
}
function closeSheet() {
  sheetPaint = null;
  $('#sheet-root').innerHTML = '';
  document.body.classList.remove('no-scroll');
}
function askConfirm(o) {
  openSheet({
    title: o.title || 'هل أنت متأكدة؟',
    body: '<p class="small muted" style="margin-bottom:14px">' + esc(o.msg) + '</p>' +
      '<div class="btnrow"><button class="btn btn-primary" data-act="no">لا، رجوع</button>' +
      '<button class="btn btn-danger" data-act="yes">' + esc(o.yes || 'نعم، احذفي') + '</button></div>',
    onMount: function (root) {
      $('[data-act="yes"]', root).addEventListener('click', function () { closeSheet(); o.onYes(); });
      $('[data-act="no"]', root).addEventListener('click', closeSheet);
    }
  });
}

/* ---------------- محرك الفورمات ---------------- */
function fieldHTML(f, val) {
  var id = 'f_' + f.n, inner;
  if (f.t === 'textarea') {
    inner = '<textarea class="input" id="' + id + '" name="' + f.n + '" rows="3" placeholder="' + esc(f.ph || '') + '">' + esc(val) + '</textarea>';
  } else if (f.t === 'select') {
    inner = '<select class="input" id="' + id + '" name="' + f.n + '">' + (f.opts || []).map(function (o) {
      var ov = typeof o === 'string' ? o : o.v, ol = typeof o === 'string' ? o : o.l;
      return '<option value="' + esc(ov) + '"' + (String(ov) === String(val) ? ' selected' : '') + '>' + esc(ol) + '</option>';
    }).join('') + '</select>';
  } else {
    inner = '<input class="input" id="' + id + '" name="' + f.n + '" type="' + (f.t || 'text') + '" value="' + esc(val) + '"' +
      (f.dir ? ' dir="' + f.dir + '"' : '') +
      ' placeholder="' + esc(f.ph || '') + '"' +
      (f.step ? ' step="' + f.step + '"' : '') +
      (f.min != null ? ' min="' + f.min + '"' : '') +
      (f.max != null ? ' max="' + f.max + '"' : '') +
      (f.required ? ' required' : '') +
      (f.t === 'number' ? ' inputmode="decimal"' : '') + '>';
  }
  return '<div class="field"><label for="' + id + '">' + esc(f.l) + '</label>' + inner + '</div>';
}
function openForm(name, item, ctx) {
  var f = FORMS[name];
  if (!f) return;
  var init = item ? Object.assign({}, f.def || {}, item) : (f.def || {});
  var body = '<form id="sheet-form" novalidate>' +
    f.fields.map(function (fl) { return fieldHTML(fl, init[fl.n] == null ? '' : init[fl.n]); }).join('') +
    (f.hint ? '<p class="hintline">' + esc(f.hint) + '</p>' : '') +
    '<div class="btnrow" style="margin-top:12px"><button type="submit" class="btn btn-primary">' + esc(f.ok || 'احفظي') + '</button>' +
    '<button type="button" class="btn btn-ghost" data-act="close-sheet">إلغاء</button></div></form>';
  openSheet({
    title: item ? (f.editTitle || 'تعديل') : f.title,
    body: body,
    onMount: function (root) {
      var form = $('#sheet-form', root);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = {};
        new FormData(form).forEach(function (v, k) { data[k] = typeof v === 'string' ? v.trim() : v; });
        var patch = f.save(data, item || {}, ctx || {});
        if (patch === false) return;
        var coll = f.coll(ctx || {});
        if (item) Object.assign(item, patch);
        else coll.push(Object.assign({ id: uid(), createdAt: nowISO() }, patch));
        touch();
        closeSheet();
        render();
        toast(item ? 'تم التعديل' : 'تمت الإضافة');
        if (f.after) f.after(item, ctx || {});
      });
      var first = $('input,textarea', form);
      if (first && window.innerWidth > 900) first.focus();
    }
  });
}

/* =========================================================
   حسابات
   ========================================================= */
function getDay(k, create) {
  var d = state.days[k];
  if (!d) {
    if (!create) return null;
    d = { habits: {}, water: 0, note: '', tasks: [] };
    state.days[k] = d;
  }
  return d;
}
function dayHasData(d) {
  return !!d && ((d.tasks && d.tasks.length) || (d.water > 0) || (d.note && d.note.trim()) || Object.keys(d.habits || {}).length || Object.keys(d.prayers || {}).length || Object.keys(d.wirds || {}).length);
}
function scoreOf(d) {
  if (!d) return 0;
  var rT = state.habits.length;
  var rD = state.habits.filter(function (h) { return d.habits && d.habits[h.id]; }).length;
  var tasks = d.tasks || [];
  var tT = tasks.length, tD = tasks.filter(function (t) { return t.done; }).length;
  var parts = [];
  if (rT) parts.push([0.5, rD / rT]);
  if (tT) parts.push([0.5, tD / tT]);
  if (!parts.length) return 0;
  var w = parts.reduce(function (a, p) { return a + p[0]; }, 0);
  return Math.round((parts.reduce(function (a, p) { return a + p[0] * p[1]; }, 0) / w) * 100);
}
function streak() {
  var n = 0, k = dk();
  if (scoreOf(state.days[k]) < 60) k = shiftKey(k, -1);
  while (scoreOf(state.days[k]) >= 60 && n < 4000) { n++; k = shiftKey(k, -1); }
  return n;
}
function habitTicked(k, hid) { var d = state.days[k]; return !!(d && d.habits && d.habits[hid]); }
function habitStreak(hid) {
  var n = 0, k = dk();
  if (!habitTicked(k, hid)) k = shiftKey(k, -1);
  while (habitTicked(k, hid) && n < 4000) { n++; k = shiftKey(k, -1); }
  return n;
}
function prayersDone(k) {
  var d = state.days[k];
  if (!d || !d.prayers) return 0;
  return PRAYERS.filter(function (p) { return d.prayers[p.k]; }).length;
}
function prayersStreak() {
  var n = 0, k = dk();
  if (prayersDone(k) < 5) k = shiftKey(k, -1);
  while (prayersDone(k) === 5 && n < 4000) { n++; k = shiftKey(k, -1); }
  return n;
}
function wirdTicked(k, id) { var d = state.days[k]; return !!(d && d.wirds && d.wirds[id]); }
function wirdStreak(id) {
  var n = 0, k = dk();
  if (!wirdTicked(k, id)) k = shiftKey(k, -1);
  while (wirdTicked(k, id) && n < 4000) { n++; k = shiftKey(k, -1); }
  return n;
}
function monthTotals(mk) {
  var inc = state.income.filter(function (x) { return (x.date || '').slice(0, 7) === mk; }).reduce(function (a, x) { return a + x.amount; }, 0);
  var exp = state.expenses.filter(function (x) { return (x.date || '').slice(0, 7) === mk; }).reduce(function (a, x) { return a + x.amount; }, 0);
  return { inc: inc, exp: exp, left: inc - exp };
}
function byCat(mk) {
  var map = {};
  state.expenses.filter(function (x) { return (x.date || '').slice(0, 7) === mk; }).forEach(function (x) {
    var c = x.category || 'تاني';
    map[c] = (map[c] || 0) + x.amount;
  });
  return Object.keys(map).map(function (c) { return { cat: c, sum: map[c] }; }).sort(function (a, b) { return b.sum - a.sum; });
}
function savingsTotal() { return (state.savings.deposits || []).reduce(function (a, x) { return a + x.amount; }, 0); }
function savingsStreak() {
  var set = {};
  (state.savings.deposits || []).forEach(function (x) { if (x.date) set[weekKey(pk(x.date))] = 1; });
  var d = new Date(), n = 0;
  if (!set[weekKey(d)]) d = addDays(d, -7);
  while (set[weekKey(d)] && n < 520) { n++; d = addDays(d, -7); }
  return n;
}
function charityTotals(mk) {
  var inc = state.income.filter(function (x) { return (x.date || '').slice(0, 7) === mk; }).reduce(function (a, x) { return a + x.amount; }, 0);
  var given = state.charity.filter(function (x) { return (x.date || '').slice(0, 7) === mk; }).reduce(function (a, x) { return a + x.amount; }, 0);
  var sug = inc * CHARITY_RATE;
  return { inc: inc, sug: sug, given: given, left: sug - given };
}
function weightsSorted() { return state.weights.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }); }
function sleepHours(s) {
  if (!s || !s.bed || !s.wake) return 0;
  var b = s.bed.split(':').map(Number), w = s.wake.split(':').map(Number);
  var m = (w[0] * 60 + w[1]) - (b[0] * 60 + b[1]);
  if (m <= 0) m += 1440;
  return Math.round(m / 6) / 10;
}
function lastSleep() {
  var s = state.sleeps.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  return s[0] || null;
}
function sleepAvg() {
  var s = state.sleeps.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 7);
  if (!s.length) return 0;
  return Math.round(s.reduce(function (a, x) { return a + sleepHours(x); }, 0) / s.length * 10) / 10;
}
function subjDone(s) { return s.week === weekKey() ? n1(s.done) : 0; }
function dishesThisWeek() {
  var w = weekKey();
  return state.dishes.filter(function (d) { return d.date && weekKey(pk(d.date)) === w; }).length;
}
function openWork() { return state.work.filter(function (w) { return !w.done; }); }
function todayFollow() {
  var k = dk();
  return state.work.filter(function (w) { return !w.done && w.follow && w.follow <= k; });
}

/* =========================================================
   نماذج الإضافة والتعديل
   ========================================================= */
var FORMS = {
  habit: {
    title: 'إضافة عادة', editTitle: 'تعديل العادة',
    fields: [{ n: 'label', l: 'اسم العادة', t: 'text', ph: 'مشي نص ساعة', required: true }],
    save: function (d) { if (!d.label) return false; return { label: d.label.slice(0, 60) }; },
    coll: function () { return state.habits; }
  },
  wird: {
    title: 'إضافة ورد', editTitle: 'تعديل الورد',
    fields: [{ n: 'label', l: 'اسم الورد', t: 'text', ph: 'ورد القرآن', required: true }],
    save: function (d) { if (!d.label) return false; return { label: d.label.slice(0, 60) }; },
    coll: function () { return state.wirds; }
  },
  task: {
    title: 'مهمة جديدة', editTitle: 'تعديل المهمة',
    fields: [{ n: 'text', l: 'المهمة', t: 'text', ph: 'اتصلي بالدكتورة', required: true },
      { n: 'note', l: 'ملاحظة (اختياري)', t: 'textarea', ph: 'أي تفاصيل صغيرة' }],
    save: function (d, it) { if (!d.text) return false; return { text: d.text.slice(0, 140), note: (d.note || '').slice(0, 300), done: it && it.done ? true : false }; },
    coll: function (ctx) { return getDay(ctx.day || dk(), true).tasks; }
  },
  goal: {
    title: 'إضافة هدف', editTitle: 'تعديل الهدف',
    fields: [{ n: 'title', l: 'الهدف', t: 'text', ph: 'أقرا ١٢ كتاب السنة دي', required: true },
      { n: 'group', l: 'المجموعة', t: 'select', opts: GOAL_GROUPS },
      { n: 'type', l: 'نوع التقدّم', t: 'select', opts: [{ v: 'pct', l: 'نسبة مئوية %' }, { v: 'count', l: 'عدد' }] },
      { n: 'target', l: 'الهدف رقمه كام (لو عدد)', t: 'number', ph: '12', min: 1 },
      { n: 'current', l: 'الوضع الحالي', t: 'number', ph: '0', min: 0 },
      { n: 'note', l: 'ملاحظة', t: 'textarea', ph: 'ليه الهدف ده مهم؟' }],
    def: { group: 'شخصي', type: 'pct', target: 100, current: 0 },
    save: function (d) {
      if (!d.title) return false;
      var type = d.type === 'count' ? 'count' : 'pct';
      var target = type === 'pct' ? 100 : Math.max(1, toNum(d.target));
      return { title: d.title.slice(0, 80), group: d.group || 'شخصي', type: type, target: target, current: clamp(toNum(d.current), 0, target), note: (d.note || '').slice(0, 300) };
    },
    coll: function () { return state.goals; }
  },
  deposit: {
    title: 'إيداع في التحدي', editTitle: 'تعديل الإيداع',
    fields: [{ n: 'amount', l: 'المبلغ (ج.م)', t: 'number', ph: '500', min: 0, required: true },
      { n: 'date', l: 'التاريخ', t: 'date' },
      { n: 'note', l: 'ملاحظة', t: 'text', ph: 'من مصروف الشهر' }],
    def: { date: dk() },
    save: function (d) { var a = toNum(d.amount); if (a <= 0) return false; return { amount: a, date: d.date || dk(), note: (d.note || '').slice(0, 120) }; },
    coll: function () { return state.savings.deposits; }
  },
  income: {
    title: 'دخل جديد', editTitle: 'تعديل الدخل',
    fields: [{ n: 'amount', l: 'المبلغ (ج.م)', t: 'number', ph: '8000', min: 0, required: true },
      { n: 'date', l: 'التاريخ', t: 'date' },
      { n: 'source', l: 'منين', t: 'text', ph: 'الراتب، شغل حر، هدية…' },
      { n: 'note', l: 'ملاحظة', t: 'text' }],
    def: { date: dk() },
    save: function (d) { var a = toNum(d.amount); if (a <= 0) return false; return { amount: a, date: d.date || dk(), source: (d.source || '').slice(0, 60), note: (d.note || '').slice(0, 120) }; },
    coll: function () { return state.income; }
  },
  expense: {
    title: 'مصروف جديد', editTitle: 'تعديل المصروف',
    fields: [{ n: 'amount', l: 'المبلغ (ج.م)', t: 'number', ph: '150', min: 0, required: true },
      { n: 'date', l: 'التاريخ', t: 'date' },
      { n: 'category', l: 'على أي بند', t: 'select', opts: CATS },
      { n: 'note', l: 'ملاحظة', t: 'text', ph: 'عيش وجبنة' }],
    def: { date: dk(), category: 'أكل وشرب' },
    save: function (d) { var a = toNum(d.amount); if (a <= 0) return false; return { amount: a, date: d.date || dk(), category: d.category || 'تاني', note: (d.note || '').slice(0, 120) }; },
    coll: function () { return state.expenses; }
  },
  gift: {
    title: 'صدقة اتطلعت', editTitle: 'تعديل الصدقة',
    fields: [{ n: 'amount', l: 'المبلغ (ج.م)', t: 'number', ph: '100', min: 0, required: true },
      { n: 'date', l: 'التاريخ', t: 'date' },
      { n: 'to', l: 'لمين (إن أردتِ)', t: 'text', ph: 'أسرة، جمعية…' },
      { n: 'note', l: 'ملاحظة', t: 'text' }],
    def: { date: dk() },
    save: function (d) { var a = toNum(d.amount); if (a <= 0) return false; return { amount: a, date: d.date || dk(), to: (d.to || '').slice(0, 60), note: (d.note || '').slice(0, 120) }; },
    coll: function () { return state.charity; }
  },
  work: {
    title: 'إضافة تاسك', editTitle: 'تعديل التاسك',
    fields: [{ n: 'text', l: 'المهمة', t: 'text', ph: 'أبعت التقرير', required: true },
      { n: 'follow', l: 'متابعة يوم (اختياري)', t: 'date' },
      { n: 'note', l: 'ملاحظة', t: 'textarea' }],
    save: function (d, it) { if (!d.text) return false; return { text: d.text.slice(0, 140), follow: d.follow || '', note: (d.note || '').slice(0, 300), done: it && it.done ? true : false }; },
    coll: function () { return state.work; }
  },
  course: {
    title: 'إضافة كورس', editTitle: 'تعديل الكورس',
    fields: [{ n: 'name', l: 'اسم الكورس', t: 'text', ph: 'إنجليزي محادثة', required: true },
      { n: 'total', l: 'عدد الحصص الكلي', t: 'number', ph: '20', min: 0 },
      { n: 'done', l: 'الحصص المنجزة', t: 'number', ph: '0', min: 0 },
      { n: 'note', l: 'ملاحظة', t: 'textarea', ph: 'الهدف من الكورس' }],
    def: { total: 0, done: 0 },
    save: function (d) {
      if (!d.name) return false;
      var total = Math.max(0, toNum(d.total));
      return { name: d.name.slice(0, 80), total: total, done: clamp(toNum(d.done), 0, total || 999), note: (d.note || '').slice(0, 300) };
    },
    coll: function () { return state.courses; }
  },
  courseLog: {
    title: 'ما الذي أنجزتِه؟', editTitle: 'تعديل اليوم',
    fields: [{ n: 'date', l: 'التاريخ', t: 'date' },
      { n: 'text', l: 'ما أنجزتِه أو تعلمتِه', t: 'textarea', ph: 'حصة ٥: المضارع البسيط + ١٠ كلمات جديدة', required: true }],
    def: { date: dk() },
    save: function (d) { if (!d.text) return false; return { date: d.date || dk(), text: d.text.slice(0, 400) }; },
    coll: function (ctx) { return ctx.course ? ctx.course.log : []; }
  },
  workshop: {
    title: 'إضافة دورة', editTitle: 'تعديل الدورة',
    fields: [{ n: 'name', l: 'اسم الدورة', t: 'text', ph: 'دورة إسعافات أولية', required: true },
      { n: 'date', l: 'البداية', t: 'date' },
      { n: 'status', l: 'الحالة', t: 'select', opts: ['مسجّلة', 'مكمّلة', 'خلصت', 'منتهية', 'ملغية'] },
      { n: 'total', l: 'عدد الجلسات', t: 'number', ph: '8', min: 0 },
      { n: 'done', l: 'الجلسات المنجزة', t: 'number', ph: '0', min: 0 },
      { n: 'note', l: 'ملاحظات', t: 'textarea' }],
    def: { status: 'مسجّلة', date: dk(), total: 0, done: 0 },
    save: function (d) {
      if (!d.name) return false;
      var total = Math.max(0, toNum(d.total));
      var done = clamp(toNum(d.done), 0, total || 9999);
      var status = d.status || 'مسجّلة';
      if (total > 0 && done >= total) status = 'منتهية';
      return { name: d.name.slice(0, 80), date: d.date || '', status: status, total: total, done: done, note: (d.note || '').slice(0, 300) };
    },
    coll: function () { return state.workshops; }
  },
  book: {
    title: 'إضافة كتاب', editTitle: 'تعديل الكتاب',
    fields: [{ n: 'title', l: 'اسم الكتاب', t: 'text', ph: 'اسم الكتاب', required: true },
      { n: 'total', l: 'عدد الصفحات', t: 'number', ph: '300', min: 0 },
      { n: 'read', l: 'الصفحات المقروءة', t: 'number', ph: '0', min: 0 },
      { n: 'note', l: 'ملاحظة', t: 'text' }],
    def: { total: 0, read: 0 },
    save: function (d) {
      if (!d.title) return false;
      var total = Math.max(0, toNum(d.total));
      return { title: d.title.slice(0, 100), total: total, read: clamp(toNum(d.read), 0, total || 99999), note: (d.note || '').slice(0, 200) };
    },
    coll: function () { return state.books; }
  },
  subject: {
    title: 'إضافة مادة', editTitle: 'تعديل المادة',
    fields: [{ n: 'name', l: 'المادة', t: 'text', ph: 'فقه العبادات', required: true },
      { n: 'resources', l: 'المصادر', t: 'text', ph: 'كتاب + دروس صوتية' },
      { n: 'target', l: 'هدف الأسبوع (عدد دروس)', t: 'number', ph: '3', min: 0 },
      { n: 'done', l: 'خلصتي كام الأسبوع ده', t: 'number', ph: '0', min: 0 }],
    def: { target: 3, done: 0 },
    save: function (d) {
      if (!d.name) return false;
      return { name: d.name.slice(0, 80), resources: (d.resources || '').slice(0, 120), target: Math.max(0, toNum(d.target)), done: Math.max(0, toNum(d.done)), week: weekKey() };
    },
    coll: function () { return state.subjects; }
  },
  dish: {
    title: 'أكلة اتعلمتيها', editTitle: 'تعديل الأكلة',
    fields: [{ n: 'name', l: 'اسم الأكلة', t: 'text', ph: 'مسقعة', required: true },
      { n: 'skill', l: 'المهارة', t: 'text', ph: 'عجين، شوي، صوص…' },
      { n: 'date', l: 'التاريخ', t: 'date' },
      { n: 'note', l: 'ملاحظة', t: 'text', ph: 'المرة الجاية نقلل الزيت' }],
    def: { date: dk() },
    save: function (d) { if (!d.name) return false; return { name: d.name.slice(0, 80), skill: (d.skill || '').slice(0, 60), date: d.date || dk(), note: (d.note || '').slice(0, 200) }; },
    coll: function () { return state.dishes; }
  },
  weight: {
    title: 'تسجيل وزن', editTitle: 'تعديل الوزن',
    fields: [{ n: 'kg', l: 'الوزن (كجم)', t: 'number', ph: '72.5', step: '0.1', min: 0, required: true },
      { n: 'date', l: 'التاريخ', t: 'date' }],
    def: { date: dk() },
    save: function (d) { var kg = toNum(d.kg); if (kg <= 0) return false; return { kg: Math.round(kg * 10) / 10, date: d.date || dk() }; },
    coll: function () { return state.weights; }
  },
  listen: {
    title: 'عنصر جديد للاستماع', editTitle: 'تعديل عنصر الاستماع',
    fields: [
      { n: 'title', l: 'الاسم', t: 'text', ph: 'بودكاست عن العادات', required: true },
      { n: 'url', l: 'الرابط (اختياري)', t: 'text', ph: 'https://example.com/episode', dir: 'ltr' },
      { n: 'kind', l: 'نوعها', t: 'select', opts: [{ v: 'podcast', l: 'بودكاست' }, { v: 'video', l: 'فيديو' }] },
      { n: 'total', l: 'عدد الحلقات الكلي', t: 'number', ph: '20', min: 0 },
      { n: 'done', l: 'عدد الحلقات المنجزة', t: 'number', ph: '0', min: 0 }
    ],
    def: { kind: 'podcast', total: 0, done: 0 },
    hint: 'إن أضفتِ رابطًا، اختاري الاسم لفتحه.',
    save: function (d) {
      if (!d.title) { toast('الاسم مطلوب'); return false; }
      var u = (d.url || '').trim();
      if (u) {
        if (/^(javascript|data|vbscript):/i.test(u)) { toast('هذا الرابط غير مناسب'); return false; }
        if (!/^https?:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, '');
        if (!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(u)) { toast('الرابط غير صحيح، يُرجى نسخه كاملًا'); return false; }
      }
      var total = Math.max(0, toNum(d.total));
      return { title: d.title.slice(0, 90), url: u.slice(0, 500), kind: d.kind === 'video' ? 'video' : 'podcast', total: total, done: clamp(toNum(d.done), 0, total || 9999) };
    },
    coll: function () { return state.listens; }
  },
  listenLog: {
    title: 'ماذا سمعتِ؟', editTitle: 'تعديل اليوم',
    fields: [{ n: 'date', l: 'التاريخ', t: 'date' },
      { n: 'text', l: 'الحلقة أو الملاحظة', t: 'textarea', ph: 'الحلقة ٥: عن بناء العادات', required: true }],
    def: { date: dk() },
    save: function (d) { if (!d.text) return false; return { date: d.date || dk(), text: d.text.slice(0, 400) }; },
    coll: function (ctx) { if (!ctx.listen) return []; if (!Array.isArray(ctx.listen.log)) ctx.listen.log = []; return ctx.listen.log; }
  },
  sleep: {
    title: 'تسجيل نومة', editTitle: 'تعديل النومة',
    fields: [{ n: 'date', l: 'تاريخ النومة', t: 'date' },
      { n: 'bed', l: 'ساعة النوم', t: 'time' },
      { n: 'wake', l: 'ساعة الاستيقاظ', t: 'time' }],
    def: { date: dk(), bed: '23:00', wake: '07:00' },
    save: function (d) { if (!d.bed || !d.wake) return false; return { date: d.date || dk(), bed: d.bed, wake: d.wake }; },
    coll: function () { return state.sleeps; }
  }
};

/* =========================================================
   أجزاء مشتركة
   ========================================================= */
var SECTIONS = [
  { id: 'tasks', name: 'المهام', icon: 'tasks' },
  { id: 'goals', name: 'الأهداف', icon: 'goals' },
  { id: 'budget', name: 'الفلوس', icon: 'budget' },
  { id: 'courses', name: 'العلم والتطوير', icon: 'courses' },
  { id: 'health', name: 'العادات', icon: 'health' },
  { id: 'work', name: 'تاسكات', icon: 'work' },
  { id: 'log', name: 'السجل', icon: 'log' }
];
var TITLES = {
  home: 'مساحتي', tasks: 'المهام', goals: 'الأهداف', savings: 'تحدي الادخار', health: 'العادات',
  budget: 'الميزانية', charity: 'الصدقة', work: 'تاسكات', courses: 'الكورسات', workshops: 'الدورات',
  reading: 'القراءة والعادات', learning: 'طلب العلم', cooking: 'تعلم الطبخ', listens: 'الاستماع', log: 'السجل'
};
var PRIMARY = { home: 1, tasks: 1, budget: 1, health: 1, log: 1 };

function head(title, sub, withBack) {
  return '<div class="sec-head">' +
    (withBack ? '<button class="back" data-act="tab" data-tab="home" aria-label="رجوع">' + ICON.back + '</button>' : '') +
    '<h1>' + esc(title) + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</h1></div>';
}
function moneySeg() {
  var b = function (id, label) { return '<button data-act="tab" data-tab="' + id + '" class="' + (tab === id ? 'on' : '') + '">' + label + '</button>'; };
  return '<div class="seg">' + b('budget', 'الميزانية') + b('charity', 'الصدقة') + b('savings', 'تحدي الادخار') + '</div>';
}
function hubSeg(parts) {
  return '<div class="seg">' + parts.map(function (p) {
    return '<button data-act="tab" data-tab="' + p[0] + '" class="' + (tab === p[0] ? 'on' : '') + '">' + p[1] + '</button>';
  }).join('') + '</div>';
}
function learnSeg() { return hubSeg([['courses', 'الكورسات'], ['workshops', 'الدورات'], ['learning', 'طلب العلم']]); }
function wellSeg() { return hubSeg([['health', 'الصحة'], ['cooking', 'الطبخ'], ['reading', 'القراءة'], ['wirds', 'الأوراد'], ['listens', 'الاستماع']]); }
function emptyBox(title, text) {
  return '<div class="empty"><b>' + esc(title) + '</b>' + esc(text) + '</div>';
}
function checkBtn(act, id, on, label, day) {
  return '<button class="check' + (on ? ' is-on' : '') + '" data-act="' + act + '" data-id="' + id + '"' +
    (day ? ' data-day="' + day + '"' : '') +
    ' aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(label) + '">' + ICON.check + '</button>';
}
function acts(editAct, delAct, id) {
  return '<div class="item-acts">' +
    '<button class="iconbtn" data-act="' + editAct + '" data-id="' + id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
    '<button class="iconbtn danger" data-act="' + delAct + '" data-id="' + id + '" aria-label="مسح">' + ICON.trash + '</button></div>';
}
function tileFig(id) {
  var k = dk(), d = state.days[k];
  if (id === 'log') return streak() + ' يوم';
  if (id === 'tasks') { var t = (d && d.tasks) || []; return t.length ? t.filter(function (x) { return x.done; }).length + '/' + t.length : 'فاضي'; }
  if (id === 'goals') return state.goals.length ? state.goals.length + ' هدف' : 'فاضي';
  if (id === 'savings') { var tg = state.savings.target; return tg > 0 ? pct(savingsTotal(), tg) + '%' : 'فاضي'; }
  if (id === 'budget') { var mt = monthTotals(monthKey()); return (mt.inc || mt.exp) ? nf(Math.abs(Math.round(mt.left))) + ' ج.م' : 'فاضي'; }
  if (id === 'charity') { var ct = charityTotals(monthKey()); return ct.inc ? nf(Math.max(0, Math.round(ct.left))) + ' ج.م' : 'فاضي'; }
  if (id === 'health') { var w = weightsSorted(); return w.length ? nf(w[w.length - 1].kg, 1) + ' كجم' : 'فاضي'; }
  if (id === 'work') { var ow = openWork(); return ow.length ? ow.length + ' مفتوح' : 'فاضي'; }
  if (id === 'courses') return state.courses.length ? state.courses.length + ' كورس' : 'فاضي';
  if (id === 'workshops') return state.workshops.length ? state.workshops.length + ' دورة' : 'فاضي';
  if (id === 'reading') return state.books.length ? state.books.length + ' كتاب' : 'فاضي';
  if (id === 'learning') {
    var tot = state.subjects.reduce(function (a, s) { return a + n1(s.target); }, 0);
    var dn = state.subjects.reduce(function (a, s) { return a + subjDone(s); }, 0);
    return tot ? dn + '/' + tot : 'فاضي';
  }
  if (id === 'cooking') return state.dishes.length ? state.dishes.length + ' أكلة' : 'فاضي';
  return '';
}
function tiles() {
  return '<div class="grid">' + SECTIONS.map(function (s) {
    return '<button class="tile" data-act="tab" data-tab="' + s.id + '">' +
      '<span class="tic">' + ICON[s.icon] + '</span>' +
      '<span class="tname">' + esc(s.name) + '</span>' +
      '<span class="tfig">' + esc(tileFig(s.id)) + '</span></button>';
  }).join('') + '</div>';
}
function heroCard(s, st, hD, hT, tD, tT) {
  var C = 2 * Math.PI * 42, off = C * (1 - clamp(s, 0, 100) / 100);
  var hint = s >= 80 ? 'يومك يسير جيدًا، واصلي.' : s >= 50 ? 'منتصف الطريق، وما زال الوقت متاحًا.' : s > 0 ? 'بداية جيدة، وخطوة أخرى.' : 'فارغ بعد، وأول خطوة تُحدث فرقًا.';
  return '<section class="hero">' +
    '<div class="ringwrap"><svg viewBox="0 0 96 96">' +
    '<circle cx="48" cy="48" r="42" fill="none" style="stroke:var(--ring-track)" stroke-width="8"/>' +
    '<circle cx="48" cy="48" r="42" fill="none" style="stroke:var(--hero-accent)" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
    '</svg><div class="ringmid"><span class="scorenum">' + s + '</span><span class="scoreof">من 100</span></div></div>' +
    '<div class="heroinfo"><p class="lbl">تقييم اليوم</p><p class="hint">' + hint + '</p>' +
    '<div class="herochips"><span class="hchip">روتين ' + hD + '/' + hT + '</span><span class="hchip">مهام ' + tD + '/' + tT + '</span></div>' +
    '<span class="streak">' + ICON.flame + ' سلسلة <b>' + st + '</b> ' + (st === 1 ? 'يوم' : 'أيام') + '</span></div></section>';
}
function waterCard(k) {
  var d = getDay(k, false), cups = (d && d.water) || 0;
  var litres = (cups * CUP_ML / 1000);
  var dots = '';
  for (var i = 0; i < WATER_TARGET; i++) dots += '<i class="dot' + (i < cups ? ' on' : '') + '"></i>';
  return '<section class="card"><div class="card-h"><h2>المية</h2><span class="side">' + nf(litres, 2) + ' من 3 لتر</span></div>' +
    '<div class="water"><button class="rbtn" data-act="water-minus" data-day="' + k + '" aria-label="كوباية أقل">−</button>' +
    '<div class="water-mid"><div class="cups">' + cups + ' <span>كوباية</span></div><div class="dots">' + dots + '</div></div>' +
    '<button class="rbtn" data-act="water-plus" data-day="' + k + '" aria-label="كوباية أكتر">+</button></div>' +
    (cups >= WATER_TARGET ? '<p class="hintline">٣ لتر خلصوا، صحتين 👌</p>' : '') + '</section>';
}

/* =========================================================
   مساحتي (الرئيسية)
   ========================================================= */
function taskRow(t, k, withActs) {
  return '<li class="item' + (t.done ? ' is-done' : '') + '">' +
    checkBtn('toggle-task', t.id, t.done, 'منتهية', k) +
    '<div class="item-body"><p class="item-t">' + esc(t.text) + '</p>' +
    (t.note ? '<p class="item-n">' + esc(t.note) + '</p>' : '') + '</div>' +
    (withActs ? '<div class="item-acts">' +
      '<button class="iconbtn" data-act="edit-task" data-id="' + t.id + '" data-day="' + k + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-task" data-id="' + t.id + '" data-day="' + k + '" aria-label="مسح">' + ICON.trash + '</button></div>' : '') + '</li>';
}
function noteCard(k) {
  var d = getDay(k, false);
  return '<section class="card"><div class="card-h"><h2>ملاحظة سريعة</h2><span class="side">بتتحفظ لوحدها</span></div>' +
    '<textarea class="input" data-note="' + k + '" rows="3" placeholder="أي شيء في ذهنك الآن…">' + esc((d && d.note) || '') + '</textarea></section>';
}
function backupCard() {
  var last = state.lastBackup ? 'آخر نسخة: ' + shortDate(state.lastBackup.slice(0, 10)) : 'لم تأخذي نسخة بعد';
  return '<section class="card"><div class="card-h"><h2>النسخة الاحتياطية</h2><span class="side">' + esc(last) + '</span></div>' +
    '<p class="small muted">كل بياناتك محفوظة على هاتفك وحده، ولا يراها أحد. خذي نسخة كل فترة، في حال حذف بيانات المتصفح أو تغيير الهاتف.</p>' +
    '<div class="btnrow" style="margin-top:11px">' +
    '<button class="btn btn-primary" data-act="export">' + ICON.download + ' نزّلي نسخة</button>' +
    '<button class="btn" data-act="import">' + ICON.upload + ' رجّعي نسخة</button></div>' +
    '<input type="file" id="import-file" accept="application/json,.json" hidden>' +
    '<button class="btn btn-danger btn-block" style="margin-top:8px" data-act="clear-all">مسح كل البيانات</button></section>';
}
function viewHome() {
  var k = dk(), d = getDay(k, false), s = scoreOf(d), st = streak();
  var tasks = (d && d.tasks) || [];
  var tD = tasks.filter(function (t) { return t.done; }).length;
  var hD = state.habits.filter(function (h) { return habitTicked(k, h.id); }).length;
  var shown = tasks.slice(0, 4);
  var tasksBody = tasks.length
    ? '<ul class="list">' + shown.map(function (t) { return taskRow(t, k, false); }).join('') + '</ul>'
    : emptyBox('لا توجد مهام اليوم', 'سجّلي أول مهمة تريدين إنجازها، ولو كانت صغيرة.');
  var habitBody = state.habits.length
    ? '<div class="chips">' + state.habits.map(function (h) {
        var on = habitTicked(k, h.id);
        return '<button class="chip' + (on ? ' on' : '') + '" data-act="toggle-habit" data-id="' + h.id + '">' + (on ? '✓ ' : '') + esc(h.label) + '</button>';
      }).join('') + '</div>'
    : '<p class="small muted">لا توجد عادات مسجّلة بعد. عند إضافتها من «القراءة والعادات» ستظهر هنا بضغطة.</p>';
  return head('مساحتي', 'يومك كله في مكان واحد') +
    heroCard(s, st, hD, state.habits.length, tD, tasks.length) +
    '<div class="card-h" style="margin:14px 2px 8px"><h2>أقسامي</h2><span class="side">7 أقسام</span></div>' +
    tiles() +
    '<section class="card"><div class="card-h"><h2>مهام اليوم</h2><span class="side">' + tD + ' من ' + tasks.length + '</span></div>' +
    tasksBody +
    (tasks.length > 4 ? '<button class="btn btn-sm btn-ghost" style="margin-top:8px" data-act="tab" data-tab="tasks">عرض كل المهام</button>' : '') +
    '<form class="add" data-form="quick-task" autocomplete="off"><input class="input" name="text" placeholder="أضيفي مهمة سريعة…" maxlength="140" enterkeyhint="done" aria-label="مهمة جديدة"><button class="btn btn-primary" type="submit">أضيفي</button></form>' +
    '</section>' +
    '<section class="card"><div class="card-h"><h2>عاداتي اليوم</h2><span class="side">' + hD + '/' + state.habits.length + '</span></div>' + habitBody + '</section>' +
    waterCard(k) + noteCard(k) + backupCard();
}

/* =========================================================
   المهام
   ========================================================= */
var taskDay = dk();
function taskDateBar() {
  var isToday = taskDay === dk();
  var lbl = isToday ? 'اليوم · ' + niceDate(taskDay) : niceDate(taskDay);
  var nextDis = isToday ? ' style="transform:scaleX(-1);opacity:.35" disabled' : ' style="transform:scaleX(-1)"';
  return '<div class="monthbar">' +
    '<button class="iconbtn" data-act="task-day" data-dir="-1" aria-label="اليوم السابق">' + ICON.back + '</button>' +
    '<button class="rowbtn" data-act="open-day" data-day="' + taskDay + '" aria-label="تعديل هذا اليوم" style="background:none;border:0;padding:2px 4px;font-weight:800;font-size:13px;color:inherit">' + esc(lbl) + ' ✎</button>' +
    '<div style="display:flex;align-items:center;gap:6px">' +
    (isToday ? '' : '<button class="iconbtn" data-act="task-today" aria-label="اليوم" style="width:auto;padding:0 9px;font-size:11px;font-weight:700">اليوم</button>') +
    '<button class="iconbtn" data-act="task-day" data-dir="1" aria-label="اليوم التالي"' + nextDis + '>' + ICON.back + '</button>' +
    '</div></div>';
}
function viewTasks() {
  var k = taskDay, d = getDay(k, false), tasks = (d && d.tasks) || [];
  var tD = tasks.filter(function (t) { return t.done; }).length;
  var isToday = k === dk();
  var body = tasks.length
    ? '<ul class="list">' + tasks.map(function (t) { return taskRow(t, k, true); }).join('') + '</ul>'
    : emptyBox(isToday ? 'قائمة اليوم فارغة' : 'لا توجد مهام في هذا اليوم', 'أول مهمة تكتبينها هي أول خطوة في تقييم اليوم. ابدئي بواحدة صغيرة.');
  return head('المهام', (isToday ? 'مهام اليوم · ' : 'مهام ' + shortDate(k) + ' · ') + tD + ' منتهية') +
    taskDateBar() +
    '<section class="card"><div class="card-h"><h2>' + (isToday ? 'اليوم' : shortDate(k)) + '</h2><span class="side">' + tD + ' من ' + tasks.length + '</span></div>' +
    body +
    '<form class="add" data-form="quick-task" data-day="' + k + '" autocomplete="off"><input class="input" name="text" placeholder="مهمة جديدة…" maxlength="140" enterkeyhint="done" aria-label="مهمة جديدة"><button class="btn btn-primary" type="submit">أضيفي</button></form>' +
    '<p class="hintline">التقييم يُحسب من الروتين والمهام التي تنجزينها كل يوم. ما تسجّلينه في يوم سابق يُحسب لذلك اليوم.</p>' +
    '</section>' +
    '<section class="card"><div class="card-h"><h2>عاداتي</h2><span class="side">' + state.habits.filter(function (h) { return habitTicked(k, h.id); }).length + '/' + state.habits.length + '</span></div>' +
    (state.habits.length ? '<ul class="list">' + state.habits.map(function (h) {
      return '<li class="item">' + checkBtn('toggle-habit', h.id, habitTicked(k, h.id), 'تمت', k) +
        '<div class="item-body"><p class="item-t">' + esc(h.label) + '</p><p class="item-sub">سلسلة ' + habitStreak(h.id) + ' يوم</p></div>' +
        acts('edit-habit', 'del-habit', h.id) + '</li>';
    }).join('') + '</ul>' : '<p class="small muted">أضيفي عادة واحدة فقط في البداية، وأسهل ما يمكنك فعله كل يوم.</p>') +
    '<button class="btn btn-sm" style="margin-top:10px" data-act="add-habit">+ إضافة عادة</button></section>' +
    noteCard(k);
}

/* =========================================================
   الأهداف
   ========================================================= */
function goalCard(g) {
  var p = pct(g.current, g.target);
  var val = g.type === 'pct' ? p + '%' : nf(g.current) + ' من ' + nf(g.target);
  var step = g.type === 'pct' ? 5 : 1;
  return '<article class="card"><div class="card-h"><h2>' + esc(g.title) + '</h2><span class="side">' + val + '</span></div>' +
    '<div class="bar"><i style="width:' + p + '%"></i></div>' +
    (g.note ? '<p class="item-n" style="margin-top:7px">' + esc(g.note) + '</p>' : '') +
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px">' +
    '<span class="tiny">' + (g.type === 'pct' ? 'الهدف ' + pctS(100) : 'الهدف ' + nf(g.target)) + '</span>' +
    '<div style="display:flex;gap:6px">' +
    '<button class="iconbtn" data-act="goal-step" data-id="' + g.id + '" data-step="-' + step + '" aria-label="ناقص">' + ICON.minus + '</button>' +
    '<button class="iconbtn" data-act="goal-step" data-id="' + g.id + '" data-step="' + step + '" aria-label="زود">' + ICON.plus + '</button>' +
    '<button class="iconbtn" data-act="edit-goal" data-id="' + g.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
    '<button class="iconbtn danger" data-act="del-goal" data-id="' + g.id + '" aria-label="مسح">' + ICON.trash + '</button>' +
    '</div></div></article>';
}
function viewGoals() {
  var groups = {};
  state.goals.forEach(function (g) { var k = g.group || 'تاني'; (groups[k] = groups[k] || []).push(g); });
  var order = GOAL_GROUPS.filter(function (g) { return groups[g]; });
  Object.keys(groups).forEach(function (g) { if (order.indexOf(g) < 0) order.push(g); });
  var doneCount = state.goals.filter(function (g) { return g.current >= g.target && g.target > 0; }).length;
  var body = state.goals.length
    ? order.map(function (gr) {
        return '<div class="card-h" style="margin:12px 2px 8px"><h2>' + esc(gr) + '</h2><span class="side">' + groups[gr].length + '</span></div>' +
          groups[gr].map(goalCard).join('');
      }).join('')
    : emptyBox('لا توجد أهداف بعد', 'هدف واحد واضح أفضل من عشرة. سجّلي ما تتمنينه، ونحن نحسب التقدّم.');
  return head('الأهداف', doneCount + ' من ' + state.goals.length + ' خلصوا') +
    '<button class="btn btn-primary btn-block" style="margin-bottom:12px" data-act="add-goal">+ إضافة هدف</button>' + body;
}

/* =========================================================
   تحدي الادخار
   ========================================================= */
function viewSavings() {
  var sv = state.savings, total = savingsTotal();
  var p = pct(total, sv.target);
  var left = Math.max(0, sv.target - total);
  var perMonth = sv.months > 0 ? sv.target / sv.months : 0;
  var st = savingsStreak();
  var deps = sv.deposits.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  var list = deps.length
    ? '<ul class="list">' + deps.map(function (d) {
        return '<li class="item"><div class="item-body"><p class="item-t">' + money(d.amount) + '</p>' +
          '<p class="item-sub">' + shortDate(d.date) + (d.note ? ' · ' + esc(d.note) : '') + '</p></div>' +
          '<div class="item-acts"><button class="iconbtn" data-act="edit-deposit" data-id="' + d.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
          '<button class="iconbtn danger" data-act="del-deposit" data-id="' + d.id + '" aria-label="مسح">' + ICON.trash + '</button></div></li>';
      }).join('') + '</ul>'
    : emptyBox('التحدي في بدايته', 'حددي المبلغ والمدة، وأول إيداع يبدأ السلسلة.');
  return head('تحدي الادخار', 'بهدف ومدة وإيداعات', true) + moneySeg() +
    '<section class="card"><div class="card-h"><h2>هدف التحدي</h2>' +
    '<button class="btn btn-sm btn-ghost" data-act="edit-savings">تعديل</button></div>' +
    (sv.target > 0
      ? '<div class="stats"><div class="stat"><div class="k">الهدف</div><div class="v">' + money(sv.target) + '</div></div>' +
        '<div class="stat"><div class="k">المجموع</div><div class="v">' + money(total) + '</div></div>' +
        '<div class="stat gold"><div class="k">الباقي</div><div class="v">' + money(left) + '</div></div></div>' +
        '<div class="bar ok"><i style="width:' + p + '%"></i></div>' +
        '<div style="display:flex;justify-content:space-between;margin-top:7px" class="tiny"><span>' + pctS(p) + ' من الهدف</span>' +
        '<span>' + (sv.months ? 'حوالي ' + money(perMonth) + ' في الشهر على ' + sv.months + ' شهر' : 'من غير مدة محددة') + '</span></div>'
      : emptyBox('حددي هدفك', 'مثال: ١٢٠٠٠ جنيه في ١٢ شهرًا. اختاري «تعديل» واكتبي الأرقام.')) +
    '<div style="display:flex;gap:8px;margin-top:10px"><span class="chip gold">' + ICON.flame.replace('<svg', '<svg style="width:12px;height:12px;vertical-align:-2px"') + ' سلسلة ' + st + ' أسبوع</span>' +
    '<span class="chip">' + deps.length + ' إيداع</span></div></section>' +
    '<section class="card"><div class="card-h"><h2>الإيداعات</h2><span class="side">' + money(total) + '</span></div>' + list +
    '<button class="btn btn-primary btn-block" style="margin-top:10px" data-act="add-deposit">+ إضافة إيداع</button></section>';
}

/* =========================================================
   الميزانية
   ========================================================= */
function moneyRows(mk) {
  var rows = [];
  state.income.forEach(function (x) { if ((x.date || '').slice(0, 7) === mk) rows.push({ kind: 'in', o: x }); });
  state.expenses.forEach(function (x) { if ((x.date || '').slice(0, 7) === mk) rows.push({ kind: 'out', o: x }); });
  rows.sort(function (a, b) {
    return String(b.o.date).localeCompare(String(a.o.date)) || String(b.o.createdAt || '').localeCompare(String(a.o.createdAt || ''));
  });
  return rows;
}
function monthBar() {
  var mk = state.ui.moneyMonth || monthKey();
  return '<div class="monthbar"><button class="iconbtn" data-act="money-month" data-dir="-1" aria-label="الشهر السابق">' + ICON.back + '</button>' +
    '<span class="m">' + mkLabel(mk) + '</span>' +
    '<button class="iconbtn" data-act="money-month" data-dir="1" aria-label="الشهر التالي" style="transform:scaleX(-1)">' + ICON.back + '</button></div>';
}
function viewBudget() {
  var mk = state.ui.moneyMonth || monthKey(), t = monthTotals(mk), cats = byCat(mk), rows = moneyRows(mk);
  var maxCat = cats.length ? cats[0].sum : 1;
  var catHTML = cats.length ? '<div class="list">' + cats.map(function (c) {
    return '<div style="padding:7px 0;border-top:1px solid #F3ECDB"><div style="display:flex;justify-content:space-between;gap:8px;font-size:13px"><span>' + esc(c.cat) + '</span><span class="nums" style="font-weight:700">' + money(c.sum) + '</span></div>' +
      '<div class="bar navy" style="margin-top:5px;height:6px"><i style="width:' + Math.round((c.sum / maxCat) * 100) + '%"></i></div></div>';
  }).join('') + '</div>' : '<p class="small muted">لا توجد مصاريف مسجّلة هذا الشهر.</p>';
  var list = rows.length ? '<ul class="list">' + rows.map(function (r) {
    var o = r.o, isIn = r.kind === 'in';
    var sub = shortDate(o.date) + (isIn ? (o.source ? ' · ' + esc(o.source) : '') : (o.category ? ' · ' + esc(o.category) : '')) + (o.note ? ' · ' + esc(o.note) : '');
    return '<li class="item"><div class="item-body"><p class="item-t"><span class="amt ' + (isIn ? 'in' : 'out') + '">' + (isIn ? 'دخل' : 'مصروف') + ' · ' + money(o.amount) + '</span></p>' +
      '<p class="item-sub">' + sub + '</p></div>' +
      '<div class="item-acts"><button class="iconbtn" data-act="edit-' + (isIn ? 'income' : 'expense') + '" data-id="' + o.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-' + (isIn ? 'income' : 'expense') + '" data-id="' + o.id + '" aria-label="مسح">' + ICON.trash + '</button></div></li>';
  }).join('') + '</ul>' : emptyBox('هذا الشهر فارغ', 'سجّلي أول دخل أو مصروف، والباقي يُحسب تلقائيًا.');
  return head('الميزانية', 'الشهر: دخل ومصاريف وباقي') + moneySeg() + monthBar() +
    '<section class="card"><div class="stats">' +
    '<div class="stat"><div class="k">الدخل</div><div class="v">' + nf(Math.round(t.inc)) + '</div></div>' +
    '<div class="stat"><div class="k">المصاريف</div><div class="v">' + nf(Math.round(t.exp)) + '</div></div>' +
    '<div class="stat ' + (t.left < 0 ? 'warn' : 'gold') + '"><div class="k">الباقي</div><div class="v">' + nf(Math.round(t.left)) + '</div></div></div>' +
    '<p class="hintline">' + (t.left < 0 ? 'مصاريفك تجاوزت الدخل هذا الشهر. لا مشكلة، لكن انظري إلى أكبر بند أدناه.' : t.inc > 0 ? 'الباقي = الدخل − المصاريف. كل الأرقام بالجنيه المصري.' : 'سجّلي الدخل ليُحسب المتبقي.') + '</p>' +
    '<div class="btnrow" style="margin-top:11px"><button class="btn btn-primary" data-act="add-income">+ دخل</button><button class="btn" data-act="add-expense">+ مصروف</button></div></section>' +
    '<section class="card"><div class="card-h"><h2>أين ذهبت المصاريف</h2><span class="side">' + cats.length + ' بند</span></div>' + catHTML + '</section>' +
    '<section class="card"><div class="card-h"><h2>حركات الشهر</h2><span class="side">' + rows.length + '</span></div>' + list + '</section>';
}

/* =========================================================
   الصدقة
   ========================================================= */
function viewCharity() {
  var mk = state.ui.moneyMonth || monthKey(), c = charityTotals(mk);
  var gifts = state.charity.filter(function (x) { return (x.date || '').slice(0, 7) === mk; })
    .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  var p = c.sug > 0 ? clamp(Math.round((c.given / c.sug) * 100), 0, 100) : 0;
  var list = gifts.length ? '<ul class="list">' + gifts.map(function (g) {
    return '<li class="item"><div class="item-body"><p class="item-t">' + money(g.amount) + '</p>' +
      '<p class="item-sub">' + shortDate(g.date) + (g.to ? ' · ' + esc(g.to) : '') + (g.note ? ' · ' + esc(g.note) : '') + '</p></div>' +
      '<div class="item-acts"><button class="iconbtn" data-act="edit-gift" data-id="' + g.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-gift" data-id="' + g.id + '" aria-label="مسح">' + ICON.trash + '</button></div></li>';
  }).join('') + '</ul>' : emptyBox('لا توجد صدقة هذا الشهر', 'عند إخراج أي صدقة، سجّليها هنا لتعرفي المتبقي.');
  return head('الصدقة', 'من الدخل، تُحسب تلقائيًا') + moneySeg() + monthBar() +
    '<section class="card"><div class="stats">' +
    '<div class="stat"><div class="k">' + pctS(10) + ' من الدخل</div><div class="v">' + nf(Math.round(c.sug)) + '</div></div>' +
    '<div class="stat"><div class="k">المُخرَج</div><div class="v">' + nf(Math.round(c.given)) + '</div></div>' +
    '<div class="stat ' + (c.left > 0 ? 'gold' : '') + '"><div class="k">الباقي</div><div class="v">' + nf(Math.max(0, Math.round(c.left))) + '</div></div></div>' +
    '<div class="bar ok"><i style="width:' + p + '%"></i></div>' +
    '<p class="hintline">' + (c.inc > 0 ? 'دخل ' + mkLabel(mk) + ' ' + money(c.inc) + '، و' + pctS(10) + ' منه ' + money(c.sug) + '. ' + (c.left > 0 ? 'فاضل ' + money(c.left) + '.' : c.given > c.sug ? 'أخرجتِ أكثر من ' + pctS(10) + ' بـ ' + money(c.given - c.sug) + '. ربنا يتقبل.' : 'أخرجتِ المطلوب كله، تقبّل الله.') : 'لا يوجد دخل مسجّل هذا الشهر، فلا تُحسب نسبة.') + '</p></section>' +
    '<section class="card"><div class="card-h"><h2>ما أخرجتِه</h2><span class="side">' + gifts.length + '</span></div>' + list +
    '<button class="btn btn-primary btn-block" style="margin-top:10px" data-act="add-gift">+ سجّلي صدقة</button></section>';
}

/* =========================================================
   الصحة
   ========================================================= */
function sparkline(vals) {
  if (vals.length < 2) return '';
  var w = 300, h = 44, min = Math.min.apply(null, vals), max = Math.max.apply(null, vals), rng = (max - min) || 1;
  var pts = vals.map(function (v, i) {
    var x = (w - 6) - (i / (vals.length - 1)) * (w - 12);
    var y = (h - 6) - ((v - min) / rng) * (h - 12);
    return x.toFixed(1) + ',' + y.toFixed(1);
  });
  return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts.join(' ') + '"/></svg>';
}
function viewHealth() {
  var w = weightsSorted();
  var latest = w.length ? w[w.length - 1] : null, first = w.length ? w[0] : null;
  var delta = latest && first ? Math.round((latest.kg - first.kg) * 10) / 10 : 0;
  var ls = lastSleep(), avg = sleepAvg();
  var wList = w.slice(-6).reverse().map(function (x) {
    return '<li class="item"><div class="item-body"><p class="item-t">' + nf(x.kg, 1) + ' كجم</p><p class="item-sub">' + shortDate(x.date) + '</p></div>' +
      '<div class="item-acts"><button class="iconbtn" data-act="edit-weight" data-id="' + x.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-weight" data-id="' + x.id + '" aria-label="مسح">' + ICON.trash + '</button></div></li>';
  }).join('');
  var sList = state.sleeps.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 5).map(function (s) {
    return '<li class="item"><div class="item-body"><p class="item-t">' + nf(sleepHours(s), 1) + ' ساعة</p>' +
      '<p class="item-sub">' + shortDate(s.date) + ' · نمتي ' + esc(s.bed) + ' وصحيتي ' + esc(s.wake) + '</p></div>' +
      '<div class="item-acts"><button class="iconbtn" data-act="edit-sleep" data-id="' + s.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-sleep" data-id="' + s.id + '" aria-label="مسح">' + ICON.trash + '</button></div></li>';
  }).join('');
  return head('العادات', 'الوزن والنوم والماء') + wellSeg() +
    '<section class="card"><div class="card-h"><h2>الوزن</h2><span class="side">' + (w.length ? w.length + ' قياس' : 'فارغ بعد') + '</span></div>' +
    (w.length
      ? '<div class="stats"><div class="stat"><div class="k">آخر وزن</div><div class="v">' + nf(latest.kg, 1) + ' كجم</div></div>' +
        '<div class="stat"><div class="k">البداية</div><div class="v">' + nf(first.kg, 1) + ' كجم</div></div>' +
        '<div class="stat ' + (delta < 0 ? 'gold' : '') + '"><div class="k">' + (delta < 0 ? 'نقصتِ' : delta > 0 ? 'زدتِ' : 'ثابت') + '</div><div class="v">' + nf(Math.abs(delta), 1) + ' كجم</div></div></div>' +
        sparkline(w.slice(-14).map(function (x) { return x.kg; })) +
        '<p class="hintline">' + (delta < 0 ? 'ناقصة ' + nf(Math.abs(delta), 1) + ' كجم من أول قياس. واصلي بهدوء.' : delta > 0 ? 'زائدة ' + nf(delta, 1) + ' كجم من أول قياس. الأرقام للمتابعة فقط.' : 'الوزن ثابت من أول قياس.') + '</p>' +
        '<ul class="list" style="margin-top:6px">' + wList + '</ul>'
      : emptyBox('نبدأ من رقم واحد', 'سجّلي وزنك اليوم كبداية، وبعدها يُظهر أي قياس جديد الفرق.')) +
    '<button class="btn btn-primary btn-block" style="margin-top:10px" data-act="add-weight">+ تسجيل وزن</button></section>' +
    '<section class="card"><div class="card-h"><h2>النوم</h2><span class="side">' + (ls ? 'متوسط ' + nf(avg, 1) + ' ساعة' : 'فارغ بعد') + '</span></div>' +
    (ls ? '<div class="stats"><div class="stat gold"><div class="k">آخر نومة</div><div class="v">' + nf(sleepHours(ls), 1) + ' ساعة</div></div>' +
      '<div class="stat"><div class="k">نمتي</div><div class="v">' + esc(ls.bed) + '</div></div>' +
      '<div class="stat"><div class="k">صحيتي</div><div class="v">' + esc(ls.wake) + '</div></div></div>' +
      '<ul class="list" style="margin-top:6px">' + sList + '</ul>'
      : emptyBox('نومك يُحسب تلقائيًا', 'سجّلي ساعة النوم وساعة الاستيقاظ، وتُحسب الساعات تلقائيًا حتى لو كان النوم بعد منتصف الليل.')) +
    '<button class="btn btn-primary btn-block" style="margin-top:10px" data-act="add-sleep">+ نومة</button></section>' +
    waterCard(dk());
}

/* =========================================================
   الشغل
   ========================================================= */
function viewWork() {
  var open = openWork(), done = state.work.filter(function (w) { return w.done; });
  var follow = todayFollow();
  var rows = state.work.slice().sort(function (a, b) {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return String(a.follow || '9999').localeCompare(String(b.follow || '9999'));
  });
  var list = rows.length ? '<ul class="list">' + rows.map(function (w) {
    return '<li class="item' + (w.done ? ' is-done' : '') + '">' + checkBtn('toggle-work', w.id, w.done, 'خلص') +
      '<div class="item-body"><p class="item-t">' + esc(w.text) + '</p>' +
      (w.follow ? '<p class="item-sub">متابعة ' + shortDate(w.follow) + '</p>' : '') +
      (w.note ? '<p class="item-n">' + esc(w.note) + '</p>' : '') + '</div>' +
      '<div class="item-acts"><button class="iconbtn" data-act="edit-work" data-id="' + w.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-work" data-id="' + w.id + '" aria-label="مسح">' + ICON.trash + '</button></div></li>';
  }).join('') + '</ul>' : emptyBox('تاسكاتك في مكان منفصل', 'هذه التاسكات ومتابعاتها منفصلة عن مهام البيت، ليبقى ذهنك مرتاحًا.');
  return head('تاسكات', open.length + ' مفتوح · ' + done.length + ' منتهٍ', true) +
    (follow.length ? '<section class="card" style="border-color:#E8D7A9;background:#FFFBF0"><div class="card-h"><h2>متابعات منتظرة</h2><span class="side">' + follow.length + '</span></div>' +
      '<ul class="list">' + follow.map(function (w) { return '<li class="item">' + checkBtn('toggle-work', w.id, false, 'خلص') + '<div class="item-body"><p class="item-t">' + esc(w.text) + '</p><p class="item-sub">كانت منتظرة ' + shortDate(w.follow) + '</p></div></li>'; }).join('') + '</ul></section>' : '') +
    '<section class="card"><div class="card-h"><h2>التاسكات</h2><span class="side">' + state.work.length + '</span></div>' + list +
    '<button class="btn btn-primary btn-block" style="margin-top:10px" data-act="add-work">+ تاسك جديد</button></section>';
}

/* =========================================================
   الكورسات
   ========================================================= */
function viewCourses() {
  var cs = state.courses;
  var body = cs.length ? cs.map(function (c) {
    var p = c.total > 0 ? pct(c.done, c.total) : (c.done > 0 ? 100 : 0);
    var logs = (c.log || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 2);
    return '<article class="card"><div class="card-h"><h2>' + esc(c.name) + '</h2><span class="side">' + (c.total ? c.done + '/' + c.total + ' حصة' : c.done + ' حصة') + '</span></div>' +
      '<div class="bar"><i style="width:' + p + '%"></i></div>' +
      (c.note ? '<p class="item-n" style="margin-top:7px">' + esc(c.note) + '</p>' : '') +
      (logs.length ? '<div style="margin-top:8px">' + logs.map(function (l) {
        return '<p class="item-n">· ' + shortDate(l.date) + ' · ' + esc(l.text) + '</p>';
      }).join('') + '</div>' : '') +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:11px">' +
      '<button class="btn btn-sm" data-act="course-plus" data-id="' + c.id + '">+ حصة منتهية</button>' +
      '<div style="display:flex;gap:6px">' +
      '<button class="iconbtn" data-act="course-log" data-id="' + c.id + '" aria-label="السجل">' + ICON.log + '</button>' +
      '<button class="iconbtn" data-act="edit-course" data-id="' + c.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-course" data-id="' + c.id + '" aria-label="مسح">' + ICON.trash + '</button>' +
      '</div></div></article>';
  }).join('') : emptyBox('لا توجد كورسات بعد', 'أي كورس تبدأينه، سجّليه هنا مع الحصص والتقدّم وما تعلمتيه.');
  return head('العلم والتطوير', 'كورسات ودورات وطلب علم', true) + learnSeg() +
    body + '<button class="btn btn-primary btn-block" data-act="add-course">+ إضافة كورس</button>';
}

/* =========================================================
   الدورات
   ========================================================= */
function viewWorkshops() {
  var ws = state.workshops.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  var body = ws.length ? ws.map(function (w) {
    var total = toNum(w.total), done = toNum(w.done);
    var cls = (w.status === 'خلصت' || w.status === 'منتهية') ? 'ok' : (w.status === 'ملغية' ? 'warn' : '');
    return '<article class="card"><div class="card-h"><h2>' + esc(w.name) + '</h2><span class="pill ' + cls + '">' + esc(w.status) + '</span></div>' +
      '<p class="item-sub">' + (w.date ? 'البداية ' + shortDate(w.date) : 'من غير تاريخ') + (total ? ' · ' + done + ' من ' + total + ' جلسة' : '') + '</p>' +
      (total ? '<div class="bar" style="margin-top:8px"><i style="width:' + pct(done, total) + '%"></i></div>' : '<p class="hintline">لتتبّع الجلسات، اختاري «تعديل» وحددي عدد الجلسات.</p>') +
      (w.note ? '<p class="item-n" style="margin-top:6px">' + esc(w.note) + '</p>' : '') +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px">' +
      '<button class="btn btn-sm" data-act="workshop-plus" data-id="' + w.id + '">+ جلسة</button>' +
      '<div style="display:flex;gap:6px">' +
      '<button class="iconbtn" data-act="edit-workshop" data-id="' + w.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-workshop" data-id="' + w.id + '" aria-label="حذف">' + ICON.trash + '</button></div></div></article>';
  }).join('') : emptyBox('لا توجد دورات بعد', 'أي دورة سجّلتيها أو تنوين تسجيلها، أضيفيها هنا بتاريخها وحالتها.');
  return head('العلم والتطوير', 'الدورات والورش', true) + learnSeg() +
    body + '<button class="btn btn-primary btn-block" data-act="add-workshop">+ إضافة دورة</button>';
}

/* =========================================================
   القراءة والعادات
   ========================================================= */
function viewReading() {
  var k = dk();
  var books = state.books.map(function (b) {
    var p = b.total > 0 ? pct(b.read, b.total) : 0;
    return '<article class="card"><div class="card-h"><h2>' + esc(b.title) + '</h2><span class="side">' + (b.total ? nf(b.read) + '/' + nf(b.total) + ' صفحة' : nf(b.read) + ' صفحة') + '</span></div>' +
      '<div class="bar"><i style="width:' + p + '%"></i></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px">' +
      '<button class="btn btn-sm" data-act="book-step" data-id="' + b.id + '" data-step="10">+ ١٠ صفحات</button>' +
      '<div style="display:flex;gap:6px">' +
      '<button class="iconbtn" data-act="edit-book" data-id="' + b.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-book" data-id="' + b.id + '" aria-label="مسح">' + ICON.trash + '</button></div></div></article>';
  }).join('');
  var habits = state.habits.length ? '<ul class="list">' + state.habits.map(function (h) {
    return '<li class="item">' + checkBtn('toggle-habit', h.id, habitTicked(k, h.id), 'تمت') +
      '<div class="item-body"><p class="item-t">' + esc(h.label) + '</p>' +
      '<p class="item-sub">سلسلة ' + habitStreak(h.id) + ' يوم</p></div>' + acts('edit-habit', 'del-habit', h.id) + '</li>';
  }).join('') + '</ul>' : emptyBox('عاداتك فارغة بعد', 'عادة صغيرة كل يوم أقوى من عشر خطط. ابدئي بواحدة.');
  return head('العادات', 'القراءة والعادات اليومية', true) + wellSeg() +
    '<section class="card"><div class="card-h"><h2>عاداتي اليوم</h2><span class="side">' + state.habits.filter(function (h) { return habitTicked(k, h.id); }).length + '/' + state.habits.length + '</span></div>' +
    habits + '<button class="btn btn-sm" style="margin-top:10px" data-act="add-habit">+ إضافة عادة</button></section>' +
    '<div class="card-h" style="margin:12px 2px 8px"><h2>كتبي</h2><span class="side">' + state.books.length + '</span></div>' +
    (books || emptyBox('لا يوجد كتاب بعد', 'كتاب واحد تحبينه يكفي للبداية. سجّلي عدد الصفحات ونحن نحسب التقدّم.')) +
    '<button class="btn btn-primary btn-block" data-act="add-book">+ إضافة كتاب</button>';
}

/* =========================================================
   طلب العلم
   ========================================================= */
function viewLearning() {
  var subs = state.subjects;
  var body = subs.length ? subs.map(function (s) {
    var done = subjDone(s), t = n1(s.target), p = t ? pct(done, t) : 0;
    return '<article class="card"><div class="card-h"><h2>' + esc(s.name) + '</h2><span class="side">' + done + '/' + t + ' الأسبوع ده</span></div>' +
      '<div class="bar navy"><i style="width:' + p + '%"></i></div>' +
      (s.resources ? '<p class="item-n" style="margin-top:7px">' + esc(s.resources) + '</p>' : '') +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px">' +
      '<button class="btn btn-sm" data-act="subject-plus" data-id="' + s.id + '">+ درس منتهٍ</button>' +
      '<div style="display:flex;gap:6px">' +
      '<button class="iconbtn" data-act="edit-subject" data-id="' + s.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-subject" data-id="' + s.id + '" aria-label="مسح">' + ICON.trash + '</button></div></div></article>';
  }).join('') : emptyBox('خطة العلم فارغة بعد', 'اختاري مادة واحدة، وحددي هدفًا صغيرًا للأسبوع، وأضيفي درسًا كلما انتهيتِ.');
  return head('العلم والتطوير', 'طلب العلم والمواد', true) + learnSeg() + body +
    '<button class="btn btn-primary btn-block" data-act="add-subject">+ إضافة مادة</button>';
}

/* =========================================================
   تعلم الطبخ
   ========================================================= */
function viewCooking() {
  var t = n1(state.cookingTarget), n = dishesThisWeek();
  var p = t ? pct(n, t) : 0;
  var dishes = state.dishes.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  var body = dishes.length ? '<ul class="list">' + dishes.map(function (d) {
    return '<li class="item"><div class="item-body"><p class="item-t">' + esc(d.name) + '</p>' +
      '<p class="item-sub">' + shortDate(d.date) + (d.skill ? ' · ' + esc(d.skill) : '') + '</p>' +
      (d.note ? '<p class="item-n">' + esc(d.note) + '</p>' : '') + '</div>' +
      '<div class="item-acts"><button class="iconbtn" data-act="edit-dish" data-id="' + d.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-dish" data-id="' + d.id + '" aria-label="مسح">' + ICON.trash + '</button></div></li>';
  }).join('') + '</ul>' : emptyBox('المطبخ ينتظرك', 'سجّلي أول أكلة تتعلمينها، ولو كانت بسيطة. بعدها تتحدث الأرقام.');
  return head('العادات', 'تعلم الطبخ', true) + wellSeg() +
    '<section class="card"><div class="card-h"><h2>هدف الأسبوع</h2><button class="btn btn-sm btn-ghost" data-act="edit-cook-target">تعديل</button></div>' +
    (t ? '<div class="stats"><div class="stat"><div class="k">الهدف</div><div class="v">' + t + ' أكلة</div></div>' +
      '<div class="stat gold"><div class="k">الأسبوع ده</div><div class="v">' + n + '</div></div>' +
      '<div class="stat"><div class="k">الباقي</div><div class="v">' + Math.max(0, t - n) + '</div></div></div>' +
      '<div class="bar"><i style="width:' + p + '%"></i></div>'
      : emptyBox('حددي هدفًا بسيطًا', 'مثال: إضافة أكلة كل أسبوع. اختاري «تعديل» واكتبي الرقم.')) + '</section>' +
    '<section class="card"><div class="card-h"><h2>الأكلات التي تعلمتها</h2><span class="side">' + dishes.length + '</span></div>' + body +
    '<button class="btn btn-primary btn-block" style="margin-top:10px" data-act="add-dish">+ إضافة أكلة</button></section>';
}

/* =========================================================
   الأوراد والعبادات
   ========================================================= */
function viewWirds() {
  var k = dk(), d = getDay(k, false);
  var pD = prayersDone(k), pSt = prayersStreak();
  var wTotal = state.wirds.length;
  var wDone = state.wirds.filter(function (w) { return wirdTicked(k, w.id); }).length;
  var rem = [];
  PRAYERS.forEach(function (p) { if (!(d && d.prayers && d.prayers[p.k])) rem.push({ t: 'p', k: p.k, label: p.label }); });
  state.wirds.forEach(function (w) { if (!wirdTicked(k, w.id)) rem.push({ t: 'w', k: w.id, label: w.label }); });
  var remHTML = rem.length
    ? '<div class="chips">' + rem.map(function (r) {
        return '<button class="chip" data-act="' + (r.t === 'p' ? 'toggle-prayer' : 'toggle-wird') + '" data-id="' + r.k + '" data-k="' + r.k + '">' + esc(r.label) + '</button>';
      }).join('') + '</div>'
    : '<p class="small muted">انتهت أوراد اليوم كلها.</p>';
  var prayers = '<section class="card"><div class="card-h"><h2>الصلوات الخمس</h2><span class="side">' + pD + ' من 5</span></div>' +
    '<div class="chips">' + PRAYERS.map(function (p) {
      var on = d && d.prayers && d.prayers[p.k];
      return '<button class="chip' + (on ? ' on' : '') + '" data-act="toggle-prayer" data-k="' + p.k + '">' + (on ? '✓ ' : '') + p.label + '</button>';
    }).join('') + '</div>' +
    '<p class="hintline">' + (pD === 5 ? 'الصلوات الخمس كاملة اليوم.' : 'فاضل ' + (5 - pD) + ' من الخمسة.') + ' سلسلة الأيام الكاملة: ' + pSt + ' يوم.</p></section>';
  var wirds = '<section class="card"><div class="card-h"><h2>أورادي</h2><span class="side">' + wDone + ' من ' + wTotal + '</span></div>' +
    (wTotal ? '<ul class="list">' + state.wirds.map(function (w) {
      return '<li class="item">' + checkBtn('toggle-wird', w.id, wirdTicked(k, w.id), 'اتعمل') +
        '<div class="item-body"><p class="item-t">' + esc(w.label) + '</p>' +
        '<p class="item-sub">سلسلة ' + wirdStreak(w.id) + ' يوم</p></div>' +
        acts('edit-wird', 'del-wird', w.id) + '</li>';
    }).join('') + '</ul>'
      : emptyBox('لا توجد أوراد بعد', 'أضيفي ما تحبين متابعته، مثل ورد القرآن أو أذكار الصباح والمساء.')) +
    '<button class="btn btn-sm" style="margin-top:10px" data-act="add-wird">+ إضافة ورد</button></section>';
  return head('العادات', 'الأوراد والعبادات', true) + wellSeg() +
    '<section class="card"><div class="card-h"><h2>المتبقي اليوم</h2><span class="side">' + (pD + wDone) + ' من ' + (5 + wTotal) + '</span></div>' +
    remHTML +
    '<p class="hintline">اختاري أي عنصر لتسجيل انتهائه.</p></section>' +
    prayers + wirds;
}

function viewListens() {
  var items = state.listens.slice().sort(function (a, b) {
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
  var isDone = function (it) { return !!it.finished || (toNum(it.total) > 0 && toNum(it.done) >= toNum(it.total)); };
  var doneCount = items.filter(isDone).length;
  var epTotal = items.reduce(function (a, it) { return a + toNum(it.total); }, 0);
  var epDone = items.reduce(function (a, it) { return a + toNum(it.done); }, 0);
  var summary = items.length ? '<section class="card"><div class="card-h"><h2>تقدّم الاستماع</h2><span class="side">' + doneCount + ' من ' + items.length + ' منتهية</span></div>' +
    '<div class="bar"><i style="width:' + pct(doneCount, items.length) + '%"></i></div>' +
    (epTotal ? '<p class="hintline">الحلقات: ' + epDone + ' من ' + epTotal + '.</p>' : '') + '</section>' : '';
  var cards = items.map(function (it) {
    var isVid = it.kind === 'video';
    var kindLabel = it.kind === 'video' ? 'فيديو' : 'بودكاست';
    var fin = isDone(it);
    var total = toNum(it.total), done = toNum(it.done);
    var p = total > 0 ? pct(done, total) : (fin ? 100 : 0);
    var logs = (it.log || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 2);
    var name = it.url
      ? '<a class="openlink" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(it.title) + '</a>'
      : esc(it.title);
    return '<article class="card"' + (fin ? ' style="border-color:var(--ok)"' : '') + '><div class="card-h"><h2>' + name + '</h2><span class="side">' +
      (total ? done + '/' + total + ' حلقة' : (fin ? 'منتهٍ' : 'بلا حلقات')) + '</span></div>' +
      '<p class="item-sub"><span class="pill' + (isVid ? ' ok' : '') + '">' + kindLabel + '</span></p>' +
      '<div class="bar" style="margin-top:8px"><i style="width:' + p + '%"></i></div>' +
      (total ? '' : '<p class="hintline">لتتبّع الحلقات، اختاري «تعديل» وحددي عدد الحلقات.</p>') +
      (logs.length ? '<div style="margin-top:8px">' + logs.map(function (l) {
        return '<p class="item-n">· ' + shortDate(l.date) + ' · ' + esc(l.text) + '</p>';
      }).join('') + '</div>' : '') +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:11px">' +
      '<div style="display:flex;gap:6px;align-items:center">' +
      '<button class="btn btn-sm' + (fin ? ' btn-primary' : '') + '" data-act="listen-done" data-id="' + it.id + '">' + (fin ? '✓ منتهٍ' : 'تمّ الانتهاء') + '</button>' +
      '<button class="btn btn-sm btn-ghost" data-act="listen-plus" data-id="' + it.id + '">+ حلقة</button>' +
      '</div>' +
      '<div style="display:flex;gap:6px">' +
      '<button class="iconbtn" data-act="listen-log" data-id="' + it.id + '" aria-label="السجل">' + ICON.log + '</button>' +
      '<button class="iconbtn" data-act="edit-listen" data-id="' + it.id + '" aria-label="تعديل">' + ICON.pencil + '</button>' +
      '<button class="iconbtn danger" data-act="del-listen" data-id="' + it.id + '" aria-label="حذف">' + ICON.trash + '</button>' +
      '</div></div></article>';
  }).join('');
  return head('العادات', 'بودكاست وفيديوهات تحبين سماعها', true) + wellSeg() +
    (items.length ? summary + cards : emptyBox('لا يوجد شيء للاستماع بعد', 'احفظي هنا أي بودكاست أو فيديو ترغبين في سماعه، وستجدينه في مكانه.')) +
    '<button class="btn btn-primary btn-block" data-act="add-listen">+ أضيفي عنصرًا</button>';
}

/* =========================================================
   السجل
   ========================================================= */
function dayBody(k) {
  var d = getDay(k, false), s = scoreOf(d), tasks = (d && d.tasks) || [];
  var chips = state.habits.length ? '<div class="chips" style="margin-bottom:10px">' + state.habits.map(function (h) {
    var on = habitTicked(k, h.id);
    return '<button class="chip' + (on ? ' on' : '') + '" data-act="toggle-habit" data-id="' + h.id + '" data-day="' + k + '">' + (on ? '✓ ' : '') + esc(h.label) + '</button>';
  }).join('') + '</div>' : '';
  var wD = state.wirds.filter(function (w) { return wirdTicked(k, w.id); }).length;
  var worship = '<p class="item-sub" style="margin:2px 0 6px">الصلوات ' + prayersDone(k) + ' من 5 · الأوراد ' + wD + ' من ' + state.wirds.length + '</p>' +
    '<div class="chips" style="margin-bottom:10px">' + PRAYERS.map(function (p) {
      var on = state.days[k] && state.days[k].prayers && state.days[k].prayers[p.k];
      return '<button class="chip' + (on ? ' on' : '') + '" data-act="toggle-prayer" data-k="' + p.k + '" data-day="' + k + '">' + (on ? '✓ ' : '') + p.label + '</button>';
    }).join('') + state.wirds.map(function (w) {
      var on = wirdTicked(k, w.id);
      return '<button class="chip' + (on ? ' on' : '') + '" data-act="toggle-wird" data-id="' + w.id + '" data-day="' + k + '">' + (on ? '✓ ' : '') + esc(w.label) + '</button>';
    }).join('') + '</div>';
  return '<div class="stats" style="margin-bottom:12px">' +
    '<div class="stat gold"><div class="k">السكور</div><div class="v">' + s + '</div></div>' +
    '<div class="stat"><div class="k">مهام</div><div class="v">' + tasks.filter(function (t) { return t.done; }).length + '/' + tasks.length + '</div></div>' +
    '<div class="stat"><div class="k">مية</div><div class="v">' + ((d && d.water) || 0) + '</div></div></div>' +
    chips +
    worship +
    (tasks.length ? '<ul class="list">' + tasks.map(function (t) { return taskRow(t, k, true); }).join('') + '</ul>'
      : '<p class="small muted">لا توجد مهام في هذا اليوم.</p>') +
    '<form class="add" data-form="quick-task" data-day="' + k + '"><input class="input" name="text" placeholder="أضيفي مهمة لهذا اليوم…" maxlength="140" aria-label="مهمة"><button class="btn btn-primary" type="submit">أضيفي</button></form>' +
    '<div class="field" style="margin-top:12px"><label for="daynote">ملاحظة اليوم</label>' +
    '<textarea class="input" id="daynote" data-note="' + k + '" rows="3" placeholder="ماذا حدث اليوم؟">' + esc((d && d.note) || '') + '</textarea></div>' +
    '<div class="btnrow" style="margin-top:6px"><button class="btn btn-sm" data-act="water-plus" data-day="' + k + '">+ كوب ماء</button>' +
    '<button class="btn btn-sm btn-ghost" data-act="close-sheet">إغلاق</button></div>';
}
function viewLog() {
  var keys = Object.keys(state.days).filter(function (k) { return dayHasData(state.days[k]); }).sort().reverse().slice(0, 120);
  var rows = keys.map(function (k) {
    var d = state.days[k], s = scoreOf(d), tasks = d.tasks || [];
    var note = (d.note || '').trim();
    return '<li><button class="rowbtn" data-act="open-day" data-day="' + k + '">' +
      '<span class="logscore' + (s >= 60 ? ' good' : '') + '">' + s + '</span>' +
      '<span class="rowmain"><span class="rowt">' + niceDate(k) + '</span>' +
      '<span class="rows">' + tasks.filter(function (t) { return t.done; }).length + ' مهمة · ' + (d.water || 0) + ' كوباية' + (note ? ' · ' + esc(note.slice(0, 40)) : '') + '</span></span>' +
      '<span class="rowchev">' + ICON.back + '</span></button></li>';
  }).join('');
  var sum = keys.slice(0, 7).reduce(function (a, k) { return a + scoreOf(state.days[k]); }, 0);
  var avg = keys.length ? Math.round(sum / Math.min(7, keys.length)) : 0;
  return head('السجل', keys.length + ' يوم متسجل') +
    '<section class="card"><div class="stats">' +
    '<div class="stat gold"><div class="k">متوسط آخر أسبوع</div><div class="v">' + avg + '</div></div>' +
    '<div class="stat"><div class="k">سلسلة</div><div class="v">' + streak() + ' يوم</div></div>' +
    '<div class="stat"><div class="k">أيام متسجلة</div><div class="v">' + keys.length + '</div></div></div>' +
    '<p class="hintline">كل يوم يُسجَّل وحده. اختاري أي يوم لعرض تفاصيله وتعديلها.</p></section>' +
    (keys.length ? '<section class="card"><div class="card-h"><h2>الأيام</h2><span class="side">الأحدث الأول</span></div><ul class="loglist">' + rows + '</ul></section>'
      : '<section class="card">' + emptyBox('السجل فارغ بعد', 'أول يوم تكتبين فيه مهمة أو ملاحظة سيظهر هنا بتقييمه.') + '</section>');
}

/* =========================================================
   شيتات مخصصة
   ========================================================= */
var sheetPaint = null;
function repaint() { if (sheetPaint) { try { sheetPaint(); } catch (e) {} } }
function findById(coll, id) { for (var i = 0; i < coll.length; i++) if (coll[i].id === id) return coll[i]; return null; }
function delItem(coll, id, title, msg) {
  var it = findById(coll, id);
  if (!it) return;
  askConfirm({
    title: title, msg: msg || 'ستُحذف نهائيًا، ولن يمكن استرجاعها.', yes: 'نعم، احذفي',
    onYes: function () {
      var i = coll.indexOf(it);
      if (i >= 0) coll.splice(i, 1);
      touch(); render(); repaint(); toast('تم الحذف');
    }
  });
}
function editSavings() {
  var sv = state.savings;
  openSheet({
    title: 'هدف التحدي',
    body: '<form id="sv-form"><div class="field"><label for="svt">المبلغ الذي تريدين الوصول إليه (ج.م)</label>' +
      '<input class="input" id="svt" name="target" type="number" inputmode="decimal" min="0" placeholder="12000" value="' + (sv.target || '') + '"></div>' +
      '<div class="field"><label for="svm">المدة (بالأشهر)</label><input class="input" id="svm" name="months" type="number" inputmode="numeric" min="0" placeholder="12" value="' + (sv.months || '') + '"></div>' +
      '<div class="field"><label for="svs">تاريخ البداية</label><input class="input" id="svs" name="start" type="date" value="' + (sv.start || dk()) + '"></div>' +
      '<div class="btnrow" style="margin-top:8px"><button class="btn btn-primary" type="submit">احفظي</button>' +
      '<button type="button" class="btn btn-ghost" data-act="close-sheet">إلغاء</button></div></form>',
    onMount: function (root) {
      $('#sv-form', root).addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        sv.target = Math.max(0, toNum(fd.get('target')));
        sv.months = Math.max(0, toNum(fd.get('months')));
        sv.start = String(fd.get('start') || '');
        touch(); closeSheet(); render(); toast('تم الحفظ');
      });
    }
  });
}
function editCookTarget() {
  openSheet({
    title: 'هدف الطبخ الأسبوعي',
    sub: 'كم إضافة أكلة في الأسبوع؟',
    body: '<form id="ck-form"><div class="field"><label for="ckt">عدد الأكلات</label>' +
      '<input class="input" id="ckt" name="n" type="number" inputmode="numeric" min="0" placeholder="2" value="' + (state.cookingTarget || '') + '"></div>' +
      '<div class="btnrow" style="margin-top:8px"><button class="btn btn-primary" type="submit">احفظي</button>' +
      '<button type="button" class="btn btn-ghost" data-act="close-sheet">إلغاء</button></div></form>',
    onMount: function (root) {
      $('#ck-form', root).addEventListener('submit', function (e) {
        e.preventDefault();
        state.cookingTarget = Math.max(0, toNum(new FormData(e.target).get('n')));
        touch(); closeSheet(); render(); toast('تم الحفظ');
      });
    }
  });
}
function openCourseLog(cid) {
  var c = findById(state.courses, cid);
  if (!c) return;
  var paint = function () {
    var logs = (c.log || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var body = (logs.length
      ? '<ul class="list">' + logs.map(function (l) {
          return '<li class="item"><div class="item-body"><p class="item-t">' + esc(l.text) + '</p>' +
            '<p class="item-sub">' + shortDate(l.date) + '</p></div>' +
            '<div class="item-acts"><button class="iconbtn danger" data-act="del-courselog" data-id="' + l.id + '" data-course="' + c.id + '" aria-label="مسح">' + ICON.trash + '</button></div></li>';
        }).join('') + '</ul>'
      : emptyBox('لا يوجد تسجيل بعد', 'في كل حصة سجّلي شيئًا واحدًا تعلمتيه، وبعد أشهر سترين الفرق.')) +
      '<button class="btn btn-primary btn-block" style="margin-top:10px" data-act="add-courselog" data-id="' + c.id + '">+ سجّلي حصة</button>';
    var root = $('#sheet-root');
    if (root && root.firstElementChild) $('.sheet-body', root).innerHTML = body;
  };
  openSheet({ title: 'السجل: ' + c.name, body: '' });
  sheetPaint = paint;
  paint();
}

function openListenLog(lid) {
  var it = findById(state.listens, lid);
  if (!it) return;
  var paint = function () {
    var logs = (it.log || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var body = (logs.length
      ? '<ul class="list">' + logs.map(function (l) {
          return '<li class="item"><div class="item-body"><p class="item-t">' + esc(l.text) + '</p>' +
            '<p class="item-sub">' + shortDate(l.date) + '</p></div>' +
            '<div class="item-acts"><button class="iconbtn danger" data-act="del-listenlog" data-id="' + l.id + '" data-listen="' + it.id + '" aria-label="حذف">' + ICON.trash + '</button></div></li>';
        }).join('') + '</ul>'
      : emptyBox('لا يوجد تسجيل بعد', 'سجّلي في كل مرة حلقة سمعتِها أو ملاحظة تستحق البقاء.')) +
      '<button class="btn btn-primary btn-block" style="margin-top:10px" data-act="add-listenlog" data-id="' + it.id + '">+ سجّلي حلقة</button>';
    var root = $('#sheet-root');
    if (root && root.firstElementChild) $('.sheet-body', root).innerHTML = body;
  };
  openSheet({ title: 'السجل: ' + it.title, body: '' });
  sheetPaint = paint;
  paint();
}
function openDay(k) {
  var paint = function () {
    var root = $('#sheet-root');
    if (root && root.firstElementChild) $('.sheet-body', root).innerHTML = dayBody(k);
  };
  openSheet({ title: niceDate(k), sub: 'يمكنك تعديل أي شيء في هذا اليوم', body: dayBody(k) });
  sheetPaint = paint;
}

/* =========================================================
   النسخة الاحتياطية
   ========================================================= */
function doExport() {
  var payload = { app: 'masahati', appVersion: SCHEMA, exportedAt: nowISO(), data: state };
  var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'masahati-backup-' + dk() + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  state.lastBackup = nowISO();
  touch(); render();
  toast('تم تنزيل النسخة على جهازك');
}
function doImport(file) {
  if (!file) return;
  var r = new FileReader();
  r.onload = function () {
    var data = null;
    try {
      var parsed = JSON.parse(String(r.result));
      data = parsed && parsed.data ? parsed.data : parsed;
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('bad');
    } catch (e) {
      toast('الملف غير مقروء، تأكدي أنه نسخة من التطبيق');
      return;
    }
    var counts = [
      (data.days ? Object.keys(data.days).length : 0) + ' يوم',
      (data.income ? data.income.length : 0) + ' دخل',
      (data.expenses ? data.expenses.length : 0) + ' مصروف'
    ].join(' · ');
    askConfirm({
      title: 'هل نستبدل البيانات الحالية؟',
      msg: 'النسخة تحتوي على: ' + counts + '. كل ما على الجهاز الآن سيُستبدل. هل أنت هل أنت متأكدة؟',
      yes: 'نعم، استعيديها',
      onYes: function () {
        state = normalize(data);
        tab = 'home';
        state.ui.tab = 'home';
        touch(); render();
        toast('تمت استعادة النسخة');
      }
    });
  };
  r.readAsText(file);
}

function applyPrefs() {
  var t = THEME_IDS.indexOf(state.ui.theme) >= 0 ? state.ui.theme : 'original';
  var z = SIZE_IDS.indexOf(state.ui.size) >= 0 ? state.ui.size : 'md';
  document.documentElement.setAttribute('data-theme', t);
  document.documentElement.setAttribute('data-size', z);
}
function openSettings() {
  var themes = [['original', 'الأصلي'], ['night', 'ليلي'], ['olive', 'زيتوني'], ['plum', 'خمري'], ['sea', 'بحري'], ['rose', 'وردي'], ['sand', 'رملي']];
  var sizes = [['sm', 'صغير'], ['md', 'عادي'], ['lg', 'كبير']];
  var body = '<p class="small muted" style="margin-bottom:4px">هذا الشكل لك بس، ويُحفظ على هاتفك مع باقي البيانات.</p>' +
    '<div class="setlabel">اللون</div>' +
    '<div class="themes">' + themes.map(function (t) {
      var on = (state.ui.theme || 'original') === t[0];
      return '<button class="theme' + (on ? ' on' : '') + '" data-act="set-theme" data-v="' + t[0] + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="sw sw-' + t[0] + '"><i></i></span><span class="tname">' + t[1] + '</span></button>';
    }).join('') + '</div>' +
    '<div class="setlabel">حجم الخط</div>' +
    '<div class="seg">' + sizes.map(function (s) {
      return '<button data-act="set-size" data-v="' + s[0] + '" class="' + ((state.ui.size || 'md') === s[0] ? 'on' : '') + '">' + s[1] + '</button>';
    }).join('') + '</div>' +
    '<p class="hintline">للرجوع إلى الشكل الأول: <button class="linkbtn" data-act="reset-prefs">استعادة الأصلي</button></p>' +
    '<p class="hintline" style="margin-top:10px">الإصدار ١٢</p>' +
    '<div class="btnrow" style="margin-top:12px"><button class="btn btn-primary" data-act="close-sheet">حسنًا</button></div>';
  openSheet({ title: 'إعدادات', sub: 'اللون وحجم الخط', body: body });
}

/* =========================================================
   الراوتر
   ========================================================= */
var SCREENS = {
  home: viewHome, tasks: viewTasks, goals: viewGoals, savings: viewSavings, health: viewHealth,
  budget: viewBudget, charity: viewCharity, work: viewWork, courses: viewCourses, workshops: viewWorkshops,
  reading: viewReading, learning: viewLearning, cooking: viewCooking, wirds: viewWirds, listens: viewListens, log: viewLog
};
function navActive() {
  if (tab === 'home') return 'home';
  if (tab === 'tasks') return 'tasks';
  if (tab === 'budget' || tab === 'charity' || tab === 'savings') return 'budget';
  if (tab === 'health' || tab === 'cooking' || tab === 'reading' || tab === 'wirds' || tab === 'listens') return 'health';
  if (tab === 'log') return 'log';
  return '';
}
function render() {
  var fn = SCREENS[tab] || SCREENS.home;
  var view = $('#view');
  view.innerHTML = fn();
  $$('.tab').forEach(function (b) {
    var on = b.dataset.tab === navActive();
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
}
function go(t) {
  if (!SCREENS[t]) t = 'home';
  if (t === 'tasks') taskDay = dk();
  tab = t;
  state.ui.tab = t;
  save();
  closeSheet();
  window.scrollTo(0, 0);
  render();
}

/* =========================================================
   الأحداث
   ========================================================= */
document.addEventListener('click', function (e) {
  var el = e.target.closest ? e.target.closest('[data-act]') : null;
  if (!el) return;
  var a = el.dataset.act, id = el.dataset.id, k = el.dataset.day || dk();
  var d, t2;
  switch (a) {
    case 'settings': openSettings(); break;
    case 'set-theme':
      state.ui.theme = THEME_IDS.indexOf(el.dataset.v) >= 0 ? el.dataset.v : 'original';
      save(); applyPrefs(); openSettings(); break;
    case 'set-size':
      state.ui.size = SIZE_IDS.indexOf(el.dataset.v) >= 0 ? el.dataset.v : 'md';
      save(); applyPrefs(); openSettings(); break;
    case 'reset-prefs':
      state.ui.theme = 'original'; state.ui.size = 'md';
      save(); applyPrefs(); openSettings(); render(); break;
    case 'tab': go(el.dataset.tab); break;
    case 'close-sheet': closeSheet(); break;

    case 'water-plus': d = getDay(k, true); d.water = clamp(d.water + 1, 0, 40); touch(); render(); repaint(); break;
    case 'water-minus': d = getDay(k, true); d.water = clamp(d.water - 1, 0, 40); touch(); render(); repaint(); break;

    case 'task-day':
      var nd = addDays(new Date(taskDay + 'T12:00:00'), toNum(el.dataset.dir));
      taskDay = dk(nd);
      if (taskDay > dk()) taskDay = dk();
      render(); break;
    case 'task-today': taskDay = dk(); render(); break;

    case 'toggle-task':
      d = getDay(k, true);
      t2 = findById(d.tasks, id);
      if (t2) { t2.done = !t2.done; touch(); render(); repaint(); }
      break;
    case 'edit-task': d = getDay(k, true); t2 = findById(d.tasks, id); if (t2) openForm('task', t2, { day: k }); break;
    case 'del-task': d = getDay(k, true); delItem(d.tasks, id, 'حذف المهمة؟'); break;

    case 'toggle-habit':
      d = getDay(k, true);
      if (d.habits[id]) delete d.habits[id]; else d.habits[id] = true;
      touch(); render(); repaint(); break;
    case 'add-habit': openForm('habit', null, {}); break;
    case 'edit-habit': t2 = findById(state.habits, id); if (t2) openForm('habit', t2, {}); break;
    case 'del-habit': delItem(state.habits, id, 'حذف العادة؟', 'ستُحذف من كل الأيام، وليس من اليوم فقط.'); break;

    case 'toggle-prayer':
      d = getDay(k, true);
      if (!d.prayers) d.prayers = {};
      if (d.prayers[el.dataset.k]) delete d.prayers[el.dataset.k]; else d.prayers[el.dataset.k] = true;
      touch(); render(); repaint(); break;
    case 'toggle-wird':
      d = getDay(k, true);
      if (!d.wirds) d.wirds = {};
      if (d.wirds[id]) delete d.wirds[id]; else d.wirds[id] = true;
      touch(); render(); repaint(); break;
    case 'add-wird': openForm('wird', null, {}); break;
    case 'edit-wird': t2 = findById(state.wirds, id); if (t2) openForm('wird', t2, {}); break;
    case 'del-wird': delItem(state.wirds, id, 'حذف هذا الورد؟', 'سيُحذف من كل الأيام، وليس من اليوم فقط.'); break;

    case 'add-listen': openForm('listen', null, {}); break;
    case 'edit-listen': t2 = findById(state.listens, id); if (t2) openForm('listen', t2, {}); break;
    case 'del-listen': delItem(state.listens, id, 'حذفها من القائمة؟'); break;
    case 'listen-plus':
      t2 = findById(state.listens, id);
      if (t2) {
        t2.done = clamp(toNum(t2.done) + 1, 0, toNum(t2.total) || 9999);
        if (toNum(t2.total) > 0 && toNum(t2.done) >= toNum(t2.total)) t2.finished = true;
        touch(); render(); toast(t2.finished ? 'انتهى العنصر بالكامل، أحسنت' : 'حلقة إضافية، أحسنت');
      }
      break;
    case 'listen-done':
      t2 = findById(state.listens, id);
      if (t2) {
        t2.finished = !t2.finished;
        if (t2.finished && toNum(t2.total) > 0) t2.done = toNum(t2.total);
        touch(); render(); toast(t2.finished ? 'تم تسجيل الانتهاء' : 'أُعيد إلى غير المنتهي');
      }
      break;
    case 'listen-log': openListenLog(id); break;
    case 'add-listenlog': t2 = findById(state.listens, id); if (t2) openForm('listenLog', null, { listen: t2 }); break;
    case 'del-listenlog':
      t2 = findById(state.listens, el.dataset.listen);
      if (t2) delItem(t2.log, id, 'حذف التسجيل؟');
      break;

    case 'add-goal': openForm('goal', null, {}); break;
    case 'edit-goal': t2 = findById(state.goals, id); if (t2) openForm('goal', t2, {}); break;
    case 'del-goal': delItem(state.goals, id, 'حذف الهدف؟'); break;
    case 'goal-step':
      t2 = findById(state.goals, id);
      if (t2) { t2.current = clamp(t2.current + toNum(el.dataset.step), 0, t2.target); touch(); render(); toast(t2.current >= t2.target ? 'اكتمل الهدف، مبروك' : 'تم التحديث'); }
      break;

    case 'add-deposit': openForm('deposit', null, {}); break;
    case 'edit-deposit': t2 = findById(state.savings.deposits, id); if (t2) openForm('deposit', t2, {}); break;
    case 'del-deposit': delItem(state.savings.deposits, id, 'حذف الإيداع؟'); break;
    case 'edit-savings': editSavings(); break;

    case 'money-month':
      state.ui.moneyMonth = shiftMonth(state.ui.moneyMonth || monthKey(), toNum(el.dataset.dir));
      save(); render(); break;

    case 'add-income': openForm('income', null, {}); break;
    case 'edit-income': t2 = findById(state.income, id); if (t2) openForm('income', t2, {}); break;
    case 'del-income': delItem(state.income, id, 'حذف الدخل؟'); break;
    case 'add-expense': openForm('expense', null, {}); break;
    case 'edit-expense': t2 = findById(state.expenses, id); if (t2) openForm('expense', t2, {}); break;
    case 'del-expense': delItem(state.expenses, id, 'حذف المصروف؟'); break;

    case 'add-gift': openForm('gift', null, {}); break;
    case 'edit-gift': t2 = findById(state.charity, id); if (t2) openForm('gift', t2, {}); break;
    case 'del-gift': delItem(state.charity, id, 'حذف الصدقة؟'); break;

    case 'add-weight': openForm('weight', null, {}); break;
    case 'edit-weight': t2 = findById(state.weights, id); if (t2) openForm('weight', t2, {}); break;
    case 'del-weight': delItem(state.weights, id, 'حذف القياس؟'); break;
    case 'add-sleep': openForm('sleep', null, {}); break;
    case 'edit-sleep': t2 = findById(state.sleeps, id); if (t2) openForm('sleep', t2, {}); break;
    case 'del-sleep': delItem(state.sleeps, id, 'حذف النومة؟'); break;

    case 'add-work': openForm('work', null, {}); break;
    case 'edit-work': t2 = findById(state.work, id); if (t2) openForm('work', t2, {}); break;
    case 'del-work': delItem(state.work, id, 'حذف هذا التاسك؟'); break;
    case 'toggle-work': t2 = findById(state.work, id); if (t2) { t2.done = !t2.done; touch(); render(); } break;

    case 'add-course': openForm('course', null, {}); break;
    case 'edit-course': t2 = findById(state.courses, id); if (t2) openForm('course', t2, {}); break;
    case 'del-course': delItem(state.courses, id, 'حذف الكورس؟', 'سيُحذف معه سجل الحصص.'); break;
    case 'course-plus':
      t2 = findById(state.courses, id);
      if (t2) { t2.done = clamp(t2.done + 1, 0, t2.total || 999); touch(); render(); toast('حصة إضافية، أحسنت'); }
      break;
    case 'course-log': openCourseLog(id); break;
    case 'add-courselog': t2 = findById(state.courses, id); if (t2) openForm('courseLog', null, { course: t2 }); break;
    case 'del-courselog':
      t2 = findById(state.courses, el.dataset.course);
      if (t2) delItem(t2.log, id, 'حذف التسجيل؟');
      break;

    case 'add-workshop': openForm('workshop', null, {}); break;
    case 'edit-workshop': t2 = findById(state.workshops, id); if (t2) openForm('workshop', t2, {}); break;
    case 'del-workshop': delItem(state.workshops, id, 'حذف الدورة؟'); break;
    case 'workshop-plus':
      t2 = findById(state.workshops, id);
      if (t2) {
        var wt = toNum(t2.total);
        if (!wt) { openForm('workshop', t2, {}); break; }
        t2.done = clamp(toNum(t2.done) + 1, 0, wt);
        if (t2.done >= wt) t2.status = 'منتهية';
        touch(); render(); toast(t2.done >= wt ? 'اكتملت الجلسات، أحسنت' : 'جلسة إضافية، أحسنت');
      }
      break;

    case 'add-book': openForm('book', null, {}); break;
    case 'edit-book': t2 = findById(state.books, id); if (t2) openForm('book', t2, {}); break;
    case 'del-book': delItem(state.books, id, 'حذف الكتاب؟'); break;
    case 'book-step':
      t2 = findById(state.books, id);
      if (t2) { t2.read = clamp(t2.read + toNum(el.dataset.step), 0, t2.total || 99999); touch(); render(); toast('حسنًا، واصلي'); }
      break;

    case 'add-subject': openForm('subject', null, {}); break;
    case 'edit-subject': t2 = findById(state.subjects, id); if (t2) openForm('subject', t2, {}); break;
    case 'del-subject': delItem(state.subjects, id, 'حذف المادة؟'); break;
    case 'subject-plus':
      t2 = findById(state.subjects, id);
      if (t2) {
        if (t2.week !== weekKey()) { t2.week = weekKey(); t2.done = 0; }
        t2.done = clamp(t2.done + 1, 0, t2.target || 999);
        touch(); render(); toast('درس منتهٍ');
      }
      break;

    case 'add-dish': openForm('dish', null, {}); break;
    case 'edit-dish': t2 = findById(state.dishes, id); if (t2) openForm('dish', t2, {}); break;
    case 'del-dish': delItem(state.dishes, id, 'حذف الأكلة؟'); break;
    case 'edit-cook-target': editCookTarget(); break;

    case 'open-day': openDay(k); break;

    case 'export': doExport(); break;
    case 'import':
      var fi = $('#import-file');
      if (fi) { fi.value = ''; fi.click(); }
      break;
    case 'clear-all':
      askConfirm({
        title: 'حذف كل شيء؟',
        msg: 'ستُحذف كل الأيام والأهداف والمال والقياسات من الجهاز. دون نسخة احتياطية لن يمكن استرجاعها.',
        yes: 'نعم، احذفي كل شيء',
        onYes: function () {
          state = blank();
          tab = 'home';
          touch(); render();
          toast('تم حذف كل شيء، بداية جديدة');
        }
      });
      break;
  }
});

document.addEventListener('submit', function (e) {
  var f = e.target.closest ? e.target.closest('form[data-form="quick-task"]') : null;
  if (!f) return;
  e.preventDefault();
  var inp = f.querySelector('input[name="text"]');
  var text = ((inp && inp.value) || '').trim();
  if (!text) { if (inp) inp.focus(); return; }
  var k = f.dataset.day || dk();
  var d = getDay(k, true);
  d.tasks.push({ id: uid(), createdAt: nowISO(), text: text.slice(0, 140), note: '', done: false });
  touch(); render(); repaint();
  var again = document.querySelector('form[data-form="quick-task"] input[name="text"]');
  if (again) again.focus();
  toast('تمت الإضافة');
});

document.addEventListener('change', function (e) {
  if (e.target && e.target.id === 'import-file') doImport(e.target.files && e.target.files[0]);
});

var noteTimer;
document.addEventListener('input', function (e) {
  var t = e.target;
  if (!t || !t.matches || !t.matches('textarea[data-note]')) return;
  var d = getDay(t.dataset.note, true);
  d.note = t.value;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(function () { touch(); }, 350);
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeSheet();
});

/* =========================================================
   الساعة والتاريخ
   ========================================================= */
var lastDay = dk();
function greet() {
  var h = new Date().getHours();
  if (h < 5) return 'هل ما زلت مستيقظة يا سلمى؟';
  if (h < 12) return 'صباح الخير يا سلمى';
  if (h < 18) return 'نهارك سعيد يا سلمى';
  return 'مساء الخير يا سلمى';
}
function tick() {
  var now = new Date();
  var c = $('#clock');
  if (c) c.textContent = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
  var g = $('#greet');
  if (g) g.textContent = greet();
  var td = $('#today');
  if (td) td.textContent = niceDate(dk(now));
  if (dk(now) !== lastDay) { lastDay = dk(now); render(); }
}

/* =========================================================
   مساحة تحت لبيدج الاستضافة (Netlify وأمثالها)
   ========================================================= */
function hostBadgeLift() {
  var lift = 0;
  var list = document.querySelectorAll('iframe, [id*="netlify" i], [class*="netlify" i], [id*="nl-badge" i], [class*="nl-badge" i]');
  for (var i = 0; i < list.length; i++) {
    var el = list[i];
    var cs = window.getComputedStyle(el);
    if (cs.position !== 'fixed') continue;
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
    var r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) continue;
    if (r.bottom <= 0 || r.bottom < window.innerHeight - 140) continue;
    lift = Math.max(lift, Math.round(r.height) + 6);
  }
  document.documentElement.style.setProperty('--badge-lift', lift + 'px');
  if (lift > 0) document.documentElement.classList.add('has-badge');
  else document.documentElement.classList.remove('has-badge');
  return lift;
}
function watchHostBadge() {
  hostBadgeLift();
  [400, 1200, 2600, 5000].forEach(function (ms) { setTimeout(hostBadgeLift, ms); });
  window.addEventListener('resize', hostBadgeLift);
  window.addEventListener('orientationchange', hostBadgeLift);
  if (window.MutationObserver) {
    var t = null;
    new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () { t = null; hostBadgeLift(); }, 300);
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
}

/* =========================================================
   تشغيل
   ========================================================= */
applyPrefs();
render();
tick();
setInterval(tick, 1000);
watchHostBadge();

if ('serviceWorker' in navigator) {
  var swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    /* مرة واحدة فقط، وفقط لو كان فيه نسخة قديمة مسيطرة قبل كده */
    if (swReloaded || !navigator.serviceWorker.controller) return;
    swReloaded = true;
    location.reload();
  });
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () {});
  });
}
