"use client";

import { useEffect, useRef, useState } from "react";
import GlobalLoadingScreen from "@/components/common/GlobalLoadingScreen";

const INITIAL_VISIBLE_MS = 360;

const RouteLoadingOverlay = () => {
  const [visible, setVisible] = useState(true);
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    if (hasInitializedRef.current) {
      return undefined;
    }

    hasInitializedRef.current = true;

    const timeout = window.setTimeout(() => {
      setVisible(false);
    }, INITIAL_VISIBLE_MS);

    return () => window.clearTimeout(timeout);
  }, []);

  if (!visible) return null;

  return (
    <GlobalLoadingScreen
      overlay
      title="Loading page"
      subtitle=""
    />
  );
};

export default RouteLoadingOverlay;
