/* 피클 오피스 — data.json을 읽어 화면을 그립니다. */
(() => {
  const STATUS_CLASS = { '완료': 'done', '진행': 'prog', '대기': 'wait', '예정': 'soon', '보류': 'hold' };
  const TONE = { jeju: 'jeju', 'yt': 'yt', youtube: 'yt', gift: 'gift', task: 'task' };

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const toneOf = (p) => TONE[p.tone] || TONE[p.id] || 'jeju';
  const openCount = (p) => (p.items || []).filter((i) => i.status !== '완료').length;

  let DATA = null;
  let lastFocus = null;

  /* ── 렌더 ───────────────────────────────────────────────────── */
  function render(data) {
    DATA = data;
    const parts = data.parts || [];

    $('todayLabel').textContent = data.dateLabel || '';

    // 헤드라인 (숫자 + "개 파트" 강조)
    const h = $('headline');
    h.textContent = '';
    const parts_n = parts.length || 4;
    const raw = data.headline || `${data.owner || ''}, 오늘 챙길 ${parts_n}개 파트가 준비돼 있어요`;
    const m = raw.match(/(\d+개 파트)/);
    if (m) {
      const i = raw.indexOf(m[1]);
      h.append(document.createTextNode(raw.slice(0, i)));
      h.append(el('mark', null, m[1]));
      h.append(document.createTextNode(raw.slice(i + m[1].length)));
    } else {
      h.textContent = raw;
    }

    const open = parts.reduce((s, p) => s + openCount(p), 0);
    const sub = $('subline');
    sub.textContent = '';
    sub.append(document.createTextNode((data.note || '핀을 누르면 그 자리의 파트가 바로 열려요') + ' · '));
    sub.append(el('span', 'nw', `지금 챙길 ${open}건`));

    // 뱃지
    const badges = $('badges');
    badges.textContent = '';
    (data.badges || []).forEach((b) => {
      const n = el('span', 'badge' + (b.state ? ' ' + b.state : ''));
      n.append(el('span', 'dot'));
      if (b.time) n.append(el('span', 't', b.time));
      n.append(el('span', 'label', b.label));
      if (b.tag) n.append(el('span', 'tag', b.tag));
      badges.append(n);
    });

    // 칩
    const chips = $('chips');
    chips.textContent = '';
    const total = parts.reduce((s, p) => s + (p.items || []).length, 0);
    const all = el('button', 'chip');
    all.type = 'button';
    all.dataset.part = 'all';
    all.append(document.createTextNode('전체'));
    all.append(el('span', 'n', String(total)));
    all.setAttribute('aria-current', 'true');
    chips.append(all);
    parts.forEach((p) => {
      const c = el('button', 'chip');
      c.type = 'button';
      c.dataset.part = p.id;
      c.append(document.createTextNode(`${p.emoji || ''} ${p.name}`.trim()));
      c.append(el('span', 'n', String((p.items || []).length)));
      c.setAttribute('aria-current', 'false');
      chips.append(c);
    });

    // 2×2 파트 카드
    const grid = $('partGrid');
    grid.textContent = '';
    parts.forEach((p) => {
      const b = el('button', 'part tone-' + toneOf(p));
      b.type = 'button';
      b.dataset.part = p.id;
      const tile = el('span', 'tile');
      tile.setAttribute('aria-hidden', 'true');
      tile.textContent = p.emoji || '•';
      const main = el('span', 'part-main');
      main.append(el('span', 'part-name', p.name));
      const row = el('span', 'part-row');
      row.append(el('span', 'part-meta', p.meta || ''));
      row.append(el('span', 'part-n', String((p.items || []).length)));
      main.append(row);
      b.append(tile, main);
      grid.append(b);
    });

    // 오피스 맵 핀
    const map = $('map');
    map.querySelectorAll('.pin').forEach((n) => n.remove());
    parts.forEach((p) => {
      const pin = el('button', 'pin ' + toneOf(p));
      pin.type = 'button';
      pin.dataset.part = p.id;
      const pos = p.pin || { x: 50, y: 50 };
      pin.style.setProperty('--x', `${pos.x}%`);
      pin.style.setProperty('--y', `${pos.y}%`);
      pin.setAttribute('aria-label', `${p.name} 열기`);
      pin.append(el('span', 'pin-e', p.emoji || '•'));
      pin.append(el('span', 'pin-t', p.name));
      pin.append(el('span', 'pin-n', String((p.items || []).length)));
      map.append(pin);
    });

    $('updated').textContent = data.updatedLabel ? `마지막 갱신 · ${data.updatedLabel}` : '';
  }

  /* ── 상세 시트 ──────────────────────────────────────────────── */
  function fillSheet(p) {
    $('sheetEmoji').textContent = p.emoji || '•';
    $('sheetEmoji').className = 'tile';
    document.querySelector('.sheet-head').className = 'sheet-head tone-' + toneOf(p);
    $('sheetTitle').textContent = p.name;
    $('sheetSummary').textContent = p.summary || `항목 ${(p.items || []).length}건`;

    const body = $('sheetBody');
    body.textContent = '';

    body.append(el('p', 'block-title', 'WHERE IT STANDS'));
    const items = p.items || [];
    if (items.length) {
      const ul = el('ul', 'items');
      items.forEach((it) => {
        const li = el('li', 'item');
        const sc = STATUS_CLASS[it.status] || 'wait';
        li.append(el('span', 'st st-' + sc, it.status || '대기'));
        const main = el('div', 'it-main');
        main.append(el('div', 'it-title', it.title || ''));
        if (it.meta) main.append(el('div', 'it-meta', it.meta));
        if (it.link && it.link.href) {
          const a = el('a', 'it-link', `${it.link.label || '열기'} ↗`);
          a.href = it.link.href;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          main.append(a);
        }
        li.append(main);
        ul.append(li);
      });
      body.append(ul);
    } else {
      body.append(el('p', 'empty', '아직 기록된 항목이 없어요.'));
    }

    const log = p.log || [];
    if (log.length) {
      body.append(el('p', 'block-title', 'RECENT LOG'));
      const tl = el('ul', 'tline');
      log.forEach((l) => {
        const li = el('li');
        li.append(el('div', 'd', l.date || ''));
        li.append(el('div', 't', l.text || ''));
        tl.append(li);
      });
      body.append(tl);
    }
  }

  function openPart(id) {
    if (!DATA) return;
    if (id === 'all') {
      closeSheet(false);
      setActive('all');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const p = (DATA.parts || []).find((x) => x.id === id);
    if (!p) return;
    fillSheet(p);
    setActive(id);
    const sheet = $('sheet');
    if (sheet.hidden) {
      lastFocus = document.activeElement;
      sheet.hidden = false;
    }
    document.body.style.overflow = 'hidden';
    $('sheetBody').scrollTop = 0;
    const btn = document.querySelector('.sheet-close');
    if (btn) btn.focus({ preventScroll: true });
  }

  function closeSheet(restore = true) {
    const sheet = $('sheet');
    if (sheet.hidden) return;
    sheet.hidden = true;
    document.body.style.overflow = '';
    if (restore && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    setActive('all');
  }

  function setActive(id) {
    document.querySelectorAll('.chip').forEach((c) => {
      c.setAttribute('aria-current', String(c.dataset.part === id));
    });
  }

  /* ── 이벤트 ─────────────────────────────────────────────────── */
  document.addEventListener('click', (e) => {
    const hit = e.target.closest('[data-part]');
    if (hit) { openPart(hit.dataset.part); return; }
    if (e.target.closest('[data-close]')) { closeSheet(); return; }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSheet();
  });

  /* ── 시작 ───────────────────────────────────────────────────── */
  fetch('./data.json?t=' + Date.now(), { cache: 'no-store' })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(() => {
      $('subline').textContent = 'data.json을 불러오지 못했어요. 잠시 후 새로고침해 주세요.';
      $('todayLabel').textContent = '연결 오류';
    });
})();
