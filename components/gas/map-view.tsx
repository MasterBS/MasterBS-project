"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { KakaoMapView } from "./kakao-map-view";
import { NaverMapView } from "./naver-map-view";
import { TmapMapView } from "./tmap-map-view";
import type { MapProvider } from "@/types/map-provider";
import type { Station } from "@/types/station";

export type MapViewProps = {
  provider: MapProvider;
  kakaoAppKey: string;
  naverClientId: string;
  tmapAppKey: string;
  currentLocation: { lat: number; lng: number };
  stations: Station[];
  selectedId?: string | null;
};

export function MapView({
  provider,
  kakaoAppKey,
  naverClientId,
  tmapAppKey,
  currentLocation,
  stations,
  selectedId,
}: MapViewProps) {
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const isFirstProviderRender = useRef(true);

  useEffect(() => {
    if (isFirstProviderRender.current) {
      isFirstProviderRender.current = false;
      return;
    }
    setHasError(false);
  }, [provider]);

  const handleError = () => setHasError(true);
  const handleRetry = () => {
    setHasError(false);
    setRetryCount((count) => count + 1);
  };

  if (hasError) {
    return (
      <EmptyState
        headingLevel={2}
        title="지도를 불러오지 못했어요. 다시 시도해주세요"
        actions={<Button label="다시 시도" variant="secondary" size="sm" onClick={handleRetry} />}
      />
    );
  }

  if (provider === "naver") {
    return (
      <NaverMapView
        key={retryCount}
        clientId={naverClientId}
        currentLocation={currentLocation}
        stations={stations}
        selectedId={selectedId}
        onError={handleError}
      />
    );
  }

  if (provider === "tmap") {
    return (
      <TmapMapView
        key={retryCount}
        appKey={tmapAppKey}
        currentLocation={currentLocation}
        stations={stations}
        selectedId={selectedId}
        onError={handleError}
      />
    );
  }

  return (
    <KakaoMapView
      key={retryCount}
      appKey={kakaoAppKey}
      currentLocation={currentLocation}
      stations={stations}
      selectedId={selectedId}
      onError={handleError}
    />
  );
}
