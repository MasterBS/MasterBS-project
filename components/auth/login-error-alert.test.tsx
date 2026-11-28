import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { LoginErrorAlert } from "./login-error-alert";

const MESSAGE = "로그인하지 못했어요. 다시 시도해 주세요";

function visit(url: string) {
  window.history.replaceState(null, "", url);
}

describe("LoginErrorAlert [sso-login S3-1]", () => {
  beforeEach(() => visit("/"));
  afterEach(() => visit("/"));

  it.each(["AccessDenied", "OAuthCallbackError", "Configuration"])(
    "[sso-login S3-1][S3-1] shows the same message for error=%s without exposing the code",
    async (code) => {
      visit(`/?error=${code}`);
      const { container } = render(<LoginErrorAlert />);

      expect(await screen.findByText(MESSAGE)).toBeInTheDocument();
      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(container.textContent).not.toContain(code);
    },
  );

  it("[sso-login S3-1][S3-1] removes only the error param from the URL, keeping other params and the hash", async () => {
    visit("/?error=OAuthCallbackError&keep=1#top");
    render(<LoginErrorAlert />);

    await screen.findByText(MESSAGE);
    expect(window.location.search).toBe("?keep=1");
    expect(window.location.hash).toBe("#top");
  });

  it("renders nothing when there is no error param", () => {
    render(<LoginErrorAlert />);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
