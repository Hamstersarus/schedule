/* app.js — wiring + rendering for the first real slice (today's to-do list).
 * Kept flat (render lives here) per CLAUDE.md "start flatter, split later".
 * Reads/writes only through Store. */
(() => {
  'use strict';

  const PRIORITIES = ['low', 'medium', 'high'];

  // ---- date header -------------------------------------------------------
  function paintDate() {
    const now = new Date();
    document.getElementById('weekday').textContent =
      new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(now);
    document.getElementById('date').textContent =
      new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
        .format(now).toUpperCase();
  }

  // ---- scope (day / week / month / year) ---------------------------------
  const SCOPES = ['day', 'week', 'month', 'year'];
  let scope = 'day';

  function scopeLabel(s) {
    const now = new Date();
    switch (s) {
      case 'day':   return 'To-do · today';
      case 'week':  return 'To-do · this week';
      case 'month': return 'To-do · ' +
        new Intl.DateTimeFormat(undefined, { month: 'long' }).format(now);
      case 'year':  return 'To-do · ' + now.getFullYear();
    }
  }

  // ---- to-do rendering ---------------------------------------------------
  const listEl = document.getElementById('todo-list');
  const countEl = document.getElementById('todo-count');
  const labelEl = document.getElementById('scope-label');

  function scopeTodos() {
    return Store.byType('todo').filter(t => t.scope === scope);
  }

  function render() {
    labelEl.textContent = scopeLabel(scope);
    const todos = scopeTodos();
    listEl.innerHTML = '';

    if (todos.length === 0) {
      listEl.innerHTML =
        '<p class="empty">nothing here yet — add one below ✦</p>';
      countEl.textContent = '';
      return;
    }

    // high priority first, then medium, low, none; done items sink.
    const rank = { high: 0, medium: 1, low: 2 };
    const sorted = [...todos].sort((a, b) => {
      if (!!a.done !== !!b.done) return a.done ? 1 : -1;
      return (rank[a.priority] ?? 3) - (rank[b.priority] ?? 3);
    });

    for (const t of sorted) listEl.appendChild(rowFor(t));

    const done = todos.filter(t => t.done).length;
    countEl.textContent = `· ${done}/${todos.length} done`;
  }

  function rowFor(t) {
    const row = document.createElement('div');
    row.className = 'row' + (t.done ? ' done' : '');

    const box = document.createElement('div');
    box.className = 'box' + (t.done ? ' on' : '');
    box.setAttribute('role', 'checkbox');
    box.setAttribute('aria-checked', String(!!t.done));
    box.addEventListener('click', () => {
      Store.update(t.id, { done: !t.done });
      render();
    });

    const body = document.createElement('div');
    body.className = 'body';

    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = t.title;
    body.appendChild(title);

    if (t.priority) {
      const meta = document.createElement('div');
      meta.className = 'meta';
      const pill = document.createElement('span');
      pill.className = 'pill p-' + t.priority;
      pill.textContent = t.priority;
      meta.appendChild(pill);
      body.appendChild(meta);
    }

    const del = document.createElement('button');
    del.className = 'del';
    del.textContent = '✕';
    del.title = 'delete';
    del.addEventListener('click', () => {
      Store.remove(t.id);
      render();
    });

    row.append(box, body, del);
    return row;
  }

  // ---- add form ----------------------------------------------------------
  const form = document.getElementById('add-form');
  const input = document.getElementById('add-title');
  const prioSel = document.getElementById('add-priority');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const title = input.value.trim();
    if (!title) return;
    const priority = PRIORITIES.includes(prioSel.value) ? prioSel.value : null;
    Store.add({ type: 'todo', scope, title, priority, done: false });
    input.value = '';
    input.focus();
    render();
  });

  // ---- scope tabs --------------------------------------------------------
  const tabsEl = document.getElementById('scope-tabs');
  tabsEl.addEventListener('click', e => {
    const tab = e.target.closest('.tab');
    if (!tab) return;
    const next = tab.dataset.scope;
    if (!SCOPES.includes(next) || next === scope) return;
    scope = next;
    for (const t of tabsEl.querySelectorAll('.tab')) {
      t.classList.toggle('active', t.dataset.scope === scope);
    }
    render();
  });

  // ---- go ----------------------------------------------------------------
  paintDate();
  render();
})();
