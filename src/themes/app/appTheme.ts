import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

// Neutral 테마를 그대로 확장만 해둔다(현재는 추가 override 없음). 버튼/토글 버튼
// 테두리 커스터마이징은 defineTheme의 components 오버라이드로 시도했지만, 그
// 결과가 astryx-theme CSS cascade layer 안에 들어가고 이 레이어가 Tailwind의
// base 레이어(모든 <button>/모든 요소의 border를 리셋함)보다 낮은 우선순위로
// 고정돼 있어 전혀 적용되지 않았다(CSS layer는 specificity보다 우선한다).
// import 순서를 먼저 선언해 레이어 우선순위를 바꾸는 표준 방법도 이 프로젝트의
// 빌드 파이프라인에서는 선언이 유지되지 않아 실패했다. 그래서 두 커스터마이징
// 전부 app/globals.css에 레이어 밖(unlayered) 직접 선택자로 옮겼다 - 레이어 밖
// 규칙은 어떤 레이어의 규칙보다도 항상 이긴다. 앞으로 이 테마에 컴포넌트 시각
// 오버라이드(배경색/테두리/radius 등, Tailwind가 리셋하는 속성)를 추가할 때도
// 같은 문제가 재현되니 globals.css의 unlayered 규칙으로 작성한다.
export const appTheme = defineTheme({
  name: "app-neutral",
  extends: neutralTheme,
});
