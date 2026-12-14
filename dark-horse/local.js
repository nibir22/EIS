const helpLocal = (() => {
  const id = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2, '0')).join('');
  function read(name, initial) {
    const raw = localStorage.getItem(name);
    return raw === null ? initial() : JSON.parse(raw);
  }
  function update(name, initial, edit) {
    const save = () => {
      const data = read(name, initial);
      const result = edit(data);
      localStorage.setItem(name, JSON.stringify(data));
      return result;
    };
    return navigator.locks?.request ? navigator.locks.request(name, save) : Promise.resolve().then(save);
  }
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch]);
  return { id, read, update, escape };
})();
