"use client";

import { useEffect } from "react";
import { HeartIcon } from "lucide-react";
import { Icon } from "@astryxdesign/core/Icon";
import { List, ListItem } from "@astryxdesign/core/List";
import { Spinner } from "@astryxdesign/core/Spinner";
import { VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { AccountErrorMessage } from "@/components/gas/status-message";
import { useFavorites } from "@/hooks/use-favorites";

function formatPrice(price: number): string {
  return `${price.toLocaleString("ko-KR")}원`;
}

export function FavoritesList() {
  const { status, favorites, ensureLoaded, retry } = useFavorites();

  // 상태가 이미 "loaded"라면(예: 방금 즐겨찾기를 등록/해제한 직후) 다시 GET하지
  // 않는다 - toggleFavorite이 이미 스토어를 최신 상태로 갱신해 두었기 때문에,
  // 여기서 별도로 fetch하면 오히려 아직 커밋되지 않은 이전 상태로 화면이
  // 되돌아갈 수 있다(레이스).
  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  if (status === "idle" || status === "loading") {
    return (
      <VStack gap={3} hAlign="center" padding={10}>
        <Spinner size="lg" />
      </VStack>
    );
  }

  if (status === "error") {
    return <AccountErrorMessage onRetry={retry} />;
  }

  if (favorites.length === 0) {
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
      {favorites.map((favorite) => (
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
