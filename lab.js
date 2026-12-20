/* Project data lives in demos.js; layout and camera are local to this static home. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const stage = $('stage'), world = $('world'), svg = $('edges');
  const PLAY = 'https://play.google.com/store/apps/developer?id=precipi';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const readPreference = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } };
  const savePreference = (key, value) => { try { localStorage.setItem(key, value); } catch { /* Storage can be disabled. */ } };
  let lang = readPreference('lang', navigator.language.startsWith('ko') ? 'ko' : 'en');
  if (!['ko', 'en'].includes(lang)) lang = 'ko';
  let paused = reducedMotion.matches || readPreference('lab-motion', 'on') === 'off';
  let selected = null, category = 'all', W = 0, H = 0, scale = 1, cameraX = 0, cameraY = 0;
  let gesture = null, suppressClick = false, lastTime = 0, dragNode = null, portraitLayout = null;
  const pointers = new Map();
  const labels = {
    ko: { all:'전체', space:'우주 · 물리', art:'아트', tool:'도구', app:'앱', sim:'시뮬레이션', featured:'대표작 · 실제 화면', project:'프로젝트', downloads:'Downloads ↗', pause:'움직임 멈추기', resume:'움직임 재개', reset:'초기화 ↺', overview:'전체 지도', fit:'전체 보기', close:'선택 해제', open:'프로젝트 열기 ↗', release:'배포 파일 보기 ↗', play:'Google Play에서 전체 앱 보기 ↗', install:'설치', download:'다운로드', tip:'끌어서 이동 · 휠/두 손가락으로 확대 · 카드를 선택해보세요', selectedTip:'관련 프로젝트가 가까이 모였습니다.', stage:'프로젝트 지도. 화살표로 이동, +와 −로 확대와 축소, Home으로 전체 보기, Escape로 선택 해제.', filters:'프로젝트 분야', mapTools:'지도 확대와 이동', zoomIn:'확대', zoomOut:'축소', showDetails:'상세 보기', related:'연결된 프로젝트' },
    en: { all:'All', space:'Space · Physics', art:'Art', tool:'Tools', app:'Apps', sim:'Simulation', featured:'Featured · actual screens', project:'Projects', downloads:'Downloads ↗', pause:'Pause motion', resume:'Resume motion', reset:'Reset ↺', overview:'Overview', fit:'Fit all', close:'Clear selection', open:'Open project ↗', release:'View releases ↗', play:'All apps on Google Play ↗', install:'Install', download:'Download', tip:'Drag to pan · Wheel / pinch to zoom · Select a card', selectedTip:'Related projects moved closer.', stage:'Project map. Arrow keys to pan, + and − to zoom, Home to fit all, Escape to clear selection.', filters:'Project categories', mapTools:'Map zoom and navigation', zoomIn:'Zoom in', zoomOut:'Zoom out', showDetails:'Show details', related:'Connected projects' }
  };
  const t = key => labels[lang][key] || key;
  const text = (d, key) => lang === 'en' && d[key + 'En'] ? d[key + 'En'] : d[key];
  const keyOf = d => d.href.replace(/\/index\.html$/, '/');
  // URL keys remain stable when the source array is reordered.
  const layout = {
    'starship_double_catch/':[340,170,'Starship','Starship'], 'pickdoll/':[1130,715,'PickDoll','PickDoll'],
    'fractal_explorer/':[330,680,'프랙탈 탐색기','Fractal Explorer'], 'apks/':[735,240,'Coffigo','Coffigo'],
    'solar-system-sim/':[125,390,'태양계 N-body','Solar System N-body'], 'three-body-random/':[160,490,'랜덤 3체 관찰기','3-Body Observer'],
    'falcon9_sim_10/':[735,50,'Falcon 9','Falcon 9'], 'elevator-sim/':[1320,470,'엘리베이터','Elevator Simulation'],
    'hanang_fireworks/':[160,890,'한강 불꽃축제','Han River Fireworks'], 'nebula.html':[565,1030,'네뷸라 생각들','Nebula Thoughts'],
    'scribble/':[840,740,'스크리블','Scribble'], 'deskclock/':[1030,940,'데스크 클락','Desk Clock'],
    'pomodoro/':[1230,1030,'Domado Timer','Domado Timer'], 'Jsongo.html':[620,940,'Jsongo','Jsongo'],
    'https://jamak.precipi.com/':[1230,1130,'자막','Live Captions'], 'https://web-reader-nine.vercel.app/':[740,620,'웹 리더','Web Reader'],
    'https://marketplace.visualstudio.com/items?itemName=precipi.precipi-themes':[620,740,'Precipi 테마','Precipi Themes'],
    'https://marketplace.visualstudio.com/items?itemName=precipi.eyes':[470,900,'Eyes · VS Code','Eyes · VS Code'],
    'https://github.com/shchun/lotto-machine/releases':[1110,445,'로또 머신','Lotto Machine'],
    'https://play.google.com/store/apps/details?id=com.precipi.pickdoll':[1130,235,'다뽑아인형','PickDoll · Android']
  };
  const nodes = [];
  function createNode(d, kind = 'project') {
    const i = nodes.length;
    const c = kind === 'root' ? [735,510] : kind === 'apps' ? [735,850,'Apps','Apps'] : layout[keyOf(d)] || [400 + i * 35,1000,'',''];
    const el = document.createElement('article');
    el.className = 'node' + (kind === 'root' ? ' hub' : kind === 'apps' ? ' app-hub' : d.preview ? ' major' : '');
    el.dataset.kind = kind;
    if (d && kind === 'project') el.dataset.project = keyOf(d);
    if (kind === 'apps') el.dataset.apps = 'true';
    if (kind === 'root') el.dataset.root = 'true';
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'node-select';
    if (d?.preview) {
      const img = document.createElement('img'); img.className = 'node-shot'; img.src = d.preview; img.decoding = 'async'; img.draggable = false;
      img.width = 650; img.height = 360; button.append(img);
    }
    const body = document.createElement('span'); body.className = 'node-body';
    body.innerHTML = '<span class="node-meta"></span><span class="node-title"></span><span class="node-desc"></span>';
    button.append(body); el.append(button);
    const actions = document.createElement('div'); actions.className = 'node-actions'; actions.hidden = true; el.append(actions);
    if (kind === 'root') {
      const ring = document.createElement('span'); ring.className = 'root-orbit'; ring.setAttribute('aria-hidden','true'); ring.innerHTML = '<span class="satellite"></span>';
      const outer = document.createElement('span'); outer.className = 'root-orbit second'; outer.setAttribute('aria-hidden','true'); el.append(ring,outer);
    }
    $('nodes').append(el);
    const n = { el, button, actions, d, kind, c, index:i, x:c[0], y:c[1], tx:c[0], ty:c[1], w:0, h:0 };
    el.addEventListener('click', e => {
      if (suppressClick || e.target.closest('.node-actions')) return;
      select(selected === n || kind === 'root' ? null : n);
    });
    el.addEventListener('focusin', () => {
      const sx=n.x*scale+cameraX, sy=n.y*scale+cameraY;
      if (sx<n.w*scale/2 || sx>W-n.w*scale/2 || sy<n.h*scale/2 || sy>H-n.h*scale/2) {
        cameraX=W/2-n.x*scale; cameraY=H/2-n.y*scale; renderCamera();
      }
    });
    nodes.push(n); return n;
  }
  const root = createNode(null,'root');
  demos.forEach(d => createNode(d));
  const apps = createNode({ title:'Apps', titleEn:'Apps', desc:'손끝의 결정 게임부터 집중 도구와 물리 시뮬레이션까지. precipi가 만든 앱을 만나보세요. 전체 앱 목록은 Google Play 개발자 페이지에서 볼 수 있습니다.', descEn:'From touch-based decision games to focus tools and physics simulations. Explore apps by precipi, and visit our Google Play developer page for the full collection.', href:PLAY, tags:['app'] },'apps');
  const find = path => nodes.find(n => n.kind === 'project' && keyOf(n.d) === path);
  const links = [];
  function connect(a,b,ko='',en='') {
    if (!a || !b || a===b || links.some(l=>l.a===a&&l.b===b || l.a===b&&l.b===a)) return;
    const el=document.createElementNS('http://www.w3.org/2000/svg','line'); el.classList.add('edge'); svg.append(el);
    const label=document.createElement('span'); label.className='relation'; $('relations').append(label);
    const appLink=a===apps||b===apps; el.classList.toggle('app-link',appLink); label.classList.toggle('app-label',appLink);
    links.push({a,b,ko,en,el,label});
  }
  const starship=find('starship_double_catch/'), pickdoll=find('pickdoll/'), fractal=find('fractal_explorer/'), scribble=find('scribble/'), coffigo=find('apks/');
  [starship,pickdoll,fractal,scribble,apps].forEach(n=>connect(root,n));
  connect(starship,find('solar-system-sim/'),'중력 · 궤도','Gravity / orbits');
  connect(starship,find('three-body-random/'),'물리 시뮬레이션','Physics');
  connect(starship,find('falcon9_sim_10/'),'로켓 회수','Rocket recovery');
  connect(starship,pickdoll,'물리 제어','Physics control');
  const lotto=find('https://github.com/shchun/lotto-machine/releases'), elevator=find('elevator-sim/');
  connect(pickdoll,lotto,'충돌 · 물리','Collision physics'); connect(pickdoll,elevator,'물리 시뮬레이션','Physics'); connect(lotto,elevator,'물리 시뮬레이션','Physics');
  connect(fractal,find('hanang_fireworks/'),'인터랙티브 아트','Interactive art'); connect(fractal,find('nebula.html'),'생성형 비주얼','Generative visuals');
  const themes=find('https://marketplace.visualstudio.com/items?itemName=precipi.precipi-themes');
  const eyes=find('https://marketplace.visualstudio.com/items?itemName=precipi.eyes');
  connect(eyes,themes,'VS Code 확장','VS Code extensions');
  connect(fractal,themes,'색상 · 패턴','Color / pattern'); connect(themes,scribble,'만들기 도구','Creative tools');
  nodes.filter(n=>n.kind==='project'&&n!==eyes&&n.d.tags.includes('tool')).forEach(n=>connect(scribble,n,'브라우저 도구','Browser tools'));
  connect(find('deskclock/'),find('pomodoro/'),'시간 도구','Time tools');
  connect(find('https://jamak.precipi.com/'),find('https://web-reader-nine.vercel.app/'),'읽기 · 언어','Reading / language');
  const pickdollApp=find('https://play.google.com/store/apps/details?id=com.precipi.pickdoll');
  connect(apps,pickdollApp,'인형뽑기 게임','Claw machine game');
  connect(pickdollApp,pickdoll,'웹 프로토타입','Web prototype');
  connect(apps,coffigo,'결정 게임','Decision game'); connect(apps,find('pomodoro/'),'집중 도구','Focus tool'); connect(apps,find('deskclock/'),'탁상시계','Desk clock'); connect(apps,lotto,'물리 추첨기','Physics draw');
  connect(coffigo,pickdoll,'터치 인터랙션','Touch interaction'); connect(coffigo,lotto,'랜덤 선택','Random selection'); connect(coffigo,themes,'테마 · 색상','Themes / color');
  nodes.filter(n=>n.kind==='project'&&!links.some(l=>l.a===n||l.b===n)).forEach(n=>connect(n,n.d.tags.includes('app')?apps:n.d.tags.includes('tool')?scribble:n.d.tags.includes('art')?fractal:starship,'관련 프로젝트','Related project'));
  function matches(n) { return n.kind==='root' || category==='all' || n.d.tags.includes(category); }
  function isRelated(n) { return n===selected || links.some(l=>l.a===selected&&l.b===n || l.b===selected&&l.a===n); }
  function appearance() {
    nodes.forEach(n=>{
      n.el.classList.toggle('dim',!matches(n)||Boolean(selected&&!isRelated(n)));
      n.el.classList.toggle('selected',n===selected);
      n.el.classList.toggle('related',Boolean(selected&&n!==selected&&isRelated(n)));
      n.el.classList.toggle('context',Boolean(selected&&n!==selected&&n.kind!=='root'));
      n.el.classList.toggle('app-near',selected===apps&&n!==apps&&n.kind!=='root'&&isRelated(n));
      n.el.classList.toggle('mini',Boolean(selected&&n.kind==='root'));
      n.button.setAttribute('aria-pressed',String(n===selected));
      n.button.setAttribute('aria-expanded',String(n===selected));
      n.button.tabIndex=matches(n)?0:-1;
      n.actions.hidden=n!==selected;
    });
    links.forEach(l=>{
      const highlight=Boolean(selected&&(l.a===selected||l.b===selected));
      l.el.classList.toggle('highlight',highlight);
      l.el.classList.toggle('dim',!matches(l.a)||!matches(l.b)||Boolean(selected&&!highlight));
      l.label.classList.toggle('visible',highlight&&Boolean(l.ko));
      l.label.textContent=lang==='en'?l.en:l.ko;
    });
  }
  function action(n,label,href,external,event) {
    const a=document.createElement('a'); a.textContent=label; a.href=href;
    if(external||/^https?:/.test(href)){a.target='_blank';a.rel='noopener noreferrer';}
    a.addEventListener('click',()=>{if(window.gtag)window.gtag('event',event,{project:keyOf(n.d)});});
    n.actions.append(a);
  }
  function showDetail() {
    nodes.forEach(n=>{if(n!==selected)n.actions.replaceChildren();});
    $('focus-name').textContent=selected?' / '+shortTitle(selected):'';
    const count=selected?nodes.filter(n=>n!==selected&&n.kind!=='root'&&isRelated(n)).length:0;
    $('map-tip').textContent=selected?count+' · '+t('selectedTip'):t('tip');
    if(!selected)return;
    const n=selected,d=n.d; n.actions.replaceChildren();
    action(n,text(d,'openLabel')||(n===apps?t('play'):n===lotto?t('release'):t('open')),d.href,d.external,'project_open');
    if(d.install)action(n,'↓ '+t('install'),d.install,false,'project_install');
    if(d.download)action(n,text(d,'downloadLabel')||'↓ '+t('download'),d.download,true,'project_download');
    const close=document.createElement('button'); close.type='button'; close.className='clear-selection'; close.textContent=t('close'); close.addEventListener('click',e=>{e.stopPropagation();closeDetail(true);}); n.actions.append(close);
  }
  function select(n) {
    selected=n;
    appearance(); showDetail(); positionTargets(); measureNodes(); draw(); fitAll();
    $('status').textContent=selected?text(selected.d,'title')+'. '+t('related')+': '+nodes.filter(k=>k.kind!=='root'&&k!==selected&&isRelated(k)).map(k=>shortTitle(k)).join(', '):'';
  }
  function closeDetail(restoreFocus) {
    const previous=selected; select(null);
    if(restoreFocus&&previous)previous.button.focus({preventScroll:true});
  }
  function shortTitle(n) { return n.kind==='root'?'precipi lab.':n.c[lang==='en'?3:2]||text(n.d,'title'); }
  function updateMotion() {
    document.body.classList.toggle('motion-paused',paused); $('motion').textContent=paused?t('resume'):t('pause'); $('motion').setAttribute('aria-pressed',String(paused)); lastTime=0;
  }
  function updateLanguage(next) {
    lang=next; savePreference('lang',lang); document.documentElement.lang=lang;
    document.querySelector('meta[name=description]').content=lang==='ko'?'precipi lab. — 우주, 물리, 아트와 앱을 연결하는 인터랙티브 실험실.':'precipi lab. — Connected experiments in space, physics, art, and apps.';
    document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
    document.querySelectorAll('[data-copy]').forEach(el=>{el.textContent=t(el.dataset.copy);});
    document.querySelectorAll('[data-category]').forEach(b=>{b.textContent=t(b.dataset.category);});
    nodes.forEach(n=>{
      n.el.querySelector('.node-title').textContent=shortTitle(n);
      n.el.querySelector('.node-desc').textContent=n.d?text(n.d,'desc'):'';
      n.el.querySelector('.node-meta').textContent=n===apps?'APPS COLLECTION · GOOGLE PLAY':n.d?(n.d.platform||(n.d.tags.includes('app')?'APP':'WEB'))+(n.d.preview?' · ACTUAL SCREEN':'')+' · '+n.d.tags.join(' / ').toUpperCase():'';
      n.button.setAttribute('aria-label',n.d?shortTitle(n)+' — '+t('showDetails'):lang==='ko'?'precipi lab. — 전체 지도':'precipi lab. — Overview');
      const img=n.el.querySelector('img'); if(img)img.alt=text(n.d,'previewAlt')||shortTitle(n);
    });
    $('project-count').textContent=demos.length+' PROJECTS';
    $('reset').textContent=t('reset');$('overview').textContent=t('overview');$('fit').textContent=t('fit');
    $('zoom-in').setAttribute('aria-label',t('zoomIn'));$('zoom-out').setAttribute('aria-label',t('zoomOut'));
    stage.setAttribute('aria-label',t('stage'));$('filters').setAttribute('aria-label',t('filters'));
    document.querySelector('.map-tools').setAttribute('aria-label',t('mapTools'));
    document.querySelector('.breadcrumb').setAttribute('aria-label',lang==='ko'?'탐색 경로':'Navigation path');
    document.querySelector('.footer nav').setAttribute('aria-label',lang==='ko'?'추가 페이지':'More pages');
    updateMotion();appearance();showDetail();measure();positionTargets();measureNodes();draw();fitAll();
  }
  ['all','space','art','tool','app'].forEach(id=>{
    const b=document.createElement('button');b.type='button';b.className='filter';b.dataset.category=id;b.setAttribute('aria-pressed',String(id===category));
    b.addEventListener('click',()=>{category=id;select(null);document.querySelectorAll('[data-category]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.category===id)));fitAll(true);});$('filters').append(b);
  });
  const portraitPositions={
    'starship_double_catch/':[205,190],
    'https://play.google.com/store/apps/details?id=com.precipi.pickdoll':[615,190],
    'solar-system-sim/':[205,430],'three-body-random/':[205,520],
    'falcon9_sim_10/':[615,430],'elevator-sim/':[615,520],
    'apks/':[205,750],'fractal_explorer/':[615,750],
    'pickdoll/':[205,1290],
    'https://github.com/shchun/lotto-machine/releases':[615,1110],
    'https://web-reader-nine.vercel.app/':[615,1190],
    'deskclock/':[615,1390],'pomodoro/':[615,1480],
    'https://marketplace.visualstudio.com/items?itemName=precipi.precipi-themes':[205,1550],
    'https://marketplace.visualstudio.com/items?itemName=precipi.eyes':[205,1060],
    'scribble/':[615,1570],
    'hanang_fireworks/':[205,1640],'https://jamak.precipi.com/':[615,1660],
    'nebula.html':[205,1730],'Jsongo.html':[615,1750]
  };
  function homePosition(n) {
    if(!portraitLayout)return[n.c[0],n.c[1]];
    if(n===root)return[410,1010];if(n===apps)return[615,1290];
    return portraitPositions[keyOf(n.d)]||[410,1650+n.index*80];
  }
  function positionTargets() {
    if(!selected){nodes.forEach(n=>{[n.tx,n.ty]=homePosition(n);});return;}
    const near=nodes.filter(n=>n!==selected&&n!==root&&isRelated(n));
    const rest=nodes.filter(n=>n!==selected&&n!==root&&!isRelated(n));
    const x=portraitLayout?410:725,y=portraitLayout?650:500;
    selected.tx=x;selected.ty=y;root.tx=portraitLayout?100:115;root.ty=65;
    near.forEach((n,i)=>{
      if(portraitLayout){
        // Keep related titles above/below the expanded card on narrow screens.
        const topCount=Math.ceil(near.length/2),top=i<topCount,j=top?i:i-topCount;
        const halfHeight=selected.el.offsetHeight/2;
        n.tx=j%2===0?205:615;
        n.ty=y+(top?-1:1)*(halfHeight+85+Math.floor(j/2)*110);
      }else{const a=-Math.PI/2+i*2*Math.PI/near.length;n.tx=x+490*Math.cos(a);n.ty=y+Math.max(305,selected.el.offsetHeight/2+90)*Math.sin(a);}
    });
    rest.forEach((n,i)=>{const a=-Math.PI/2+(i+.38)*2*Math.PI/rest.length;n.tx=x+(portraitLayout?390:610)*Math.cos(a);n.ty=y+(portraitLayout?585:440)*Math.sin(a);});
  }
  function measureNodes(){nodes.forEach(n=>{n.w=n.el.offsetWidth;n.h=n.el.offsetHeight;});}
  function measure() {
    W=stage.clientWidth;H=stage.clientHeight;
    const portrait=matchMedia('(max-width:650px) and (orientation:portrait)').matches;
    if(portrait!==portraitLayout){portraitLayout=portrait;positionTargets();nodes.forEach(n=>{n.x=n.tx;n.y=n.ty;});}
    measureNodes();
  }
  function bounds(onlyMatching=false) {
    const active=onlyMatching?nodes.filter(n=>matches(n)):nodes;
    return{left:Math.min(...active.map(n=>n.tx-n.w/2))-44,right:Math.max(...active.map(n=>n.tx+n.w/2))+44,top:Math.min(...active.map(n=>n.ty-n.h/2))-44,bottom:Math.max(...active.map(n=>n.ty+n.h/2))+44};
  }
  function renderCamera(){world.style.transform=`translate(${cameraX}px,${cameraY}px) scale(${scale})`;}
  function fitAll(onlyMatching=false) {
    if(!W||!H)return;const b=bounds(onlyMatching),availableH=Math.max(30,H-54);
    scale=Math.min(W/(b.right-b.left),availableH/(b.bottom-b.top),1.3);
    cameraX=W/2-(b.left+b.right)/2*scale;cameraY=availableH/2-(b.top+b.bottom)/2*scale;renderCamera();
  }
  function zoomAt(factor,sx=W/2,sy=H/2) {
    const next=Math.min(2.5,Math.max(.15,scale*factor));cameraX=sx-(sx-cameraX)*next/scale;cameraY=sy-(sy-cameraY)*next/scale;scale=next;renderCamera();
  }
  function draw() {
    nodes.forEach(n=>{n.el.style.transform=`translate(${(n.x-n.w/2).toFixed(2)}px,${(n.y-n.h/2).toFixed(2)}px)`;});
    links.forEach(l=>{
      const{a,b,el,label}=l;el.setAttribute('x1',a.x);el.setAttribute('y1',a.y);el.setAttribute('x2',b.x);el.setAttribute('y2',b.y);
      const from=a===selected?a:b,to=a===selected?b:a;
      let fraction=portraitLayout ? .88 : .67;
      if(selected&&(a===selected||b===selected)){
        // Place relationship text beyond the expanded card, including tall app screenshots.
        const dx=Math.abs(to.x-from.x),dy=Math.abs(to.y-from.y);
        const exitX=dx?(from.w/2+18)/dx:Infinity,exitY=dy?(from.h/2+18)/dy:Infinity;
        fraction=Math.min(.9,Math.max(fraction,Math.min(exitX,exitY)+.08));
      }
      label.style.transform=`translate(${(from.x+(to.x-from.x)*fraction).toFixed(2)}px,${(from.y+(to.y-from.y)*fraction).toFixed(2)}px) translate(-50%,-50%)`;
    });
  }
  function reset() {
    category='all';select(null);document.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category==='all')));
    nodes.forEach(n=>{[n.tx,n.ty]=homePosition(n);n.x=n.tx;n.y=n.ty;});appearance();draw();fitAll();
  }
  // Pointer capture handles card dragging, canvas panning, and two-finger pinch.
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('.node-actions,.map-tools')) return;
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
    if (e.target.closest('.node-actions') || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const r = stage.getBoundingClientRect();
    zoomAt(Math.exp(-e.deltaY * .0015), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  stage.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeDetail(true); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomAt(1.2); }
    else if (e.key === '-') { e.preventDefault(); zoomAt(1 / 1.2); }
    else if (e.key === 'Home') { e.preventDefault(); fitAll(); }
    else if (e.target === stage && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault(); cameraX += e.key === 'ArrowLeft' ? 40 : e.key === 'ArrowRight' ? -40 : 0; cameraY += e.key === 'ArrowUp' ? 40 : e.key === 'ArrowDown' ? -40 : 0; renderCamera();
    }
  });
  $('zoom-in').addEventListener('click', () => zoomAt(1.25)); $('zoom-out').addEventListener('click', () => zoomAt(.8));
  $('fit').addEventListener('click', () => fitAll()); $('reset').addEventListener('click', reset);
  $('motion').addEventListener('click', () => { paused = !paused; savePreference('lab-motion', paused ? 'off' : 'on'); updateMotion(); });
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
    const from = lang; updateLanguage(b.dataset.lang);
    if (window.gtag && from !== lang) window.gtag('event', 'language_change', { from_lang: from, to_lang: lang });
  }));

  $('overview').addEventListener('click',()=>select(null));
  reducedMotion.addEventListener('change',e=>{if(e.matches){paused=true;updateMotion();}});
  new ResizeObserver(()=>{measure();draw();fitAll();}).observe(stage);
  document.addEventListener('visibilitychange',()=>{lastTime=0;});
  function frame(time) {
    requestAnimationFrame(frame);
    if(document.hidden){lastTime=0;return;}
    const dt=Math.min(lastTime?(time-lastTime)/16.67:1,2);lastTime=time;
    const ease=reducedMotion.matches?1:1-Math.pow(.89,dt);
    let moving=false;
    nodes.forEach(n=>{
      if(n===dragNode)return;
      const dx=paused||reducedMotion.matches?0:Math.sin(time*.00023+n.index*1.7)*2;
      const dy=paused||reducedMotion.matches?0:Math.cos(time*.00027+n.index)*2;
      const targetX=n.tx+dx,targetY=n.ty+dy;
      if(Math.abs(targetX-n.x)>.02||Math.abs(targetY-n.y)>.02){n.x+=(targetX-n.x)*ease;n.y+=(targetY-n.y)*ease;moving=true;}
    });
    if(moving)draw();
  }
  updateLanguage(lang);appearance();draw();requestAnimationFrame(frame);
})();
