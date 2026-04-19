/**
 * 纯函数 URL 构建，可供 Client Components 安全导入（不依赖 fs）。
 */

export function postHref(post: { postId: string }): string {
  return (
    "/" +
    post.postId
      .split("/")
      .map((s) => encodeURIComponent(s))
      .join("/")
  );
}

export function categoryHref(categoryPath: string): string {
  if (!categoryPath) return "/";
  return (
    "/" +
    categoryPath
      .split("/")
      .map((s) => encodeURIComponent(s))
      .join("/")
  );
}
