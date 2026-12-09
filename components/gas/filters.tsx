"use client";

import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { BRAND_KEYS, BRAND_LABEL_MAP } from "@/config/opinet";
import type { BrandKey } from "@/types/station";

export type FiltersProps = {
  brands: BrandKey[];
  onBrandsChange: (brands: BrandKey[]) => void;
  selfOnly: boolean;
  onSelfOnlyChange: (selfOnly: boolean) => void;
};

export function Filters({ brands, onBrandsChange, selfOnly, onSelfOnlyChange }: FiltersProps) {
  function toggleBrand(brand: BrandKey, checked: boolean) {
    if (checked) {
      onBrandsChange([...brands, brand]);
    } else {
      onBrandsChange(brands.filter((b) => b !== brand));
    }
  }

  return (
    <VStack gap={3}>
      <Text type="label" weight="semibold">
        필터
      </Text>
      <HStack gap={3} wrap="wrap">
        {BRAND_KEYS.map((brand) => (
          <CheckboxInput
            key={brand}
            label={BRAND_LABEL_MAP[brand]}
            value={brands.includes(brand)}
            onChange={(checked) => toggleBrand(brand, checked)}
          />
        ))}
      </HStack>
      <Switch
        label="셀프주유소만 보기"
        value={selfOnly}
        onChange={(checked) => onSelfOnlyChange(checked)}
      />
      <Text type="supporting" color="secondary">
        이름 기준 추정치이며 정확하지 않을 수 있어요
      </Text>
    </VStack>
  );
}
