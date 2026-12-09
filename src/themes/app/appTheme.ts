import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

// Neutral 테마를 확장해 토글 버튼(유종 선택, 지도 공급자 선택 등)에 항상 테두리를 준다
// (사용자 요청). 눌린 상태의 강조 테두리는 defineTheme의 `isPressed` state 키가
// 실제 렌더된 data-is-pressed="true"/"false" 값과 매칭되지 않는 생성 결과를 내서
// (theme build가 [data-is-pressed="isPressed"]를 만듦 - 실제 값과 다름),
// app/globals.css에 data-attribute를 직접 겨냥한 수동 CSS로 대신 처리한다
// (astryx docs styling-advanced가 명시한 raw escape hatch).
export const appTheme = defineTheme({
  name: "app-neutral",
  extends: neutralTheme,
  components: {
    "toggle-button": {
      base: {
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: "var(--color-border)",
      },
    },
  },
});
