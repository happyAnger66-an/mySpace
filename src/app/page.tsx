import Link from "next/link";
import { getCategories, getAllPosts, getIntroHtml, postHref } from "@/lib/posts";
import { getProjects, getProfileLinks } from "@/lib/projects";
import { resolvePublicIcon } from "@/lib/icon-url";
import { SearchPanel } from "@/components/search-panel";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function HomePage() {
  const introHtml = await getIntroHtml();
  const posts = getAllPosts();
  const categories = getCategories();
  const projects = getProjects();
  const profileLinks = getProfileLinks();

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <h1 className="text-3xl font-bold tracking-tight">你好</h1>
          <ThemeToggle variant="home" />
        </div>
        {introHtml ? (
          <div
            className="prose prose-slate max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: introHtml }}
          />
        ) : (
          <p className="text-[var(--muted)]">
            在 <code className="rounded bg-black/5 px-1 py-0.5 dark:bg-white/10">content/_intro.md</code>{" "}
            中编辑个人介绍（支持 Markdown）。
          </p>
        )}
      </section>

      <section id="projects" className="scroll-mt-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:items-start md:gap-8 lg:gap-10">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">我的项目</h2>
            {projects.length > 0 ? (
              <ul className="grid gap-3">
                {projects.map((p) => {
                  const iconUrl = resolvePublicIcon(p.icon);
                  return (
                    <li key={`${p.name}-${p.link}`}>
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="surface-hover flex flex-col gap-2 rounded-lg border border-[var(--border)] px-4 py-3 text-[var(--foreground)] no-underline outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] sm:flex-row sm:items-center"
                        aria-label={`${p.name}（在新标签页打开）`}
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
                          {iconUrl ? (
                            <img
                              src={iconUrl}
                              alt=""
                              width={36}
                              height={36}
                              className="h-9 w-9 shrink-0 rounded-md object-contain"
                              aria-hidden
                            />
                          ) : null}
                          <div className="min-w-0 space-y-1">
                            <div className="font-medium">{p.name}</div>
                            {p.description ? (
                              <p className="text-sm text-[var(--muted)]">{p.description}</p>
                            ) : null}
                          </div>
                        </div>
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-[var(--muted)]">
                在{" "}
                <code className="rounded bg-black/5 px-1 py-0.5 dark:bg-white/10">
                  content/projects.json
                </code>{" "}
                的 <code className="rounded bg-black/5 px-1 py-0.5">projects</code>{" "}
                数组中添加项目（每项含 name、link；可选 description、
                <code className="mx-0.5 rounded bg-black/5 px-1 py-0.5">icon</code>
                ；整行可点击跳转 link）。
              </p>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">我的地址</h2>
            {profileLinks.length > 0 ? (
              <ul className="grid gap-3">
                {profileLinks.map((p) => {
                  const iconUrl = resolvePublicIcon(p.icon);
                  return (
                    <li key={`${p.name}-${p.link}`}>
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="surface-hover flex items-center gap-3 rounded-lg border border-[var(--border)] px-4 py-3 text-[var(--foreground)] no-underline outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
                        aria-label={`${p.name}（在新标签页打开）`}
                      >
                        {iconUrl ? (
                          <img
                            src={iconUrl}
                            alt=""
                            width={36}
                            height={36}
                            className="h-9 w-9 shrink-0 rounded-md object-contain"
                            aria-hidden
                          />
                        ) : null}
                        <span className="min-w-0 font-medium">{p.name}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-[var(--muted)]">
                在{" "}
                <code className="rounded bg-black/5 px-1 py-0.5 dark:bg-white/10">
                  content/projects.json
                </code>{" "}
                的 <code className="rounded bg-black/5 px-1 py-0.5">profiles</code>{" "}
                中添加站外主页（每项含 name、link；可选 icon；整行可点击跳转）。
              </p>
            )}
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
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
          <SearchPanel />
        </div>
        <p className="text-sm text-[var(--muted)]">
          使用 Pagefind 全文搜索。开发环境下若尚未构建索引，将自动退化为标题过滤。
        </p>
      </section>

      <section id="categories" className="scroll-mt-8 space-y-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <img
            src="/icons/items.png"
            alt=""
            width={22}
            height={22}
            className="h-5 w-5 shrink-0 opacity-90"
            aria-hidden
          />
          文章分类
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {categories.map((c) => (
            <li key={c}>
              <Link
                href={`/${encodeURIComponent(c)}`}
                className="surface-hover block rounded-lg border border-[var(--border)] px-4 py-3 hover:border-[var(--accent)]"
              >
                <span className="font-medium capitalize">{c}</span>
              </Link>
            </li>
          ))}
        </ul>
        {categories.length === 0 && (
          <p className="text-[var(--muted)]">
            在{" "}
            <code className="rounded bg-black/5 px-1 py-0.5">content/文章分类目录/…/*.md</code>{" "}
            下添加文章（支持子目录）即可出现在文章分类中。
          </p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <img
            src="/icons/new_articles.png"
            alt=""
            width={22}
            height={22}
            className="h-5 w-5 shrink-0 opacity-90"
            aria-hidden
          />
          最新文章
        </h2>
        <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
          {posts.slice(0, 15).map((p) => (
            <li key={p.postId}>
              <Link
                href={postHref(p)}
                className="surface-hover flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <span className="font-medium">{p.title}</span>
                <span className="text-sm text-[var(--muted)]">
                  {p.date} · {p.category}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {posts.length === 0 && (
          <p className="text-[var(--muted)]">暂无已发布文章。</p>
        )}
      </section>
    </div>
  );
}
