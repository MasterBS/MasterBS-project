import { InfoIcon, MapPinOffIcon, RotateCwIcon, TriangleAlertIcon } from "lucide-react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";

export function PartialResultsBanner({ count }: { count: number }) {
  return <Banner status="info" title={`10km 내 ${count}곳만 찾았어요`} collapsible={false} />;
}

export function EmptyResultsMessage() {
  return (
    <EmptyState
      icon={<Icon icon={MapPinOffIcon} size="lg" />}
      title="10km 내에 조건에 맞는 주유소가 없어요"
      description="필터를 조정해 다시 시도해보세요"
    />
  );
}

export function LocationDeniedMessage({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      icon={<Icon icon={MapPinOffIcon} size="lg" />}
      title="위치 권한이 필요해요"
      description="브라우저 설정에서 위치 접근을 허용해주세요"
      actions={
        <Button
          label="다시 시도"
          icon={<Icon icon={RotateCwIcon} />}
          variant="secondary"
          onClick={onRetry}
        />
      }
    />
  );
}

export function ApiErrorMessage({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      icon={<Icon icon={TriangleAlertIcon} size="lg" />}
      title="가격 정보를 불러오지 못했어요"
      description="잠시 후 다시 시도해주세요"
      actions={
        <Button
          label="다시 시도"
          icon={<Icon icon={RotateCwIcon} />}
          variant="secondary"
          onClick={onRetry}
        />
      }
    />
  );
}

export function AccountErrorMessage({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      icon={<Icon icon={TriangleAlertIcon} size="lg" />}
      title="계정 정보를 불러오지 못했어요"
      description="잠시 후 다시 시도해주세요"
      actions={
        <Button
          label="다시 시도"
          icon={<Icon icon={RotateCwIcon} />}
          variant="secondary"
          onClick={onRetry}
        />
      }
    />
  );
}
