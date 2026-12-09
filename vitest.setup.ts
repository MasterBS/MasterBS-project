import "@testing-library/jest-dom/vitest";

// jsdom은 <dialog>의 showModal/close를 구현하지 않는다. Astryx Drawer/Dialog가
// 내부적으로 네이티브 dialog를 쓰므로(showModal() 호출), 테스트 환경에서 최소한의
// 동작(open 속성 토글 + open/close 이벤트 발행)을 흉내내는 폴리필이 필요하다.
if (typeof HTMLDialogElement !== "undefined") {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute("open", "");
      this.dispatchEvent(new Event("open"));
    };
  }
  if (!HTMLDialogElement.prototype.show) {
    HTMLDialogElement.prototype.show = function () {
      this.setAttribute("open", "");
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  }
}
