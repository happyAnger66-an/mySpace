import Link from "next/link";
import { getAllTags } from "@/lib/posts";

export default function TagsPage() {
  const tags = getAllTags();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">标签</h1>
      <ul className="flex flex-wrap gap-2">
        {tags.map(({ tag, count }) => (
          <li key={tag}>
            <Link
              href={`/tags/${encodeURIComponent(tag)}`}
              className="surface-hover inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1 text-sm hover:border-[var(--accent)]"
            >
              <span>{tag}</span>
              <span className="text-[var(--muted)]">{count}</span>
            </Link>
          </li>
        ))}
      </ul>
      {tags.length === 0 && <p className="text-[var(--muted)]">暂无标签。</p>}
    </div>
  );
}
