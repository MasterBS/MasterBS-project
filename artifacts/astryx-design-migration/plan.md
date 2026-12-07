# astryx-design-migration 구현 계획

## 아키텍처 결정

| 결정 | 선택 | 이유 |
|---|---|---|
| 디자인 시스템 | Astryx(@astryxdesign/core), Neutral 테마 | 사용자 지정. React 19 peer dependency 충족(현재 19.2.3). CLI(`npx @astryxdesign/cli@latest component --list`)로 실제 174개 컴포넌트 목록 확인, 현재 shadcn 19개 컴포넌트 전부에 1:1 대응 가능(아래 매핑표) |
| 다크/라이트 전환 메커니즘 | 기존 `next-themes`의 `dark` 클래스를 유지하고, Astryx의 `data-astryx-theme`/다크 변형 전환을 그 클래스에 연동 | Astryx 공식 문서에 토글 메커니즘이 명시돼 있지 않아(조사 결과 `data-astryx-theme` 속성만 확인됨), Task 1에서 설치 후 `astryx docs theme` 또는 테마 패키지 소스로 정확한 전환 API를 직접 확인하고 연동한다 — 기존 사용자 설정(next-themes) 그대로 유지가 목표이므로 전환 트리거 자체는 새로 안 만든다 |
| shadcn 제거 시점 | 모든 화면 교체가 끝난 뒤 마지막 Task에서 한 번에 제거 | 중간에 제거하면 아직 안 옮긴 화면이 깨진다. 끝까지 공존시키다 마지막에 정리 |
| ToggleGroup → ToggleButtonGroup의 ARIA role | 소스 추정 대신 렌더된 DOM으로 직접 확인 | `artifacts/cheap-gas-finder/learnings.md`에 이미 기록된 함정: shadcn ToggleGroup도 button 태그지만 role="radio"였다. Astryx ToggleButtonGroup도 같은 함정이 있을 수 있어, 테스트 작성 전 `screen.debug()`로 실제 role 확인 후 테스트를 쓴다 |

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
| field, label, input-group | FieldSet, FieldLegend, FieldGroup, Field, FieldLabel, FieldDescription, InputGroup, InputGroupText (filters.tsx가 실제로 쓰는 하위 컴포넌트 전부. CLI 문서로 각 역할 재확인) | `@astryxdesign/core/Field`, `@astryxdesign/core/InputGroup` |
| dropdown-menu | DropdownMenu(+Item/Group/RadioGroup/RadioItem) | `@astryxdesign/core/DropdownMenu` |
| sheet | Drawer(+DrawerHeader) | `@astryxdesign/core/Drawer` |
| toggle, toggle-group | ToggleButton, ToggleButtonGroup | `@astryxdesign/core/ToggleButtonGroup` |
| alert-dialog, dialog, select, input, textarea, badge, combobox, separator | (component-example.tsx에서만 쓰여 이번 범위 아님 — Task 12에서 파일째 삭제) | — |

## 영향 받는 파일

| 파일 경로 | 변경 유형 | 관련 Task |
|---|---|---|
| `app/layout.tsx`, `app/providers.tsx`(신규) | Modify / New | Task 1 |
| `components/gas/filters.tsx`, `.test.tsx` | Modify | Task 2 |
| `components/gas/fuel-toggle.tsx`, `.test.tsx` | Modify | Task 2 |
| `components/gas/settings-sheet.tsx`, `.test.tsx` | Modify | Task 3 |
| `components/auth/login-gate.tsx`, `.test.tsx` | Modify | Task 4 |
| `components/auth/map-provider-picker.tsx`, `.test.tsx` | Modify | Task 5 |
| `components/auth/profile-menu.tsx`, `.test.tsx` | Modify | Task 6 |
| `components/gas/station-list.tsx`, `.test.tsx` | Modify | Task 7 |
| `components/gas/favorite-button.tsx`, `.test.tsx` | Modify | Task 7 |
| `components/gas/favorites-list.tsx`, `.test.tsx` | Modify | Task 8 |
| `components/gas/status-message.tsx`, `.test.tsx` | Modify | Task 9 |
| `components/gas/map-view.tsx`, `.test.tsx` | Modify | Task 10 |
| `app/page.tsx`, `.test.tsx` | Modify | Task 11 |
| `components/ui/*`(19개 파일), `components/component-example.tsx`, `components/example.tsx` | Delete | Task 12 |
| `components.json`, `app/globals.css`, `package.json`, `skills-lock.json`, `.claude/rules/shadcn-guard.md` | Modify/Delete | Task 12 |

## Tasks

### Task 1: Astryx 설치 및 테마 프로바이더 설정 (다크/라이트 유지)

- **담당 판정 기준**: 없음(기반 작업, 모든 이후 Task·S10의 전제조건)
- **크기**: S (2파일: `app/layout.tsx` 수정, `app/providers.tsx` 신규)
- **의존성**: None
- **참조**:
  - `npm install @astryxdesign/core @astryxdesign/theme-neutral @stylexjs/stylex && npm install -D @astryxdesign/cli`
  - `npx @astryxdesign/cli@latest init` (AGENTS.md/CLAUDE.md 가이드 자동 생성 — 생성되면 내용 확인 후 유지)
  - `npx @astryxdesign/cli@latest docs theme` — 다크/라이트 전환 정확한 API 확인(아키텍처 결정 참고)
  - `next-best-practices` 스킬: RSC 레이아웃 경계
- **구현 대상**:
  - `app/providers.tsx` (신규, `'use client'`): `<Theme theme={neutralTheme}>` + 기존 next-themes `dark` 클래스와 Astryx 다크 변형 연동
  - `app/layout.tsx`: `<Providers>`로 children 감싸기
- **검증**:
  - `bun run build` 성공
  - `bun run dev` 부팅 후 기존 화면(아직 shadcn)이 그대로 정상 렌더 — Astryx 설치가 기존 화면을 깨지 않음을 확인
  - 다크/라이트 토글 시 Astryx 테마 속성이 next-themes의 `dark` 클래스와 함께 바뀌는지 간단한 테스트 컴포넌트로 확인 (임시 스모크, 커밋에는 제거)

---

### Task 2: 유종·브랜드·셀프주유소 필터 (S4)

- **담당 판정 기준**: S4-1, S4-2, S4-3, S4-4, INV-2(체크박스·스위치·토글의 role이 교체 전과 동등한 유형으로 유지됨 — 실제 증거가 여기서 나온다)
- **크기**: M (4파일: filters.tsx/.test.tsx, fuel-toggle.tsx/.test.tsx)
- **의존성**: Task 1
- **참조**: `artifacts/cheap-gas-finder/learnings.md`의 "shadcn ToggleGroup(type=\"single\")의 item은 role=\"radio\"다" 항목 — Astryx ToggleButtonGroup도 렌더된 DOM으로 role 확인 후 테스트 작성
- **구현 대상**:
  - `components/gas/filters.tsx`: Checkbox→CheckboxInput, Field 관련→Astryx Field, Switch→Switch
  - `components/gas/fuel-toggle.tsx`: ToggleGroup→ToggleButtonGroup
  - 두 `.test.tsx`: role 변경에 맞춰 selector 수정(동작 자체는 동일하게 유지)
- **검증**: `bun run test -- filters fuel-toggle` 기존 테스트 전부 통과(이름의 `[S4-*]` 그대로 유지), `bun run typecheck`

---

### Task 3: 설정 시트 (S6)

- **담당 판정 기준**: S6-1, S6-2, INV-2(토글 role 동등성)
- **크기**: S (2파일)
- **의존성**: Task 1, Task 2 (ToggleButtonGroup role 확인 결과 재사용)
- **참조**: 없음
- **구현 대상**: `components/gas/settings-sheet.tsx`(SheetTrigger의 Button→Button, Sheet→Drawer, ToggleGroup→ToggleButtonGroup), `.test.tsx`
- **검증**: `bun run test -- settings-sheet`, `bun run typecheck`

---

### Checkpoint: Task 1~3 이후
- [ ] `bun run test` 전체 통과
- [ ] `bun run build` 성공
- [ ] `scripts/spec-coverage.sh astryx-design-migration --tests` (S4, S6 커버리지 확인)
- [ ] 검색 화면에서 필터·셀프주유소 토글·설정 시트 조작이 실제로 동작(나머지 화면은 아직 shadcn이어도 무방)

---

### Task 4: 로그인 게이트 (S1)

- **담당 판정 기준**: S1-1, S1-2
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `components/auth/login-gate.tsx`(Button→Button), `.test.tsx`
- **검증**: `bun run test -- login-gate`, `bun run typecheck`

---

### Task 5: 지도 공급자 선택 화면 (S2)

- **담당 판정 기준**: S2-1, S2-2
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `components/auth/map-provider-picker.tsx`(Button→Button), `.test.tsx`
- **검증**: `bun run test -- map-provider-picker`, `bun run typecheck`

---

### Task 6: 프로필 메뉴 (S3)

- **담당 판정 기준**: S3-1, S3-2, INV-2(DropdownMenu 항목의 role 동등성)
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `components/auth/profile-menu.tsx`(Button→Button, DropdownMenu→DropdownMenu), `.test.tsx`
- **검증**: `bun run test -- profile-menu`, `bun run typecheck`

---

### Checkpoint: Task 4~6 이후
- [ ] `bun run test` 전체 통과
- [ ] `bun run build` 성공
- [ ] `scripts/spec-coverage.sh astryx-design-migration --tests` (S1, S2, S3 커버리지 확인)
- [ ] 로그인→지도 공급자 선택→프로필 메뉴(로그아웃) 흐름이 실제로 동작

---

### Task 7: 주유소 리스트 + 즐겨찾기 토글 (S5, S7)

- **담당 판정 기준**: S5-1, S5-2, S5-3, S5-4, S7-1, S7-2, S7-3, INV-2(즐겨찾기 버튼의 `aria-pressed` 등 상태 표현 유지 — 기존 favorite-button.test.tsx의 "starts unfilled (aria-pressed=false)" 테스트가 그 증거)
- **크기**: M (4파일: station-list.tsx/.test.tsx, favorite-button.tsx/.test.tsx)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**:
  - `components/gas/station-list.tsx`(Button→Button, Card→Card)
  - `components/gas/favorite-button.tsx`(Button→Button 또는 IconButton — 하트 아이콘 전용이면 IconButton이 더 적합, 구현 시 확인)
  - 두 `.test.tsx`
- **검증**: `bun run test -- station-list favorite-button`, `bun run typecheck`

---

### Task 8: 즐겨찾기 목록 화면 (S8)

- **담당 판정 기준**: S8-1, S8-2, S8-3
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `components/gas/favorites-list.tsx`(Card→Card), `.test.tsx`
- **검증**: `bun run test -- favorites-list`, `bun run typecheck`

---

### Task 9: 조회 상태 안내 (S9)

- **담당 판정 기준**: S9-1, S9-2, S9-3, S9-4
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `components/gas/status-message.tsx`(Button→Button), `.test.tsx`
- **검증**: `bun run test -- status-message`, `bun run typecheck`

---

### Task 10: 지도 표시 (S11)

plan-reviewer 지적: 원래 하나의 Task에 S11(map-view.tsx)과 S12(app/page.tsx)를 묶었으나, 두 파일은 import 관계도 공유 상태도 없는 독립적인 변경이라 분리한다.

- **담당 판정 기준**: S11-1, S11-2
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `components/gas/map-view.tsx`(에러 재시도 Button→Button — Kakao/Naver/Tmap SDK 렌더 부분은 변경 없음), `.test.tsx`
- **검증**: `bun run test -- map-view`, `bun run typecheck`

---

### Task 11: 검색/즐겨찾기 화면 전환 헤더 버튼 (S12)

- **담당 판정 기준**: S12-1, S12-2
- **크기**: S (2파일)
- **의존성**: Task 1
- **참조**: 없음
- **구현 대상**: `app/page.tsx`(헤더의 하트 아이콘 버튼, "검색으로 돌아가기" 버튼→Button), `.test.tsx`
- **검증**: `bun run test -- page`, `bun run typecheck`

---

### Checkpoint: Task 7~11 이후
- [ ] `bun run test` 전체 통과
- [ ] `bun run build` 성공
- [ ] `scripts/spec-coverage.sh astryx-design-migration --tests` (S5, S7, S8, S9, S11, S12, INV-2 커버리지 확인)
- [ ] 검색→리스트→즐겨찾기 토글→즐겨찾기 목록→검색 복귀, 지도 표시까지 전체 화면이 Astryx로 동작

---

### Task 12: shadcn 완전 제거 및 정리 (INV-1, S10, INV-2 최종 확인)

plan-reviewer 지적: INV-2(role 동등성)의 실제 증거는 Task 2·3·6·7에서 이미 나온다(각 Task에 담당 기준으로 배정함). 이 Task는 그 증거들을 한 번 더 모아 빠진 게 없는지 훑는 최종 확인만 한다 — 새 증거를 여기서 처음 만드는 게 아니다.

- **담당 판정 기준**: INV-1, S10 (INV-2는 Task 2, 3, 6, 7에서 1차 증명됨 — 여기서는 최종 확인만)
- **크기**: M (삭제 위주: `components/ui/*` 19개, `component-example.tsx`, `example.tsx`, `components.json`, `package.json`의 shadcn 관련 의존성, `app/globals.css`의 shadcn import, `.claude/rules/shadcn-guard.md`, `skills-lock.json`의 `shadcn` 항목)
- **의존성**: Task 2~11 전부 (모든 화면이 더 이상 shadcn을 import하지 않아야 삭제 가능)
- **참조**: 없음
- **구현 대상**:
  - 위 삭제 대상 전부 삭제/수정
  - 삭제 전 `grep -rn "@/components/ui/" --include="*.tsx" app components`로 남은 참조가 0인지 확인
- **검증**:
  - `bun run build` 성공 (shadcn 제거 후에도 빌드됨)
  - `bun run test` 전체 통과
  - 다크 모드와 라이트 모드 각각에서 모든 화면을 열어 배색이 바뀌고 기능은 동일함을 확인 (S10, Browser MCP 또는 수동)
  - `grep -r "shadcn" package.json components.json` 결과 없음
  - Task 2·3·6·7의 role 관련 테스트(`getByRole` 단언들)가 전부 여전히 통과하는지 재확인 (INV-2 최종 확인)

---

### 최종 Checkpoint
- [ ] spec.md의 **End-to-end 검증** 절차(1~10단계)를 실행하고, 통과한 판정 기준의 체크박스를 spec.md에서 켠다
- [ ] `web-design-guidelines` 스킬로 전체 화면 접근성 점검

## 미결정 항목

- Astryx의 정확한 다크/라이트 전환 API(클래스명 또는 속성)는 Task 1에서 설치 후 직접 확인한다 — 지금은 조사로 확정 못 함(위 아키텍처 결정에 근거 명시)
