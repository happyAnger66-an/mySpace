import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">页面未找到</h1>
      <p className="text-[var(--muted)]">链接可能无效或内容已移动。</p>
      <Link href="/" className="text-[var(--accent)] underline">
        返回首页
      </Link>
    </div>
  );
}
