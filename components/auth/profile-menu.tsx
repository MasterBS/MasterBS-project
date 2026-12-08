"use client";

import { HeartIcon, LogOutIcon, UserIcon } from "lucide-react";
import { signOut } from "next-auth/react";
import { DropdownMenu, DropdownMenuDivider, DropdownMenuItem } from "@astryxdesign/core/DropdownMenu";
import { Icon } from "@astryxdesign/core/Icon";

export function ProfileMenu({ onOpenFavorites }: { onOpenFavorites?: () => void }) {
  return (
    <DropdownMenu
      button={{ label: "프로필", icon: <Icon icon={UserIcon} />, isIconOnly: true, variant: "secondary" }}
      hasChevron={false}
      alignment="end"
    >
      {onOpenFavorites && (
        <>
          <DropdownMenuItem
            label="즐겨찾기 목록"
            icon={<Icon icon={HeartIcon} />}
            onClick={onOpenFavorites}
          />
          <DropdownMenuDivider />
        </>
      )}
      <DropdownMenuItem label="로그아웃" icon={<Icon icon={LogOutIcon} />} onClick={() => signOut()} />
    </DropdownMenu>
  );
}
