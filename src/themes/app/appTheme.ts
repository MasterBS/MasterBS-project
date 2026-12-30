import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

// Neutral 테마를 확장해 토글 버튼(유종 선택, 지도 공급자 선택 등)에 항상 테두리를 주고
// (사용자 요청), secondary 버튼에 표면(배경+테두리)을 줘서 버튼처럼 보이게 한다.
//
// 이 오버라이드들은 한 번 app/globals.css에 "레이어 밖(unlayered)" 직접 선택자로
// 우회 처리했었다 - Astryx의 reset.css/astryx.css가 astryx-base/astryx-theme
// 레이어를 Tailwind의 theme/base/components/utilities 레이어보다 먼저 등록해서
// (CSS 레이어 순서는 "처음 등장한 순서"로 영구 고정된다) Tailwind의 Preflight
// 리셋(모든 button의 background/radius, 모든 요소의 border를 0으로)이 specificity와
// 무관하게 이 테마의 컴포넌트 오버라이드를 전부 덮어쓰고 있었다. 근본 원인은
// app/layer-order.css(layout.tsx에서 다른 모든 import보다 먼저 로드)에서
// `@layer theme, base, components, utilities, astryx-base, astryx-theme;`로
// 레이어 순서 자체를 먼저 고정해 해결했으므로, 이제 다시 정상적인 defineTheme
// components 오버라이드로 되돌린다(uslayered 땜질보다 유지보수하기 쉽다).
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
    button: {
      "variant:secondary": {
        backgroundColor: "var(--color-background-surface)",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: "var(--color-border)",
        borderRadius: "12px",
      },
    },
  },
});
