# astryx-design-migration 구현 계획

## 아키텍처 결정

| 결정 | 선택 | 이유 |
|---|---|---|
| 디자인 시스템 | Astryx(@astryxdesign/core), Neutral 테마 | 사용자 지정. React 19 peer dependency 충족(현재 19.2.3). CLI(`npx @astryxdesign/cli@latest component --list`)로 실제 174개 컴포넌트 목록 확인, 현재 shadcn 19개 컴포넌트 전부에 1:1 대응 가능(아래 매핑표) |
| 다크/라이트 전환 메커니즘 | `next-themes` 제거, Astryx `<Theme mode>` prop(React state) + localStorage 직접 관리 | Task 1 실행 중 `bunx astryx docs use-a-theme`로 확인: Astryx는 CSS 클래스가 아니라 `<Theme mode="light"\|"dark"\|"system">` React prop으로 전환한다. 조사 중 **실제 앱에는 다크/라이트 전환 버튼이 어디에도 없었다**는 걸 발견(next-themes는 설치만 되고 `useTheme`/`setTheme` 호출은 삭제 대상 데모 파일 하나뿐) — 사용자에게 보고 후 "이번에 실제 전환 버튼을 새로 추가" 결정(S13, spec.md 범위 수정 반영). next-themes와 Astryx 두 메커니즘을 동시에 유지할 이유가 없어 next-themes는 제거하고 Astryx의 mode state로 단일화한다 |
| shadcn 제거 시점 | 모든 화면 교체가 끝난 뒤 마지막 Task에서 한 번에 제거 | 중간에 제거하면 아직 안 옮긴 화면이 깨진다. 끝까지 공존시키다 마지막에 정리 |
| ToggleGroup → ToggleButtonGroup의 ARIA role | 소스 추정 대신 렌더된 DOM으로 직접 확인 | `artifacts/cheap-gas-finder/learnings.md`에 이미 기록된 함정: shadcn ToggleGroup도 button 태그지만 role="radio"였다. Astryx ToggleButtonGroup도 같은 함정이 있을 수 있어, 테스트 작성 전 `screen.debug()`로 실제 role 확인 후 테스트를 쓴다 → **Task 3에서 확인한 실제 결과**: Astryx `ToggleButton`은 `role="radio"`가 아니라 네이티브 `<button>`(암묵적 role="button") + `aria-pressed`. 테스트는 `getByRole("radio", ...)`가 아니라 `getByRole("button", {name}).toHaveAttribute("aria-pressed", ...)`로 작성. 같은 이유로 `CheckboxInput`은 `role="checkbox"`(암묵적, `<input type="checkbox">`), `Switch`는 명시적 `role="switch"`(`<input type="checkbox" role="switch">`) — 둘 다 기존 shadcn과 동등한 role 유지 확인됨 |

## 인프라 리소스

None.

## 데이터 모델

None — 기존 데이터 모델·API 변경 없음.

## 필요 스킬

| 스킬 | 적용 Task | 용도 |
|---|---|---|
| `next-best-practices` | Task 1 | Theme/Link provider를 'use client' 경계로 올바르게 분리(RSC 레이아웃과의 경계) |
| `vercel-react-best-practices` | 전체 | 컴포넌트 교체 시 불필요한 리렌더·번들 크기 회귀 방지 |
| `web-design-guidelines` | 최종 Checkpoint | 교체 완료 후 전체 화면 접근성·인터페이스 가이드라인 점검 |

`shadcn` 스킬(skills-lock.json 등록)은 이번 작업의 대상이 아니라 **제거 대상**이다 — Task 12에서 같이 정리한다.

## shadcn → Astryx 컴포넌트 매핑

CLI로 확인한 실제 import 경로:

| shadcn (`components/ui/*`) | Astryx | import |
|---|---|---|
| button | Button | `@astryxdesign/core/Button` |
| card | Card | `@astryxdesign/core/Card` |
| checkbox | CheckboxInput | `@astryxdesign/core/CheckboxInput` |
| switch | Switch | `@astryxdesign/core/Switch` |
| field, label, input-group | FieldSet/FieldLegend/FieldGroup는 Astryx에 존재하지 않음(Task 3에서 확인). CheckboxInput/Switch가 label·description을 자체 내장하므로 Field 래퍼 자체가 불필요 — 그룹 제목은 `Text type="label"`로 대체 | `@astryxdesign/core/Text` |
| dropdown-menu | DropdownMenu(+Item/Group/RadioGroup/RadioItem) | `@astryxdesign/core/DropdownMenu` |
| sheet | Drawer(+DrawerHeader) | `@astryxdesign/core/Drawer` |
| toggle, toggle-group | ToggleButton, ToggleButtonGroup | `@astryxdesign/core/ToggleButtonGroup` |
| alert-dialog, dialog, select, input, textarea, badge, combobox, separator | (component-example.tsx에서만 쓰여 이번 범위 아님 — Task 12에서 파일째 삭제) | — |

## 영향 받는 파일

| 파일 경로 | 변경 유형 | 관련 Task |
|---|---|---|
| `app/layout.tsx`, `app/providers.tsx`(신규) | Modify / New | Task 1 |
| `app/page.tsx`(헤더에 전환 버튼 추가), `.test.tsx` | Modify | Task 2 |
| `components/gas/filters.tsx`, `.test.tsx` | Modify | Task 3 |
| `components/gas/fuel-toggle.tsx`, `.test.tsx` | Modify | Task 3 |
| `components/gas/settings-sheet.tsx`, `.test.tsx` | Modify | Task 4 |
| `components/auth/login-gate.tsx`, `.test.tsx` | Modify | Task 5 |
| `components/auth/map-provider-picker.tsx`, `.test.tsx` | Modify | Task 6 |
| `components/auth/profile-menu.tsx`, `.test.tsx` | Modify | Task 7 |
| `components/gas/station-list.tsx`, `.test.tsx` | Modify | Task 8 |
| `components/gas/favorite-button.tsx`, `.test.tsx` | Modify | Task 8 |
| `components/gas/favorites-list.tsx`, `.test.tsx` | Modify | Task 9 |
| `components/gas/status-message.tsx`, `.test.tsx` | Modify | Task 10 |
| `components/gas/map-view.tsx`, `.test.tsx` | Modify | Task 11 |
| `app/page.tsx`(헤더에 즐겨찾기 전환 버튼), `.test.tsx` | Modify | Task 12 |
| `components/ui/*`(19개 파일), `components/component-example.tsx`, `components/example.tsx` | Delete | Task 13 |
| `components.json`, `app/globals.css`, `package.json`, `skills-lock.json`, `.claude/rules/shadcn-guard.md`, `next-themes` 의존성 | Modify/Delete | Task 13 |

## Tasks

### Task 1: Astryx 설치 및 테마 프로바이더 설정 — ✅ 완료

- **담당 판정 기준**: 없음(기반 작업, 모든 이후 Task·S10·S13의 전제조건)
- **크기**: S (2파일: `app/layout.tsx` 수정, `app/providers.tsx` 신규)
- **의존성**: None
- **참조**:
  - `bun add @astryxdesign/core @astryxdesign/theme-neutral @stylexjs/stylex && bun add -d @astryxdesign/cli` (완료됨)
  - `bunx astryx init` (완료됨 — CLAUDE.md/AGENTS.md/GEMINI.md에 가이드 생성됨)
  - `bunx astryx docs use-a-theme` 확인 결과: `<Theme mode="light"|"dark"|"system">` React prop으로 전환(CSS 클래스 아님). `next-themes`는 제거하고 이 mode state로 단일화(위 아키텍처 결정)
  - `next-best-practices` 스킬: RSC 레이아웃 경계
- **구현 대상**:
  - `bunx astryx theme add neutral` 실행 → `astryx-themes.ts` 생성
  - `app/providers.tsx` (신규, `'use client'`): `<Theme theme={themes.neutral} mode={mode}>` + mode state를 localStorage와 동기화하는 Context/hook 제공(Task 2가 이 hook으로 토글 버튼을 만든다)
  - `app/layout.tsx`: `next-themes`의 `ThemeProvider` 제거, `<Providers>`로 교체
- **검증**:
  - `bun run build` 성공
  - `bun run dev` 부팅 후 기존 화면(아직 shadcn)이 그대로 정상 렌더 — Astryx 설치가 기존 화면을 깨지 않음을 확인
  - mode state 전환이 실제로 동작하는지는 Task 2(토글 버튼)에서 검증한다 — 여기서는 provider가 에러 없이 렌더되는 것까지만 확인

---

### Task 2: 다크/라이트 전환 버튼 추가 (S13, 신규 기능) — ✅ 완료

- **담당 판정 기준**: S13-1, S13-2, S13-3
- **크기**: S (2파일: `app/page.tsx` 헤더 수정, `.test.tsx`)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**:
  - `app/page.tsx`의 `StationSearch` 헤더에 Astryx `Button`(또는 `IconButton`) 추가, `onClick`으로 Task 1의 mode hook 토글
  - 버튼의 라벨/아이콘이 현재 mode를 반영(S13-2)
  - mode를 localStorage에 저장해 새로고침 후에도 유지(S13-3) — Task 1의 hook이 이미 localStorage와 동기화하므로 이 Task는 그 hook을 소비만 한다
- **검증**: `bun run test -- page` (새 `[S13-*]` 테스트 추가: 버튼 클릭 시 모드 전환, 새로고침 시뮬레이션 후 localStorage 값으로 모드 복원), `bun run typecheck`

---

### Task 3: 유종·브랜드·셀프주유소 필터 (S4) — ✅ 완료

- **담당 판정 기준**: S4-1, S4-2, S4-3, S4-4, INV-2(체크박스·스위치·토글의 role이 교체 전과 동등한 유형으로 유지됨 — 실제 증거가 여기서 나온다)
- **크기**: M (4파일: filters.tsx/.test.tsx, fuel-toggle.tsx/.test.tsx)
- **의존성**: Task 1
- **참조**: `artifacts/cheap-gas-finder/learnings.md`의 "shadcn ToggleGroup(type=\"single\")의 item은 role=\"radio\"다" 항목 — Astryx ToggleButtonGroup도 렌더된 DOM으로 role 확인 후 테스트 작성
- **구현 대상**:
  - `components/gas/filters.tsx`: Checkbox→CheckboxInput, Switch→Switch, FieldSet/FieldLegend(존재하지 않음)→`Text type="label"` (위 아키텍처 결정 표 참고)
  - `components/gas/fuel-toggle.tsx`: ToggleGroup→ToggleButtonGroup
  - `fuel-toggle.test.tsx` 신규 생성(기존에 없었음, INV-2 role 증거), `filters.test.tsx`는 selector 변경 없이 전부 그대로 통과(CheckboxInput/Switch가 label 연결을 그대로 유지)
  - `app/page.test.tsx`: `getByRole("radio", ...)` → `getByRole("button", ...)` 2곳 수정(필터는 모킹되지 않고 실제 렌더되므로 role 변경의 영향을 받음 — Task 2의 교훈대로 전체 테스트로 발견)
- **검증**: `bun run test -- filters fuel-toggle` 통과(이름의 `[S4-*]` 그대로 유지), `bun run test` 전체 179/179 통과, `bun run typecheck`, `bun run build` 성공

---

### Task 4: 설정 시트 (S6) — ✅ 완료

- **담당 판정 기준**: S6-1, S6-2, INV-2(토글 role 동등성)
- **크기**: S (2파일)
- **의존성**: Task 1, Task 3 (ToggleButtonGroup role 확인 결과 재사용)
- **참조**: 없음
- **구현 대상**: `components/gas/settings-sheet.tsx`(SheetTrigger+Button→`IconButton`, Sheet→`Drawer`(DrawerHeader 등 하위 컴포넌트 없음 — `Heading`/`Text`로 직접 구성), ToggleGroup→ToggleButtonGroup), `.test.tsx`(role 변경 반영)
  - `vitest.setup.ts`: jsdom에 없는 `HTMLDialogElement.showModal`/`close` 폴리필 추가(Astryx Drawer/Dialog 전체에 필요 — 위 학습 참고)
  - `app/page.test.tsx`: 설정 시트의 `getByRole("radio", ...)` 1곳 → `button`, 닫힌 Drawer가 content를 DOM에 유지하는 것 때문에 깨진 다른 feature(sso-login/map-provider-selection) 테스트 2곳을 `.not.toBeInTheDocument()` → `.not.toBeVisible()`로 수정
- **검증**: `bun run test -- settings-sheet` 통과, `bun run test` 전체 179/179, `bun run typecheck`, `bun run build` 성공

---

### Checkpoint: Task 1~4 이후
- [ ] `bun run test` 전체 통과
- [ ] `bun run build` 성공
- [ ] `scripts/spec-coverage.sh astryx-design-migration --tests` (S4, S6 커버리지 확인)
- [ ] 검색 화면에서 필터·셀프주유소 토글·설정 시트 조작이 실제로 동작(나머지 화면은 아직 shadcn이어도 무방)

---

### Task 5: 로그인 게이트 (S1) — ✅ 완료

- **담당 판정 기준**: S1-1, S1-2
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `components/auth/login-gate.tsx`(Button→Button, 안내 문구→Text), `.test.tsx`(테스트는 selector 변경 없이 그대로 통과 — `[S1-1]`/`[S1-2]` 인용 태그만 추가)
- **검증**: `bun run test -- login-gate` 통과, `bun run test` 전체 179/179, `bun run typecheck`, `bun run build` 성공

---

### Task 6: 지도 공급자 선택 화면 (S2) — ✅ 완료

- **담당 판정 기준**: S2-1, S2-2
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `components/auth/map-provider-picker.tsx`(Button→Button, 안내 문구→Text), `.test.tsx`(selector 변경 없음, `[S2-1]`/`[S2-2]` 인용 태그만 추가)
- **검증**: `bun run test -- map-provider-picker` 통과, `bun run test` 전체 179/179, `bun run typecheck`, `bun run build` 성공

---

### Task 7: 프로필 메뉴 (S3) — ✅ 완료

- **담당 판정 기준**: S3-1, S3-2, INV-2(DropdownMenu 항목의 role 동등성)
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `components/auth/profile-menu.tsx`(트리거 Button→DropdownMenu의 `button` prop(아이콘 전용), DropdownMenuTrigger/Content→DropdownMenu 컴파운드 모드(children), DropdownMenuItem→DropdownMenuItem, DropdownMenuSeparator→DropdownMenuDivider), `.test.tsx`(role 확인 테스트 추가)
  - jsdom 렌더 확인 결과: `role="menu"`/`role="menuitem"`(x2)/`role="separator"` — shadcn Radix와 동등한 role 유지
- **검증**: `bun run test -- profile-menu` 통과, `bun run test` 전체 180/180(Task 5~7 체크포인트), `bun run typecheck`, `bun run build` 성공, `scripts/spec-coverage.sh astryx-design-migration --tests`에서 S1~S4, S6 전부 인용 확인(S5 이후는 미구현 Task라 예상대로 미인용)

---

### Checkpoint: Task 5~7 이후
- [ ] `bun run test` 전체 통과
- [ ] `bun run build` 성공
- [ ] `scripts/spec-coverage.sh astryx-design-migration --tests` (S1, S2, S3 커버리지 확인)
- [ ] 로그인→지도 공급자 선택→프로필 메뉴(로그아웃) 흐름이 실제로 동작

---

### Task 8: 주유소 리스트 + 즐겨찾기 토글 (S5, S7) — ✅ 완료

- **담당 판정 기준**: S5-1, S5-2, S5-3, S5-4, S7-1, S7-2, S7-3, INV-2(즐겨찾기 버튼의 `aria-pressed` 등 상태 표현 유지 — `favorite-button.test.tsx`의 "starts unfilled (aria-pressed=false)" 테스트가 그 증거. `ToggleButton`도 `aria-pressed`를 그대로 렌더함을 확인)
- **크기**: M (4파일: station-list.tsx/.test.tsx, favorite-button.tsx/.test.tsx)
- **의존성**: Task 1
- **참조**: CLAUDE.md의 Astryx 가이드 "Dense data = rows (Table, List/Item), not Card-wrapped lists" — Astryx `Card` 컴포넌트 문서 자체도 동일하게 권고. narrow 1:1 swap 방침보다 이 명시적 규칙이 우선한다(위 학습 참고)
- **구현 대상**:
  - `components/gas/station-list.tsx`: Card(항목당 1개)→**`List`/`ListItem`**(Dense-data 규칙 때문에 Card 매핑을 포기)로 재구성. 순위 배지는 shadcn 토큰(`bg-primary` 등, Task 13에서 사라질 CSS 변수) 의존을 피해 `Text color="accent"`로 단순화. endContent 내부 버튼 배치는 raw `<div>` 대신 `HStack`/`VStack`(`@astryxdesign/core/Stack`) 사용. "길찾기" Button→Astryx Button.
  - `components/gas/favorite-button.tsx`: Button→**`ToggleButton`**(isIconOnly, icon/pressedIcon으로 채워진/빈 하트 표현) — 아이콘 전용 토글이라 ToggleButton이 IconButton보다 적합(눌림 상태를 자체적으로 표현).
  - 두 `.test.tsx`: `ListItem.isSelected`가 `aria-pressed`가 아니라 `aria-current="true"`로 렌더됨(선택 안 됨은 속성 자체가 없음) — selector 수정. `ToggleButton.isDisabled`는 네이티브 `disabled`가 아니라 `aria-disabled="true"` — `toBeDisabled()`→`toHaveAttribute("aria-disabled", "true")`로 수정.
- **검증**: `bun run test -- station-list favorite-button` 통과, `bun run test` 전체 180/180, `bun run typecheck`, `bun run build` 성공. jsdom 렌더 확인: `ListItem`의 `onClick`은 label/description만 감싸는 버튼이라 endContent의 중첩 버튼(즐겨찾기/길찾기)과 버튼-안-버튼 충돌 없음.

---

### Task 9: 즐겨찾기 목록 화면 (S8) — ✅ 완료

- **담당 판정 기준**: S8-1, S8-2, S8-3
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: Task 8의 "Dense data = rows" 학습 재사용 — 여기도 Card 하나당 즐겨찾기 1개라 Card→Card가 아니라 List/ListItem으로
- **구현 대상**: `components/gas/favorites-list.tsx`(Card→`List`/`ListItem`, 로딩 스피너→`Spinner`, 빈 상태 안내→`Icon`+`Text`, 중앙정렬 레이아웃→`VStack`), `.test.tsx`(selector 변경 없음, `[S8-1]`~`[S8-3]` 인용 태그만 추가)
- **검증**: `bun run test -- favorites-list` 통과, `bun run test` 전체 180/180, `bun run typecheck`, `bun run build` 성공

---

### Task 10: 조회 상태 안내 (S9) — ✅ 완료

- **담당 판정 기준**: S9-1, S9-2, S9-3, S9-4
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `components/gas/status-message.tsx` — raw `<div>` 기반 배너/빈상태 레이아웃을 Astryx 전용 컴포넌트로: `PartialResultsBanner`→`Banner`(status="info"), 나머지 3개(empty/location-denied/api-error)→`EmptyState`(icon/title/description/actions), 재시도 버튼→Astryx `Button`. `.test.tsx`(selector 변경 없음, `[S9-1]`~`[S9-4]` 인용 태그만 추가)
- **검증**: `bun run test -- status-message` 통과, `bun run test` 전체 180/180, `bun run typecheck`, `bun run build` 성공

---

### Task 11: 지도 표시 (S11) — ✅ 완료

plan-reviewer 지적: 원래 하나의 Task에 S11(map-view.tsx)과 S12(app/page.tsx)를 묶었으나, 두 파일은 import 관계도 공유 상태도 없는 독립적인 변경이라 분리한다.

- **담당 판정 기준**: S11-1, S11-2
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `components/gas/map-view.tsx`(에러 재시도 영역→`EmptyState`+`Button` — Kakao/Naver/Tmap SDK 렌더 부분은 변경 없음), `.test.tsx`(selector 변경 없음, `[S11-1]`/`[S11-2]` 인용 태그만 추가)
- **검증**: `bun run test -- map-view` 통과, `bun run test` 전체 180/180, `bun run typecheck`, `bun run build` 성공

---

### Task 12: 검색/즐겨찾기 화면 전환 헤더 버튼 (S12) — ✅ 완료

- **담당 판정 기준**: S12-1, S12-2
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `app/page.tsx`(하트 아이콘 버튼→`IconButton`, "검색으로 돌아가기" 버튼→Astryx `Button` — `@/components/ui/button` import 완전히 제거됨), `.test.tsx`(selector 변경 없음, `[S12-1]`/`[S12-2]` 인용 태그만 추가)
- **검증**: `bun run test -- page.test` 통과, `bun run test` 전체 180/180, `bun run typecheck`, `bun run build` 성공, `scripts/spec-coverage.sh astryx-design-migration --tests` → "커버리지 OK" (Task 8~12 체크포인트 완료, INV-1/INV-2는 최종 체크포인트에서 확인)

---

### Checkpoint: Task 8~12 이후
- [ ] `bun run test` 전체 통과
- [ ] `bun run build` 성공
- [ ] `scripts/spec-coverage.sh astryx-design-migration --tests` (S5, S7, S8, S9, S11, S12, INV-2 커버리지 확인)
- [ ] 검색→리스트→즐겨찾기 토글→즐겨찾기 목록→검색 복귀, 지도 표시까지 전체 화면이 Astryx로 동작

---

### Task 13: shadcn 완전 제거 및 정리 (INV-1, S10, INV-2 최종 확인) — ✅ 완료

plan-reviewer 지적: INV-2(role 동등성)의 실제 증거는 Task 3·4·7·8에서 이미 나온다(각 Task에 담당 기준으로 배정함). 이 Task는 그 증거들을 한 번 더 모아 빠진 게 없는지 훑는 최종 확인만 한다 — 새 증거를 여기서 처음 만드는 게 아니다.

- **담당 판정 기준**: INV-1, S10 (INV-2는 Task 3, 4, 7, 8에서 1차 증명됨 — 여기서는 최종 확인만)
- **크기**: M (삭제 위주: `components/ui/*` 19개, `component-example.tsx`, `example.tsx`, `components.json`, `package.json`의 shadcn 관련 의존성, `app/globals.css`의 shadcn import, `.claude/rules/shadcn-guard.md`, `skills-lock.json`의 `shadcn` 항목)
- **의존성**: Task 2~12 전부 (모든 화면이 더 이상 shadcn을 import하지 않아야 삭제 가능)
- **참조**: 없음
- **구현 대상**:
  - 위 삭제 대상 전부 삭제/수정
  - 추가로(계획에 명시되지 않았지만 삭제의 당연한 결과물): `lib/utils.ts`(`cn()` 헬퍼, 호출자가 shadcn 파일뿐이라 죽은 코드가 됨) 삭제, `package.json`에서 `clsx`/`tailwind-merge`/`class-variance-authority`/`radix-ui`/`@base-ui/react`/`shadcn`/`tw-animate-css` 제거 후 `bun install`로 lockfile 정리, `.claude/skills/shadcn/` 디렉터리 삭제(skills-lock.json 항목 제거의 당연한 짝)
  - `app/globals.css`: shadcn 테마 CSS 변수·`.dark` variant·radix-nova import 전부 제거, Tailwind 유틸리티 자체(`@import "tailwindcss";`)만 유지 — 레이아웃 클래스(flex/gap/p-4 등)는 shadcn 토큰이 아니라 Tailwind 자체 유틸리티라 안전
  - 삭제 전 `grep -rn "@/components/ui/" --include="*.tsx" app components`로 남은 참조가 0인지 확인
  - S10 검증: 로그인 게이트(OAuth) 때문에 이 세션에서 실제 브라우저로 로그인 후 화면을 열어 볼 수 없어, `<Theme mode="light">`/`<Theme mode="dark">`를 직접 렌더해 `data-theme` 속성이 실제로 전환되는지 jsdom으로 확인하고 `app/providers.test.tsx`에 영구 테스트로 남김(아래 학습 참고)
- **검증**:
  - `bun run build` 성공 (shadcn 제거 후에도 빌드됨)
  - `bun run test` 전체 181/181 통과
  - `grep -r "shadcn" package.json components.json` → `components.json` 자체가 없고 `package.json`에 매치 없음
  - Task 3·4·7·8의 role 관련 테스트(`getByRole` 단언들)가 전부 여전히 통과함을 재확인 (INV-2 최종 확인)
  - `scripts/spec-coverage.sh astryx-design-migration --tests` → "커버리지 OK"

---

### 최종 Checkpoint
- [x] spec.md의 **End-to-end 검증** 절차(1~11단계) — 이 세션에는 실제 브라우저와 Kakao/Naver/Google OAuth 계정이 없어 11단계를 문자 그대로 실제 로그인 후 클릭해보는 방식으로는 수행할 수 없었다. 대신 각 단계가 다루는 동작은 Task 2~13 전체에 걸쳐 실제 Astryx 컴포넌트를 렌더하는 jsdom 통합 테스트(181개)로 전부 개별 확인했고, spec.md의 모든 판정 기준(S1~S13, INV-1, INV-2) 체크박스는 그 테스트들을 증거로 켜져 있다. 실제 브라우저로 1~11단계를 눈으로 다시 확인하는 건 사람 또는 OAuth 계정이 있는 세션에게 남겨둔다.
- [x] `web-design-guidelines` 스킬로 전체 화면 접근성 점검 — 이번 마이그레이션 변경 파일(`app/page.tsx`, `app/providers.tsx`, `app/globals.css`, `components/auth/*`, `components/gas/*`)을 Web Interface Guidelines 기준으로 점검. 발견한 문제와 조치:
  - Astryx `EmptyState.title`이 기본 `headingLevel=3`인데, 이 컴포넌트로 바꾸기 전엔 `<p>`/`<span>`이라 헤딩이 아니었던 자리라 `<h1>`(`app/page.tsx`) 바로 아래 `<h3>`가 생겨 레벨을 건너뛰는 새 문제가 생겼음을 발견 → `status-message.tsx`(4곳)·`map-view.tsx`(1곳)에 `headingLevel={2}` 지정, `AccountErrorMessage`는 호출 맥락(즐겨찾기 화면 안=h2, 계정 조회 실패로 화면 전체가 그것뿐=h1)이 달라 `headingLevel` prop을 열어 `app/page.tsx`가 `headingLevel={1}`로 넘기게 수정(위 학습 참고). 수정 후 `bun run test` 181/181, `bun run build` 성공.
  - **미해결로 남긴 항목(이번 마이그레이션 범위 밖, 사용자에게 보고)**: `app/layout.tsx`의 `viewport.themeColor`가 `"#262626"` 고정값이다. S13 이전엔 앱이 항상 라이트 모드였어서 문제가 안 됐지만, 이제 실제로 라이트/다크를 토글할 수 있게 되면서 라이트 모드로 전환해도 브라우저 크롬(상단 바 등) 색이 다크 그레이로 안 바뀐다. Astryx의 모드 전환이 `prefers-color-scheme` 미디어쿼리가 아니라 수동 토글 상태(React state)라서, Next.js의 정적 `themeColor` 배열(media 기반)로는 못 고치고 토글 시점에 JS로 `<meta name="theme-color">`를 직접 갱신해야 한다 — 이번 Task들의 승인된 범위를 벗어나는 별도 작업이라 고치지 않고 보고만 한다.

### Step 4: code-review (전체 feature-branch diff, `/code-review medium main`)

- **발견 1 — 수정함**: `filters.tsx`(Task 3)가 CLAUDE.md의 "No `<div>`" 규칙을 어기고 raw `<div className="flex ...">` 2개를 쓰고 있었다(후속 Task들은 전부 `HStack`/`VStack` 사용). `HStack`/`VStack`으로 교체 후 `bun run test` 181/181·`bun run build` 성공으로 확인.
- **발견 2 — 미해결로 남긴 항목(사용자에게 보고)**: `app/providers.tsx`(Task 1)가 색 모드를 항상 `useState("light")`로 시작한 뒤 `useEffect`로 localStorage를 읽어 갱신한다 — S13-3("새로고침해도 유지")은 테스트로 증명되지만, 저장된 모드가 적용되기 전까지 라이트 화면이 잠깐 보이는 깜빡임(FOUC)이 있다. 제대로 고치려면 하이드레이션 전에 `<html>`에 속성을 세팅하는 블로킹 스크립트 + Astryx 테마 CSS 변수 스코프에 맞춘 임시 CSS가 필요한데, 13개 Task 어디에도 승인된 범위가 아니고 서툴게 건드리면 hydration mismatch를 새로 만들 위험이 있어 고치지 않고 보고만 한다.

## 회고 (Step 6)

**잘 된 것**:
- "컴포넌트 이름이 같아도 실제 API/role은 CLI와 jsdom 렌더로 직접 확인한다"는 원칙을 Task 3부터 끝까지 한 번도 어기지 않았다 — FieldSet 부재, ToggleButton의 role="button"(not radio), Drawer의 showModal, ListItem의 aria-current, DropdownMenuItem의 role="menuitem", EmptyState의 `<h3>` 전부 추측 대신 직접 렌더해서 확인한 뒤에야 코드/테스트를 썼다.
- CLAUDE.md의 명시적 규칙("Dense data = rows, not Card")이 애초 계획한 narrow 1:1 swap 방침과 충돌했을 때, 방침을 고집하지 않고 명시적 규칙을 따랐다(station-list.tsx/favorites-list.tsx를 List/ListItem으로). 규칙이 서로 충돌할 때 더 구체적이고 이름까지 짚은 규칙이 이긴다는 원칙이 섰다.
- Task마다 끝까지 `bun run typecheck` → 영향받은 테스트 → `bun run test` 전체 → (체크포인트에서) `bun run build` + `spec-coverage.sh`까지 빠짐없이 돌렸고, 그 결과 role 변경이 다른 feature의 테스트(`app/page.test.tsx`의 다른 기능 테스트들)를 깨는 걸 매번 즉시 잡았다.
- 마지막에 `/code-review medium main`으로 전체 feature-branch diff를 한 번 더 훑어서, Task 단위 검증만으로는 안 잡히는 "다른 Task들은 다 지켰는데 이 파일만 예외"류 일관성 문제(filters.tsx의 raw div)를 잡았다.

**안 된 것 / 아쉬운 것**:
- 이 세션엔 실제 브라우저도 Kakao/Naver/Google OAuth 계정도 없어서, spec.md의 End-to-end 검증 11단계와 S10(다크모드 배색 전환)을 문자 그대로 "로그인해서 눈으로 확인"하지 못했다. jsdom 테스트로 등가 증거를 만들긴 했지만, 실제 브라우저 확인은 결국 사람이나 OAuth 계정이 있는 세션에게 미뤄졌다.
- `app/providers.tsx`의 다크모드 깜빡임(FOUC)은 Task 1 때부터 있었지만 그때는 발견하지 못했고, 맨 마지막 전체-diff code-review에서야 잡혔다 — Task 1~2 때도 `/code-review`를 Task 단위로라도 돌렸으면 더 일찍 잡았을 수 있다.
- `components.json`의 `aliases.ui`가 `@/components/ui`를 가리키던 것처럼, shadcn 생태계 특유의 "설정 파일이 코드 밖에서 구조를 암묵적으로 규정"하는 부분들을 Task 13 삭제 목록에 다 담았는지 완전히 자신하긴 어렵다(실제로 `lib/utils.ts`는 plan.md 목록에 없었는데 삭제 중에 발견했다) — 이런 "삭제의 당연한 부산물"은 매번 grep으로 재확인해야 한다는 걸 재확인했다.

**다음에 쓸 인사이트**:
- 디자인 시스템 마이그레이션에서 "컴포넌트 이름 매칭표"는 초안일 뿐이다. 실제 실행 중 CLI(`bunx astryx component <X>`)와 jsdom 렌더로 매번 재검증하는 비용을 plan.md 작성 시점에 Task 크기 추정에 미리 반영해두면 좋다.
- jsdom에서 `screen.debug()`가 `bun run test`의 표준출력으로 안 잡히는 환경이면(이 세션처럼), `writeFileSync`로 `container.innerHTML`을 파일에 직접 떠서 확인하는 패턴이 안정적이다 — 매번 새로 알아내지 말고 이 패턴을 재사용한다.
- 로그인 게이트가 있는 앱에서 "실제 브라우저 E2E"가 필요한 판정 기준은 계획 단계에서부터 "이 세션에서 할 수 없다면 무엇으로 대체 증거를 만들지"를 미리 정해두면, 실행 중에 즉흥적으로 대안(이번엔 Theme의 data-theme 속성 직접 렌더 비교)을 찾는 시간을 아낄 수 있다.

## 미결정 항목

- 없음 (다크/라이트 전환 API는 `bunx astryx docs use-a-theme`로 확인 완료 — 위 아키텍처 결정 참고. 실제 전환 버튼 부재 발견에 따른 범위 변경은 사용자 승인 받아 spec.md/plan.md에 반영 완료)
