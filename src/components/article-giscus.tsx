"use client";

import Giscus from "@giscus/react";

export function ArticleGiscus() {
  const repo = process.env.NEXT_PUBLIC_GISCUS_REPO;
  const repoId = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
  const categoryId = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;
  const category =
    process.env.NEXT_PUBLIC_GISCUS_DISCUSSION_CATEGORY || "Announcements";

  if (!repo || !repoId || !categoryId) {
    return (
      <section className="border-t border-[var(--border)] pt-8">
        <h2 className="mb-2 text-lg font-semibold">评论</h2>
        <p className="text-sm text-[var(--muted)]">
          未配置 Giscus：在{" "}
          <a href="https://giscus.app/zh-CN" className="text-[var(--accent)] underline">
            giscus.app
          </a>{" "}
          获取配置，并写入 <code className="rounded bg-black/5 px-1">.env</code>（参考{" "}
          <code className="rounded bg-black/5 px-1">.env.example</code>）。
        </p>
      </section>
    );
  }

  const mapping = (process.env.NEXT_PUBLIC_GISCUS_MAPPING ||
    "pathname") as "pathname" | "url" | "title" | "og:title" | "specific" | "number";

  const theme =
    process.env.NEXT_PUBLIC_GISCUS_THEME || "noborder_light";

  return (
    <section className="border-t border-[var(--border)] pt-8">
      <h2 className="mb-4 text-lg font-semibold">评论</h2>
      <Giscus
        repo={repo as `${string}/${string}`}
        repoId={repoId}
        category={category}
        categoryId={categoryId}
        mapping={mapping}
        strict="0"
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="bottom"
        theme={theme}
        lang="zh-CN"
        loading="lazy"
      />
    </section>
  );
}
