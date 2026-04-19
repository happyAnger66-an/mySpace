"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * 同一会话内每篇文章只统计一次访问。
 */
export function ViewTracker({ postId }: { postId: string }) {
  const router = useRouter();

  useEffect(() => {
    const key = `viewed:${postId}`;
    try {
      if (typeof sessionStorage !== "undefined" && sessionStorage.getItem(key)) {
        return;
      }
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem(key, "1");
      }
    } catch {
      /* private mode */
    }

    void fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId }),
    })
      .then(() => {
        router.refresh();
      })
      .catch(() => {});
  }, [postId, router]);

  return null;
}
