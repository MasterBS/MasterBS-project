---
triggers: [next-themes, useTheme, setTheme, 다크모드 토글 없음, "실제 UI에 없는 기능", component-example.tsx, 인프라만 있고 UI 없음]
status: verified
scope: this-repo (MasterBS-project, astryx-design-migration 시작 시점)
date: 2026-12-07
---

## `next-themes`가 설치돼 있고 `dark:` 클래스가 쓰인다고 해서 사용자가 실제로 다크모드를 켤 수 있는 건 아니다

**지시문**: "이 앱은 X 기능을 지원한다"를 spec.md에 쓰기 전에, 그 기능을 실제로 호출하는 **사용자 트리거(버튼/UI)가 실제 화면에 존재하는지** `grep -rln "useX\|setX" --include="*.tsx" app components`로 먼저 확인한다. 라이브러리 설치·CSS 클래스·내부 상태만으로는 "사용자가 할 수 있는 것"을 보장하지 않는다 — 데모/예제 파일에만 쓰이고 실제 화면 어디에도 안 쓰이는 경우가 있다.

**에피소드**: astryx-design-migration spec.md를 쓸 때 "기존 다크/라이트 모드 전환 기능 유지"라고 가정하고 사용자에게 확인까지 받았다. 그런데 draft-plan/execute-plan Task 1 구현 중 `useTheme`/`setTheme` 호출 위치를 찾아보니 삭제 대상인 `component-example.tsx`(실제 화면 어디서도 import 안 됨) 하나뿐이었다 — 실제 앱은 `enableSystem={false}`, `defaultTheme="light"`로 항상 라이트 모드였고 전환 버튼이 아예 없었다. 사용자에게 보고하고 "이번에 실제 전환 버튼을 새로 추가"로 결정받아 spec.md(S13 신규 시나리오 추가, 범위 수정), plan.md(Task 2 신규 삽입, 전체 재번호)를 append-only로 고쳤다. **write-spec 단계에서 "기존 기능 유지" 류 가정을 세울 때, Step 1 Pre-exploration에서 코드베이스를 훑는 걸로 끝내지 말고 그 기능의 실제 사용자 트리거까지 grep했어야 다음 단계에서 재작업이 안 생겼을 것.**

**증거**: `grep -rln "useTheme\|setTheme" --include="*.tsx" app components` → `components/component-example.tsx` 단 1건. astryx-design-migration spec.md/plan.md의 S13/Task 2 추가 커밋.

---
triggers: [astryx docs theme, astryx docs use-a-theme, "Theme mode", 다크모드 API, CSS 클래스 vs React prop, Astryx 테마 전환 메커니즘]
status: verified
scope: this-repo (@astryxdesign/core 0.7.19)
date: 2026-12-07
---

## Astryx의 다크/라이트 전환은 CSS 클래스가 아니라 `<Theme mode>` React prop이다

**지시문**: Astryx로 다크모드를 구현할 때 `next-themes`식으로 `<html>`에 클래스를 토글하는 패턴을 그대로 가져오려 하지 않는다. `<Theme theme={...} mode="light"|"dark"|"system">`가 전환의 단일 진입점이고, 토큰 값은 `['라이트값', '다크값']` 튜플로 선언한다(`astryx docs use-a-theme` 참고). `next-themes`와 Astryx의 mode state를 동시에 유지할 이유가 없으면 `next-themes`는 제거하고 Astryx의 mode state(React state + localStorage)로 단일화한다.

**에피소드**: Task 1 아키텍처 결정 당시엔 "Astryx의 `data-astryx-theme` 속성을 next-themes의 `dark` 클래스에 연동"으로 추측했으나(공식 문서에 토글 메커니즘이 안 보였음), 실제 설치 후 `bunx astryx docs use-a-theme`를 돌려보니 React prop 방식임을 확인하고 아키텍처 결정을 바로 수정했다.

**증거**: `bunx astryx docs use-a-theme` 출력의 "Switch among added themes" / "Dark mode" 섹션.

---
triggers: ["useColorMode는 Providers 안에서만 쓸 수 있습니다", "app/page.tsx에 새 Context 추가", 공유 컴포넌트에 새 hook 추가, 같은 컴포넌트를 import하는 다른 테스트 파일, page.map-error.test.tsx]
status: verified
scope: this-repo (app/page.tsx를 여러 테스트 파일이 각자 다르게 mock하는 구조)
date: 2026-12-08
---

## 공유 컴포넌트에 새 Context/hook을 추가하면, 그 컴포넌트를 렌더하는 테스트 파일을 전부 찾아서 고쳐야 한다

**지시문**: `app/page.tsx`처럼 여러 `.test.tsx` 파일이 각자 독립적으로 `await import("./page")`하고 자기 나름의 `vi.mock(...)` 세트를 갖춘 구조에서, 그 컴포넌트에 새 hook 의존성(`useColorMode` 등)을 추가하면 **그 hook을 쓰는 코드를 처음 테스트한 파일만 고치고 끝내지 않는다.** `grep -rl 'import("./page")' --include="*.test.tsx" .`로 같은 컴포넌트를 import하는 모든 테스트 파일을 찾아 똑같이 mock을 추가해야 한다 — 안 그러면 그 파일들은 `bun run test`(전체 실행)에서만 깨지고, 방금 건드린 파일만 개별 실행하면 통과해서 "다 됐다"고 착각하기 쉽다.

**에피소드**: Task 2에서 `app/page.tsx`에 `useColorMode()` 호출을 추가하고 `app/page.test.tsx`엔 mock을 추가했다. `bunx vitest run app/page.test.tsx app/providers.test.tsx`만 돌려서 31/31 통과를 확인하고 "됐다"고 판단했는데, 그 뒤 체크포인트로 `bun run test`(전체)를 돌리자 `app/page.map-error.test.tsx`(같은 `page.tsx`를 별도로 import하는 다른 테스트 파일)가 `useColorMode는 Providers 안에서만 쓸 수 있습니다` 에러로 깨졌다. **Task 단위 검증이라고 영향받은 파일만 골라 돌리면 이런 사각지대를 놓친다 — 새 전역 의존성을 추가한 Task의 체크포인트는 꼭 `bun run test`(전체)까지 가야 한다.**

**증거**: 수정 전 `bun run test` → `app/page.map-error.test.tsx` 1 failed(`useColorMode는 Providers 안에서만 쓸 수 있습니다`). `./providers` mock 추가 후 177/177 통과.

---
triggers: [FieldSet, FieldLegend, FieldGroup, "No component named", astryx component 에러, shadcn field 매핑, ToggleButton role, ToggleGroup role, getByRole radio, aria-pressed, CheckboxInput role, Switch role]
status: verified
scope: this-repo (@astryxdesign/core 0.7.19)
date: 2026-12-08
---

## shadcn 컴포넌트 이름이 같아 보여도(Field, Switch, Checkbox) Astryx의 실제 구성/role은 CLI로 직접 렌더해 확인해야 한다

**지시문**: plan.md 작성 시점에 "shadcn의 X → Astryx의 Y"로 이름만 매칭한 매핑표는 실제 실행(`/execute-plan`) 중 `bunx astryx component <Name>`과 jsdom 렌더 결과로 다시 검증한다. 구체적으로: (1) Astryx에는 `FieldSet`/`FieldLegend`/`FieldGroup`이 **존재하지 않는다** — `Field`는 "자체 label이 없는 커스텀 컨트롤을 감싸는 저수준 래퍼"일 뿐이고, `CheckboxInput`/`Switch`는 label·description을 자체 내장하므로 Field로 감쌀 필요가 없다. 그룹 제목(legend 대체)은 `Text type="label"`로 충분하다. (2) Astryx `ToggleButton`(ToggleButtonGroup 안)은 shadcn `ToggleGroupItem`과 달리 `role="radio"`가 아니라 **네이티브 `<button>`(암묵 role="button") + `aria-pressed`** 다 — `getByRole("radio", ...)`가 아니라 `getByRole("button", ...).toHaveAttribute("aria-pressed", ...)`로 테스트해야 한다. (3) `CheckboxInput`은 `role="checkbox"`(암묵, `<input type="checkbox">`), `Switch`는 명시적 `role="switch"`인 `<input type="checkbox" role="switch">` — 둘 다 shadcn과 동등하게 유지됐다. (4) `ToggleButton`은 `children` 없이 `label`만 줘도 그 텍스트가 그대로 화면에 보인다(label이 접근성 이름과 화면 텍스트를 동시에 담당).

**에피소드**: plan.md Task 3 매핑표는 "field, label, input-group → FieldSet, FieldLegend, FieldGroup, Field, FieldLabel, FieldDescription, InputGroup, InputGroupText"로 적어뒀는데, 실제로 `bunx astryx component FieldSet`을 돌리자 `Error: No component named "FieldSet"`이 떴다. `filters.tsx`/`fuel-toggle.tsx` 구현 직전에 jsdom에 실제로 렌더해 `container.innerHTML`을 파일로 떠서(stdout으로는 `screen.debug()`가 `bun run test` 출력에 안 잡혔다 — `writeFileSync`로 직접 떠야 확실) role을 확인한 뒤에야 정확한 테스트/구현을 쓸 수 있었다. 이 role 차이를 몰랐다면 `app/page.test.tsx`의 `getByRole("radio", {name: "경유"})` 두 곳이 왜 깨지는지 모른 채 디버깅했을 것.

**증거**: `bunx astryx component FieldSet` → `Error: No component named "FieldSet"`. jsdom 렌더 결과 덤프에서 `<input type="checkbox" checked>`(CheckboxInput, role 없음=암묵 checkbox), `<input type="checkbox" role="switch">`(Switch), `<button aria-pressed="true" aria-label="휘발유">`(ToggleButton, role 없음=암묵 button) 확인. `app/page.test.tsx` `getByRole("radio", ...)` → `getByRole("button", ...)` 2곳 수정 후 `bun run test` 179/179 통과.

---
triggers: [Drawer, showModal, "dialog.showModal is not a function", HTMLDialogElement, jsdom dialog, Sheet 마이그레이션, toBeInTheDocument 실패, 닫힌 Drawer에 텍스트가 보임, Radix Sheet unmount]
status: verified
scope: this-repo (vitest.setup.ts, @astryxdesign/core 0.7.19)
date: 2026-12-08
---

## Astryx Drawer는 네이티브 `<dialog>`를 쓴다(jsdom 폴리필 필요) + 닫혀 있어도 content가 DOM에서 사라지지 않는다(Radix Sheet와 다름)

**지시문**: (1) Astryx `Drawer`(및 `Dialog`)는 내부적으로 `<dialog>.showModal()`을 호출한다. jsdom은 `HTMLDialogElement.prototype.showModal`/`close`를 구현하지 않아 `dialog.showModal is not a function`로 테스트가 깨진다 — `vitest.setup.ts`에 `open` 속성 토글 + `open`/`close` 이벤트 발행만 흉내내는 전역 폴리필을 한 번 추가하면 된다(컴포넌트별로 따로 처리할 필요 없음). (2) Radix 기반 shadcn `Sheet`/`Dialog`는 닫혀 있을 때 content를 DOM에서 완전히 unmount하지만, Astryx `Drawer`는 `isOpen=false`여도 children을 계속 렌더한다 — 네이티브 `<dialog>`가 `open` 속성 없을 때 `display: none`이 되는 것으로 "안 보임"을 구현한다(jsdom도 이 UA 기본 스타일은 적용한다). 따라서 "닫혀 있으면 이 텍스트가 없어야 한다"류 테스트는 `.not.toBeInTheDocument()`가 아니라 `.not.toBeVisible()`로 써야 한다 — 전자는 이제 거짓으로 실패한다(텍스트가 DOM에는 있지만 안 보일 뿐이므로 실사용자·스크린리더 경험은 동일하다).

**에피소드**: Task 4(설정 시트, Sheet→Drawer)에서 `bun run test -- settings-sheet`가 전부 `dialog.showModal is not a function`로 깨져서 `vitest.setup.ts`에 폴리필을 추가해 해결했다. 그 다음 전체 `bun run test`에서 `app/page.test.tsx`의 다른 feature(sso-login, map-provider-selection) 테스트 2개가 "선택 화면 대신 검색 화면에 진입했다"를 `queryByText(...).not.toBeInTheDocument()`로 검증하다가 실패했는데, 원인은 그 테스트가 쓰는 캡션 문구("지도 provider를 선택하세요")가 **마침 로그인 때의 지도 공급자 선택 화면과 설정 시트 둘 다에 쓰이는 동일 문자열**이라서, 검색 화면에 전환된 후에도 닫힌 SettingsSheet의 Drawer content가 DOM에 남아있어 `queryByText`가 그걸 찾아버린 것. `toBeVisible()`로 바꾸자 정상 통과.

**증거**: 폴리필 추가 전 `bun run test -- settings-sheet` → 5 failed(`TypeError: dialog.showModal is not a function`). 폴리필 후 6/6 통과. `app/page.test.tsx` 두 테스트를 `.not.toBeVisible()`로 수정 후 `bun run test` 전체 179/179 통과.

---
triggers: [Card-wrapped list, "dense data", List ListItem, "Dense data = rows", isSelected aria-current, aria-pressed vs aria-current, ListItem onClick invisible button, nested button, ToggleButton isDisabled aria-disabled, toBeDisabled 실패]
status: verified
scope: this-repo (@astryxdesign/core 0.7.19, CLAUDE.md의 Astryx 규칙)
date: 2026-12-08
---

## CLAUDE.md의 "Dense data = rows(List/Item), not Card-wrapped lists"는 narrow 1:1 swap 원칙보다 우선한다 + Astryx의 "disabled"는 aria-disabled이고 ListItem의 "selected"는 aria-current다

**지시문**: (1) 이번 마이그레이션의 기본 방침은 "기존 Tailwind 레이아웃을 보존하는 narrow 1:1 컴포넌트 교체"였지만, CLAUDE.md에 박힌 Astryx 자체 규칙 중 명시적으로 이름까지 짚은 것("Dense data = rows (Table, List/Item), not Card-wrapped lists")과 충돌하면 narrow-swap 방침이 아니라 그 명시적 규칙을 따른다 — station-list.tsx처럼 Card 하나당 항목 하나씩 반복하는 패턴은 이 규칙이 금지하는 정확한 사례이고, Astryx 자체 `Card` 컴포넌트 문서도 "a page's people... are page content, so set them under headings... or in one List, not a Card each"라고 같은 말을 한다 — 두 출처가 일치하면 재량의 여지가 없다. `List`+`ListItem`(label/description/startContent/endContent)으로 다시 짜고, 끝에 들어가는 여러 조각(즐겨찾기 버튼+가격+길찾기 버튼)은 raw `<div>`/`<span>` 대신 `HStack`/`VStack`(`@astryxdesign/core/Stack`)으로 배치한다. (2) `ListItem`의 `onClick`은 "invisible button pattern"이라고 문서에 적혀 있어서 행 전체가 하나의 `<button>`으로 감싸질까 걱정했는데, 실제 렌더 결과는 `label`+`description`만 `<button aria-current=...>`로 감싸고 `startContent`/`endContent`는 그 버튼의 형제(sibling)로 남는다 — `endContent`에 중첩 `<button>`(즐겨찾기, 길찾기)을 넣어도 버튼-안-버튼 HTML 위반이 생기지 않는다. (3) `ListItem`의 `isSelected`는 `aria-pressed`가 아니라 `aria-current="true"`로 렌더되고, 선택 안 된 항목엔 그 속성 자체가 없다(`"false"`로 세팅되는 게 아니라 속성이 없음) — `closest('[aria-pressed]')` 류 테스트는 `closest('[aria-current]')`로, "선택 안 됨" 쪽은 `toHaveAttribute(..., "false")`가 아니라 `toBeNull()`로 바꿔야 한다. (4) Astryx `Button`/`ToggleButton`의 `isDisabled`는 네이티브 `disabled` 속성이 아니라 `aria-disabled="true"`로 렌더된다(포커스를 안 잃게 하려는 의도적 설계, Button 문서의 `isLoading` 설명에도 같은 패턴이 언급돼 있다) — `toBeDisabled()`가 거짓으로 실패하니 `toHaveAttribute("aria-disabled", "true")`로 검증한다.

**에피소드**: Task 8에서 처음엔 station-list.tsx를 Card→Card로 그대로 1:1 치환하려다가, Astryx `Card` 컴포넌트 문서 자체가 "목록엔 Card 대신 List" 식으로 말리는 걸 보고 CLAUDE.md의 같은 규칙을 다시 확인한 뒤 List/ListItem으로 바꿨다. `ListItem.onClick`이 전체 행을 감싸는 줄 알고 중첩 버튼 충돌을 걱정했는데, jsdom에 직접 렌더해서 `container.innerHTML`을 떠보니 label/description만 버튼으로 감싸는 구조라 걱정이 기우였음을 확인했다. `favorite-button.tsx`를 `ToggleButton`으로 바꾼 뒤 "disables the button while a toggle request is in flight" 테스트가 `toBeDisabled()`에서 깨져서, Button류 전체가 `aria-disabled` 패턴을 쓴다는 걸 알았다.

**증거**: jsdom 렌더 덤프에서 `<li><span>1</span><button aria-current="true">1위주유소SK에너지 · 850m</button><span><div><button aria-label="즐겨찾기">...</button><button>길찾기</button></div></span></li>` 구조 확인(startContent/endContent가 버튼 밖에 있음). `station-list.test.tsx`의 `closest('[aria-pressed]')`→`closest('[aria-current]')` + `toBeNull()` 수정, `favorite-button.test.tsx`의 `toBeDisabled()`→`toHaveAttribute("aria-disabled", "true")` 수정 후 `bun run test` 전체 180/180 통과.

---
triggers: [shadcn 완전 제거, components.json 삭제, lib/utils.ts, cn 헬퍼 미사용, S10 다크모드 검증, data-theme 속성, 로그인 게이트 때문에 브라우저로 못 확인, OAuth 필요]
status: verified
scope: this-repo (astryx-design-migration 최종 Task)
date: 2026-12-08
---

## shadcn 삭제 시 `lib/utils.ts`(cn 헬퍼)도 같이 죽은 코드가 된다 + S10(다크모드 전환) 검증은 실제 브라우저 없이도 `data-theme` 속성으로 정직하게 증명할 수 있다

**지시문**: (1) plan.md의 Task 13 삭제 목록(`components/ui/*`, `component-example.tsx`, `components.json` 등)에는 명시돼 있지 않았지만, `grep -rln 'from "@/lib/utils"'`로 확인하면 `cn()`(clsx+tailwind-merge 조합)을 쓰는 곳이 shadcn 파일들뿐이었다 — 삭제 목록에 없어도 "그 삭제가 만들어내는 당연한 죽은 코드"는 같이 치운다(`lib/utils.ts` 삭제, `package.json`의 `clsx`/`tailwind-merge`/`class-variance-authority`/`radix-ui`/`@base-ui/react`/`shadcn`/`tw-animate-css` 제거, `bun install`로 lockfile 정리). `app/globals.css`도 Tailwind 자체(`@import "tailwindcss"`, 레이아웃 유틸리티라서 계속 필요)와 shadcn 전용 부분(테마 CSS 변수, `.dark` 클래스 variant, radix-nova 스타일 import)을 구분해서 후자만 지운다 — 전자까지 지우면 `flex`/`gap`/`p-4` 같은 레이아웃 클래스가 전부 깨진다. (2) S10("전환 즉시 모든 화면의 배색이 바뀐다")을 "실행 증거로만 체크"해야 하는데, 이 세션에는 실제 브라우저가 없고 앱은 OAuth 로그인 게이트 뒤에 있어 Playwright로도 로그인 후 화면까지 못 들어간다 — 이럴 때 "증거 없이 체크" 대신, Astryx `<Theme mode>`를 직접 렌더해서 light/dark 사이에 실제로 `data-theme` 속성과 StyleX 클래스가 달라지는지 jsdom으로 확인하고, 그 확인을 영구 테스트(`providers.test.tsx`)로 남겨서 체크박스의 증거로 삼았다 — "비주얼을 눈으로 못 봤다"는 사실을 숨기지 않고 "DOM 레벨에서 실제로 전환됨을 확인했다"로 정확히 기록한다.

**에피소드**: `grep -rln "@/lib/utils"`가 전부 `components/ui/*`와 데모 파일만 나와서 `lib/utils.ts`를 plan.md에 없었지만 추가로 지웠다. `app/globals.css`를 통째로 비웠다가 `bun run build`가 실패할까 걱정했는데, Tailwind 유틸리티 클래스(mx-auto, flex, gap-* 등)는 전부 shadcn 토큰이 아니라 Tailwind 자체 유틸리티라서(Task 3부터 shadcn 색상 토큰 클래스를 안 쓰도록 계속 피해왔다) `@import "tailwindcss";` 한 줄만 남겨도 문제없이 빌드+테스트 통과했다. S10 검증은 처음엔 `bun run dev` + Playwright로 실제로 보려 했으나 로그인 게이트에 막혀서, `<Theme mode="light">`와 `<Theme mode="dark">`를 각각 렌더해 `container.innerHTML`을 비교하는 방식으로 전환했다.

**증거**: `grep -rln 'from "@/lib/utils"'` → shadcn 파일만. `bun install` 후 "Removed: 7". `app/globals.css`를 `@import "tailwindcss";` 한 줄로 줄인 뒤 `bun run build` 성공 + `bun run test` 181/181. light/dark 렌더 DOM diff에서 `data-theme="light"` vs `data-theme="dark"` 확인, `providers.test.tsx`에 영구 테스트로 추가.

---
triggers: [web-design-guidelines, EmptyState headingLevel, h1 h3 skip, heading hierarchy, Astryx EmptyState h3, Banner title heading]
status: verified
scope: this-repo (@astryxdesign/core 0.7.19)
date: 2026-12-08
---

## Astryx `EmptyState`의 `title`은 기본으로 `<h3>`를 렌더한다(`Banner`의 `title`은 아님) — 호출 맥락의 실제 heading 구조를 먼저 확인해야 한다

**지시문**: `bunx astryx component <X>`의 prop 설명만 보고 "title이니까 평범한 텍스트겠지"라고 넘기지 않는다. 실제로 jsdom에 렌더해서 `<h[1-6]` 태그가 나오는지 확인한다(이번에 확인한 바: `EmptyState.title`→`<h3>`, `Banner.title`→헤딩 아님). 헤딩을 렌더하는 컴포넌트를 쓰기 전에는 `grep -rn "Heading\\b\|<h[1-6]" app components`로 그 페이지에 실제로 어떤 레벨의 헤딩이 이미 있는지 먼저 확인하고, 그 바로 아래 레벨을 명시적으로 지정한다(`headingLevel` prop). 같은 컴포넌트가 호출 맥락에 따라 다른 자리(어떤 화면에서는 h1 바로 아래, 다른 화면에서는 heading이 전혀 없는 화면 전체)에 쓰인다면, 컴포넌트 내부에 레벨을 하드코딩하지 말고 prop으로 열어 호출자가 맥락에 맞게 넘기게 한다.

**에피소드**: `web-design-guidelines` 스킬로 최종 점검하면서, 마이그레이션 전엔 `<p>`/`<span>`이던 상태 메시지(`status-message.tsx`, `map-view.tsx`)를 Astryx `EmptyState`로 바꾸면서 의도치 않게 `<h1>`(page.tsx) 바로 아래 `<h3>`가 생겨 레벨을 건너뛰는 문제가 새로 생겼다는 걸 발견했다. 마이그레이션 전엔 이 컴포넌트들이 헤딩이 아니었으니 이 문제 자체가 없었다 — "컴포넌트를 더 적합한 것으로 바꿨다"가 "구조적으로 더 나빠진 부분이 생겼다"를 가릴 수 있다는 걸 보여준다. `AccountErrorMessage`는 즐겨찾기 목록 화면(h1 아래, h2가 맞음)과 계정 조회 실패로 화면 전체가 그것만 보여줄 때(헤딩이 전혀 없음, h1이 맞음) 두 군데서 다른 레벨이 맞아서, 컴포넌트 내부 하드코딩 대신 `headingLevel` prop을 열어 호출자가 넘기게 했다.

**증거**: jsdom 렌더 덤프에서 `EmptyState`는 `<h3 class="astryx-empty-state-title...">`, `Banner`는 title 자리에 헤딩 태그 없음. `grep -n "Heading\\b\|<h[1-6]" app components`로 전체 앱에 `<h1>`(page.tsx)과 `<h2>`(settings-sheet.tsx)만 있고 그 사이 레벨이 없음을 확인. `status-message.tsx`의 4개 EmptyState와 `map-view.tsx`의 1개에 `headingLevel={2}`(또는 `AccountErrorMessage`처럼 prop으로 열어 `app/page.tsx`에서 `headingLevel={1}`) 추가 후 `bun run test` 181/181, `bun run build` 성공.

---
triggers: [code-review 발견, 라이트 모드 깜빡임, 다크모드 flash, hydration mismatch, FOUC, useState light 하드코딩, viewport themeColor]
status: verified
scope: this-repo (astryx-design-migration 최종 code-review 패스)
date: 2026-12-08
---

## execute-plan Step 4(전체 feature-branch diff code-review)는 커밋 하나짜리 diff가 아니라 base 브랜치 대비 diff로 돌려야 한다 + SSR 환경에서 "새로고침해도 모드 유지"와 "깜빡임 없이 유지"는 다른 기준이다

**지시문**: `/code-review` 스킬을 인자 없이 호출하면 **마지막 커밋 하나의 diff**만 본다(`git diff HEAD~1...HEAD`) — Task별로 매번 작은 diff만 커밋해온 이번처럼 여러 Task에 걸친 feature 전체를 훑으려면 `code-review <level> <base-branch>`로 base 브랜치(여기선 `main`)를 명시해야 한다. 그렇게 하면 Task 1~13 전체를 가로지르는 이슈(가장 초기에 만들어진 `app/providers.tsx`의 패턴 등)까지 잡힌다. 또한 SSR 클라이언트 컴포넌트에서 `useState("light")`로 시작하고 `useEffect`에서 localStorage를 읽어 갱신하는 패턴은 "새로고침해도 저장된 모드가 결국 적용된다"(S13-3이 요구하는 것, 테스트로 증명됨)는 보장하지만 "깜빡임 없이 바로 그 모드로 뜬다"는 보장하지 않는다 — 전자만 spec.md 판정 기준이라 테스트는 통과하지만, 후자(FOUC 방지)는 블로킹 `<script>` + hydration-안전한 설계가 따로 필요한, 범위가 다른 작업이다.

**에피소드**: Task 13 완료 후 `/code-review medium main`으로 전체 feature-branch diff를 돌리자 두 가지를 잡았다: (1) `filters.tsx`(Task 3)가 CLAUDE.md의 "No `<div>`" 규칙을 어기고 raw `<div className="flex ...">` 2개를 쓰고 있었다 — 나중 Task(station-list.tsx 등)는 전부 `HStack`/`VStack`을 썼는데 이 파일만 예외였다. `HStack`/`VStack`으로 교체해서 해결. (2) `app/providers.tsx`(Task 1, 이번 code-review에서 처음 지적됨)가 항상 `"light"`로 시작한 뒤 `useEffect`로 localStorage를 읽어 갱신하는 구조라, 다크 모드를 저장해둔 사용자가 새로고침하면 라이트 화면이 잠깐 보이고 다크로 바뀌는 깜빡임이 있다. 제대로 고치려면 `<html>`에 하이드레이션 전에 속성을 세팅하는 블로킹 스크립트 + Astryx 테마 CSS 변수 스코프를 맞춘 임시 CSS가 필요한데, 이건 승인된 13개 Task 어디에도 없던 범위라(그리고 잘못 건드리면 hydration mismatch 에러를 새로 만들 위험이 있어) 고치지 않고 `themeColor` 미해결 항목과 같은 자리에 사용자에게 보고만 했다.

**증거**: `/code-review medium main` 결과 2건. `filters.tsx`는 수정 후 `bun run test` 181/181·`bun run build` 성공으로 확인. `providers.tsx`의 FOUC는 코드만 확인(실제 시각적 확인은 로그인 게이트 때문에 이 세션에서 불가능 — 위 S10 학습과 같은 제약), plan.md 최종 체크포인트에 미해결 항목으로 기록.
