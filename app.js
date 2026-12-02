'use strict';

const KEY = 'calendar.events.v1';
const $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

let events = [];
let view = new Date(); view.setDate(1);
let activeDate = iso(new Date());   // the one grid cell in the tab order
let editingId = null;
let returnTo = null;                // how to put focus back after the dialog closes

/* ---------- storage ---------- */
function notice(msg) { $('#notice').textContent = msg; }

function clean(e) {                 // keep only well-formed events from storage
  if (!e || typeof e.id !== 'string' || typeof e.title !== 'string') return null;
  if (typeof e.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) return null;
  const t = v => (typeof v === 'string' && /^\d{2}:\d{2}$/.test(v) ? v : '');
  return { id: e.id, title: e.title.slice(0, 80), date: e.date, start: t(e.start), end: t(e.end),
           notes: typeof e.notes === 'string' ? e.notes.slice(0, 500) : '' };
}

function loadEvents() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); }
  catch (err) { notice('Storage is unavailable, so events will be lost when you close this page.'); return []; }
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) throw new Error('not a list');
    return data.map(clean).filter(Boolean);
  } catch (err) {
    notice('Saved events could not be read, so the calendar started empty.');
    return [];
  }
}

function saveEvents() {
  try { localStorage.setItem(KEY, JSON.stringify(events)); }
  catch (err) { notice('Could not save to this browser. Your changes will be lost when you close this page.'); }
}

/* ---------- helpers ---------- */
const byTime = (a, b) => (a.start || '').localeCompare(b.start || '') || a.title.localeCompare(b.title);
const eventsOn = date => events.filter(e => e.date === date).sort(byTime);
const label = e => `${e.start ? e.start + (e.end ? ' to ' + e.end : '') + ' ' : ''}${e.title}`;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

/* Tailwind classes for elements built here. Keep each class written out in full so the CSS build can find it.
   'cell' is also the hook the code below uses to find day buttons. */
const CELL = 'cell group flex w-full min-h-28 flex-wrap content-start items-start border-0 p-2 text-left cursor-pointer hover:bg-band focus-visible:-outline-offset-3 narrow:min-h-14 narrow:p-1';
const CELL_IN_MONTH = 'bg-transparent text-ink';
const CELL_OTHER_MONTH = 'other bg-band text-muted';
const TD = 'border border-line p-0 align-top';
const NUM = 'num inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 font-semibold group-aria-[current=date]:bg-accent group-aria-[current=date]:text-white group-aria-[current=date]:forced-colors:border-2 group-aria-[current=date]:forced-colors:border-[CanvasText]';
const COUNT = 'count ml-1 hidden min-w-5 rounded-full bg-chip px-1 text-center text-xs font-semibold text-chip-ink narrow:inline-block forced-colors:border forced-colors:border-[CanvasText]';
const CHIP = 'chip mt-1 block min-w-0 shrink-0 basis-full truncate rounded-sm bg-chip px-2 py-0.5 text-[13px] leading-5 text-chip-ink narrow:hidden forced-colors:border forced-colors:border-[CanvasText]';
const MORE = 'more mt-1 block shrink-0 basis-full text-[13px] text-muted narrow:hidden';
const DAY_BTN = 'btn w-full justify-start rounded-lg text-left';

/* ---------- grid ---------- */
function render() {
  const y = view.getFullYear(), m = view.getMonth();
  $('#month-label').textContent = view.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const start = new Date(y, m, 1 - new Date(y, m, 1).getDay());
  const today = iso(new Date());
  const inView = d => d.getMonth() === m;
  if (!inView(parseIso(activeDate))) activeDate = iso(new Date(y, m, 1));

  const body = $('#grid-body'); body.replaceChildren();
  for (let r = 0; r < 6; r++) {
    const tr = document.createElement('tr');
    for (let c = 0; c < 7; c++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + r * 7 + c);
      const key = iso(d), list = eventsOn(key);
      const td = el('td', TD);
      const b = el('button', CELL + ' ' + (inView(d) ? CELL_IN_MONTH : CELL_OTHER_MONTH));
      b.type = 'button'; b.dataset.date = key;
      b.tabIndex = key === activeDate ? 0 : -1;
      if (key === today) b.setAttribute('aria-current', 'date');
      const n = el('span', NUM, String(d.getDate()));
      b.append(n);
      if (list.length) b.append(el('span', COUNT, String(list.length)));
      list.slice(0, 2).forEach(e => b.append(el('span', CHIP, label(e))));
      if (list.length > 2) b.append(el('span', MORE, `+${list.length - 2} more`));
      const day = d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
      b.setAttribute('aria-label', list.length
        ? `${day}, ${list.length} event${list.length > 1 ? 's' : ''}: ${list.map(label).join('; ')}`
        : `${day}, no events`);
      td.append(b); tr.append(td);
    }
    body.append(tr);
  }
}

function focusCell(key) {
  activeDate = key;
  const target = document.querySelector(`.cell[data-date="${key}"]`);
  if (!target) return;
  document.querySelectorAll('.cell').forEach(c => { c.tabIndex = -1; });
  target.tabIndex = 0; target.focus();
}

function moveMonth(delta, keepDay) {
  const day = parseIso(activeDate).getDate();
  view = new Date(view.getFullYear(), view.getMonth() + delta, 1);
  const last = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  activeDate = iso(new Date(view.getFullYear(), view.getMonth(), keepDay ? Math.min(day, last) : 1));
  render();
}

$('#grid-body').addEventListener('click', e => {
  const b = e.target.closest('.cell'); if (!b) return;
  activeDate = b.dataset.date;
  openDialog(b.dataset.date, null, () => focusCell(b.dataset.date));
});

$('#grid-body').addEventListener('keydown', e => {
  const b = e.target.closest('.cell'); if (!b) return;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  if (e.key === 'PageUp' || e.key === 'PageDown') {
    e.preventDefault(); moveMonth(e.key === 'PageUp' ? -1 : 1, true); focusCell(activeDate); return;
  }
  if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault();
    const w = parseIso(b.dataset.date); w.setDate(w.getDate() + (e.key === 'Home' ? -w.getDay() : 6 - w.getDay()));
    focusCell(iso(w)); return;
  }
  if (step === undefined) return;
  e.preventDefault();
  const d = parseIso(b.dataset.date); d.setDate(d.getDate() + step);
  const key = iso(d);
  if (d.getMonth() !== view.getMonth()) { view = new Date(d.getFullYear(), d.getMonth(), 1); activeDate = key; render(); }
  focusCell(key);
});

$('#prev').addEventListener('click', () => moveMonth(-1, false));
$('#next').addEventListener('click', () => moveMonth(1, false));
$('#today').addEventListener('click', () => {
  view = new Date(); view.setDate(1); activeDate = iso(new Date()); render(); focusCell(activeDate);
});
$('#add').addEventListener('click', () => {
  const now = new Date();
  const sameMonth = now.getMonth() === view.getMonth() && now.getFullYear() === view.getFullYear();
  openDialog(sameMonth ? iso(now) : iso(view), null, () => $('#add').focus());
});

/* ---------- dialog ---------- */
const dlg = $('#dlg'), form = $('#form');
const FIELDS = ['title', 'date', 'start', 'end', 'notes'];

function clearErrors() {
  $('#form-error').hidden = true;
  FIELDS.forEach(f => {
    const input = $('#f-' + f), err = $('#err-' + f);
    err.hidden = true; err.textContent = ''; input.removeAttribute('aria-invalid');
    const ids = (input.getAttribute('aria-describedby') || '').split(' ').filter(x => x && x !== err.id);
    if (ids.length) input.setAttribute('aria-describedby', ids.join(' ')); else input.removeAttribute('aria-describedby');
  });
  $('#f-title').setAttribute('aria-describedby', 'hint-title');
  $('#f-notes').setAttribute('aria-describedby', 'hint-notes');
}

function fill(ev, date) {
  clearErrors();
  editingId = ev ? ev.id : null;
  $('#dlg-title').textContent = ev ? 'Edit event' : 'Add event';
  $('#f-title').value = ev ? ev.title : '';
  $('#f-date').value = ev ? ev.date : date;
  $('#f-start').value = ev ? ev.start : '';
  $('#f-end').value = ev ? ev.end : '';
  $('#f-notes').value = ev ? ev.notes : '';
  $('#delete').hidden = !ev;
}

function listDay(date) {
  const list = eventsOn(date), ul = $('#day-events');
  ul.replaceChildren();
  list.forEach(e => {
    const li = document.createElement('li');
    const b = el('button', DAY_BTN, label(e)); b.type = 'button';
    b.setAttribute('aria-label', `Edit ${label(e)}`);
    b.addEventListener('click', () => { fill(e, date); $('#dlg-title').focus(); });
    li.append(b); ul.append(li);
  });
  $('#day-events-wrap').hidden = list.length === 0;
}

function openDialog(date, ev, back) {
  returnTo = back;
  fill(ev, date);
  listDay(date);
  dlg.showModal();
  $('#f-title').focus();
}

function closeDialog() { if (dlg.open) dlg.close(); }
dlg.addEventListener('close', () => { if (returnTo) returnTo(); returnTo = null; });
$('#cancel').addEventListener('click', closeDialog);

function validate() {
  const errs = {};
  const title = $('#f-title').value.trim(), date = $('#f-date').value;
  const start = $('#f-start').value, end = $('#f-end').value, notes = $('#f-notes').value;
  if (!title) errs.title = 'Enter a title.';
  else if (title.length > 80) errs.title = `Title is ${title.length} characters. Use 80 or fewer.`;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || iso(parseIso(date)) !== date) errs.date = 'Choose a valid date.';
  if (end && !start) errs.start = 'Add a start time, or clear the end time.';
  else if (start && end && end <= start) errs.end = 'End time must be after the start time.';
  if (notes.length > 500) errs.notes = `Notes are ${notes.length} characters. Use 500 or fewer.`;
  return errs;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  clearErrors();
  const errs = validate();
  const bad = FIELDS.filter(f => errs[f]);
  if (bad.length) {
    bad.forEach(f => {
      const input = $('#f-' + f), err = $('#err-' + f);
      err.textContent = errs[f]; err.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', `${input.getAttribute('aria-describedby') || ''} ${err.id}`.trim());
    });
    const s = $('#form-error'); s.hidden = false;
    s.textContent = `${bad.length} problem${bad.length > 1 ? 's' : ''} to fix. ${bad.map(f => errs[f]).join(' ')}`;
    $('#f-' + bad[0]).focus();
    return;
  }
  const data = { title: $('#f-title').value.trim(), date: $('#f-date').value,
                 start: $('#f-start').value, end: $('#f-end').value, notes: $('#f-notes').value.trim() };
  if (editingId) events = events.map(x => x.id === editingId ? { ...x, ...data } : x);
  else events.push({ id: crypto.randomUUID(), ...data });
  saveEvents();
  const d = parseIso(data.date);
  view = new Date(d.getFullYear(), d.getMonth(), 1); activeDate = data.date;
  render();
  returnTo = () => focusCell(data.date);
  closeDialog();
});

$('#delete').addEventListener('click', () => {
  if (!editingId || !confirm('Delete this event? This cannot be undone.')) return;
  events = events.filter(x => x.id !== editingId);
  saveEvents(); render();
  const date = $('#f-date').value;
  returnTo = () => focusCell(/^\d{4}-\d{2}-\d{2}$/.test(date) ? date : activeDate);
  closeDialog();
});

/* ---------- start ---------- */
events = loadEvents();
render();
