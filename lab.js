/* Home graph: project text and destinations remain in demos.js. No build step. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const stage = $('stage'), world = $('world'), svg = $('edges');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const readPreference = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } };
  const savePreference = (key, value) => { try { localStorage.setItem(key, value); } catch { /* Private browsing can disable storage. */ } };
  let lang = readPreference('lang', (navigator.language || 'ko').startsWith('ko') ? 'ko' : 'en');
  if (!['ko', 'en'].includes(lang)) lang = 'ko';
  let paused = reducedMotion.matches || readPreference('lab-motion', 'on') === 'off';
  let selected = null, category = 'all', W = 0, H = 0, scale = 1, cameraX = 0, cameraY = 0;
  let gesture = null, suppressClick = false, lastTime = 0, dragNode = null;
  const pointers = new Map();
  const labels = {
    ko: { all: '전체', space: '우주 · 물리', art: '아트', tool: '도구', sim: '시뮬레이션', featured: '대표 프로젝트', project: '프로젝트', downloads: 'Downloads ↗', pause: '움직임 멈추기', resume: '움직임 재개', reset: '초기화 ↺', fit: '전체 보기', close: '닫기', open: '프로젝트 열기 ↗', release: '배포 파일 보기 ↗', install: '설치', download: '다운로드', tip: '끌어서 이동 · 휠/두 손가락으로 확대 · 제목을 선택하면 상세 보기', selectedTip: '주황 연결선은 선택한 프로젝트와의 관계입니다.', stage: '프로젝트 지도. 화살표로 이동, +와 −로 확대와 축소, Home으로 전체 보기, Escape로 선택 해제.', filters: '프로젝트 분야', mapTools: '지도 확대와 이동', zoomIn: '확대', zoomOut: '축소', showDetails: '상세 보기', related: '연결된 프로젝트' },
    en: { all: 'All', space: 'Space · Physics', art: 'Art', tool: 'Tools', sim: 'Simulation', featured: 'Featured', project: 'Projects', downloads: 'Downloads ↗', pause: 'Pause motion', resume: 'Resume motion', reset: 'Reset ↺', fit: 'Fit all', close: 'Close', open: 'Open project ↗', release: 'View releases ↗', install: 'Install', download: 'Download', tip: 'Drag to pan · Wheel / pinch to zoom · Select a title for details', selectedTip: 'Orange lines show connections to the selected project.', stage: 'Project map. Arrow keys to pan, + and − to zoom, Home to fit all, Escape to clear selection.', filters: 'Project categories', mapTools: 'Map zoom and navigation', zoomIn: 'Zoom in', zoomOut: 'Zoom out', showDetails: 'Show details', related: 'Connected projects' }
  };
  const t = key => labels[lang][key];
  const text = (d, key) => lang === 'en' && d[key + 'En'] ? d[key + 'En'] : d[key];
  const keyOf = d => d.href.replace(/\/index\.html$/, '/');
  // Stable href keys keep layout and links intact when demos are reordered or added.
  const layout = {
    'starship_double_catch/': [325, 145, true, 'Starship', 'Starship'],
    'pickdoll/': [1090, 190, true, 'PickDoll', 'PickDoll'],
    'fractal_explorer/': [290, 650, true, '프랙탈 탐색기', 'Fractal Explorer'],
    'solar-system-sim/': [140, 365, false, '태양계 N-body', 'Solar System N-body'],
    'three-body-random/': [170, 485, false, '랜덤 3체 관찰기', '3-Body Observer'],
    'falcon9_sim_10/': [690, 100, false, 'Falcon 9', 'Falcon 9'],
    'elevator-sim/': [1190, 420, false, '엘리베이터', 'Elevator Simulation'],
    'hanang_fireworks/': [130, 820, false, '한강 불꽃축제', 'Han River Fireworks'],
    'nebula.html': [520, 805, false, '네뷸라 생각들', 'Nebula Thoughts'],
    'scribble/': [815, 620, false, '스크리블', 'Scribble'],
    'deskclock/': [1220, 575, false, '데스크 클락', 'Desk Clock'],
    'pomodoro/': [1170, 730, false, '뽀모도로', 'Pomodoro'],
    'Jsongo.html': [865, 815, false, 'Jsongo', 'Jsongo'],
    'https://jamak.precipi.com/': [1200, 850, false, '자막', 'Live Captions'],
    'https://web-reader-nine.vercel.app/': [1040, 525, false, '웹 리더', 'Web Reader'],
    'https://marketplace.visualstudio.com/items?itemName=precipi.precipi-themes': [580, 620, false, 'Precipi 테마', 'Precipi Themes'],
    'https://github.com/shchun/lotto-machine/releases': [990, 350, false, '로또 머신', 'Lotto Machine']
  };
  const nodes = [];
  function createNode(d, i) {
    const config = d ? layout[keyOf(d)] : [690, 415, false];
    const angle = i * 2.39996;
    const c = config || [690 + Math.cos(angle) * 470, 450 + Math.sin(angle) * 300, false];
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'node' + (!d ? ' hub' : c[2] ? ' major' : '');
    el.innerHTML = '<span class="node-dot" aria-hidden="true"></span><span class="node-body"><span class="node-title"></span><span class="node-desc"></span><span class="node-meta"></span></span>';
    if (d) el.dataset.project = keyOf(d);
    else {
      el.dataset.root = 'true';
      const ring = document.createElement('span');
      ring.className = 'root-orbit';
      ring.setAttribute('aria-hidden', 'true');
      ring.innerHTML = '<span class="satellite"></span>';
      const outer = document.createElement('span');
      outer.className = 'root-orbit second';
      outer.setAttribute('aria-hidden', 'true');
      el.append(ring, outer);
    }
    $('nodes').append(el);
    const n = { el, d, c, x: c[0], y: c[1], tx: c[0], ty: c[1], vx: 0, vy: 0, w: 0, h: 0, index: i };
    el.addEventListener('click', () => {
      if (suppressClick) return;
      select(selected === n ? null : n.d ? n : null);
    });
    el.addEventListener('focus', () => {
      // Tab navigation brings off-screen projects back into the viewport.
      const screenX = n.x * scale + cameraX, screenY = n.y * scale + cameraY;
      if (screenX < n.w * scale / 2 || screenX > W - n.w * scale / 2 || screenY < n.h * scale / 2 || screenY > H - n.h * scale / 2) {
        cameraX = W / 2 - n.x * scale;
        cameraY = H / 2 - n.y * scale;
        renderCamera();
      }
    });
    nodes.push(n);
    return n;
  }
  const root = createNode(null, 0);
  demos.forEach((d, i) => createNode(d, i + 1));
  const find = path => nodes.find(n => n.d && keyOf(n.d) === path);
  const links = [];
  function connect(a, b) {
    if (!a || !b || a === b || links.some(l => l.a === a && l.b === b || l.a === b && l.b === a)) return;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    el.classList.add('edge');
    svg.append(el);
    links.push({ a, b, el });
  }
  const starship = find('starship_double_catch/'), pickdoll = find('pickdoll/'), fractal = find('fractal_explorer/'), scribble = find('scribble/');
  [starship, pickdoll, fractal, scribble].forEach(n => connect(root, n));
  [find('solar-system-sim/'), find('three-body-random/'), find('falcon9_sim_10/')].forEach(n => connect(starship, n));
  connect(find('solar-system-sim/'), find('three-body-random/'));
  const lotto = find('https://github.com/shchun/lotto-machine/releases');
  connect(pickdoll, lotto); connect(lotto, find('elevator-sim/')); connect(pickdoll, find('elevator-sim/')); connect(starship, pickdoll);
  [find('hanang_fireworks/'), find('nebula.html')].forEach(n => connect(fractal, n));
  const themes = nodes.find(n => n.d && n.d.href.includes('marketplace.visualstudio.com'));
  connect(fractal, themes); connect(themes, scribble);
  nodes.filter(n => n.d && n.d.tags.includes('tool')).forEach(n => connect(scribble, n));
  connect(find('deskclock/'), find('pomodoro/')); connect(find('https://jamak.precipi.com/'), find('https://web-reader-nine.vercel.app/'));
  // Future entries attach to the nearest category hub automatically.
  nodes.filter(n => n.d && !links.some(l => l.a === n || l.b === n)).forEach(n => connect(n, n.d.tags.includes('tool') ? scribble : n.d.tags.includes('art') ? fractal : starship));
  function matches(n) { return !n.d || category === 'all' || n.d.tags.includes(category); }
  function isRelated(n) { return n === selected || links.some(l => l.a === selected && l.b === n || l.b === selected && l.a === n); }
  function appearance() {
    nodes.forEach(n => {
      const match = matches(n);
      n.el.classList.toggle('dim', !match || Boolean(selected && !isRelated(n)));
      n.el.classList.toggle('selected', n === selected);
      n.el.classList.toggle('related', Boolean(selected && n !== selected && isRelated(n)));
      n.el.setAttribute('aria-pressed', String(n === selected));
      n.el.tabIndex = match ? 0 : -1;
    });
    links.forEach(l => {
      const highlight = Boolean(selected && (l.a === selected || l.b === selected));
      l.el.classList.toggle('highlight', highlight);
      l.el.classList.toggle('dim', !matches(l.a) || !matches(l.b) || Boolean(selected && !highlight));
    });
  }
  function action(label, href, external, event) {
    const a = document.createElement('a');
    a.textContent = label; a.href = href;
    if (external || /^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    a.addEventListener('click', () => { if (window.gtag) window.gtag('event', event, { project: keyOf(selected.d) }); });
    $('detail-actions').append(a);
  }
  function showDetail() {
    $('detail').hidden = !selected;
    $('map-tip').textContent = selected ? t('selectedTip') : t('tip');
    if (!selected) return;
    const d = selected.d;
    $('detail-meta').textContent = (selected.c[2] ? 'LEVEL 1 · FEATURED' : 'LEVEL 2 · PROJECT') + ' / ' + d.tags.map(tag => t(tag) || tag).join(' · ');
    $('detail-title').textContent = text(d, 'title');
    $('detail-desc').textContent = text(d, 'desc');
    $('detail-actions').replaceChildren();
    action(d === lotto?.d ? t('release') : t('open'), d.href, d.external, 'project_open');
    if (d.install) action('↓ ' + t('install'), d.install, false, 'project_install');
    if (d.download) action(text(d, 'downloadLabel') || '↓ ' + t('download'), d.download, true, 'project_download');
  }
  function select(n) {
    selected = n;
    appearance(); showDetail();
    $('status').textContent = selected ? text(selected.d, 'title') + '. ' + t('related') + ': ' + nodes.filter(k => k.d && k !== selected && isRelated(k)).map(k => text(k.d, 'title')).join(', ') : '';
  }
  function closeDetail(restoreFocus) {
    const previous = selected;
    select(null);
    if (restoreFocus && previous) previous.el.focus({ preventScroll: true });
  }
  function updateMotion() {
    document.body.classList.toggle('motion-paused', paused);
    $('motion').textContent = paused ? t('resume') : t('pause');
    $('motion').setAttribute('aria-pressed', String(paused));
    lastTime = 0;
  }
  function updateLanguage(next) {
    lang = next; savePreference('lang', lang);
    document.documentElement.lang = lang;
    document.querySelector('meta[name=description]').content = lang === 'ko' ? 'precipi lab. — 우주, 물리, 아트와 일상 도구를 연결하는 인터랙티브 실험실.' : 'precipi lab. — A connected playground for space, physics, art, and everyday tools.';
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.querySelectorAll('[data-copy]').forEach(el => { el.textContent = t(el.dataset.copy); });
    document.querySelectorAll('[data-category]').forEach(b => { b.textContent = t(b.dataset.category); });
    nodes.forEach(n => {
      n.el.querySelector('.node-title').textContent = n.d ? n.c[lang === 'en' ? 4 : 3] || text(n.d, 'title') : 'precipi lab.';
      n.el.querySelector('.node-desc').textContent = n.d ? text(n.d, 'desc') : '';
      n.el.querySelector('.node-meta').textContent = n.d ? 'FEATURED · ' + n.d.tags.map(tag => tag.toUpperCase()).join(' / ') : '';
      n.el.setAttribute('aria-label', n.d ? text(n.d, 'title') + ' — ' + t('showDetails') : lang === 'ko' ? 'precipi lab. — 선택 해제' : 'precipi lab. — Clear selection');
    });
    $('project-count').textContent = demos.length + ' PROJECTS';
    $('reset').textContent = t('reset'); $('fit').textContent = t('fit');
    $('detail-close').setAttribute('aria-label', t('close'));
    $('zoom-in').setAttribute('aria-label', t('zoomIn')); $('zoom-out').setAttribute('aria-label', t('zoomOut'));
    stage.setAttribute('aria-label', t('stage')); $('filters').setAttribute('aria-label', t('filters'));
    document.querySelector('.map-tools').setAttribute('aria-label', t('mapTools'));
    document.querySelector('.footer nav').setAttribute('aria-label', lang === 'ko' ? '추가 페이지' : 'More pages');
    updateMotion(); showDetail();
    measure(); draw(); fitAll();
  }
  ['all', 'space', 'sim', 'art', 'tool'].forEach(id => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'filter'; b.dataset.category = id;
    b.setAttribute('aria-pressed', String(id === category));
    b.addEventListener('click', () => {
      category = id; select(null);
      document.querySelectorAll('[data-category]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.category === id)));
      fitAll(true);
    });
    $('filters').append(b);
  });
  let portraitLayout = null;
  const portraitPositions = {
    'starship_double_catch/': [175, 155], 'pickdoll/': [530, 155], 'fractal_explorer/': [175, 680],
    'solar-system-sim/': [170, 360], 'three-body-random/': [170, 445], 'falcon9_sim_10/': [530, 350],
    'elevator-sim/': [530, 610], 'hanang_fireworks/': [170, 950], 'nebula.html': [170, 1040],
    'scribble/': [530, 750], 'deskclock/': [530, 840], 'pomodoro/': [530, 930], 'Jsongo.html': [530, 1020],
    'https://jamak.precipi.com/': [530, 1110], 'https://web-reader-nine.vercel.app/': [170, 1130],
    'https://github.com/shchun/lotto-machine/releases': [530, 440]
  };
  function homePosition(n) {
    if (!portraitLayout) return [n.c[0], n.c[1]];
    if (!n.d) return [350, 525];
    if (n === themes) return [170, 850];
    return portraitPositions[keyOf(n.d)] || [350, 1220 + n.index * 70];
  }
  function measure() {
    W = stage.clientWidth; H = stage.clientHeight;
    const portrait = matchMedia('(max-width:650px) and (orientation:portrait)').matches;
    if (portrait !== portraitLayout) {
      portraitLayout = portrait;
      nodes.forEach(n => { const [x, y] = homePosition(n); n.x = n.tx = x; n.y = n.ty = y; n.vx = n.vy = 0; });
    }
    nodes.forEach(n => { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; });
  }
  function bounds(onlyMatching = false) {
    const active = onlyMatching ? nodes.filter(n => matches(n)) : nodes;
    return { left: Math.min(...active.map(n => n.x - n.w / 2)) - 42, right: Math.max(...active.map(n => n.x + n.w / 2)) + 42, top: Math.min(...active.map(n => n.y - n.h / 2)) - 40, bottom: Math.max(...active.map(n => n.y + n.h / 2)) + 40 };
  }
  function renderCamera() { world.style.transform = `translate(${cameraX}px,${cameraY}px) scale(${scale})`; }
  function fitAll(onlyMatching = false) {
    if (!W || !H) return;
    const b = bounds(onlyMatching);
    const availableH = Math.max(30, H - 54);
    scale = Math.min(W / (b.right - b.left), availableH / (b.bottom - b.top), 1.3);
    cameraX = W / 2 - (b.left + b.right) / 2 * scale;
    cameraY = availableH / 2 - (b.top + b.bottom) / 2 * scale;
    renderCamera();
  }
  function zoomAt(factor, sx = W / 2, sy = H / 2) {
    const next = Math.min(2.5, Math.max(.18, scale * factor));
    cameraX = sx - (sx - cameraX) * next / scale;
    cameraY = sy - (sy - cameraY) * next / scale;
    scale = next; renderCamera();
  }
  function draw() {
    nodes.forEach(n => { n.el.style.transform = `translate(${(n.x - n.w / 2).toFixed(2)}px,${(n.y - n.h / 2).toFixed(2)}px)`; });
    links.forEach(({ a, b, el }) => { el.setAttribute('x1', a.x); el.setAttribute('y1', a.y); el.setAttribute('x2', b.x); el.setAttribute('y2', b.y); });
  }
  function reset() {
    category = 'all'; closeDetail(false);
    document.querySelectorAll('[data-category]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === 'all')));
    nodes.forEach(n => { const [x, y] = homePosition(n); n.x = n.tx = x; n.y = n.ty = y; n.vx = n.vy = 0; });
    appearance(); draw(); fitAll();
  }
  // Pointer capture handles card dragging, canvas panning, and two-finger pinch.
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('.detail,.map-tools')) return;
    const r = stage.getBoundingClientRect();
    pointers.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
    if (pointers.size === 2) {
      const p = [...pointers.values()];
      gesture = { type: 'pinch', distance: Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y), x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
      dragNode = null; suppressClick = true;
    } else if (pointers.size === 1) {
      const nodeEl = e.target.closest('.node');
      dragNode = nodes.find(n => n.el === nodeEl) || null;
      gesture = { type: 'drag', x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false, background: !nodeEl };
      suppressClick = false;
    }
    // Keep normal button clicks targeted at the node; capture canvas drags only.
    (dragNode ? dragNode.el : stage).setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId) || !gesture) return;
    const r = stage.getBoundingClientRect();
    pointers.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
    if (gesture.type === 'pinch' && pointers.size >= 2) {
      const p = [...pointers.values()], distance = Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y);
      const x = (p[0].x + p[1].x) / 2, y = (p[0].y + p[1].y) / 2;
      zoomAt(distance / Math.max(gesture.distance, 1), gesture.x, gesture.y);
      cameraX += x - gesture.x; cameraY += y - gesture.y;
      gesture = { type: 'pinch', distance, x, y }; renderCamera();
      return;
    }
    if (gesture.type !== 'drag') return;
    if (Math.hypot(e.clientX - gesture.startX, e.clientY - gesture.startY) > 4) gesture.moved = true;
    if (!gesture.moved) return;
    suppressClick = true; stage.classList.add('dragging');
    const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y;
    if (dragNode) {
      dragNode.x += dx / scale; dragNode.y += dy / scale;
      dragNode.tx = dragNode.x; dragNode.ty = dragNode.y; dragNode.vx = dragNode.vy = 0;
      draw();
    } else { cameraX += dx; cameraY += dy; renderCamera(); }
    gesture.x = e.clientX; gesture.y = e.clientY;
  });
  function endPointer(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    const clearBackground = gesture?.type === 'drag' && gesture.background && !gesture.moved;
    if (clearBackground) closeDetail(false);
    if (gesture?.type === 'pinch') suppressClick = true;
    if (!pointers.size) {
      gesture = null; dragNode = null; stage.classList.remove('dragging');
      // The click event follows pointerup in the same task.
      setTimeout(() => { suppressClick = false; }, 0);
    } else {
      gesture = { type: 'wait' }; dragNode = null;
    }
  }
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);
  stage.addEventListener('lostpointercapture', endPointer);
  stage.addEventListener('wheel', e => {
    if (e.target.closest('.detail') || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const r = stage.getBoundingClientRect();
    zoomAt(Math.exp(-e.deltaY * .0015), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  stage.addEventListener('keydown', e => {
    if (e.target.closest('.detail')) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDetail(true); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomAt(1.2); }
    else if (e.key === '-') { e.preventDefault(); zoomAt(1 / 1.2); }
    else if (e.key === 'Home') { e.preventDefault(); fitAll(); }
    else if (e.target === stage && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault(); cameraX += e.key === 'ArrowLeft' ? 40 : e.key === 'ArrowRight' ? -40 : 0; cameraY += e.key === 'ArrowUp' ? 40 : e.key === 'ArrowDown' ? -40 : 0; renderCamera();
    }
  });
  $('detail').addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeDetail(true); } });
  $('detail-close').addEventListener('click', () => closeDetail(true));
  $('zoom-in').addEventListener('click', () => zoomAt(1.25)); $('zoom-out').addEventListener('click', () => zoomAt(.8));
  $('fit').addEventListener('click', () => fitAll()); $('reset').addEventListener('click', reset);
  $('motion').addEventListener('click', () => { paused = !paused; savePreference('lab-motion', paused ? 'off' : 'on'); updateMotion(); });
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
    const from = lang; updateLanguage(b.dataset.lang);
    if (window.gtag && from !== lang) window.gtag('event', 'language_change', { from_lang: from, to_lang: lang });
  }));
  reducedMotion.addEventListener('change', e => { if (e.matches) { paused = true; updateMotion(); } });
  new ResizeObserver(() => { measure(); draw(); fitAll(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { lastTime = 0; });
  function frame(time) {
    requestAnimationFrame(frame);
    if (paused || document.hidden) return;
    const dt = Math.min(lastTime ? (time - lastTime) / 16.67 : 1, 2); lastTime = time;
    nodes.forEach(n => {
      if (n === dragNode) return;
      const driftX = Math.sin(time * .00019 + n.index * 1.7) * 8;
      const driftY = Math.cos(time * .00023 + n.index * 2.1) * 7;
      n.vx += (n.tx + driftX - n.x) * .0018 * dt; n.vy += (n.ty + driftY - n.y) * .0018 * dt;
    });
    links.forEach(({ a, b }) => {
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const rest = Math.hypot(b.tx - a.tx, b.ty - a.ty) || 1, force = (len - rest) * .00045 * dt;
      if (a !== dragNode) { a.vx += dx / len * force; a.vy += dy / len * force; }
      if (b !== dragNode) { b.vx -= dx / len * force; b.vy -= dy / len * force; }
    });
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], dx = b.x - a.x, dy = b.y - a.y;
      const overlapX = (a.w + b.w) / 2 + 16 - Math.abs(dx), overlapY = (a.h + b.h) / 2 + 16 - Math.abs(dy);
      if (overlapX <= 0 || overlapY <= 0) continue;
      const force = Math.min(overlapX, overlapY) * .025 * dt;
      if (overlapX < overlapY) {
        if (a !== dragNode) a.vx -= Math.sign(dx || 1) * force;
        if (b !== dragNode) b.vx += Math.sign(dx || 1) * force;
      } else {
        if (a !== dragNode) a.vy -= Math.sign(dy || 1) * force;
        if (b !== dragNode) b.vy += Math.sign(dy || 1) * force;
      }
    }
    nodes.forEach(n => {
      if (n === dragNode) return;
      n.vx *= Math.pow(.86, dt); n.vy *= Math.pow(.86, dt);
      n.x += n.vx * dt; n.y += n.vy * dt;
    });
    draw();
  }
  updateLanguage(lang); appearance(); draw(); requestAnimationFrame(frame);
})();
