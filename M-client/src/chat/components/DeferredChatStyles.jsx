"use client";

import { useEffect } from "react";

const CHAT_STYLE_HREF = "/styles/chat-noncritical.css";

export default function DeferredChatStyles() {
  useEffect(() => {
    if (typeof document === "undefined") return;

    const existing = document.querySelector('link[data-chat-noncritical="stylesheet"]');
    if (existing) return;

    const preload = document.createElement("link");
    preload.rel = "preload";
    preload.as = "style";
    preload.href = CHAT_STYLE_HREF;
    preload.setAttribute("data-chat-noncritical", "preload");
    preload.onload = () => {
      preload.rel = "stylesheet";
      preload.setAttribute("data-chat-noncritical", "stylesheet");
    };

    document.head.appendChild(preload);

    // Fallback for rare cases where preload->stylesheet swap does not trigger.
    const fallbackTimer = window.setTimeout(() => {
      const applied = document.querySelector('link[data-chat-noncritical="stylesheet"]');
      if (applied) return;

      const stylesheet = document.createElement("link");
      stylesheet.rel = "stylesheet";
      stylesheet.href = CHAT_STYLE_HREF;
      stylesheet.setAttribute("data-chat-noncritical", "stylesheet");
      document.head.appendChild(stylesheet);
    }, 3000);

    return () => window.clearTimeout(fallbackTimer);
  }, []);

  return null;
}
