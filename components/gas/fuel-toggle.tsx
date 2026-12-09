"use client";

import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import type { FuelType } from "@/types/station";

const FUEL_OPTIONS: { value: FuelType; label: string }[] = [
  { value: "gasoline", label: "휘발유" },
  { value: "premiumGasoline", label: "고급휘발유" },
  { value: "diesel", label: "경유" },
  { value: "kerosene", label: "등유" },
  { value: "lpg", label: "LPG" },
];

export function FuelToggle({
  value,
  onChange,
}: {
  value: FuelType;
  onChange: (fuel: FuelType) => void;
}) {
  return (
    <ToggleButtonGroup
      label="유종 선택"
      type="single"
      value={value}
      onChange={(next) => {
        if (typeof next === "string") onChange(next as FuelType);
      }}
    >
      {FUEL_OPTIONS.map((option) => (
        <ToggleButton key={option.value} value={option.value} label={option.label} />
      ))}
    </ToggleButtonGroup>
  );
}
