"use client";

import { useState } from "react";
import { SettingsIcon } from "lucide-react";
import { Drawer } from "@astryxdesign/core/Drawer";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text } from "@astryxdesign/core/Text";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { MAP_PROVIDER_LABELS } from "@/config/map-provider";
import type { MapProvider } from "@/types/map-provider";

const PROVIDER_OPTIONS: MapProvider[] = ["kakao", "naver", "tmap"];

export function SettingsSheet({
  provider,
  onProviderChange,
}: {
  provider: MapProvider;
  onProviderChange: (provider: MapProvider) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <IconButton
        label="설정"
        icon={<Icon icon={SettingsIcon} />}
        variant="secondary"
        onClick={() => setOpen(true)}
      />
      <Drawer isOpen={open} onOpenChange={setOpen} label="설정">
        <Heading level={2}>설정</Heading>
        <Text type="supporting" color="secondary">
          지도 provider를 선택하세요
        </Text>
        <ToggleButtonGroup
          label="지도 provider 선택"
          type="single"
          value={provider}
          onChange={(next) => {
            if (typeof next !== "string") return;
            onProviderChange(next as MapProvider);
            setOpen(false);
          }}
        >
          {PROVIDER_OPTIONS.map((option) => (
            <ToggleButton key={option} value={option} label={MAP_PROVIDER_LABELS[option]} />
          ))}
        </ToggleButtonGroup>
      </Drawer>
    </>
  );
}
