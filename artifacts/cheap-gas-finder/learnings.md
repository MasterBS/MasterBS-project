---
triggers: [opinet, aroundAll.do, LPG, prodcd, K015, K027]
status: verified
scope: this-repo (오피넷 aroundAll.do API)
date: 2026-07-23
---
## 오피넷 LPG prodcd는 K015, K027 아님

**지시문**: 오피넷 aroundAll.do로 LPG(자동차용부탄) 가격을 조회할 때는 `prodcd=K015`를 쓴다. `K027`은 실호출 시 모든 반경에서 빈 배열만 돌아온다.

**에피소드**: plan.md는 LPG prodcd를 Task 2 실행 시 실호출로 확정하기로 미결정 상태였다. 서울 중구권 좌표(KATEC 311923, 551192)로 `K015`는 반경 10km에서 실제 LPG충전소 1곳(가격 1200원대)을 반환했고, `K027`은 반경 10km까지도 빈 배열이었다. 휘발유(B027)·경유(D047)는 기존에 검증된 대로 3km 내에서 바로 응답이 왔다.

**증거**: commit 4aa9d2c, `config/opinet.ts`의 `FUEL_PRODCD_MAP.lpg`

---
triggers: [vitest, fetch mock, "Body is unusable", mockResolvedValue, Response 재사용, 반경 확장 루프]
status: verified
scope: this-repo (vitest, fetch mock 패턴)
date: 2026-07-23
---

## vitest에서 fetch mock에 같은 Response 인스턴스를 재사용하면 "Body is unusable" 에러가 난다

**지시문**: 한 테스트에서 `fetch`가 여러 번 호출될 수 있는 코드(반경 확장 루프 등)를 테스트할 때는 `mockResolvedValue(response)`로 동일 Response 객체를 재사용하지 말고, `mockImplementation(() => new Response(...))`처럼 호출마다 새 Response를 만들어야 한다. Response body는 한 번만 읽을 수 있다.

**에피소드**: `services/stations.test.ts`에서 반경 확장이 여러 번 fetch를 호출하는 시나리오(S7-1: 3번 모두 호출, 필터 후 소수 결과)에서 `mockResolvedValue(jsonResponse(oil))`로 같은 Response를 매 호출에 반환하게 했더니 두 번째 `res.json()` 호출에서 `TypeError: Body is unusable: Body has already been read`가 났다. 서비스 코드 버그가 아니라 테스트 픽스처 문제였다 — `mockImplementation(async () => jsonResponse(oil))`로 바꿔 매번 새 Response를 생성하도록 고쳐서 해결했다.

**증거**: commit 4aa9d2c, `services/stations.test.ts`의 `[S7-1]`·`[stations] filters by brand...`·`[stations] builds request URL...` 테스트

---
triggers: [shadcn, ToggleGroup, ToggleGroupItem, "role=\"radio\"", getByRole button 실패, roving radiogroup]
status: verified
scope: this-repo (shadcn radix-nova style)
date: 2026-07-23
---

## shadcn ToggleGroup(type="single")의 item은 role="radio"다, role="button" 아님

**지시문**: RTL로 shadcn `ToggleGroup`/`ToggleGroupItem`을 테스트할 때는 `screen.getByRole("radio", { name })`를 쓴다. `getByRole("button", ...)`는 실패한다 — 내부 `Toggle` primitive는 button 태그를 쓰지만, radix `ToggleGroup`이 single-select 모드에서 각 item에 `role="radio"`·`aria-checked`를 부여하는 roving-radiogroup 패턴이다.

**에피소드**: `app/page.test.tsx`의 [S2] 테스트에서 `getByRole("button", { name: "경유" })`가 `Unable to find role="button"` 에러로 실패했다. `components/ui/toggle.tsx` 소스만 보고 button 태그를 근거로 role을 추정했는데, 실제 렌더된 DOM은 `role="radio"`였다. role 추정은 소스 대신 렌더된 DOM(`screen.debug()` 또는 실패 메시지의 pretty-print)으로 확인해야 한다.

**증거**: commit 93d5c45, `app/page.test.tsx`의 `[S2] passes the newly selected fuel...` 테스트

---
triggers: [shadcn, Badge, 순위 배지, 원형 인디케이터, rounded-full, shadcn-guard, className 덮어쓰기]
status: verified
scope: this-repo (shadcn-guard.md 규칙 적용 시)
date: 2026-07-23
---

## shadcn Badge를 순위 원형 배지로 재사용하지 않는다

**지시문**: 순위 숫자(1~5) 같은 커스텀 원형 인디케이터가 필요하면 shadcn `Badge`를 className으로 재단하지 말고 plain `<span>`에 Tailwind 유틸리티를 직접 쓴다. `Badge`는 `h-5 w-fit rounded-4xl px-2 py-0.5` 같은 상태-라벨용 치수를 갖고 있어 원형 배지로 쓰려면 대부분의 치수 클래스를 덮어써야 하는데, 이는 `.claude/rules/shadcn-guard.md`의 "컴포넌트 기본 스타일을 className으로 덮어쓰지 않는다" 규칙과 부딪힌다.

**에피소드**: `components/gas/station-list.tsx`의 순위 배지를 처음엔 `Badge`로 만들려다, variant는 색상만 다루고 크기·모양(원형)은 다루지 않는다는 걸 확인하고 plain `<span className="flex size-6 ... rounded-full bg-primary text-primary-foreground">`로 바꿨다. `bg-primary text-primary-foreground`처럼 semantic token은 그대로 재사용해 shadcn-guard의 우선순위 규칙(variant → semantic token → CSS 변수)은 지켰다.

**증거**: commit 93d5c45, `components/gas/station-list.tsx`

---
triggers: [카카오맵, kakao maps, NotAuthorizedError, OPEN_MAP_AND_LOCAL, disabled service, Kakao Developers 콘솔, dapi.kakao.com]
status: verified
scope: this-repo (Kakao Maps JS SDK)
date: 2026-07-23
---

## 카카오맵 JS 키가 "NotAuthorizedError: disabled OPEN_MAP_AND_LOCAL service"로 막혀 있다

**지시문**: `.env.local`의 `NEXT_PUBLIC_KAKAO_MAP_KEY`(`7e7eb7ae093bdc9e385572119dbf67ff`)로 카카오맵 SDK(`dapi.kakao.com/v2/maps/sdk.js`)를 로드하면 실제로 `{"errorType":"NotAuthorizedError","message":"App(주유소알리미) disabled OPEN_MAP_AND_LOCAL service."}`를 반환한다. 이는 네트워크·CORS 문제가 아니라 **Kakao Developers 콘솔에서 해당 앱("주유소알리미")에 카카오맵(OPEN_MAP_AND_LOCAL) 제품이 활성화되어 있지 않다는 뜻**이다. 사용자가 developers.kakao.com → 해당 앱 → 제품 설정 → 지도에서 활성화해야 Task 4의 실제 지도 렌더링(S1-4, S5)이 어떤 환경에서도 동작한다. 이 학습이 재검색되면(같은 에러 문자열) 코드 문제로 오인해 디버깅하지 말고 바로 사용자에게 콘솔 설정을 확인하라고 안내한다.

**에피소드**: Task 4 체크포인트에서 Browser MCP로 실 브라우저 검증을 시도했다. 먼저 이 sandbox 브라우저가 geolocation 권한을 자동으로 "denied" 처리한다는 걸 확인했고(재시도 UI가 없는 Task 3~4 범위라 우회 불가), geolocation과 무관하게 카카오맵 자체가 동작하는지 확인하려고 실 키로 SDK 스크립트를 직접 로드했다. `<script>` 태그 삽입으로는 로드가 실패했고(sandbox의 스크립트 인젝션 제약으로 추정), `navigate()`로 SDK URL에 직접 이동해 응답 바디를 읽자 위 에러 메시지가 그대로 나왔다. 즉 sandbox 제약이 아니라 실제 API 키 설정 문제였다.

**증거**: 2026-07-23, `navigate` 후 `get_page_text`로 확인한 `https://dapi.kakao.com/v2/maps/sdk.js?appkey=7e7eb7ae093bdc9e385572119dbf67ff&autoload=false` 응답 본문. 코드(`lib/kakao-loader.ts`, `components/gas/map-view.tsx`)는 fake `window.kakao`로 단위 테스트 통과(commit bae3374)했다.

**후속(같은 날)**: 사용자가 Kakao Developers 콘솔에서 카카오맵 제품을 활성화한 뒤, 같은 URL이 정상 SDK 응답을 반환함을 재확인했다. 이어서 실 API 키 + Task 2 체크포인트의 실 좌표(`evidence/checkpoint-1.json`)로 브라우저에서 직접 마커·bounds 렌더링을 확인해 S1-4·S5를 증명했다. 증거: `evidence/task-4-map-render.md`.

**정정(최종 체크포인트, 같은 날)**: 이 "성공" 확인은 매번 **top-level navigate 또는 이미 로드된 페이지에 직접 스크립트 주입**으로 했다. 최종 체크포인트에서 Playwright e2e로 실제 앱 흐름(페이지의 `<script src>` sub-resource 로드)을 재현하자 SDK가 다시 실패했다 — 원인은 별개의 도메인 허용 목록 문제였다. `[미해결 항목]` 아래 새 항목 참고.

---
triggers: [Browser MCP, geolocation denied, "navigator.permissions.query", beforeinstallprompt, sandbox 제약, 위치 권한 허용 검증 불가]
status: verified
scope: this-repo (Claude Browser MCP sandbox)
date: 2026-07-23
---

## 이 sandbox Browser MCP 창에서는 geolocation이 항상 "denied"다 — happy path는 못 보지만 거부 상태 UI는 실제로 검증된다

**지시문**: 이 프로젝트에서 Browser MCP(`mcp__Claude_Browser__*`)로 위치 *허용* happy path(S1, S2 등)를 시각적으로 검증하려 하지 않는다 — `navigator.permissions.query({name:'geolocation'})`이 항상 `"denied"`를 반환하며, 프롬프트도 뜨지 않고 재시도로 우회할 수도 없다. 허용 흐름은 사용자에게 로컬 `bun run dev` + 본인 브라우저에서 확인해달라고 요청하거나, Playwright `context.grantPermissions(['geolocation'])`(최종 e2e 체크포인트에서 예정됨)로 대체한다. 반대로 위치 **거부** 상태 UI(S8 등)는 이 sandbox가 항상 거부하는 덕분에 오히려 실제 앱에서 그대로 재현·검증할 수 있다 — 별도 mock 없이 `bun run dev` 페이지를 열기만 하면 거부 분기가 실제로 렌더링된다.

**에피소드**: Task 3~4에서 처음 발견(빈 화면, 콘솔 에러 없음, `/api/stations` 호출도 없음) — 당시엔 거부 상태에 대한 UI 자체가 없어 "막힌 것"으로만 봤다. Task 7에서 위치 거부 UI(`LocationDeniedMessage`)를 구현한 뒤 같은 sandbox에서 `bun run dev`로 열어보니, 별도 조작 없이 실제로 "위치 권한이 필요해요" 화면이 렌더링되고 "다시 시도" 클릭도 콘솔 에러 없이 동작함을 확인했다 — 이 sandbox의 제약이 오히려 이 특정 시나리오의 무료 실 브라우저 증거가 됐다.

**증거**: 2026-07-23, Task 7 세션. `navigator.permissions.query({name:'geolocation'}).then(r => r.state)` → `"denied"`; `bun run dev` 페이지 스크린샷에서 S8 UI 확인.

**재발(map-provider-selection, 2026-08-02)**: 완전히 다른 feature 세션에서도 동일하게 재현됐다 — 설정 시트 전환 UI를 Browser MCP로 검증할 때 geolocation이 계속 거부 상태였고, S1/S3/S4(provider 전환·기본값·새로고침 지속성)는 결국 Playwright e2e(`context.grantPermissions`)와 사용자에게 부탁한 실 브라우저 확인으로 대체했다. S6(설정 진입점, geolocation 무관)만 Browser MCP로 직접 스크린샷 확인했다.

**재발(Task 8)**: `beforeinstallprompt`도 같은 패턴이었다 — 리스너를 붙이고 재로드해도 캡처되지 않았다. geolocation 거부·이전 Kakao 스크립트 인젝션 실패까지 합쳐 이 sandbox Browser MCP는 **사용자 참여 휴리스틱에 의존하는 브라우저 이벤트/프롬프트(permission prompt, `beforeinstallprompt` 등)를 기술 조건 충족 여부와 무관하게 억제**하는 것으로 보인다. 이런 이벤트가 필요한 검증은 처음부터 시도하지 말고, 이벤트를 유발하는 근본 조건(manifest 내용, SW 등록 상태, 응답 코드 등)을 `fetch`/JS로 직접 확인하는 쪽으로 바로 넘어간다.

---
triggers: [next/dynamic, "ssr: false", findByTestId, 첫 렌더 테스트, dynamic import 타이밍, "Unable to find element"]
status: verified
scope: this-repo (Next.js 16 + Vitest + @testing-library/react)
date: 2026-07-23
---

## next/dynamic(ssr:false) 컴포넌트는 테스트 파일 안에서 "처음 마운트되는 테스트"에서만 비동기로 나타난다

**지시문**: `next/dynamic(() => import(...), { ssr: false })`로 감싼 컴포넌트를 RTL로 테스트할 때, 같은 테스트 파일에서 그 컴포넌트가 실제로 렌더링 조건을 만족하는 **첫 번째** 테스트에서는 `render()` 직후 동기 `getByTestId`/`getByText` 대신 `await screen.findByTestId(...)`(또는 `waitFor`)를 써야 한다. dynamic import가 아직 resolve되지 않아 첫 렌더에는 아무것도 안 보인다. 그 이후 테스트들은 모듈이 캐시돼 동기 조회로도 통과하므로, 실패는 테스트 실행 순서에 따라 나타났다 사라졌다 한다.

**에피소드**: Task 7에서 `app/page.tsx`의 성공 분기를 "0곳/부분/5곳"으로 세분화하면서, 그동안 `stations: []`로 목업하던 여러 테스트([S2][S3][S4-1])가 더 이상 `MapView`를 렌더링하는 분기를 타지 않게 됐다. 그 결과 파일 안에서 `MapView`가 실제로 렌더링되는 **첫** 테스트가 기존 [S5] 테스트로 바뀌었고, 그 테스트의 동기 `getByTestId("map-view-mock")`이 `Unable to find element`로 실패했다. 컴포넌트나 로직 버그가 아니라 dynamic import 타이밍 문제였다 — 해당 첫 조회를 `await screen.findByTestId(...)`로 바꿔 해결했다.

**증거**: commit 4dd5feb, `app/page.test.tsx`의 `[S5] shares selection state...` 테스트

---
triggers: [PNG 인코딩, sharp 없음, ImageMagick 없음, PIL 없음, PWA 아이콘, "node:zlib", CRC32, IHDR IDAT IEND]
status: verified
scope: this-repo (이 개발 머신 — sharp 네이티브 바인딩 미설치, ImageMagick/PIL 없음)
date: 2026-07-23
---

## sharp/ImageMagick/PIL 없이 PNG 아이콘이 필요하면 순수 Node `zlib`로 직접 인코딩한다

**지시문**: 이 머신에는 `sharp`(bun의 `ignoreScripts`로 네이티브 바인딩 미설치), ImageMagick(`convert`/`magick`), Python PIL이 전부 없고 macOS `sips`는 기존 이미지 리사이즈만 가능해 무(無)에서 생성은 못 한다. PWA 아이콘처럼 간단한 단색/도형 PNG가 필요하면, `node:zlib`의 `deflateSync`와 표준 CRC32 구현만으로 PNG 청크(IHDR/IDAT/IEND)를 직접 조립하는 스크립트를 짠다 — 픽셀 단위로 RGBA 버퍼를 채우고 zlib으로 압축하면 외부 의존성 없이 유효한 PNG를 만들 수 있다.

**에피소드**: Task 8에서 `public/icons/icon-192.png`·`icon-512.png`가 필요했다. `sharp`/`convert`/`magick`/PIL을 차례로 확인했으나 전부 사용 불가였다. `/private/tmp/.../generate-pwa-icons.mjs`에 최소 PNG 인코더(CRC32 테이블 + IHDR/IDAT/IEND 청크 조립)를 작성해 짙은 회색 배경 + 흰 원 아이콘을 두 크기로 생성했고, `file`·`sips -g pixelWidth`로 유효성과 치수를 확인했다.

**증거**: commit 7745ed4, `public/icons/icon-192.png`(1210 bytes, PNG 192x192 RGBA)·`icon-512.png`(6486 bytes, PNG 512x512 RGBA) — `file`/`sips` 출력으로 검증

---
triggers: [카카오맵, dapi.kakao.com, 401, ERR_BLOCKED_BY_ORB, Referer, "플랫폼 > Web", 도메인 등록, sub-resource 로드 실패]
status: hypothesis
scope: this-repo (Kakao Maps SDK, localhost 도메인 등록 — 사용자 콘솔 설정 후 verified로 확정 필요)
date: 2026-07-23
---

## 카카오맵 SDK를 `<script src>` sub-resource로 로드하면 401 — localhost가 허용 Web 플랫폼 도메인이 아니다

**지시문(hypothesis — 사용자 콘솔 설정 후 verified로 확정 필요)**: `curl -H "Referer: http://localhost:3000/" https://dapi.kakao.com/v2/maps/sdk.js?appkey=...`는 401(JSON 에러 바디)을 반환하지만, Referer 없이 호출하거나 그 URL로 직접 navigate하면 200(JS)을 반환한다. 실제 앱이 `<script>` 태그로 SDK를 로드할 때 브라우저가 자동으로 `Referer: http://localhost:3000/`를 붙이므로, 앱의 진짜 사용 방식(sub-resource 로드)에서는 항상 401 → Chromium이 `net::ERR_BLOCKED_BY_ORB`로 표면화한다. Kakao Developers 콘솔 → 해당 앱 → "플랫폼 > Web"에 `http://localhost:3000`(로컬 개발용)과 배포 도메인을 등록해야 한다 — Task 4에서 확인한 "카카오맵 제품 활성화"와는 **별개의 설정**이다.

**에피소드**: 최종 체크포인트의 Playwright e2e에서 S5(지도 핀 강조)를 실 SDK로 검증하려다 실패했다. 격리된 `chromium.launch()` 스크립트로 재현: `page.route` 없이도, `--disable-features=OpaqueResponseBlocking*` 플래그를 줘도 실패가 그대로였다. `curl`로 Referer 유무에 따른 응답 차이(200 vs 401)를 직접 비교해 원인을 좁혔다. 이어서 Claude Browser MCP 샌드박스에서도 **같은 스크립트 주입 기법**(Task 4 때는 성공했던 바로 그 방법)으로 재현하니 이번엔 실패했다 — Task 4 이후 Kakao 쪽 설정(또는 도메인 허용 목록의 기본 동작)이 바뀐 것으로 보인다. Task 4의 "S1-4·S5 증명됨" 결론은 이 시점 기준 최신이 아니다.

**증거**: 2026-07-23, `curl -D -` 응답 비교(Referer 없음 200 / `Referer: http://localhost:3000/` 있음 401), Playwright `page.on("response")`로 확인한 실제 요청 헤더(`referer: http://localhost:3000/`), `e2e/cheap-gas-finder.spec.ts`의 `test.fixme("[S5] ...")`. 도메인 등록 후 `test.fixme`를 풀고 재확인할 것.

---
triggers: [Playwright, page.route, service worker, "clients.claim", "serviceWorkers: \"block\"", 목킹 무력화, PWA]
status: verified
scope: this-repo (Playwright + clients.claim()을 쓰는 PWA service worker)
date: 2026-07-23
---

## PWA service worker가 Playwright의 `page.route()` 목킹을 조용히 무력화한다

**지시문**: `clients.claim()`을 쓰는 service worker(`public/sw.js`처럼 activate 시 즉시 페이지를 장악하는 SW)가 등록된 앱을 Playwright로 테스트할 때는, `playwright.config.ts`의 `use`에 `serviceWorkers: "block"`을 반드시 넣는다. SW가 페이지를 장악한 뒤에는 `fetch` 이벤트 핸들러가 자체적으로 요청을 재발행하며, 이 요청은 `page.route()`가 관찰하는 페이지 네트워크 레이어를 우회한다 — 목이 조용히 무시되고 실 네트워크(실 API)가 호출된다.

**에피소드**: `e2e/cheap-gas-finder.spec.ts`의 여러 테스트가 `/api/stations`를 스텁했는데도 Task 2 체크포인트에서 봤던 것과 완전히 동일한 실제 오피넷 응답(이케이에너지㈜ 강산주유소 등)이 렌더링됐다. 에러도 없어서 처음엔 route 패턴이 틀렸다고 의심했지만, 실행이 빠른 테스트([S7])는 통과하고 느린 테스트는 실패하는 패턴을 보고 타이밍 이슈(SW가 활성화되기 전엔 목이 먹히고, 활성화된 후엔 안 먹힘)임을 좁혔다. `serviceWorkers: "block"` 한 줄로 즉시 해결됐다.

**증거**: commit f97273b, `playwright.config.ts`의 `use.serviceWorkers: "block"` — 추가 전 8개 테스트 실패, 추가 후 전부(S5 제외) 통과

---
triggers: [Playwright, getByRole button, "exact: true", 중첩 role=button, 접근성 이름 부분 문자열, waitForEvent page 타임아웃]
status: verified
scope: this-repo (Playwright, 중첩된 interactive 요소가 있는 DOM)
date: 2026-07-23
---

## Playwright `getByRole("button", {name})`는 부분 문자열 매칭이라 중첩된 role="button"의 접근성 이름에 걸릴 수 있다

**지시문**: 바깥 요소가 `role="button"`이고 그 안에 실제 `<button>`이 중첩되어 있으면(중첩 자체가 anti-pattern이지만 리팩터 전 임시로라도 존재한다면), `getByRole("button", { name: "..." })`를 `exact: true` 없이 쓰면 바깥 요소가 먼저 매칭될 수 있다 — 바깥 요소의 접근성 이름은 모든 자손 텍스트를 이어붙인 문자열이라 안쪽 버튼의 라벨을 부분 문자열로 포함하기 때문이다. `.first()`는 DOM 순서상 항상 바깥(부모) 요소를 반환한다.

**에피소드**: `e2e/cheap-gas-finder.spec.ts`의 [S6] 테스트가 `context.waitForEvent("page")`에서 30초 타임아웃했다. `page.getByRole("button", { name: "길찾기" }).first()`가 실제로는 리스트 항목 전체(선택용 outer Card, 접근성 이름이 "1 서울에너지 직영 S-OIL · 4.9km 1,830원 길찾기")를 클릭하고 있었다 — 선택만 되고 새 탭은 절대 열리지 않았다. `exact: true`로 바꿔 안쪽 실제 "길찾기" 버튼만 매칭하도록 고쳤다. 이 발견은 `station-list.tsx`의 div-as-button 중첩 구조 리팩터(같은 체크포인트)의 계기가 되기도 했다.

**증거**: commit f97273b(exact:true 수정), commit b61b50e(station-list.tsx 구조 리팩터로 중첩 자체 제거) — `e2e/cheap-gas-finder.spec.ts`의 `[S6]` 테스트

---
triggers: [opinet, detailById.do, OIL_PRICE, PRODCD, "RESULT.OIL", POLL_DIV_CO, 주유소 ID로 가격 조회, 존재하지 않는 주유소 ID, 유종 미취급, B034, C004]
status: verified
scope: this-repo (오피넷 OpenAPI detailById.do, 이 저장소의 OPINET_API_KEY)
date: 2026-09-20
---
## 오피넷 detailById.do는 없는 ID도 200 + 빈 배열이고, 미취급 유종은 OIL_PRICE에서 항목이 빠진다

**지시문**: 주유소 ID로 최신 가격을 조회할 때는 `https://www.opinet.co.kr/api/detailById.do?code=<KEY>&id=<UNI_ID>&out=json`을 쓴다(이 저장소의 키로 권한 있음). 응답은 `RESULT.OIL[0].OIL_PRICE[]`의 `{PRODCD, PRICE, TRADE_DT, TRADE_TM}`이다. 오류 코드로 실패를 구분하려 하지 마라 — 존재하지 않는 ID는 HTTP 200에 `RESULT.OIL = []`이고, 취급하지 않는 유종은 `OIL_PRICE[]`에 해당 `PRODCD` 항목 자체가 없다. 둘 다 "가격 없음"으로 처리한다. 브랜드 필드는 `POLL_DIV_CO`로, `aroundAll.do`의 `POLL_DIV_CD`와 철자가 다르니 두 API의 응답 타입을 섞어 쓰지 않는다.
**에피소드**: 미병합 `feat/naver-login` 브랜치에서 즐겨찾기의 현재 가격을 보여주려고 실호출로 확인했다(main은 저장 시점 가격을 보여주므로 아직 이 API를 쓰지 않는다). 실제 주유소 3곳의 휘발유·경유 가격이 정상으로 오고, LPG 미취급 주유소와 `A9999999`(없는 ID)는 모두 가격이 없었다. 같은 응답의 `OIL_PRICE`에 `B034`(고급휘발유)·`C004`(등유)가 들어 있었고, 이 두 코드는 2026-11-28 `aroundAll.do` 실호출로도 결과가 나오는 것을 확인했다(서울 중구 반경 3km에서 각각 17곳·9곳).
**증거**: 2026-09-20 실호출 결과(A0001257: B027 1840·C004 1890·D047 1819, A0000232: B027 1918·C004 1596·B034 2513·D047 1898, A9999999: `{"RESULT": {"OIL":[]}}`), `config/opinet.ts`의 B034·C004 확인 주석(PR #11)
