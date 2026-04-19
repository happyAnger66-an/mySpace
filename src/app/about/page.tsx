import type { Metadata } from "next";
import { getAboutHtml } from "@/lib/posts";
import { getSiteUrl, siteName } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const base = getSiteUrl();
  return {
    title: "个人介绍",
    description: `${siteName} 的个人介绍`,
    alternates: { canonical: `${base}/about` },
    openGraph: {
      title: `个人介绍 · ${siteName}`,
      url: `${base}/about`,
      type: "website",
    },
  };
}

export default async function AboutPage() {
  const html = await getAboutHtml();

  return (
    <article className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">个人介绍</h1>
      {html ? (
        <div
          className="prose prose-slate max-w-none dark:prose-invert prose-headings:scroll-mt-24"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <p className="text-[var(--muted)]">
          在{" "}
          <code className="rounded bg-black/5 px-1 py-0.5 dark:bg-white/10">
            content/about.md
          </code>{" "}
          中编写内容（支持 Markdown）；保存后刷新本页即可。
        </p>
      )}
    </article>
  );
}
