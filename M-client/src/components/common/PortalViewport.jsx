"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import AppSidebar from "@/components/common/AppSidebar";
import PortalTopbar from "@/components/common/PortalTopbar";

const joinClassNames = (...classNames) => classNames.filter(Boolean).join(" ");
const KEEP_ALIVE_ROUTES = new Set([
  "/dashboard",
  "/spoc/dashboard",
  "/trainer/dashboard",
]);
const MAX_CACHED_PAGES = 2;

const hasOverflowOverride = (className = "") =>
  /(^|\s)(?:[a-z]+:)*overflow(?:-[xy])?-[^\s]+/i.test(
    String(className || ""),
  );

const hasPaddingOverride = (className = "") =>
  /(^|\s)(?:[a-z]+:)*p(?:[trblxy])?-[^\s]+/i.test(String(className || ""));

const shouldKeepPageAlive = (pathname = "") => {
  const normalizedPath = String(pathname || "").trim();
  if (!normalizedPath) {
    return false;
  }

  return KEEP_ALIVE_ROUTES.has(normalizedPath);
};

export default function PortalViewport({
  children,
  compact = false,
  showTopbar = true,
  contentWrapperClassName = "",
  contentInnerClassName = "",
}) {
  const pathname = usePathname() || "";
  const searchParams = useSearchParams();
  const searchKey = searchParams?.toString() || "";
  const pageKey = searchKey ? `${pathname}?${searchKey}` : pathname;
  const canKeepPageAlive = shouldKeepPageAlive(pathname);
  const cachedPagesRef = useRef(new Map());
  const [cachedPageKeys, setCachedPageKeys] = useState(() =>
    canKeepPageAlive && pageKey ? [pageKey] : [],
  );

  const pageWrapperClassName = joinClassNames(
    "h-full min-w-0",
    hasOverflowOverride(contentWrapperClassName) ? "" : "overflow-y-auto",
    contentWrapperClassName,
  );
  const pageInnerClassName = joinClassNames(
    hasPaddingOverride(contentInnerClassName) ? "" : "p-4 md:p-6",
    contentInnerClassName,
  );

  if (canKeepPageAlive && pageKey) {
    cachedPagesRef.current.set(pageKey, children);
  }

  useEffect(() => {
    if (!canKeepPageAlive || !pageKey) {
      return undefined;
    }

    setCachedPageKeys((previousKeys) => {
      const nextKeys = previousKeys.filter((key) => key !== pageKey);
      nextKeys.push(pageKey);

      while (nextKeys.length > MAX_CACHED_PAGES) {
        const evictedKey = nextKeys.shift();
        if (evictedKey) {
          cachedPagesRef.current.delete(evictedKey);
        }
      }

      return nextKeys;
    });

    return undefined;
  }, [canKeepPageAlive, pageKey]);

  const renderPagePane = (node, key, isActive) => (
    <section
      key={key}
      aria-hidden={!isActive}
      className={joinClassNames(
        "h-full min-h-0 min-w-0",
        isActive
          ? "relative z-10"
          : "pointer-events-none invisible absolute inset-0 z-0",
      )}
    >
      <div className={pageWrapperClassName}>
        <div className={pageInnerClassName}>{node}</div>
      </div>
    </section>
  );

  return (
    <div className="h-screen overflow-hidden bg-[#eef2f5] text-[#0f172a]">
      <AppSidebar compact={compact} />

      <main className={joinClassNames("h-screen min-w-0", compact ? "md:pl-[60px]" : "md:pl-[332px]")}>
        <div className="flex h-full min-w-0 flex-col">
          {showTopbar ? <PortalTopbar /> : null}

          <div className="relative min-h-0 flex-1">
            {cachedPageKeys.map((key) =>
              renderPagePane(
                cachedPagesRef.current.get(key),
                key,
                key === pageKey,
              ),
            )}
            {!canKeepPageAlive ? renderPagePane(children, pageKey, true) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
