"use client";

import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import { MAP_PROVIDER_LABELS } from "@/config/map-provider";
import type { MapProvider } from "@/types/map-provider";

const PROVIDER_OPTIONS: MapProvider[] = ["kakao", "naver", "tmap"];

export function MapProviderPicker({ onSelect }: { onSelect: (provider: MapProvider) => void }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center gap-4 p-4">
      <div>
        <Text type="label" weight="bold" display="block">
          지도 provider를 선택하세요
        </Text>
        <Text type="supporting" color="secondary" display="block">
          처음 한 번만 선택하면 계정에 저장돼요
        </Text>
      </div>
      <div className="flex flex-col gap-2">
        {PROVIDER_OPTIONS.map((option) => (
          <Button
            key={option}
            label={MAP_PROVIDER_LABELS[option]}
            variant="secondary"
            width="100%"
            onClick={() => onSelect(option)}
          />
        ))}
      </div>
    </main>
  );
}
