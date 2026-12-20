const tabs = [...document.querySelectorAll('[role=tab]')];
function show(id, focus) {
  if (!tabs.some(t => t.hash === '#' + id)) id = 'materials';
  for (const t of tabs) {
    const on = t.hash === '#' + id;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus();
    document.querySelector(t.hash).classList.toggle('off', !on);
  }
}
tabs.forEach((t, i) => {
  t.addEventListener('click', e => {
    e.preventDefault(); history.replaceState(null, '', t.hash); show(t.hash.slice(1));
    const n = t.parentElement; if (n.getBoundingClientRect().top <= 0) scrollTo(0, document.querySelector('main').offsetTop - n.offsetHeight);
  });
  t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; history.replaceState(null, '', n.hash); show(n.hash.slice(1), true); } });
});
addEventListener('hashchange', () => show(location.hash.slice(1)));
show(location.hash.slice(1) || 'materials');
document.getElementById('pdf').addEventListener('click', () => print());
for (const c of document.querySelectorAll('input[type=checkbox]')) {
  const key = 'catio:' + c.getAttribute('aria-label');
  try { c.checked = localStorage.getItem(key) === '1'; } catch {}
  c.addEventListener('change', () => { try { localStorage.setItem(key, c.checked ? '1' : '0'); } catch {} });
}
