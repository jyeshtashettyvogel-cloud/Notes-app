(function () {
  'use strict';

  var KEY = 'notes-app-v1';
  var notes = load();
  var activeId = null;
  var saveTimer = null;
  var COLORS = ['yellow', 'blue', 'red'];
  var newColor = 'yellow';

  function colorOf(n) { return COLORS.indexOf(n.color) >= 0 ? n.color : 'yellow'; }

  var $ = function (id) { return document.getElementById(id); };
  var appEl = document.querySelector('.app');
  var listEl = $('list'), emptyEl = $('empty-list');
  var formEl = $('form'), placeholderEl = $('placeholder');
  var titleEl = $('title'), bodyEl = $('body'), statusEl = $('status');

  function load() {
    try {
      var data = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(data) ? data : [];
    } catch (e) { return []; }
  }

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(notes));
      return true;
    } catch (e) { return false; }
  }

  function find(id) {
    for (var i = 0; i < notes.length; i++) if (notes[i].id === id) return notes[i];
    return null;
  }

  function fmt(ts) {
    return new Date(ts).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  }

  function renderList() {
    listEl.textContent = '';
    var sorted = notes.slice().sort(function (a, b) { return b.updated - a.updated; });
    emptyEl.hidden = $('empty-action').hidden = sorted.length > 0;
    sorted.forEach(function (n) {
      var li = document.createElement('li');
      li.className = 'item c-' + colorOf(n) + (n.id === activeId ? ' active' : '');
      li.tabIndex = 0;

      var text = document.createElement('div');
      text.className = 'text';
      var t = document.createElement('div');
      t.className = 't';
      t.textContent = n.title || 'Untitled';
      var p = document.createElement('div');
      p.className = 'p';
      p.textContent = n.body ? n.body.replace(/\s+/g, ' ').slice(0, 80) : 'No content';
      var d = document.createElement('div');
      d.className = 'd';
      d.textContent = fmt(n.updated);
      text.append(t, p, d);

      var x = document.createElement('button');
      x.className = 'x';
      x.type = 'button';
      x.textContent = '×';
      x.title = 'Delete note';
      x.setAttribute('aria-label', 'Delete note ' + (n.title || 'Untitled'));
      x.addEventListener('click', function (e) { e.stopPropagation(); remove(n.id); });

      li.append(text, x);
      li.addEventListener('click', function () { open(n.id); });
      li.addEventListener('keydown', function (e) {
        if (e.target === li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(n.id); }
      });
      listEl.appendChild(li);
    });
  }

  function open(id) {
    flush();
    var n = find(id);
    if (!n) return;
    activeId = id;
    titleEl.value = n.title;
    bodyEl.value = n.body;
    statusEl.textContent = 'Saved';
    paintEditor(n);
    formEl.hidden = false;
    placeholderEl.hidden = true;
    appEl.classList.add('editing');
    renderList();
  }

  function setPressed(container, color) {
    Array.prototype.forEach.call(container.querySelectorAll('.swatch'), function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.color === color));
    });
  }

  function paintEditor(n) {
    var c = colorOf(n);
    formEl.className = 'form c-' + c;
    setPressed($('note-colors'), c);
  }

  function close() {
    flush();
    activeId = null;
    formEl.hidden = true;
    placeholderEl.hidden = false;
    appEl.classList.remove('editing');
    renderList();
  }

  function create() {
    flush();
    var now = Date.now();
    var n = { id: 'n' + now + Math.random().toString(36).slice(2, 7), title: '', body: '', color: newColor, created: now, updated: now };
    notes.push(n);
    persist();
    open(n.id);
    titleEl.focus();
  }

  function remove(id) {
    var n = find(id);
    if (!n) return;
    var label = n.title || 'Untitled';
    if (!confirm('Delete "' + label + '"?')) return;
    if (id === activeId) { clearTimeout(saveTimer); saveTimer = null; }
    notes = notes.filter(function (x) { return x.id !== id; });
    persist();
    if (id === activeId) close(); else renderList();
  }

  function save() {
    saveTimer = null;
    var n = find(activeId);
    if (!n) return;
    n.title = titleEl.value;
    n.body = bodyEl.value;
    n.updated = Date.now();
    statusEl.textContent = persist() ? 'Saved' : 'Could not save (storage full or blocked)';
    renderList();
  }

  function flush() {
    if (saveTimer) { clearTimeout(saveTimer); save(); }
  }

  function onInput() {
    statusEl.textContent = 'Saving...';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 400);
  }

  $('new-btn').addEventListener('click', create);
  $('empty-new-btn').addEventListener('click', create);
  $('delete-btn').addEventListener('click', function () { if (activeId) remove(activeId); });
  $('back-btn').addEventListener('click', close);
  $('new-colors').addEventListener('click', function (e) {
    var b = e.target.closest('.swatch');
    if (!b) return;
    newColor = b.dataset.color;
    setPressed($('new-colors'), newColor);
  });
  $('note-colors').addEventListener('click', function (e) {
    var b = e.target.closest('.swatch');
    var n = find(activeId);
    if (!b || !n) return;
    n.color = b.dataset.color;
    n.updated = Date.now();
    statusEl.textContent = persist() ? 'Saved' : 'Could not save (storage full or blocked)';
    paintEditor(n);
    renderList();
  });
  titleEl.addEventListener('input', onInput);
  bodyEl.addEventListener('input', onInput);
  window.addEventListener('beforeunload', flush);
  window.addEventListener('pagehide', flush);

  renderList();
})();
