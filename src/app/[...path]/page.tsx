import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllCategoryPathArrays,
  getAllPosts,
  getPostHtml,
  resolveContentPath,
  getPostsInCategoryFolder,
  getChildCategoryPaths,
  type Post,
} from "@/lib/posts";
import { postHref, categoryHref } from "@/lib/post-url";
import { getViewCount } from "@/lib/db";
import { getSiteUrl, siteName } from "@/lib/site";
import { ArticleGiscus } from "@/components/article-giscus";
import { ViewTracker } from "@/components/view-tracker";

type Props = { params: Promise<{ path: string[] }> };

export async function generateStaticParams() {
  const fromPosts = getAllPosts().map((p) => ({
    path: p.postId.split("/"),
  }));
  const fromCats = getAllCategoryPathArrays().map((segs) => ({
    path: segs,
  }));
  const seen = new Set<string>();
  const out: { path: string[] }[] = [];
  for (const x of [...fromPosts, ...fromCats]) {
    const k = x.path.join("/");
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(x);
  }
  return out;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { path } = await props.params;
  const segments = path.map((s) => decodeURIComponent(s));
  const r = resolveContentPath(segments);

  if (r.type === "post") {
    const post = await getPostHtml(r.category, r.slug);
    if (!post) return { title: "未找到" };
    const base = getSiteUrl();
    const url = `${base}${postHref(post)}`;
    return {
      title: post.title,
      description: post.description || post.title,
      alternates: { canonical: url },
      openGraph: {
        title: post.title,
        description: post.description || post.title,
        url,
        type: "article",
        publishedTime: post.date ? `${post.date}T00:00:00.000Z` : undefined,
        tags: post.tags,
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: post.description || post.title,
      },
      other: {
        "article:author": siteName,
      },
    };
  }

  if (r.type === "category") {
    const label = r.categoryPath.replace(/\//g, " / ");
    return {
      title: `${label} · ${siteName}`,
      description: `「${r.categoryPath}」文章分类下的文章与目录`,
    };
  }

  return { title: "未找到" };
}

export default async function ContentPathPage(props: Props) {
  const { path } = await props.params;
  const segments = path.map((s) => decodeURIComponent(s));
  const r = resolveContentPath(segments);

  if (r.type === "post") {
    return <ArticleView category={r.category} slug={r.slug} />;
  }
  if (r.type === "category") {
    return <CategoryView categoryPath={r.categoryPath} />;
  }
  notFound();
}

async function ArticleView({
  category,
  slug,
}: {
  category: string;
  slug: string;
}) {
  const post = await getPostHtml(category, slug);
  if (!post) notFound();

  const views = getViewCount(post.postId);
  const catParts = post.category.split("/").filter(Boolean);

  return (
    <article className="space-y-8">
      <ViewTracker postId={post.postId} />

      <header className="space-y-2 border-b border-[var(--border)] pb-6">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--muted)]">
          <span className="inline-flex flex-wrap items-center gap-x-1">
            {catParts.map((seg, i) => {
              const prefix = catParts.slice(0, i + 1).join("/");
              return (
                <span key={prefix} className="inline-flex items-center gap-x-1">
                  {i > 0 && <span className="text-[var(--border)]">/</span>}
                  <Link
                    href={categoryHref(prefix)}
                    className="hover:text-[var(--accent)]"
                  >
                    {seg}
                  </Link>
                </span>
              );
            })}
          </span>
          <span className="text-[var(--border)]">·</span>
          <time dateTime={post.date}>{post.date}</time>
          <span className="text-[var(--border)]">·</span>
          <span>阅读 {views}</span>
        </p>
        <h1 className="text-4xl font-bold tracking-tight">{post.title}</h1>
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {post.tags.map((t) => (
              <Link
                key={t}
                href={`/tags/${encodeURIComponent(t)}`}
                className="rounded-full bg-black/5 px-2 py-0.5 text-sm dark:bg-white/10"
              >
                {t}
              </Link>
            ))}
          </div>
        )}
      </header>

      <div
        className="prose prose-slate max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-pre:bg-slate-900"
        dangerouslySetInnerHTML={{ __html: post.html }}
      />

      <ArticleGiscus />
    </article>
  );
}

function CategoryView({ categoryPath }: { categoryPath: string }) {
  const subcats = getChildCategoryPaths(categoryPath);
  const posts = getPostsInCategoryFolder(categoryPath);
  const titleLabel = categoryPath.replace(/\//g, " / ");

  if (subcats.length === 0 && posts.length === 0) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">{titleLabel}</h1>

      {subcats.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[var(--muted)]">子分类</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {subcats.map((c) => {
              const name = c.includes("/")
                ? c.slice(c.lastIndexOf("/") + 1)
                : c;
              return (
                <li key={c}>
                  <Link
                    href={categoryHref(c)}
                    className="surface-hover block rounded-lg border border-[var(--border)] px-4 py-3 capitalize hover:border-[var(--accent)]"
                  >
                    <span className="font-medium">{name}</span>
                    <span className="ml-2 text-sm text-[var(--muted)]">
                      {c}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {posts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[var(--muted)]">文章</h2>
          <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
            {posts.map((p: Post) => (
              <li key={p.postId}>
                <Link
                  href={postHref(p)}
                  className="surface-hover flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between"
                >
                  <span className="font-medium">{p.title}</span>
                  <span className="text-sm text-[var(--muted)]">{p.date}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
