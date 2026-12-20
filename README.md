# Precipi Web

precipi lab. — 시뮬레이션, 크리에이티브 코딩, 일상 도구를 연결하는 인터랙티브 실험실입니다. 개별 프로젝트는 정적 페이지 또는 외부 앱으로 제공합니다.

## 📋 목차

- [소개](#소개)
- [주요 데모](#주요-데모)
- [아카이브 데모](#아카이브-데모)
- [기술 스택](#기술-스택)
- [프로젝트 구조](#프로젝트-구조)
- [데모 상세 설명](#데모-상세-설명)

## 소개

Precipi Web은 다양한 웹 기술을 활용한 인터랙티브 데모들의 모음입니다. 교육, 전시, 실험 목적으로 사용할 수 있는 웹 애플리케이션을 포함하고 있으며 GitHub Pages로 배포됩니다.

## 홈: 프로젝트 그래프

- `index.html`, `lab.css`, `lab.js`가 전체 화면 그래프를 구성합니다. 페이지 자체에는 상하 스크롤이 없고, 그래프 이동·확대/축소로 탐색합니다. 라이트 테마의 아이보리 바탕에 오렌지와 세이지 그린을 사용합니다.
- 프로젝트 제목·설명·링크와 설치/다운로드 정보의 원본은 `demos.js`입니다. 한국어와 영어를 함께 등록합니다. 언어와 움직임 설정은 브라우저에 저장됩니다.
- `lab.js`의 `layout`은 URL 기준으로 축약 제목과 초기 위치를 정의합니다. `demos.js`에 `preview`가 있는 대표작(레벨 1)은 실제 실행 화면과 설명을 표시하고 나머지 노드는 제목만 표시합니다. 선택하면 카드가 중앙에서 커지고 관련 프로젝트가 가까이 모이며, 카드 안에 상세 설명·프로젝트 링크·설치/다운로드 링크가 열립니다.
- `assets/projects/`는 실제 실행 화면 캡처입니다. Starship·PickDoll·프랙탈은 웹 프로젝트를 실행해 캡처했고 Coffigo는 앱 저장소의 테마 미리보기 화면입니다. 다뽑아인형은 [Google Play 등록 페이지](https://play.google.com/store/apps/details?id=com.precipi.pickdoll)에 공개된 실제 플레이 스크린샷을 사용합니다. `previewAlt`/`previewAltEn`으로 대체 텍스트를 제공합니다.
- Apps 허브는 Coffigo·Domado Timer·Desk Clock·로또 머신·다뽑아인형을 모으며, 프로젝트 개수에 포함하지 않습니다. 허브의 주요 버튼과 페이지 하단의 Google Play 링크는 [precipi 개발자 계정](https://play.google.com/store/apps/developer?id=precipi)으로 연결됩니다. 앱 필터는 `app` 태그를 사용합니다.
- 연결은 우주·물리·아트·도구·앱 관계를 나타냅니다. 새 프로젝트는 분류에 맞는 노드에 자동 연결되며, 필요하면 `connect()`로 관계를 추가합니다. 관계 설명은 한국어와 영어를 함께 등록하며, 선택하면 선 위에 표시됩니다.
- 로또 머신은 Unity Windows·Android 앱이므로 웹 실행 대신 [GitHub Releases](https://github.com/shchun/lotto-machine/releases)로 연결됩니다.
- 휴대폰 세로 화면은 별도 배치와 큰 글자를 사용합니다. 배경 드래그로 이동, 휠/핀치와 +/−로 확대·축소, 전체 보기로 지도 맞춤이 가능합니다. 키보드 Tab으로 프로젝트를 선택하고 Enter로 상세를 열 수 있습니다. 지도에 초점을 두면 화살표로 이동, Home으로 전체 보기, Escape로 상세 닫기가 가능합니다.
- 위성 공전·그래프 움직임·배경 색조 변화는 함께 일시 정지됩니다. `prefers-reduced-motion` 사용자는 기본적으로 움직임이 정지됩니다.
- 기존 `style.css`는 `personal.html`에서도 사용하므로 홈 리뉴얼과 분리해 유지합니다.

## 주요 데모

### 👀 Eyes · VS Code 확장
- Eyes 뷰 안의 마우스와 에디터의 텍스트 커서를 바라보며, 눈 깜빡임과 클릭 반응을 보여주는 확장입니다.
- [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=precipi.eyes)로 연결되며, 도구·아트 필터에서 볼 수 있습니다. 그래프에서 Precipi 테마와 연결됩니다.

### 🧸 다뽑아인형 · Android
- 집게로 인형을 뽑아 도감을 채우는 Android 게임입니다. [Google Play에서 설치](https://play.google.com/store/apps/details?id=com.precipi.pickdoll).
- 실제 앱 화면이 있는 대표작 카드로 표시합니다. 선택하면 세로 플레이 화면 전체와 Google Play 설치 버튼이 열립니다. Apps 허브에 연결되며, 아래 웹용 PickDoll 프로토타입과 별도 노드로 구분합니다.

### ☕ Coffigo
- 여러 명이 손가락을 올리면 카운트다운 후 한 명을 뽑아주는 Android 결정 게임입니다.
- 네 가지 테마를 지원합니다. 홈 카드에서 앱 소개와 APK 다운로드로 연결됩니다.

### 🎱 로또 머신
- 45개 공을 물리로 혼합해 일반 번호 6개와 보너스 1개를 추첨하는 Unity 기반 Windows·Android 앱입니다.
- 공의 충돌과 누적 선택 통계를 확인할 수 있습니다. [배포 파일](https://github.com/shchun/lotto-machine/releases)에서 받습니다.

### 🧸 PickDoll 인형뽑기 (pickdoll/)
- MuJoCo WebAssembly로 집기·충돌·배출을 계산하는 핑크 인형뽑기 게임입니다.
- 7개 랜덤 배치, 회전 집게, 키보드·터치 조작, 음악과 효과음을 지원합니다.


### 🪐 태양계 N-body 시뮬레이션 (`solar-system-sim/`)
- 태양·수성·금성·지구·화성·목성을 실제 질량/거리로 2D(탑뷰)에서 시뮬레이션합니다.
- 탐사선 자동 발사 및 목성 슬링샷 경로 탐색(간이 최적화) 기능이 포함되어 있습니다.

### 🌌 랜덤 3체 관찰기 (`three-body-random/`)
- 랜덤·안정 궤도 프리셋으로 3체계를 관찰합니다.
- 선택한 물체에서 본 하늘과 질량, 속도, 중심거리 변화를 함께 확인할 수 있습니다.

### 🏢 엘리베이터 시뮬레이션 (`elevator-sim/`)
- 10층 타워의 여러 엘리베이터가 호출, 탑승, 하차 요청을 처리하는 운영 시뮬레이션입니다.
- 독립 실행형 HTML 번들로 배포됩니다.

### 🌀 프랙탈 탐색기 (`fractal_explorer/`)
- 만델브로·줄리아 등 복소평면 프랙탈을 실시간으로 탐색합니다.
- 줌/이동, 반복 횟수·팔레트 조절을 지원합니다.

### 🚀 Falcon 9 1단 회수 시뮬레이터 (`falcon9_sim_10/`)
- 발사부터 단 분리, 부스트백·역추진·착륙 번까지 Falcon 9 1단 회수를 물리 기반으로 시뮬레이션합니다.
- 착륙 제어 파라미터를 자동 튜닝하는 탭이 포함되어 있습니다.

### 🎆 한강 불꽃축제 (`hanang_fireworks/`)
- 다리 너머에서 터지는 폭죽을 파티클로 연출하고 거리 기반 지연 사운드를 합성합니다.
- 클릭·드래그로 직접 발사하거나 자동 발사를 켤 수 있습니다.

### ✏️ 스크리블 (`scribble/`)
- 펜·형광펜·지우개로 그리는 간단한 브라우저 스케치 앱입니다.
- 캔버스 전체 지우기, PNG 저장, 마우스/터치 입력을 지원합니다.

### 🧩 Jsongo · JSON 린터 (`Jsongo.html`)
- JSON을 실시간으로 검사·정렬하고 오류 위치와 원인을 짚어주는 린터입니다.
- 라이트(paper)·다크(ink) 테마를 지원하는 단일 파일 도구입니다.

## 아카이브 데모

현재 메인 목록에서는 제외했지만 `archive/index.html`에서 접근할 수 있는 이전 데모입니다. 관련 파일은 모두 `archive/` 폴더 안에 모여 있습니다.

### 🤖 AI P5.js Agent (외부 링크)
- AI 에이전트가 생각하고 p5.js로 시각화하는 인터랙티브 프로젝트입니다.
- 외부 Vercel 앱으로 배포되어 있습니다: [바로가기](https://p5-agent-732idlgl8-shchuns-projects.vercel.app/)

### ⚽ 심판 카드 (`archive/refcard/`)
- 축구 심판 카드 시뮬레이터
- 초록색(그린) → 노란색(옐로) → 빨간색(레드) 순환
- 화면 클릭 또는 스페이스바로 전환
- 전체 화면 사용 가능

### 📷 카메라 테스트 (`archive/CameraTest.html`)
- 웹캠 접근 권한 테스트 페이지
- 브라우저의 카메라 API 지원 확인
- 실시간 비디오 스트림 표시

### 🤖 로봇 강아지 (`archive/robo-dog.html`)
- 클릭하면 짖는 귀여운 로봇 강아지
- p5.js로 구현된 간단한 인터랙티브 애니메이션
- 사운드 효과 포함

### 🎲 시각적 추첨 프로그램 (`archive/lotp/`)
- p5.js로 구현된 인터랙티브 추첨 게임
- 원형 캐릭터를 클릭하여 당첨자 선택
- 축하 애니메이션과 사운드 효과, 3~15개의 캐릭터 설정 가능

### 🎯 랜덤 당첨 이벤트 (`archive/lot/`)
- 랜덤 당첨 이벤트를 위한 추첨 프로그램
- 시각적 피드백 제공

## 기술 스택

- **HTML5** - 마크업
- **CSS3** - 스타일링 및 반응형 디자인
- **JavaScript (ES6+)** - 인터랙티브 기능
- **p5.js** - 크리에이티브 코딩 라이브러리
  - p5.js 1.9.0+ (추첨 프로그램)
  - p5.js 1.4.0+ (로봇 강아지)
  - p5.sound - 사운드 재생
- **SVG** - 벡터 그래픽 (로고)
- **GitHub Pages** - 정적 웹 배포

## 프로젝트 구조

```
precipi-web/
├── index.html              # 메인 인덱스 페이지
├── Jsongo.html             # JSON 린터 (단일 파일)
├── CNAME                   # GitHub Pages 커스텀 도메인 설정
├── README.md
├── assets/                 # 공용 이미지 에셋
├── solar-system-sim/       # 태양계 N-body 시뮬레이션
│   └── index.html
├── three-body-random/      # 랜덤 3체 관찰기
│   ├── index.html
│   ├── app.js
│   └── styles.css
├── elevator-sim/           # 엘리베이터 시뮬레이션 (React/JSX 번들)
│   ├── index.html
│   ├── src/
│   └── vendor/
├── fractal_explorer/       # 프랙탈 탐색기
│   ├── index.html
│   ├── styles.css
│   └── src/                # palettes·iterate·engine·controls·fullscreen
├── falcon9_sim_10/         # Falcon 9 1단 회수 시뮬레이터
│   ├── index.html
│   ├── styles.css
│   └── src/                # core·audio·octaweb·physics·render·tuner·main·fullscreen
├── hanang_fireworks/       # 한강 불꽃축제
│   ├── index.html
│   ├── styles.css
│   └── src/                # core·audio·particles·scene·effects·interaction·fullscreen
├── scribble/               # 브라우저 스케치 앱
│   ├── index.html
│   ├── script.js
│   ├── styles.css
│   └── README.md
├── vita/                   # 비타미술 안내 페이지
│   ├── index.html
│   └── vita_logo.jpg
└── archive/                # 아카이브 데모 모음
    ├── index.html          # 아카이브 목록
    ├── CameraTest.html     # 카메라 테스트
    ├── robo-dog.html       # 로봇 강아지
    ├── small-dog.wav       # 강아지 짖는 소리
    ├── refcard/            # 심판 카드
    ├── lotp/               # 시각적 추첨 프로그램
    └── lot/                # 랜덤 당첨 이벤트
```

## 데모 상세 설명

### 시각적 추첨 프로그램 (`archive/lotp/index.html`)

**기능:**
- 시작 시 추첨할 캐릭터 개수 입력 (3~15개)
- 원형으로 배치된 귀여운 캐릭터들
- 각 캐릭터는 랜덤한 표정과 색상
- 클릭하면 눌림 애니메이션 표시
- 당첨자 선택 시 컨페티 애니메이션과 축하 사운드
- 재시작 버튼으로 다시 시작 가능

**사용법:**
1. 페이지 로드 시 캐릭터 개수 입력
2. 원하는 캐릭터를 클릭
3. 당첨자가 선택되면 축하 화면 표시
4. "재시작" 버튼으로 다시 시작

### 심판 카드 (`archive/refcard/index.html`)

**기능:**
- 전체 화면 심판 카드 시뮬레이터
- 초록색 → 노란색 → 빨간색 순환
- 화면 클릭 또는 스페이스바로 전환
- 현재 상태 표시 (상단 왼쪽)
- 모바일 터치 지원

**사용 사례:**
- 스포츠 이벤트
- 교육 목적
- 프레젠테이션

## 브라우저 호환성

- Chrome/Edge (권장)
- Firefox
- Safari
- 모바일 브라우저 (대부분의 데모 지원)

## 라이선스

이 프로젝트는 교육 및 개인 사용 목적으로 제공됩니다.

## 기여

버그 리포트나 기능 제안은 이슈로 등록해주세요.

## 참고 자료

- [p5.js 공식 문서](https://p5js.org/)
- [p5.js 레퍼런스](https://p5js.org/reference/)
- [MDN Web Docs](https://developer.mozilla.org/)

---

Made with ❤️ by Precipi
