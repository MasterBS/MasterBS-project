import type { BrandKey, FuelType } from "@/types/station";

export const OPINET_AROUND_ALL_URL = "https://www.opinet.co.kr/api/aroundAll.do";

// 실호출로 확정된 prodcd (서울 중구권 반경 3km/10km 대조).
// B027·D047·K015는 2026-07-23, B034(고급휘발유)·C004(등유)는 2026-11-28에 확인했다.
export const FUEL_PRODCD_MAP: Record<FuelType, string> = {
  gasoline: "B027",
  diesel: "D047",
  lpg: "K015",
  premiumGasoline: "B034",
  kerosene: "C004",
};

// 유효한 유종 목록의 단일 원본. 요청 검증이 이 목록을 쓰므로, 유종을 추가하면
// /api/stations와 /api/user-settings가 함께 받아들인다.
export const FUEL_TYPES = Object.keys(FUEL_PRODCD_MAP) as FuelType[];

export function isFuelType(value: unknown): value is FuelType {
  return typeof value === "string" && (FUEL_TYPES as string[]).includes(value);
}

export const KNOWN_BRAND_CODES = ["SKE", "GSC", "HDO", "SOL"] as const;

export const BRAND_LABEL_MAP: Record<BrandKey, string> = {
  SKE: "SK에너지",
  GSC: "GS칼텍스",
  HDO: "HD현대오일뱅크",
  SOL: "S-OIL",
  ETC: "자가상표/기타",
};

export const BRAND_KEYS: BrandKey[] = [...KNOWN_BRAND_CODES, "ETC"];

export const RADIUS_STEPS_M = [3000, 5000, 10000] as const;

export const MIN_RESULT_COUNT = 5;
