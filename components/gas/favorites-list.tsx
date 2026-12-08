"use client";

import { useCallback, useEffect, useState } from "react";
import { HeartIcon } from "lucide-react";
import { Icon } from "@astryxdesign/core/Icon";
import { List, ListItem } from "@astryxdesign/core/List";
import { Spinner } from "@astryxdesign/core/Spinner";
import { VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { AccountErrorMessage } from "@/components/gas/status-message";
import type { Favorite } from "@/types/favorite";

type FavoritesListState =
  | { status: "loading" | "error"; favorites: Favorite[] }
  | { status: "loaded"; favorites: Favorite[] };

function formatPrice(price: number): string {
  return `${price.toLocaleString("ko-KR")}원`;
}

export function FavoritesList() {
  const [state, setState] = useState<FavoritesListState>({ status: "loading", favorites: [] });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => (s.status === "error" ? { status: "loading", favorites: [] } : s));

    fetch("/api/favorites")
      .then((res) => {
        if (!res.ok) throw new Error(`favorites 조회 실패: ${res.status}`);
        return res.json() as Promise<Favorite[]>;
      })
      .then((favorites) => {
        if (cancelled) return;
        setState({ status: "loaded", favorites });
      })
      .catch(() => {
        if (cancelled) return;
        setState({ status: "error", favorites: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const retry = useCallback(() => setRetryCount((c) => c + 1), []);

  if (state.status === "loading") {
    return (
      <VStack gap={3} hAlign="center" padding={10}>
        <Spinner size="lg" />
      </VStack>
    );
  }

  if (state.status === "error") {
    return <AccountErrorMessage onRetry={retry} />;
  }

  if (state.favorites.length === 0) {
    return (
      <VStack gap={2} hAlign="center" padding={8}>
        <Icon icon={HeartIcon} color="secondary" size="lg" />
        <Text type="supporting" color="secondary">
          즐겨찾은 주유소가 없어요
        </Text>
      </VStack>
    );
  }

  return (
    <List hasDividers>
      {state.favorites.map((favorite) => (
        <ListItem
          key={favorite.id}
          itemKey={favorite.id}
          label={favorite.name}
          description={`${favorite.brandLabel} · ${formatPrice(favorite.price)}`}
        />
      ))}
    </List>
  );
}
