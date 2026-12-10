// Search box of the parameter reference pages (param-*.html).
// Every .ds-item has data-search: its lower-case text. An item matches when
// every word of the search appears in that text. No server is needed.
(function () {
  'use strict';

  function words(q) {
    return String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  }

  function matches(ws, text) {
    const t = String(text || '').toLowerCase();
    return ws.every(w => t.includes(w));
  }

  window.cubeDocSearch = {words, matches};

  const box = document.getElementById('ds-q');
  const count = document.getElementById('ds-count');
  if (!box) return;
  const items = Array.from(document.querySelectorAll('.ds-item'));
  const sections = Array.from(document.querySelectorAll('.ds-section'));
  const groups = Array.from(document.querySelectorAll('.ds-group'));
  const visibleIn = el => Array.from(el.querySelectorAll('.ds-item')).some(i => !i.hidden);

  function unmark(item) {
    Array.from(item.querySelectorAll('mark')).forEach(m => {
      m.replaceWith(document.createTextNode(m.textContent));
    });
    if (item.normalize) item.normalize();
  }

  function mark(item, ws) {
    if (!ws.length) return;
    const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
    const nodes = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    const escaped = ws.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp('(' + escaped.join('|') + ')', 'gi');
    nodes.forEach(node => {
      const parts = node.nodeValue.split(re);
      if (parts.length < 2) return;
      const frag = document.createDocumentFragment();
      parts.forEach((part, k) => {
        if (k % 2) {
          const m = document.createElement('mark');
          m.textContent = part;
          frag.appendChild(m);
        } else if (part) {
          frag.appendChild(document.createTextNode(part));
        }
      });
      node.parentNode.replaceChild(frag, node);
    });
  }

  function run(text) {
    const ws = words(text);
    let n = 0;
    items.forEach(item => {
      unmark(item);
      const show = matches(ws, item.dataset.search);
      item.hidden = !show;
      if (show && ws.length) {
        n += 1;
        mark(item, ws);
      }
    });
    groups.forEach(g => { g.hidden = ws.length > 0 && !visibleIn(g); });
    sections.forEach(sec => { sec.hidden = ws.length > 0 && !visibleIn(sec); });
    if (document.body) document.body.classList.toggle('ds-searching', ws.length > 0);
    if (count) {
      count.textContent = !ws.length ? '' : n === 0 ? 'No setting matches. Try fewer or other words.'
        : n === 1 ? '1 match' : n + ' matches';
    }
  }

  function remember(text) {
    const q = String(text).trim() ? '?' + new URLSearchParams({q: text}).toString() : '';
    history.replaceState(null, '', location.pathname + q + location.hash);
  }

  box.addEventListener('input', () => {
    run(box.value);
    remember(box.value);
  });

  const start = new URLSearchParams(location.search).get('q');
  if (start) {
    box.value = start;
    run(start);
  }
})();
