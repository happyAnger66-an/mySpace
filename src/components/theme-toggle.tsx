"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

type Props = {
  /** 主页：带标签与稍大尺寸；顶栏：紧凑 */
  variant?: "home" | "header";
};

export function ThemeToggle({ variant = "home" }: Props) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLight = theme === "light";
  const isDark = theme === "dark";

  const btnBase =
    "rounded-md px-3 py-1.5 text-sm font-medium transition focus-visible:outline focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]";
  const inactive = "text-[var(--muted)] hover:text-[var(--foreground)]";
  const active =
    "bg-[var(--foreground)] text-[var(--background)] shadow-sm dark:bg-[var(--foreground)] dark:text-[var(--background)]";

  if (!mounted) {
    return (
      <div
        className={
          variant === "home"
            ? "h-9 w-[200px] max-w-full animate-pulse rounded-lg bg-black/5 dark:bg-white/10"
            : "h-8 w-[88px] animate-pulse rounded-md bg-black/5 dark:bg-white/10"
        }
        aria-hidden
      />
    );
  }

  const group =
    variant === "home"
      ? "inline-flex flex-wrap items-center gap-3"
      : "inline-flex items-center gap-1.5";

  return (
    <div className={group} role="group" aria-label="主题">
      {variant === "home" && (
        <span className="text-sm font-medium text-[var(--muted)]">主题</span>
      )}
      <span
        className={`inline-flex rounded-lg border border-[var(--border)] p-0.5 ${
          variant === "header" ? "scale-95" : ""
        }`}
      >
        <button
          type="button"
          className={`${btnBase} ${isLight ? active : inactive}`}
          onClick={() => setTheme("light")}
          aria-pressed={isLight}
        >
          浅色
        </button>
        <button
          type="button"
          className={`${btnBase} ${isDark ? active : inactive}`}
          onClick={() => setTheme("dark")}
          aria-pressed={isDark}
        >
          深色
        </button>
      </span>
    </div>
  );
}
