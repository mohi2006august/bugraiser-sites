/* BugRaiser website. No libraries. The page reads fully without this file. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const said = $('.said');
  const say = (text) => { said.textContent = ''; requestAnimationFrame(() => { said.textContent = text; }); };
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  /* Navigation: colours follow the section underneath, and a menu on small screens. */
  const nav = $('.nav');
  const grounds = $$('[data-ground]');
  const live = $('.clock-stage');
  let flooded = false;
  const paintNav = () => {
    const line = nav.offsetTop + nav.offsetHeight / 2;
    const under = grounds.filter((g) => g.getBoundingClientRect().top <= line).pop() || grounds[0];
    const red = under.contains(live) ? flooded : under.dataset.ground === 'red' && !(under.id === 'top' && under.getBoundingClientRect().bottom < 420);
    nav.dataset.on = red ? 'red' : 'white';
  };
  const menuButton = $('.menu-button');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', open);
    menuButton.textContent = open ? 'Close' : 'Menu';
  };
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  $('#menu').addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuButton.focus(); }
  });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setMenu(false); });

  /* Commands: the whole bar copies. */
  $$('.command').forEach((bar) => {
    const code = $('code', bar), button = $('.copy', bar), use = $('use', button);
    const cut = () => bar.classList.toggle('is-cut', code.scrollWidth - code.clientWidth - code.scrollLeft > 2);
    new ResizeObserver(cut).observe(code);
    code.addEventListener('scroll', cut, { passive: true });
    let timer;
    bar.addEventListener('click', async () => {
      if (!getSelection().isCollapsed && bar.contains(getSelection().anchorNode)) return;
      try {
        await navigator.clipboard.writeText(code.textContent);
        use.setAttribute('href', '#done');
        say('Command copied');
        clearTimeout(timer);
        timer = setTimeout(() => use.setAttribute('href', '#copy'), 1600);
      } catch {
        getSelection().selectAllChildren(code);
        say('Copying was blocked. The command is selected, so you can copy it yourself.');
      }
    });
  });

  /* Tabs, with arrow keys. */
  const makeTabs = (list, onChange) => {
    const tabs = $$('[role=tab]', list);
    const views = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    list.style.setProperty('--tabs', tabs.length);
    const pick = (i, focus) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; views[k].toggleAttribute('data-off', k !== i); });
      list.style.setProperty('--at', i);
      list.style.setProperty('--col', i % 2);
      list.style.setProperty('--row', i >> 1);
      if (focus) tabs[i].focus();
      onChange?.(i);
    };
    list.addEventListener('click', (e) => { const i = tabs.indexOf(e.target.closest('[role=tab]')); if (i >= 0) pick(i); });
    list.addEventListener('keydown', (e) => {
      const at = tabs.indexOf(document.activeElement);
      const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined || at < 0) return;
      e.preventDefault();
      pick((to + tabs.length) % tabs.length, true);
    });
    pick(0);
  };
  const peek = $('.peek');
  let first = true;
  makeTabs($('#demo .tabs'), (i) => {
    const spot = ['scan', 'review', 'report'][i];
    if (first || still.matches) { peek.dataset.spot = spot; first = false; return; }
    if (peek.dataset.spot === spot) return;
    peek.classList.add('is-down');
    clearTimeout(peek.timer);
    peek.timer = setTimeout(() => { peek.dataset.spot = spot; requestAnimationFrame(() => peek.classList.remove('is-down')); }, 140);
  });
  makeTabs($('#installer .tabs'));

  /* The review session follows src/review.rs: the same keys, questions and messages. */
  const JINJA = { status: 'needs-review', target: './requirements.txt', component: 'PyPI:Jinja2@2.10' };
  const FINDINGS = [
    { ...JINJA, id: '141a8d04-3ac9-4147-967c-878e091af26a', title: 'Jinja2 sandbox escape via string formatting (Jinja2@2.10)', severity: 'high', cvss: '7.7', refs: 'CVE-2019-10906, GHSA-462w-v97r-4m45, PYSEC-2019-217', details: 'In Pallets Jinja before 2.10.1, `str.format_map` allows a sandbox escape. Fixed versions: 2.10.1' },
    { status: 'needs-review', id: '51e2a5a6-50b1-493f-aa9a-f56b415eb4bb', title: 'Possible secret committed: aws-access-key-id', target: './settings.py', component: 'aws-access-key-id at settings.py:1', severity: 'high', refs: '', details: 'A value matching this secret pattern was found. BugRaiser did not store the value. Confirm whether it is a live credential; if so, revoke and rotate it before reporting.' },
    { ...JINJA, id: '5620cab0-bdad-4642-82c2-08822ff0b3ed', title: 'Jinja vulnerable to HTML attribute injection when passing user input as keys to xmlattr filter (Jinja2@2.10)', severity: 'medium', cvss: '5.4', refs: 'CVE-2024-22195, GHSA-h5c8-rqwp-cp95, PYSEC-2026-1473', details: 'The `xmlattr` filter in affected versions of Jinja accepts keys containing spaces. Fixed versions: 3.1.3' },
    { ...JINJA, id: '6a0d017c-c1fe-40ba-a7c9-f7ff05dfec47', title: 'Regular Expression Denial of Service (ReDoS) in Jinja2 (Jinja2@2.10)', severity: 'medium', cvss: '6.9', refs: 'CVE-2020-28493, GHSA-g3rq-g295-4j3m, PYSEC-2021-66', details: 'This affects the package jinja2 from 0.0.0 and before 2.11.3. Fixed versions: 2.11.3' },
    { ...JINJA, id: '6eb822ef-1f3e-40ad-b815-60d5f4e114b2', title: 'Jinja2 vulnerable to sandbox breakout through attr filter selecting format method (Jinja2@2.10)', severity: 'medium', cvss: '5.4', refs: 'CVE-2025-27516, GHSA-cpwx-vrp4-4pq7, PYSEC-2026-1471', details: 'An oversight in how the Jinja sandboxed environment interacts with the `|attr` filter allows an attacker that controls the content of a template to execute arbitrary Python code. Fixed versions: 3.1.6' },
    { ...JINJA, id: 'c48960d6-1846-4207-9bec-ed0a2cd051a3', title: 'Jinja has a sandbox breakout through indirect reference to format method (Jinja2@2.10)', severity: 'medium', cvss: '5.4', refs: 'CVE-2024-56326, GHSA-q2x7-8rv6-6q7h, PYSEC-2026-1475', details: 'An oversight in how the Jinja sandboxed environment detects calls to `str.format` allows an attacker that controls the content of a template to execute arbitrary Python code. Fixed versions: 3.1.5' },
    { ...JINJA, id: 'fe64e252-54de-4abe-a564-ad8ca639e557', title: 'Jinja vulnerable to HTML attribute injection when passing user input as keys to xmlattr filter (Jinja2@2.10)', severity: 'medium', cvss: '5.4', refs: 'CVE-2024-34064, GHSA-h75v-3vvj-5mfj, PYSEC-2026-1474', details: 'The `xmlattr` filter in affected versions of Jinja accepts keys containing non-attribute characters. Fixed versions: 3.1.4' },
  ];
  const DECIDE = { a: ['Approve', 'approved'], r: ['Reject', 'rejected'], d: ['Duplicate', 'duplicate'], f: ['False positive', 'false-positive'] };
  const review = $('#view-review'), screen = $('.screen', review), keys = $('.keys', review);
  let queue, at, done, asking, over;

  const showKeys = (set, focus) => {
    keys.replaceChildren(...set.map((k) => {
      if (!k) return el('span', { className: 'gap' });
      const [key, label, main] = k;
      const b = el('button', { type: 'button', className: main ? 'main' : '' }, el('kbd', { textContent: key }), label);
      b.dataset.key = key;
      return b;
    }));
    if (focus) $('button', keys).focus({ preventScroll: true });
  };
  const MOVES = [...Object.entries(DECIDE).map(([k, [label]]) => [k, label]), null, ['n', 'Next'], ['p', 'Previous'], ['q', 'Quit']];
  const showFinding = (...before) => {
    const f = queue[at];
    const rows = [['ID', f.id], ['Title', el('b', { textContent: f.title })], ['Status', f.status], ['Target', f.target], ['Component', f.component], ['Severity', f.severity], f.cvss && ['CVSS', f.cvss], f.refs && ['References', f.refs], ['Details', f.details]].filter(Boolean);
    const list = el('dl');
    rows.forEach(([name, value]) => {
      const dd = el('dd', {}, value);
      if (value === 'high') dd.className = 'high';
      list.append(el('dt', { textContent: name }), dd);
    });
    screen.replaceChildren(...before, el('p', { textContent: `Finding ${at + 1} of ${queue.length} that need review` }), list);
  };
  const finish = (focus, ...before) => {
    over = true;
    screen.replaceChildren(...before, el('p', { textContent: `Reviewed ${done}; ${queue.length} left in this session.` }));
    showKeys([['s', 'Start again', true]], focus);
  };
  const line = (text) => el('p', { textContent: text });
  const start = (focus) => { queue = [...FINDINGS]; at = 0; done = 0; asking = null; over = false; showFinding(); showKeys(MOVES, focus); };
  const note = (text) => { $('.note-line', screen)?.remove(); const p = line(text); p.className = 'note-line'; screen.append(p); };
  const press = (key, focus) => {
    if (over) { if (key === 's') start(focus); return; }
    if (asking) {
      const [, word] = DECIDE[asking];
      asking = null;
      if (key !== 'y') { showFinding(); note('Not changed.'); showKeys(MOVES, focus); return; }
      const [f] = queue.splice(at, 1);
      done += 1;
      at = Math.min(at, Math.max(queue.length - 1, 0));
      const marked = line(`${f.id} marked ${word}.`);
      if (queue.length) { showFinding(marked); showKeys(MOVES, focus); } else finish(focus, marked);
      return;
    }
    if (DECIDE[key]) {
      asking = key;
      note(`Mark "${queue[at].title}" as ${DECIDE[key][1]}? [y/N]`);
      showKeys([['y', 'Yes', true], ['n', 'No']], focus);
    } else if (key === 'n') {
      if (at + 1 < queue.length) { at += 1; showFinding(); } else note('This is the last finding.');
    } else if (key === 'p') {
      if (at > 0) { at -= 1; showFinding(); } else note('This is the first finding.');
    } else if (key === 'q') finish(focus);
  };
  keys.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) press(b.dataset.key, true); });
  review.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey || e.altKey || !$$('button', keys).some((b) => b.dataset.key === key)) return;
    e.preventDefault();
    press(key, keys.contains(document.activeElement));
  });
  start(false);

  /* Published advisories by Jinja2 version, each from a real scan with that version. */
  const FIXED = { 'CVE-2019-10906': '2.10.1', 'CVE-2020-28493': '2.11.3', 'CVE-2024-22195': '3.1.3', 'CVE-2024-34064': '3.1.4', 'CVE-2024-56201': '3.1.5', 'CVE-2024-56326': '3.1.5', 'CVE-2025-27516': '3.1.6' };
  const FOUND = {
    '2.10': ['CVE-2019-10906', 'CVE-2020-28493', 'CVE-2024-22195', 'CVE-2024-34064', 'CVE-2024-56326', 'CVE-2025-27516'],
    '2.11.3': ['CVE-2024-22195', 'CVE-2024-34064', 'CVE-2024-56326', 'CVE-2025-27516'],
    '3.0.0': ['CVE-2024-22195', 'CVE-2024-34064', 'CVE-2024-56201', 'CVE-2024-56326', 'CVE-2025-27516'],
    '3.1.3': ['CVE-2024-34064', 'CVE-2024-56201', 'CVE-2024-56326', 'CVE-2025-27516'],
    '3.1.4': ['CVE-2024-56201', 'CVE-2024-56326', 'CVE-2025-27516'],
    '3.1.5': ['CVE-2025-27516'],
    '3.1.6': [],
  };
  const box = $('.advisories');
  $('.bars').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    $$('.bars button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    const v = b.dataset.v, found = FOUND[v], n = found.length;
    const head = n ? `Jinja2 ${v} has ${n} published ${n === 1 ? 'advisory' : 'advisories'}.` : `Jinja2 ${v} has no published advisories.`;
    const next = n ? ` Upgrade to 3.1.6 to clear ${n === 1 ? 'it' : 'them all'}.` : v === '3.1.6' ? ' There is nothing to report.' : '';
    box.replaceChildren(el('p', {}, el('b', { textContent: head }), next), el('ul', {}, ...found.map((c) => el('li', {}, el('code', { textContent: c }), el('span', { textContent: `fixed in ${FIXED[c]}` })))));
  });

  /* --offline applies to scan repo only. */
  const toggle = $('.switch'), row = $('#wire-repo');
  const [sends, where] = $$('td', row), online = [sends.textContent, where.textContent];
  toggle.addEventListener('click', () => {
    const off = toggle.getAttribute('aria-checked') !== 'true';
    toggle.setAttribute('aria-checked', off);
    row.classList.toggle('is-off', off);
    [sends.textContent, where.textContent] = off ? ['Nothing. It looks for leaked secrets only.', 'Nowhere'] : online;
    say(`scan repo${off ? ' with --offline' : ''} sends: ${sends.textContent}`);
  });

  /* The disclosure clock: scrolling moves the day, and red fills the page as day 90 gets closer. */
  const clock = $('.clock'), canvas = $('canvas', clock), ink = $('.clock-text', clock);
  const GLYPH = {
    D: ['█████ ', '██  ██', '██  ██', '██  ██', '█████ '], A: [' ████ ', '██  ██', '██████', '██  ██', '██  ██'], Y: ['██  ██', '██  ██', ' ████ ', '  ██  ', '  ██  '],
    0: [' ████ ', '██  ██', '██  ██', '██  ██', ' ████ '], 1: ['  ██  ', ' ███  ', '  ██  ', '  ██  ', '██████'], 2: ['█████ ', '    ██', ' ████ ', '██    ', '██████'], 3: ['█████ ', '    ██', ' ████ ', '    ██', '█████ '], 4: ['██  ██', '██  ██', '██████', '    ██', '    ██'],
    5: ['██████', '██    ', '█████ ', '    ██', '█████ '], 6: [' █████', '██    ', '█████ ', '██  ██', ' ████ '], 7: ['██████', '    ██', '   ██ ', '  ██  ', '  ██  '], 8: [' ████ ', '██  ██', ' ████ ', '██  ██', ' ████ '], 9: [' ████ ', '██  ██', ' █████', '    ██', '█████ '],
  };
  const BAYER = (() => { let m = [[0]]; while (m.length < 8) { const n = m.length; m = Array.from({ length: n * 2 }, (_, y) => Array.from({ length: n * 2 }, (_, x) => 4 * m[y % n][x % n] + [[0, 2], [3, 1]][y < n ? 0 : 1][x < n ? 0 : 1])); } return m.flat().map((v) => (v + .5) / 64); })();
  const abgr = (hex) => { const n = parseInt(hex.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
  const WHITE = abgr('#ffffff'), BRIGHT = abgr('#ff2424'), RED = abgr('#d70000');
  const BAND = 16;                             // rows over which white turns into red
  const smooth = (a, b, v) => { const t = Math.min(Math.max((v - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
  const dayAt = (p) => 7 * smooth(.1, .26, p) + 83 * smooth(.42, .88, p);
  let view = null, copy = null, events = [];

  const layout = () => {
    const w = clock.clientWidth, h = live.clientHeight, cell = w > 820 && h > 700 ? 12 : 8;
    const W = Math.ceil(w / cell), H = Math.ceil(h / cell);
    canvas.width = W; canvas.height = H;
    canvas.style.width = `${W * cell}px`; canvas.style.height = `${H * cell}px`;
    const rows = (n) => { const r = n.getBoundingClientRect(), b = live.getBoundingClientRect(); return [(r.top - b.top) / cell, (r.bottom - b.top) / cell]; };
    const title = rows($('h2', ink)), foot = rows($('.clock-note', ink));
    const words = Math.max(...$$('li p', ink).map((n) => n.offsetHeight)) / cell, gap = 34 / cell;
    const wide = Math.floor(W * .9 / 36), one = wide >= 2;           // one line when "DAY 90" fits
    const room = foot[0] - 2 - words - gap - title[1] - 3;
    const tallFor = (u) => (one ? 5 : 11) * u * 2;
    let ux = one ? wide : Math.floor(W * .9 / 20);
    while (ux > 1 && tallFor(ux) > room) ux -= 1;
    const tall = tallFor(ux), y0 = Math.round(title[1] + 3 + Math.min(Math.max(room - tall, 0) * .4, 7));
    const event = y0 + tall + gap;
    ink.parentElement.style.setProperty('--events', `${event * cell}px`);
    view = { cell, W, H, ux, uy: ux * 2, one, y0, ctx: canvas.getContext('2d'), last: '' };
    view.image = view.ctx.createImageData(W, H);
    view.px = new Uint32Array(view.image.data.buffer);
    view.words = [title, [event, event + words], foot].map(([a, b]) => [Math.floor(a) - 1, Math.ceil(b)]);
    view.level = [H, foot[0] - 1.5, -BAND / 2 - 1];                  // middle of the band on day 0, 7 and 90
  };
  const word = (mask, text, x0, y0) => {
    const { W, H, ux, uy } = view;
    let x = x0;
    for (const ch of text) {
      if (ch === ' ') { x += 2 * ux; continue; }
      GLYPH[ch].forEach((r, gy) => [...r].forEach((c, gx) => {
        if (c !== '█') return;
        for (let j = 0; j < uy; j++) for (let i = 0; i < ux; i++) { const X = x + gx * ux + i, Y = y0 + gy * uy + j; if (X >= 0 && X < W && Y >= 0 && Y < H) mask[Y * W + X] = 1; }
      }));
      x += 7 * ux;
    }
  };
  const draw = () => {
    const r = clock.getBoundingClientRect();
    const p = Math.min(Math.max(-r.top / (r.height - innerHeight), 0), 1);
    const day = dayAt(p), shown = Math.round(day);
    const { W, H, ux, uy, one, y0, px, cell, words, level: [low, week, high] } = view;
    const surface = (day < 7 ? low + (week - low) * day / 7 : week + (high - week) * (day - 7) / 83) - BAND / 2;
    const mid = Math.round(surface + BAND / 2);
    // The dither stays between the lines of text: plain white above them, plain red below.
    let clear = -1, deep = H;
    words.forEach(([a, b]) => { if (a < mid) clear = Math.max(clear, Math.min(b, mid - 1)); if (b >= mid) deep = Math.min(deep, Math.max(a, mid)); });
    const state = `${shown}|${surface.toFixed(2)}`;
    if (state === view.last) return;
    view.last = state;
    const mask = new Uint8Array(W * H), num = String(shown).padStart(2, '0');
    if (one) word(mask, `DAY ${num}`, Math.round((W - 36 * ux) / 2), y0);
    else { word(mask, 'DAY', Math.round((W - 20 * ux) / 2), y0); word(mask, num, Math.round((W - 13 * ux) / 2), y0 + 6 * uy); }
    for (let y = 0; y < H; y++) {
      const t = y <= clear ? 0 : y >= deep ? 2 : Math.min(Math.max((y - surface) / BAND * 2, 0), 2);
      for (let x = 0; x < W; x++) {
        const v = t >= 2 ? 2 : Math.floor(t) + (t % 1 > BAYER[(y & 7) * 8 + (x & 7)] ? 1 : 0);
        const i = y * W + x;
        px[i] = mask[i] ? (v ? WHITE : RED) : (v === 2 ? RED : v ? BRIGHT : WHITE);
      }
    }
    view.ctx.putImageData(view.image, 0, 0);
    const cut = Math.max(mid * cell, 0), full = H * cell;
    ink.style.clipPath = `inset(0 0 ${Math.max(full - cut, 0)}px)`;
    copy.style.clipPath = `inset(${cut}px 0 0)`;
    const now = shown < 7 ? 0 : shown < 90 ? 1 : 2;
    events.forEach((list) => list.forEach((li, i) => li.classList.toggle('is-now', i === now)));
    flooded = mid * cell < nav.offsetTop + nav.offsetHeight / 2;
  };
  const setLive = () => {
    const on = !still.matches && innerHeight >= 560;
    if (on === clock.classList.contains('is-live')) { if (on) { layout(); draw(); } return; }
    clock.classList.toggle('is-live', on);
    copy?.remove(); copy = null; ink.style.clipPath = '';
    if (!on) { flooded = false; return; }
    copy = ink.cloneNode(true);
    copy.classList.add('is-under');
    copy.setAttribute('aria-hidden', 'true');
    $$('[id]', copy).forEach((n) => n.removeAttribute('id'));
    ink.after(copy);
    events = [ink, copy].map((n) => $$('li', n));
    layout(); draw();
  };

  /* One scroll handler, once a frame. */
  let waiting = false;
  const onScroll = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      if (copy) { const r = clock.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) draw(); }
      paintNav();
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  let width = 0, height = 0;
  addEventListener('resize', () => {
    if (innerWidth === width && Math.abs(innerHeight - height) < 120) return onScroll();   // a phone's address bar
    width = innerWidth; height = innerHeight; setLive(); onScroll();
  });
  still.addEventListener('change', () => { setLive(); onScroll(); });
  width = innerWidth; height = innerHeight;
  setLive(); paintNav();
  document.fonts?.ready.then(() => { if (copy) { layout(); draw(); } });
})();
