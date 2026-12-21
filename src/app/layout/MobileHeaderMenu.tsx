"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { LuLock, LuMenu, LuX } from "react-icons/lu";

interface MobileHeaderMenuProps {
  signedIn: boolean;
  nickname: string;
  avatarSrc: string;
  loginButton: ReactNode;
  logoutButton: ReactNode;
}

export default function MobileHeaderMenu(props: MobileHeaderMenuProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const menuKey = JSON.stringify([pathname, searchParams.toString(), props.signedIn]);

  return <MobileHeaderMenuContent key={menuKey} {...props} />;
}

function MobileHeaderMenuContent({
  signedIn,
  nickname,
  avatarSrc,
  loginButton,
  logoutButton,
}: MobileHeaderMenuProps) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) menuButton.current?.focus();
  }, []);

  // Escape로 닫을 때만 메뉴 버튼으로 포커스를 돌린다.
  useEffect(() => {
    if (!open) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open, closeMenu]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    function handleViewportChange(event: MediaQueryListEvent) {
      if (event.matches) closeMenu(false);
    }

    desktop.addEventListener("change", handleViewportChange);
    return () => desktop.removeEventListener("change", handleViewportChange);
  }, [closeMenu]);

  return (
    <div
      className="flex min-w-0 items-center gap-2 lg:hidden"
      onBlur={(event) => {
        // 포커스 대상이 확인되고 메뉴 밖으로 이동한 경우에만 닫는다.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          closeMenu(false);
        }
      }}
    >
      {signedIn && (
        <div className="flex min-w-0 items-center gap-1.5 text-xs text-grey-40">
          <Image
            className="size-6 shrink-0 rounded-full object-cover ring-1 ring-chartreuse-green-86"
            src={avatarSrc}
            width={24}
            height={24}
            alt=""
            aria-hidden="true"
          />
          <span className="min-w-0 truncate">
            <strong className="font-semibold text-chartreuse-green-19">{nickname}</strong>님
          </span>
        </div>
      )}
      <button
        ref={menuButton}
        type="button"
        aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
        aria-expanded={open}
        aria-controls="mobile-header-menu"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded text-chartreuse-green-37 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37"
      >
        {open ? (
          <LuX size={24} aria-hidden="true" />
        ) : (
          <LuMenu size={24} aria-hidden="true" />
        )}
      </button>
      <div
        id="mobile-header-menu"
        hidden={!open}
        className="absolute inset-x-0 top-full z-50 border-b border-chartreuse-green-85 bg-white px-4 py-4 shadow-md"
        onClick={(event) => {
          // 메뉴 안의 링크를 선택하면 이동 전에 메뉴를 닫는다.
          if ((event.target as HTMLElement).closest("a")) closeMenu(false);
        }}
      >
        <nav
          aria-label="모바일 주 메뉴"
          className="mx-auto flex max-w-300 flex-col text-sm font-medium text-grey-17"
        >
          <Link className="flex min-h-11 items-center" href="/analysis">성분 분석</Link>
          <Link className="flex min-h-11 items-center gap-1" href="/mypage/favorites">
            관심 제품
            {!signedIn && (
              <>
                <LuLock size={14} aria-hidden="true" />
                <span className="sr-only"> (로그인 필요)</span>
              </>
            )}
          </Link>
          <Link className="flex min-h-11 items-center gap-1" href="/comparison">
            제품 비교
            {!signedIn && (
              <>
                <LuLock size={14} aria-hidden="true" />
                <span className="sr-only"> (로그인 필요)</span>
              </>
            )}
          </Link>
          <Link className="flex min-h-11 items-center" href="/about">서비스 소개</Link>
          {signedIn && (
            <Link className="flex min-h-11 items-center" href="/mypage">마이페이지</Link>
          )}
        </nav>
        <div className="mx-auto mt-3 flex max-w-300 items-center gap-2 border-t border-chartreuse-green-85 pt-4">
          {signedIn ? (
            logoutButton
          ) : (
            <>
              {loginButton}
              <Link
                className="rounded-md bg-chartreuse-green-37 px-3 py-1.5 text-xs font-medium text-white hover:bg-chartreuse-green-19"
                href="/sign-up"
              >
                회원가입
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
