"use client";

import { useEffect, useState } from "react";
import { TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

// next-auth는 로그인 취소·실패 시 "/"로 `?error=<코드>`를 붙여 돌려보낸다(lib/auth.ts의 pages).
// 원인과 무관하게 같은 문구를 보여주고, 새로고침에서 다시 뜨지 않도록 URL에서 error만 지운다.
export function LoginErrorAlert() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("error")) return;
    url.searchParams.delete("error");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL은 클라이언트에서만 읽을 수 있어 마운트 후 반영한다
    setFailed(true);
  }, []);

  if (!failed) return null;

  return (
    <Alert variant="destructive">
      <TriangleAlertIcon aria-hidden="true" />
      <AlertDescription>로그인하지 못했어요. 다시 시도해 주세요</AlertDescription>
    </Alert>
  );
}
