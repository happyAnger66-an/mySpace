"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { postHref } from "@/lib/post-url";

type PostMeta = {
  postId: string;
  title: string;
  category: string;
  slug: string;
  date: string;
};

export function SearchPanel() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const [mode, setMode] = useState<"pagefind" | "fallback">("fallback");

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/pagefind/pagefind-ui.js", { method: "HEAD" });
        if (cancelled) return;
        if (res.ok) setMode("pagefind");
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm font-medium shadow-sm hover:border-[var(--accent)]"
      >
        <img
          src="/icons/search.png"
          alt=""
          width={20}
          height={20}
          className="h-5 w-5 shrink-0 opacity-90"
          aria-hidden
        />
        打开搜索
      </button>
      <span className="text-xs text-[var(--muted)]">
        {mode === "pagefind"
          ? "Pagefind 全文搜索"
          : "简易搜索（npm run build 后启用 Pagefind）"}
      </span>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[10vh]"
          role="dialog"
          aria-modal="true"
          aria-labelledby={panelId}
        >
          <div className="w-full max-w-xl rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2
                id={panelId}
                className="flex items-center gap-2 text-lg font-semibold"
              >
                <img
                  src="/icons/search.png"
                  alt=""
                  width={22}
                  height={22}
                  className="h-5 w-5 shrink-0 opacity-90"
                  aria-hidden
                />
                搜索
              </h2>
              <button
                type="button"
                className="rounded px-2 py-1 text-sm text-[var(--muted)] hover:bg-black/5 dark:hover:bg-white/10"
                onClick={() => setOpen(false)}
              >
                关闭
              </button>
            </div>

            {mode === "pagefind" ? (
              <PagefindEmbed key="pagefind" />
            ) : (
              <FallbackSearch onPick={() => setOpen(false)} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function PagefindEmbed() {
  const ref = useRef<HTMLDivElement>(null);
  const uiRef = useRef<{ destroy?: () => void } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let link: HTMLLinkElement | null = null;
    if (!document.querySelector("link[data-app-pagefind]")) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "/pagefind/pagefind-ui.css";
      link.dataset.appPagefind = "1";
      document.head.appendChild(link);
    }

    void (async () => {
      try {
        /* pagefind-ui.js 为 IIFE，只把构造函数挂在 window，没有 ESM 命名导出 */
        const loadModule = new Function("u", "return import(u)") as (
          u: string,
        ) => Promise<unknown>;
        await loadModule("/pagefind/pagefind-ui.js");
        type Pf = new (opts: Record<string, unknown>) => { destroy?: () => void };
        const PagefindUI = (
          typeof window !== "undefined" &&
          (window as unknown as { PagefindUI?: Pf }).PagefindUI
        ) as Pf | undefined;
        if (!PagefindUI) {
          console.error("PagefindUI 未挂载到 window，请确认已执行 npm run build 生成 public/pagefind");
          return;
        }
        uiRef.current?.destroy?.();
        uiRef.current = new PagefindUI({
          element: el,
          showSubResults: true,
          bundlePath: "/pagefind/",
        });
      } catch (e) {
        console.error(e);
      }
    })();

    return () => {
      try {
        uiRef.current?.destroy?.();
      } catch {
        /* ignore */
      }
      uiRef.current = null;
      el.innerHTML = "";
    };
  }, []);

  return (
    <div>
      <p className="mb-2 text-sm text-[var(--muted)]">
        输入关键词进行全文搜索。按 Esc 关闭对话框。
      </p>
      <div ref={ref} className="min-h-[280px]" />
    </div>
  );
}

function FallbackSearch({ onPick }: { onPick: () => void }) {
  const [q, setQ] = useState("");
  const [posts, setPosts] = useState<PostMeta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/posts")
      .then((r) => r.json())
      .then((data: { posts?: PostMeta[] }) => {
        if (!cancelled) setPosts(data.posts ?? []);
      })
      .catch(() => {
        if (!cancelled) setPosts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return posts.slice(0, 20);
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(s) ||
        p.category.toLowerCase().includes(s) ||
        p.postId.toLowerCase().includes(s),
    );
  }, [posts, q]);

  return (
    <div className="space-y-3">
      <input
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="按标题或文章分类筛选…"
        className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
      />
      {loading ? (
        <p className="text-sm text-[var(--muted)]">加载文章列表…</p>
      ) : (
        <ul className="max-h-[40vh] overflow-auto text-sm">
          {filtered.map((p) => (
            <li key={p.postId} className="border-b border-[var(--border)] last:border-0">
              <Link
                href={postHref(p)}
                className="surface-hover block rounded-md px-2 py-2 hover:text-[var(--accent)]"
                onClick={() => onPick()}
              >
                {p.title}
                <span className="ml-2 text-[var(--muted)]">
                  {p.date} · {p.category}
                </span>
              </Link>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="py-2 text-[var(--muted)]">没有匹配结果</li>
          )}
        </ul>
      )}
    </div>
  );
}
