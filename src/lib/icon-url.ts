/**
 * 将配置里的 icon 字段解析为 `public/icons/` 对应的 URL（即网站路径 `/icons/...`）。
 * 支持写法：`search.png`、`icons/search.png`、`@icons/search.png`。
 */
export function resolvePublicIcon(icon?: string | null): string | null {
  if (typeof icon !== "string") return null;
  let s = icon.trim();
  if (!s) return null;
  s = s
    .replace(/^@icons\//i, "")
    .replace(/^\/?icons\//i, "");
  if (s.includes("/") || s.includes("\\") || s.includes("..")) {
    return null;
  }
  return `/icons/${encodeURIComponent(s)}`;
}
