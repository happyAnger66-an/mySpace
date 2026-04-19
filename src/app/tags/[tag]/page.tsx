import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostsByTag, getAllTags, postHref } from "@/lib/posts";

type Props = { params: Promise<{ tag: string }> };

export async function generateStaticParams() {
  return getAllTags().map((t) => ({ tag: t.tag }));
}

export default async function TagPage(props: Props) {
  const { tag: raw } = await props.params;
  const tag = decodeURIComponent(raw);
  const posts = getPostsByTag(tag);
  if (posts.length === 0) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">标签：{tag}</h1>
      <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
        {posts.map((p) => (
          <li key={p.postId}>
            <Link
              href={postHref(p)}
              className="surface-hover block px-4 py-3"
            >
              <span className="font-medium">{p.title}</span>
              <span className="ml-2 text-sm text-[var(--muted)]">{p.date}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
