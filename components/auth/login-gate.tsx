"use client";

import { FuelIcon } from "lucide-react";
import { signIn } from "next-auth/react";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { LoginErrorAlert } from "./login-error-alert";

// Apple은 이번 plan 범위에서 제외됨(artifacts/sso-login/plan.md 아키텍처 결정 참고).
// spec.md는 4개 provider가 최종 범위이므로, Apple을 다루는 후속 plan 전까지 S10을 체크하지 않는다.
const PROVIDERS: { id: "kakao" | "naver" | "google"; label: string }[] = [
  { id: "kakao", label: "카카오로 로그인" },
  { id: "naver", label: "네이버로 로그인" },
  { id: "google", label: "구글로 로그인" },
];

export function LoginGate() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center gap-8 px-4 pt-[22vh] pb-8">
      <div className="flex flex-col items-center gap-4 text-center">
        <Icon icon={FuelIcon} color="accent" size="lg" />
        <div>
          <Text type="label" weight="bold" display="block">
            내 주변 저가 주유소 TOP5
          </Text>
          <Text type="supporting" color="secondary" display="block">
            로그인해야 이용할 수 있어요
          </Text>
        </div>
      </div>
      <LoginErrorAlert />
      <div className="flex w-full flex-col gap-2">
        {PROVIDERS.map((provider) => (
          <Button
            key={provider.id}
            label={provider.label}
            variant="secondary"
            width="100%"
            onClick={() => signIn(provider.id)}
          />
        ))}
      </div>
    </main>
  );
}
