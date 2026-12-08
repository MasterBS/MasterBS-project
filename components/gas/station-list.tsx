import { NavigationIcon } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { List, ListItem } from "@astryxdesign/core/List";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { FavoriteButton } from "@/components/gas/favorite-button";
import { openRoute, type LatLng } from "@/lib/directions";
import type { MapProvider } from "@/types/map-provider";
import type { Station } from "@/types/station";

function formatPrice(price: number): string {
  return `${price.toLocaleString("ko-KR")}원`;
}

function formatDistance(distanceMeters: number): string {
  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)}m`;
  }
  return `${(distanceMeters / 1000).toFixed(1)}km`;
}

export function StationList({
  stations,
  selectedId,
  onSelect,
  currentLocation,
  provider,
}: {
  stations: Station[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  currentLocation: LatLng;
  provider: MapProvider;
}) {
  return (
    <List hasDividers>
      {stations.map((station, index) => (
        <ListItem
          key={station.id}
          itemKey={station.id}
          isSelected={station.id === selectedId}
          onClick={() => onSelect?.(station.id)}
          startContent={
            <Text type="label" weight="bold" color="accent">
              {index + 1}
            </Text>
          }
          label={station.name}
          description={`${station.brandLabel} · ${formatDistance(station.distance)}`}
          endContent={
            <HStack gap={2} vAlign="center">
              <FavoriteButton station={station} />
              <VStack gap={1} hAlign="end">
                <Text type="label" weight="bold">
                  {formatPrice(station.price)}
                </Text>
                <Button
                  label="길찾기"
                  icon={<Icon icon={NavigationIcon} />}
                  variant="secondary"
                  size="sm"
                  onClick={() => openRoute(provider, currentLocation, station, station.name)}
                />
              </VStack>
            </HStack>
          }
        />
      ))}
    </List>
  );
}
