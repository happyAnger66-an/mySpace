import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { markdownToHtml } from "@/lib/markdown";

const CONTENT = path.join(process.cwd(), "content");

export type Post = {
  /** 分类路径，可含子目录，如 tech 或 linux/ebpf */
  category: string;
  slug: string;
  /** category/slug，用于统计与唯一标识 */
  postId: string;
  title: string;
  date: string;
  tags: string[];
  description?: string;
  draft?: boolean;
  content: string;
};

export type ResolvedContentPath =
  | { type: "post"; category: string; slug: string }
  | { type: "category"; categoryPath: string }
  | { type: "notfound" };

function parseTags(data: Record<string, unknown>): string[] {
  const raw = data.tags;
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === "string" && raw.trim()) {
    return raw.split(/[,，]/).map((s) => s.trim());
  }
  return [];
}

export { postHref, categoryHref } from "./post-url";

function categoryPartsToFs(categoryPath: string): string[] {
  return categoryPath.split("/").filter(Boolean);
}

export function readPost(category: string, slug: string): Post | null {
  const parts = categoryPartsToFs(category);
  const filePath = path.join(CONTENT, ...parts, `${slug}.md`);
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return null;
  }
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const d = data as Record<string, unknown>;
  const dateVal = d.date;
  let dateStr = "";
  if (dateVal instanceof Date) dateStr = dateVal.toISOString().slice(0, 10);
  else if (typeof dateVal === "string" || typeof dateVal === "number") {
    dateStr = new Date(dateVal).toISOString().slice(0, 10);
  }
  const catKey = parts.join("/");
  return {
    category: catKey,
    slug,
    postId: catKey ? `${catKey}/${slug}` : slug,
    title: typeof d.title === "string" ? d.title : slug,
    date: dateStr,
    tags: parseTags(d),
    description: typeof d.description === "string" ? d.description : undefined,
    draft: d.draft === true,
    content,
  };
}

/** 扫描 content 下所有 .md（递归），排除 _intro.md 与任一路径段以 _ 开头 */
function enumerateMarkdownRels(): string[] {
  const out: string[] = [];
  function walk(absDir: string, baseRel: string) {
    let entries: fs.Dirent[] = [];
    try {
      entries = fs.readdirSync(absDir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const name = e.name;
      if (name.startsWith("_")) continue;
      const rel = baseRel ? `${baseRel}/${name}` : name;
      if (e.isDirectory()) {
        walk(path.join(absDir, name), rel);
      } else if (e.isFile() && name.endsWith(".md")) {
        if (rel === "_intro.md") continue;
        out.push(rel);
      }
    }
  }
  walk(CONTENT, "");
  /* 仅识别「分类目录/…/文章.md」，不支持 content 根目录下的普通文章（除 _intro） */
  return out.filter((r) => r.includes("/"));
}

function relMdToPostOrNull(relPath: string): Post | null {
  const withoutExt = relPath.replace(/\.md$/i, "");
  const idx = withoutExt.lastIndexOf("/");
  const category = idx === -1 ? "" : withoutExt.slice(0, idx);
  const slug = idx === -1 ? withoutExt : withoutExt.slice(idx + 1);
  if (!slug) return null;
  return readPost(category, slug);
}

export function getCategories(): string[] {
  if (!fs.existsSync(CONTENT)) return [];
  return fs
    .readdirSync(CONTENT, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("_"))
    .map((e) => e.name)
    .sort();
}

/** 所有可作为目录访问的路径（每一段为 URL 片段数组），用于静态路由 */
export function getAllCategoryPathArrays(): string[][] {
  const out: string[][] = [];
  function walkDir(absDir: string, relSegments: string[]) {
    let entries: fs.Dirent[] = [];
    try {
      entries = fs.readdirSync(absDir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (!e.isDirectory() || e.name.startsWith("_")) continue;
      const next = [...relSegments, e.name];
      out.push(next);
      walkDir(path.join(absDir, e.name), next);
    }
  }
  walkDir(CONTENT, []);
  return out;
}

/** 直接位于该目录下的文章（不含更深层子目录中的文章） */
export function getPostsInCategoryFolder(categoryPath: string): Post[] {
  return getAllPosts().filter((p) => p.category === categoryPath);
}

/** 直接子分类的完整路径，如 parent=a/b → [a/b/c, ...] */
export function getChildCategoryPaths(parentPath: string): string[] {
  const parts = categoryPartsToFs(parentPath);
  const dir = path.join(CONTENT, ...parts);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("_"))
    .map((e) =>
      parentPath ? `${parentPath}/${e.name}` : e.name,
    )
    .sort();
}

/**
 * 解析 URL 片段（已解码）：
 * 优先匹配文章 content/.../slug.md；否则匹配分类目录。
 */
export function resolveContentPath(segments: string[]): ResolvedContentPath {
  if (segments.length === 0) return { type: "notfound" };
  const joined = segments.join("/");
  if (segments.some((s) => s.includes("/"))) return { type: "notfound" };

  if (segments.length >= 2) {
    const slug = segments[segments.length - 1]!;
    const category = segments.slice(0, -1).join("/");
    const filePath = path.join(CONTENT, ...segments.slice(0, -1), `${slug}.md`);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      return { type: "post", category, slug };
    }
    const asDir = path.join(CONTENT, ...segments);
    if (fs.existsSync(asDir) && fs.statSync(asDir).isDirectory()) {
      return { type: "category", categoryPath: joined };
    }
    return { type: "notfound" };
  }

  const only = segments[0]!;
  const oneDir = path.join(CONTENT, only);
  if (fs.existsSync(oneDir) && fs.statSync(oneDir).isDirectory()) {
    return { type: "category", categoryPath: only };
  }

  return { type: "notfound" };
}

export function getAllPosts(includeDrafts = false): Post[] {
  const posts: Post[] = [];
  for (const rel of enumerateMarkdownRels()) {
    const post = relMdToPostOrNull(rel);
    if (!post) continue;
    if (!includeDrafts && post.draft) continue;
    posts.push(post);
  }
  posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return posts;
}

export function getPostsByCategory(category: string): Post[] {
  return getPostsInCategoryFolder(category);
}

export function getPostsByTag(tag: string): Post[] {
  const t = tag.toLowerCase();
  return getAllPosts().filter((p) =>
    p.tags.some((x) => x.toLowerCase() === t),
  );
}

export function getAllTags(): { tag: string; count: number }[] {
  const map = new Map<string, number>();
  for (const p of getAllPosts()) {
    for (const tag of p.tags) {
      const k = tag.trim();
      if (!k) continue;
      map.set(k, (map.get(k) ?? 0) + 1);
    }
  }
  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export async function getPostHtml(
  category: string,
  slug: string,
): Promise<(Post & { html: string }) | null> {
  const post = readPost(category, slug);
  if (!post || post.draft) return null;
  const html = await markdownToHtml(post.content);
  return { ...post, html };
}

export function getIntroSource(): string | null {
  const p = path.join(CONTENT, "_intro.md");
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, "utf8");
}

export async function getIntroHtml(): Promise<string | null> {
  const raw = getIntroSource();
  if (!raw) return null;
  const { content } = matter(raw);
  return markdownToHtml(content);
}

export function getAboutSource(): string | null {
  const p = path.join(CONTENT, "about.md");
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, "utf8");
}

/** 个人介绍页：content/about.md */
export async function getAboutHtml(): Promise<string | null> {
  const raw = getAboutSource();
  if (!raw) return null;
  const { content } = matter(raw);
  return markdownToHtml(content);
}
