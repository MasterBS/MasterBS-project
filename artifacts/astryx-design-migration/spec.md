## 개요

현재 shadcn/ui 기반으로 구현된 모든 화면의 시각적 렌더링을 Meta의 오픈소스 디자인 시스템 Astryx(Neutral 테마)로 교체한다. 기존 사용자 플로우와 동작(로그인, 즐겨찾기, 필터링, 지도 공급자 선택 등)은 전부 그대로 유지된다 — 이번 변경은 "보이는 방식"만 바꾸고 "할 수 있는 것"은 바꾸지 않는다. 단, 다크/라이트 전환은 예외다: 조사 결과 실제 앱에는 전환 버튼이 없었다(`next-themes` 설치는 돼 있었지만 호출하는 곳이 없었다). 이번 기회에 실제로 누를 수 있는 전환 버튼을 새로 추가한다 — 이 한 가지만 "보이는 방식"이 아니라 "할 수 있는 것"이 늘어나는 예외다.

## 범위

### 포함
- shadcn 컴포넌트를 쓰는 모든 화면/영역: 로그인 게이트, 지도 공급자 선택(최초 로그인 + 설정 변경), 프로필 메뉴, 유종·브랜드·셀프주유소 필터, 주유소 리스트, 설정 시트, 즐겨찾기 토글, 즐겨찾기 목록, 조회 상태 안내(로딩/에러/결과부족), 지도 표시(로드 실패 재시도), 검색/즐겨찾기 화면 전환 버튼
- 다크/라이트 전환 버튼 신규 추가 (S13) — 기존에 없던 기능이지만, 이번 작업에서 함께 켠다

### 제외
- `components/component-example.tsx`: 실제 화면 어디에서도 쓰이지 않는 shadcn 데모/템플릿 파일이라 마이그레이션 대상이 아니다. 삭제한다.
- 다크/라이트 전환 버튼 외의 새 화면·새 기능 추가는 이번 범위에 없다 — 나머지는 1:1 교체만 한다.

## 시나리오

### S1. 로그인 화면
- **Given**: 로그인하지 않은 상태로 앱에 처음 진입함
- **When**: 로그인 게이트 화면이 표시된다
- **Then**
  - [x] S1-1 Kakao/Naver/Google 3개 로그인 버튼만 보인다 (Apple 없음) — `components/auth/login-gate.test.tsx`
  - [x] S1-2 버튼을 클릭하면 해당 공급자로 로그인이 시작된다 — `components/auth/login-gate.test.tsx`

### S2. 최초 로그인 후 지도 공급자 선택
- **Given**: 처음 로그인에 성공한 상태
- **When**: 지도 공급자 선택 화면이 표시된다
- **Then**
  - [x] S2-1 카카오맵/네이버지도/티맵 3개 선택지가 보인다 — `components/auth/map-provider-picker.test.tsx`
  - [x] S2-2 하나를 클릭하면 그 공급자가 선택된 것으로 처리된다 — `components/auth/map-provider-picker.test.tsx`

### S3. 프로필 메뉴
- **Given**: 로그인된 상태
- **When**: 프로필 메뉴를 연다
- **Then**
  - [x] S3-1 "즐겨찾기 목록" 항목을 클릭하면 즐겨찾기 화면으로 이동한다 — `components/auth/profile-menu.test.tsx`
  - [x] S3-2 "로그아웃" 항목을 클릭하면 로그아웃되고 로그인 화면으로 돌아간다 — `components/auth/profile-menu.test.tsx`

### S4. 유종·브랜드·셀프주유소 필터
- **Given**: 검색 결과가 표시된 상태
- **When**: 필터를 조작한다
- **Then**
  - [x] S4-1 브랜드 체크를 해제하면 그 브랜드가 빠진 상태로 결과가 갱신된다 — `app/page.test.tsx`, `components/gas/filters.test.tsx`
  - [x] S4-2 해제한 브랜드를 다시 체크하면 결과에 다시 포함된다 — `components/gas/filters.test.tsx`
  - [x] S4-3 셀프주유소 스위치를 켜면 셀프주유소만 보이도록 결과가 갱신된다 — `app/page.test.tsx`, `components/gas/filters.test.tsx`
  - [x] S4-4 셀프주유소 스위치 아래에는 항상 추정치 안내 문구가 보인다(켜져 있을 때도 꺼져 있을 때도) — `components/gas/filters.test.tsx`

### S5. 주유소 리스트
- **Given**: 검색 결과가 1개 이상 있는 상태
- **When**: 리스트가 표시된다
- **Then**
  - [x] S5-1 최대 5개 항목이 순위·이름·브랜드·거리·가격과 함께 표시된다 — `components/gas/station-list.test.tsx`
  - [x] S5-2 항목을 클릭하면 그 주유소가 선택된 것으로 표시된다 — `components/gas/station-list.test.tsx`
  - [x] S5-3 각 항목에는 즐겨찾기(하트) 버튼이 함께 보인다 — `components/gas/station-list.test.tsx`
  - [x] S5-4 "길찾기" 버튼을 클릭하면 선택된 지도 공급자의 길찾기 페이지가 새 탭으로 열리고, 그 클릭만으로는 항목이 선택되지 않는다 — `components/gas/station-list.test.tsx`

### S6. 설정 시트 (지도 공급자 재선택)
- **Given**: 검색 화면이 표시된 상태
- **When**: 설정 진입점을 클릭한다
- **Then**
  - [x] S6-1 현재 선택된 공급자가 표시된 채로 카카오맵/네이버지도/티맵 3개 선택지가 담긴 시트가 열린다 — `components/gas/settings-sheet.test.tsx`
  - [x] S6-2 다른 공급자를 선택하면 그 공급자로 바뀌고 시트가 닫힌다 — `components/gas/settings-sheet.test.tsx`

### S7. 즐겨찾기 토글
- **Given**: 주유소 리스트가 표시된 상태, 특정 항목의 즐겨찾기가 꺼져 있음
- **When**: 그 항목의 하트 버튼을 클릭한다
- **Then**
  - [x] S7-1 하트가 채워지고 즐겨찾기 상태로 바뀐다 — `components/gas/favorite-button.test.tsx`
  - [x] S7-2 다시 클릭하면 하트가 비워지고 즐겨찾기가 해제된다 — `components/gas/favorite-button.test.tsx`
  - [x] S7-3 저장 요청이 실패하면 변경 전 상태(채워짐/비워짐)로 되돌아간다 — `components/gas/favorite-button.test.tsx`

### S8. 즐겨찾기 목록
- **Given**: 즐겨찾기한 주유소가 있는 상태
- **When**: 즐겨찾기 목록 화면을 연다
- **Then**
  - [x] S8-1 즐겨찾기한 주유소만 표시된다 — `components/gas/favorites-list.test.tsx`
  - [x] S8-2 즐겨찾기가 하나도 없으면 빈 상태 안내 문구가 표시된다 — `components/gas/favorites-list.test.tsx`
  - [x] S8-3 목록 조회가 실패하면 재시도 버튼과 함께 에러 안내가 표시되고, 누르면 다시 조회한다 — `components/gas/favorites-list.test.tsx`

### S9. 조회 상태 안내
- **Given**: 검색이 진행 중이거나 실패한 상태
- **When**: 각 상태에 해당하는 화면이 표시된다
- **Then**
  - [x] S9-1 결과가 1~4개면 "10km 내 N곳만 찾았어요"(제안 기본값)가 표시된다 — `components/gas/status-message.test.tsx`
  - [x] S9-2 결과가 0개면 "10km 내에 조건에 맞는 주유소가 없어요"(제안 기본값)가 표시된다 — `components/gas/status-message.test.tsx`
  - [x] S9-3 위치 권한이 거부되면 안내 문구와 "다시 시도" 버튼이 표시되고, 누르면 재시도된다 — `components/gas/status-message.test.tsx`
  - [x] S9-4 API 조회가 실패하면 안내 문구와 "다시 시도" 버튼이 표시되고, 누르면 재조회된다 — `components/gas/status-message.test.tsx`

### S10. 다크/라이트 모드 전환
- **Given**: 위 S1~S9의 화면 중 하나가 표시된 상태, S13의 전환 버튼이 보이는 상태
- **When**: 그 버튼으로 다크 모드와 라이트 모드를 전환한다
- **Then**
  - [x] S10 전환 즉시 모든 화면의 배색이 바뀌고, 그 외 기능(S1~S9의 모든 동작)은 전환 전과 동일하게 작동한다 — `app/providers.test.tsx`(`data-theme` 속성이 light↔dark로 실제 전환됨을 렌더 확인), `app/page.test.tsx`(S13, 모드와 무관하게 모든 화면 기능이 동일하게 동작 — 다른 컴포넌트는 mode를 읽지 않음)

### S11. 지도 표시 및 로드 실패 재시도
- **Given**: 검색 화면이 표시된 상태(위치 확보됨)
- **When**: 지도가 로드되거나, 로드에 실패한다
- **Then**
  - [x] S11-1 선택된 지도 공급자의 지도가 현재 위치와 주유소 핀과 함께 표시된다 — `components/gas/map-view.test.tsx`
  - [x] S11-2 지도 로드가 실패하면 "지도를 불러오지 못했어요. 다시 시도해주세요"(제안 기본값) 안내와 "다시 시도" 버튼이 표시되고, 누르면 다시 시도한다 — `components/gas/map-view.test.tsx`

### S12. 검색 화면 ↔ 즐겨찾기 목록 전환 (헤더 하트 아이콘)
- **Given**: 검색 화면이 표시된 상태
- **When**: 헤더의 하트 아이콘 버튼을 클릭한다 / 즐겨찾기 화면에서 "검색으로 돌아가기"를 클릭한다
- **Then**
  - [x] S12-1 하트 아이콘 버튼을 클릭하면 즐겨찾기 목록 화면으로 전환된다 — `app/page.test.tsx`
  - [x] S12-2 "검색으로 돌아가기"를 클릭하면 검색 화면으로 돌아간다 — `app/page.test.tsx`

### S13. 다크/라이트 전환 버튼 (신규)
- **Given**: 로그인된 화면(헤더가 보이는 상태)
- **When**: 헤더의 다크/라이트 전환 버튼을 클릭한다
- **Then**
  - [x] S13-1 버튼이 항상 헤더에 보인다 — `app/page.test.tsx`
  - [x] S13-2 클릭하면 라이트↔다크가 전환되고, 버튼 자체의 표시(아이콘 또는 라벨)도 현재 모드를 반영해 바뀐다 — `app/page.test.tsx`
  - [x] S13-3 전환한 모드는 새로고침해도 유지된다 — `app/providers.test.tsx`

## 불변 규칙

- [x] INV-1 S1~S9, S11, S12에서 기존에 보장되던 사용자 동작·결과는 이번 교체로 하나도 없어지거나 달라지지 않는다 (S13은 신규 기능이라 이 불변 규칙의 대상이 아니다) — Task 2~12 전체에서 각 컴포넌트 교체 전/후로 기존 `.test.tsx`의 동작 단언(callback 호출, 텍스트, 상태 전이)을 그대로 유지한 채 통과시켰고(selector만 role 동등성 변경에 맞춰 수정, 동작 단언 자체는 안 바꿈), `bun run test` 전체 181/181, `bun run build` 성공으로 최종 확인
- [x] INV-2 체크박스·스위치·라디오·버튼 등 모든 폼 컨트롤은 스크린리더가 교체 전과 동일한 유형의 컨트롤로 인식할 수 있는 상태를 유지한다 (예: 체크 가능한 항목은 체크됨/안 됨 상태를 읽을 수 있어야 한다) — Task 3(`CheckboxInput`→role="checkbox", `Switch`→role="switch", `ToggleButton`→button+aria-pressed), Task 4(Drawer 내부 ToggleButtonGroup 동일), Task 7(`DropdownMenuItem`→role="menuitem", `DropdownMenuDivider`→role="separator"), Task 8(`ListItem.isSelected`→aria-current, `ToggleButton`→aria-pressed)에서 jsdom 렌더로 직접 확인한 role이 모두 shadcn과 동등한 유형으로 유지됨

## End-to-end 검증

1. 로그인하지 않은 상태로 접속해 로그인 화면을 확인한다 (S1)
2. Kakao/Naver/Google 중 하나로 로그인하고, 최초 로그인이면 지도 공급자를 선택한다 (S2)
3. 검색 화면에서 유종·브랜드·셀프주유소 필터를 차례로 조작하고 리스트가 갱신되는지 확인한다 (S4, S5)
4. 리스트 항목의 즐겨찾기를 켜고 끄고, 프로필 메뉴에서 즐겨찾기 목록을 열어 반영됐는지 확인한다 (S7, S8)
5. "길찾기" 버튼과 설정 시트에서 공급자를 바꿔본다 (S5-4, S6)
6. 지도가 현재 위치·주유소 핀과 함께 표시되는지 확인한다 (S11-1)
7. 헤더의 하트 아이콘 버튼으로 즐겨찾기 화면에 들어갔다가 "검색으로 돌아가기"로 복귀한다 (S12)
8. 위치 권한을 거부하거나 네트워크를 끊어 에러 상태 문구를 확인한다 (S9, S11-2)
9. 헤더의 전환 버튼을 클릭해 다크 모드로 바꾸고, 새로고침해도 유지되는지 확인한다 (S13)
10. 1~8을 다크 모드와 라이트 모드 양쪽에서 반복한다 (S10)
11. 프로필 메뉴에서 로그아웃한다 (S3)

## 의존성

- Astryx(@astryxdesign/core, Neutral 테마)가 React 19 환경에서 설치·동작해야 한다 (현재 React 19.2.3 — 충족)

## 미결정 항목

- 없음
