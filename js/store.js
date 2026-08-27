/* store.js — the ONE place that owns the data.
 *
 * Everything is a single array of "items" in localStorage under one key. Each
 * item has a shared core (id, type, title, priority, notes, createdAt) plus
 * type-specific fields, exactly as laid out in CLAUDE.md. The UI never touches
 * localStorage directly — it goes through Store.
 *
 * Plain global (no ES modules) on purpose: ES module imports fail over file://
 * in most browsers, and "open index.html by double-clicking" must keep working.
 */
const Store = (() => {
  const KEY = 'schedule.items';

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn('schedule: could not read storage, starting empty', e);
      return [];
    }
  }

  function persist() {
    localStorage.setItem(KEY, JSON.stringify(items));
  }

  function newId() {
    return (crypto.randomUUID && crypto.randomUUID()) ||
           'id-' + Date.now() + '-' + Math.random().toString(16).slice(2);
  }

  let items = load();

  return {
    /** All items (live reference — treat as read-only). */
    all() { return items; },

    /** Items of a given type, e.g. byType('todo'). */
    byType(type) { return items.filter(i => i.type === type); },

    /** Add an item; fills in id + createdAt. Returns the stored item. */
    add(partial) {
      const item = Object.assign(
        { id: newId(), priority: null, notes: '', createdAt: new Date().toISOString() },
        partial
      );
      items.push(item);
      persist();
      return item;
    },

    /** Patch an existing item by id. */
    update(id, patch) {
      const it = items.find(i => i.id === id);
      if (it) { Object.assign(it, patch); persist(); }
      return it;
    },

    /** Remove an item by id. */
    remove(id) {
      items = items.filter(i => i.id !== id);
      persist();
    },

    /** Backup helpers (milestone 7 wires these to buttons). */
    exportJSON() { return JSON.stringify(items, null, 2); },
    importJSON(json) { items = JSON.parse(json); persist(); }
  };
})();
