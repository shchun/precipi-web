// 데모 목록 — 새 데모는 여기에 객체 하나만 추가하면 됩니다.
// 필드: icon, title, desc, href, path(생략 시 href 사용), install(설치 URL이 있을 때만),
//       tags(필터용 카테고리 배열 — 아래 filters의 id와 일치)
const demos = [
  {
    icon: "👀",
    title: "Eyes · VS Code 확장",
    titleEn: "Eyes · VS Code Extension",
    desc: "VS Code에 작은 눈을 띄우는 확장입니다. Eyes 뷰 안에서는 마우스를, 그 밖에서는 에디터의 텍스트 커서를 바라봅니다. 자연스럽게 깜빡이고 클릭하면 놀라는 반응을 보여줍니다.",
    descEn: "A playful pair of eyes for VS Code. They follow the mouse inside the Eyes view and look toward the editor caret elsewhere, with spontaneous blinks and a surprised reaction on click.",
    href: "https://marketplace.visualstudio.com/items?itemName=precipi.eyes",
    openLabel: "Marketplace에서 설치 ↗",
    openLabelEn: "Install from Marketplace ↗",
    external: true,
    platform: "VS CODE EXTENSION",
    tags: ["tool", "art"],
  },
  {
    icon: "🧸",
    title: "다뽑아인형",
    titleEn: "PickDoll · Android",
    desc: "집게로 인형을 뽑고 도감을 채우는 Android 인형뽑기 게임입니다. Google Play에서 설치해 즐겨보세요.",
    descEn: "An Android claw machine game. Grab plush toys, fill your collection, and install it from Google Play.",
    href: "https://play.google.com/store/apps/details?id=com.precipi.pickdoll",
    preview: "assets/projects/pickdoll-android.png",
    previewAlt: "다뽑아인형 Android 앱의 실제 인형뽑기 플레이 화면",
    previewAltEn: "Actual Android gameplay screen from PickDoll",
    openLabel: "Google Play에서 설치 ↗",
    openLabelEn: "Install on Google Play ↗",
    external: true,
    tags: ["app", "sim"],
  },
  {
    icon: "☕",
    title: "Coffigo",
    titleEn: "Coffigo",
    desc: "여러 명이 손가락을 올리면 카운트다운 후 한 명을 뽑아주는 안드로이드 결정 게임입니다. 모임에서 커피 살 사람을 정하고, 네 가지 테마로 즐겨보세요.",
    descEn: "An Android decision game: place your fingers on the screen and let the countdown choose one person. Pick who buys coffee and play with four visual themes.",
    href: "apks/index.html",
    preview: "assets/projects/coffigo.png",
    previewAlt: "Coffigo의 네 가지 앱 테마",
    previewAltEn: "Four Coffigo app themes",
    download: "https://github.com/shchun/precipi-web/releases/download/apks-v1/coffigo_1.0.9.apk",
    downloadLabel: "↓ Android APK",
    downloadLabelEn: "↓ Android APK",
    tags: ["app"],
  },
  {
    icon: "🎱",
    title: "로또 머신",
    titleEn: "Lotto Machine",
    desc: "45개 공을 물리로 혼합해 일반 번호 6개와 보너스 1개를 추첨합니다. 공의 충돌과 누적 선택 통계를 확인할 수 있는 Unity 기반 Windows·Android 앱입니다.",
    descEn: "Mix 45 balls with physics to draw six numbers and a bonus ball. Inspect collision and selection statistics in this Unity app for Windows and Android.",
    href: "https://github.com/shchun/lotto-machine/releases",
    external: true,
    tags: ["sim", "app"],
  },
  {
    icon: "🚀",
    title: "Starship · 양단 타워 회수 실험실",
    titleEn: "Starship · Double Catch Lab",
    desc: "Super Heavy와 Starship의 시간차 타워 포획을 계획합니다. 회수 연료·횡풍·유도 응답을 조절하고 최종 접근을 실험하세요.",
    descEn: "Plan sequential tower catches for Super Heavy and Starship. Experiment with recovery fuel, crosswind, and terminal guidance.",
    href: "starship_double_catch/",
    preview: "assets/projects/starship.png",
    previewAlt: "Starship 실제 비행 시뮬레이션 화면",
    previewAltEn: "Starship flight simulation screenshot",
    tags: ["space", "sim"],
  },
  {
    icon: "🧸",
    title: "PickDoll · 인형뽑기",
    titleEn: "PickDoll · Claw Machine",
    desc: "반짝이는 핑크 인형뽑기에서 집게를 움직이고 회전해 일곱 동물 인형을 모아보세요. 키보드와 터치로 조작하는 MuJoCo 물리 게임입니다.",
    descEn: "Aim, rotate, and grab seven animal plush toys in a sparkling pink claw machine. A MuJoCo physics game with keyboard and touch controls.",
    href: "pickdoll/",
    preview: "assets/projects/pickdoll.png",
    previewAlt: "PickDoll 실제 3D 인형뽑기 화면",
    previewAltEn: "PickDoll 3D claw machine screenshot",
    tags: ["sim"],
  },

  {
    icon: "🪐",
    title: "태양계 N-body 시뮬레이션",
    titleEn: "Solar System N-body Sim",
    desc: "태양·수성·금성·지구·화성·목성을 실제 질량/거리로 2D(탑뷰)에서 시뮬레이션하고, 탐사선 슬링샷(목성) 경로도 찾아봅니다.",
    descEn: "Simulate the Sun, Mercury, Venus, Earth, Mars, and Jupiter in 2D with real mass/distance ratios. Includes a Jupiter slingshot trajectory finder.",
    href: "solar-system-sim/index.html",
    tags: ["space", "sim"],
  },
  {
    icon: "🌌",
    title: "랜덤 3체 관찰기",
    titleEn: "Random 3-Body Observer",
    desc: "랜덤·안정 궤도 프리셋으로 3체계를 관찰하고, 선택한 물체에서 본 하늘과 질량/속도/중심거리 변화를 함께 봅니다.",
    descEn: "Observe 3-body systems with random or stable orbit presets. Watch the sky from any body and track mass, velocity, and distance changes.",
    href: "three-body-random/index.html",
    tags: ["space", "sim"],
  },
  {
    icon: "🏢",
    title: "엘리베이터 시뮬레이션",
    titleEn: "Elevator Simulation",
    desc: "10층 타워의 여러 엘리베이터가 호출, 탑승, 하차 요청을 처리하는 운영 시뮬레이션입니다.",
    descEn: "An operational simulation of multiple elevators in a 10-floor tower handling call, board, and exit requests.",
    href: "elevator-sim/index.html",
    tags: ["sim"],
  },
  {
    icon: "🌀",
    title: "프랙탈 탐색기",
    titleEn: "Fractal Explorer",
    desc: "p5.js로 만든 카오스 프랙탈을 탐색하는 인터랙티브 페이지입니다.",
    descEn: "An interactive p5.js fractal explorer for diving into chaotic fractal patterns.",
    href: "fractal_explorer/index.html",
    preview: "assets/projects/fractal.png",
    previewAlt: "프랙탈 탐색기의 만델브로 화면",
    previewAltEn: "Mandelbrot view in Fractal Explorer",
    tags: ["art"],
  },
  {
    icon: "🪼",
    title: "네뷸라 생각들",
    titleEn: "Nebula Thoughts",
    desc: "네뷸라 배경에서 떠다니는 생물들이 직장인 속마음을 말풍선으로 보여줍니다. 해파리·문어 중 선택하고 개수와 색상 테마도 바꿀 수 있어요. 터치하면 도망갑니다.",
    descEn: "Creatures floating in a nebula background share thoughts in speech bubbles. Choose jellyfish or octopus, adjust count and color theme. Tap to make them flee.",
    href: "nebula.html",
    download: "https://github.com/shchun/precipi-web/releases/download/screensaver-v1/NebulaThoughts.scr",
    downloadLabel: "🖥️ 윈도우 스크린세이버",
    downloadLabelEn: "🖥️ Windows Screensaver",
    tags: ["art"],
  },
  {
    icon: "🚀",
    title: "Falcon 9 1단 회수 시뮬레이터",
    titleEn: "Falcon 9 Booster Recovery Sim",
    desc: "발사부터 단 분리, 부스트백·역추진·착륙 번까지 Falcon 9 1단의 회수 과정을 시뮬레이션합니다.",
    descEn: "Simulate the Falcon 9 first stage recovery — from launch and separation through boostback, entry burn, and landing.",
    href: "falcon9_sim_10/index.html",
    tags: ["space", "sim"],
  },
  {
    icon: "🎆",
    title: "한강 불꽃축제",
    titleEn: "Han River Fireworks",
    desc: "밤하늘 화면을 클릭하면 불꽃이 터지는 인터랙티브 불꽃놀이 작품입니다.",
    descEn: "Click the night sky to launch fireworks in this interactive fireworks display.",
    href: "hanang_fireworks/index.html",
    tags: ["art"],
  },
  {
    icon: "✏️",
    title: "스크리블",
    titleEn: "Scribble",
    desc: "펜·형광펜·지우개로 그리고 PNG로 저장하는 간단한 브라우저 스케치 앱입니다.",
    descEn: "A simple browser sketch app with pen, highlighter, and eraser tools. Save your drawing as PNG.",
    href: "scribble/index.html",
    install: "scribble/index.html?install",
    tags: ["tool"],
  },
  {
    icon: "🎨",
    title: "Precipi 테마",
    titleEn: "Precipi Themes",
    desc: "VS Code용 색상 테마 모음입니다. 신스웨이브·솔라·에메랄드 3개 색 계열을 라이트/다크로 담은 6종 테마.",
    descEn: "A collection of VS Code color themes — 6 themes across 3 families (Synthwave / Solar / Emerald), each in light & dark.",
    href: "https://marketplace.visualstudio.com/items?itemName=precipi.precipi-themes",
    platform: "VS CODE THEME",
    external: true,
    tags: ["art", "tool"],
  },
  {
    icon: "🕐",
    title: "데스크 클락",
    titleEn: "Desk Clock",
    desc: "여러 시계 페이스를 넘기며 보는 미니멀 탁상시계입니다. 전체화면·다크 테마로 책상 위 디스플레이에 잘 어울립니다.",
    descEn: "A minimal desk clock with multiple swappable clock faces. Fullscreen, dark-themed — perfect as an always-on desk display.",
    href: "deskclock/index.html",
    install: "deskclock/index.html",
    download: "https://github.com/shchun/precipi-web/releases/download/apks-v1/deskclock-debug.apk",
    downloadLabel: "📱 APK",
    downloadLabelEn: "📱 APK",
    tags: ["tool", "app"],
  },
  {
    icon: "🍅",
    title: "뽀모도로 타이머",
    titleEn: "Domado Timer",
    desc: "25·50분 또는 원하는 시간으로 집중과 휴식을 반복하는 타이머입니다. 진행 상태 복원, 오늘의 집중 기록, Android 백그라운드 동작을 지원합니다.",
    descEn: "A minimal focus and break timer with 25/50-minute or custom sessions, progress restoration, daily completion counts, and Android background operation.",
    href: "pomodoro/index.html",
    install: "pomodoro/index.html",
    download: "https://github.com/shchun/precipi-web/releases/download/apks-v1/pomodoro-debug.apk",
    downloadLabel: "📱 안드로이드 APK",
    downloadLabelEn: "📱 Android APK",
    tags: ["tool", "app"],
  },
  {
    icon: "🧩",
    title: "Jsongo · JSON 린터",
    titleEn: "Jsongo · JSON Linter",
    desc: "JSON을 실시간으로 검사·정렬하고 오류 위치와 원인을 짚어주는 린터입니다.",
    descEn: "A real-time JSON inspector that validates, formats, and pinpoints errors with their exact location and cause.",
    href: "Jsongo.html",
    tags: ["tool"],
  },
  {
    icon: "💬",
    title: "자막",
    titleEn: "Jamak · Live Captions",
    desc: "음성을 실시간으로 자막으로 변환해 주는 웹 앱입니다.",
    descEn: "A web app that converts speech to live captions in real time.",
    href: "https://jamak.precipi.com/",
    path: "jamak.precipi.com",
    install: "https://jamak.precipi.com/?install",
    tags: ["tool"],
  },
  {
    icon: "📖",
    title: "웹 리더",
    titleEn: "Web Reader",
    desc: "웹 페이지 원문·한국어 번역·노트를 한 화면에서 보는 리더입니다. 구글 로그인으로 노트를 드라이브에 저장합니다.",
    descEn: "Read a web page's original text, Korean translation, and your notes side by side. Sign in with Google to save notes to Drive.",
    href: "https://web-reader-nine.vercel.app/",
    path: "web-reader-nine.vercel.app",
    external: true,
    tags: ["tool"],
  },
];

// 필터 버튼 정의. id가 "all"이면 전체, "installable"이면 install 필드가 있는 카드,
// 그 외에는 demo.tags에 해당 id가 포함된 카드만 보여줍니다.
const filters = [
  { id: "app",         label: "앱",          labelEn: "Apps" },
  { id: "all",         label: "전체",        labelEn: "All" },
  { id: "space",       label: "🪐 우주",     labelEn: "🪐 Space" },
  { id: "sim",         label: "⚙️ 시뮬레이션", labelEn: "⚙️ Simulation" },
  { id: "art",         label: "🎨 아트",     labelEn: "🎨 Art" },
  { id: "tool",        label: "🛠 도구",     labelEn: "🛠 Tool" },
  { id: "installable", label: "⬇ 설치 가능", labelEn: "⬇ Installable" },
];

function demoMatchesFilter(demo, filterId) {
  if (filterId === "all") return true;
  if (filterId === "installable") return Boolean(demo.install);
  return Array.isArray(demo.tags) && demo.tags.includes(filterId);
}

function renderDemos(grid) {
  for (let i = 0; i < demos.length; i++) {
    const d = demos[i];
    const card = document.createElement("a");
    card.href = d.href;
    card.className = "demo-card";
    if (d.external) {
      card.target = "_blank";
      card.rel = "noopener";
    }
    card._demo = d;
    card.dataset.demoIdx = i;

    const h2 = document.createElement("h2");
    h2.className = "card-title";
    h2.textContent = `${d.icon} ${d.title}`;
    card.appendChild(h2);

    const p = document.createElement("p");
    p.className = "card-desc";
    p.textContent = d.desc;
    card.appendChild(p);

    if (d.install || d.download) {
      const actions = document.createElement("div");
      actions.className = "card-actions";

      if (d.install) {
        const pill = document.createElement("span");
        pill.className = "install-pill";
        pill.setAttribute("role", "button");
        pill.textContent = "⬇ 설치";
        pill.dataset.installPill = "1";
        pill.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          location.href = d.install;
        });
        actions.appendChild(pill);
      }

      if (d.download) {
        const dl = document.createElement("span");
        dl.className = "install-pill";
        dl.setAttribute("role", "button");
        const _lang = localStorage.getItem('lang') || 'ko';
        dl.textContent = (_lang === 'en' && d.downloadLabelEn) ? d.downloadLabelEn : (d.downloadLabel || "⬇ 다운로드");
        dl.dataset.dlPill = "1";
        dl.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (window.gtag) gtag("event", "screensaver_download", { demo: d.title });
          location.href = d.download;
        });
        actions.appendChild(dl);
      }

      card.appendChild(actions);
    }

    grid.appendChild(card);
  }
}

function renderFilters(bar, grid) {
  const buttons = [];

  function applyFilter(filterId) {
    for (const btn of buttons) {
      btn.classList.toggle("is-active", btn.dataset.filter === filterId);
    }
    for (const card of grid.children) {
      const show = demoMatchesFilter(card._demo, filterId);
      card.style.display = show ? "" : "none";
    }
  }

  for (const f of filters) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-btn";
    btn.dataset.filter = f.id;
    btn.textContent = f.label;
    btn.addEventListener("click", () => applyFilter(f.id));
    bar.appendChild(btn);
    buttons.push(btn);
  }

  applyFilter("all");
}

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("demos-grid");
  if (grid) renderDemos(grid);

  const bar = document.getElementById("demo-filters");
  if (bar && grid) renderFilters(bar, grid);

  // 렌더 완료 후 언어 적용 (index.html의 applyLang 호출)
  if (window.applyLang) window.applyLang(window.currentLang || localStorage.getItem('lang') || 'ko');
});
