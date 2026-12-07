## Workflow

### 코어 경로 (Spec-Driven Development)

| Phase | Skill | 산출물 |
|---|---|---|
| Specify | `/write-spec` | `artifacts/<feature>/spec.md` |
| Plan | `/draft-plan` | `artifacts/<feature>/plan.md` |
| Build | `/execute-plan` | 코드 + 커밋, `artifacts/<feature>/learnings.md` |
| Compound | `/compound` | learnings.md 정리 (병합·폐기·확정) |

한 세션에 끝나고 diff를 한 문장으로 설명할 수 있는 작업은 코어 경로 대신 내장 plan 모드로 진행한다.

phase 산출물이 확정되면 다음 phase는 새 세션(`/clear`)에서 시작한다. 필요한 상태는 artifacts가 전부 들고 있다.

`artifacts/*/learnings.md`는 feature 간 메모리 레이어다. 항목마다 `triggers` 검색 키워드를 달고, `/draft-plan`(Step 2)과 `/execute-plan`(Step 1, 에러 발생 시)이 grep으로 검색해 걸린 항목만 소비한다. `status: verified`는 지시문을 따르고, `hypothesis`는 참고만 한다.

### 옵션 모듈 (조건이 맞을 때만 켠다)

| 모듈 | 켜는 조건 | 산출물 |
|---|---|---|
| `/idea-refine` | 아이디어가 막연하거나 방향을 정해야 할 때 | `artifacts/<feature>/idea.md` |
| `/sketch-wireframe` | 레이아웃 구조가 바뀌는 UI feature | `artifacts/<feature>/wireframe.html` |
| `plan-reviewer` 에이전트 | Task 5개 이상, wireframe 존재, 또는 되돌리기 비싼 도메인 | plan 독립 검토 |

### 판정 기준 체계

- spec.md의 판정 기준이 유일한 원본이다. plan과 테스트는 ID(`S1`, `S1-1`, `INV-1`)로 참조하고, 기준 문장을 복사하지 않는다.
- 테스트 이름에 담당 ID를 `[S1-1]` 형식으로 인용한다.
- 커버리지 검사: `scripts/spec-coverage.sh <feature> [--tests] [--wireframe]`
- spec의 판정 기준 체크박스는 실행 증거(테스트 통과, End-to-end 확인)로만 켠다.

## Skills 관리

- `skills-lock.json`에 등록된 외부 스킬은 파일을 절대 직접 수정하지 않는다. 동작 조정이 필요하면 스킬 바깥에서 한다: `.claude/rules/`, hooks, `settings.json`(permissions).

## Development Workflow

- 패키지 매니저: `bun`

### 커밋 규칙
- Conventional 규칙을 따르고, feature 단위로 커밋한다.

## Testing

### 원칙
**판정 기준을 정의한다. 검증될 때까지 반복한다.**

- 모든 변경에는 측정 가능한 판정 기준(구체적인 입력, 관찰 가능한 결과)이 필요하다
- 각 기준은 이를 증명하는 테스트를 가지고, 테스트 이름은 기준 ID를 인용한다
- 판정 기준이 실제로 증명되는 가장 낮은 경계를 선택한다. mock이 기준을 가린다면 거기서 mock하지 않는다.

### Stack & 파일 배치

| 도구 | 용도 | 위치 |
|---|---|---|
| Vitest (jsdom, `@testing-library/react`) | 단위·통합·판정 기준 | `<file>.test.tsx` colocated |
| Playwright | E2E | `e2e/*.spec.ts` |

### Commands

| 명령 | 범위 |
|---|---|
| `bun run typecheck` | tsc 타입 검사 (Task 단위 검증용, 풀빌드는 체크포인트에서만) |
| `bun run test` | Vitest |
| `bun run test:watch` | Vitest watch |
| `bun run test:e2e` | Playwright |

## Architecture

순환 의존 방지를 위해 역방향 의존을 금지한다. 의존성이 적은 것부터 구현한다.

| 순서 | 디렉토리 | 허용 의존성 |
|---|---|---|
| 1 | `types/` | 없음 |
| 2 | `config/` | types |
| 3 | `lib/` | types, config |
| 4 | `services/` | types, config, lib |
| 5 | `hooks/` | types, config, lib, services |
| 6 | `components/` | types, config, lib, hooks |
| 7 | `app/` | 모두 |

<!-- ASTRYX:START -->
Astryx v0.7.19 · 174 components
CLI: run every command as `bunx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
