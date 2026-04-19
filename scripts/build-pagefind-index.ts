/**
 * 将 Markdown 渲染为临时静态 HTML，供 Pagefind 建立与线上 URL 一致的索引，
 * 输出到 public/pagefind（不依赖 next export）。
 */

import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";
import { markdownToHtml } from "../src/lib/markdown";
import { getAllPosts } from "../src/lib/posts";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function main() {
  const root = process.cwd();
  const tmpSite = path.join(root, "tmp", "pagefind-html");
  fs.rmSync(tmpSite, { recursive: true, force: true });
  fs.mkdirSync(tmpSite, { recursive: true });

  const posts = getAllPosts(true);
  if (posts.length === 0) {
    console.warn("build-pagefind-index: 没有文章，跳过 Pagefind。");
    return;
  }

  for (const post of posts) {
    if (post.draft) continue;
    const dir = path.join(tmpSite, post.category);
    fs.mkdirSync(dir, { recursive: true });
    const htmlBody = await markdownToHtml(post.content);
    const filePath = path.join(dir, `${post.slug}.html`);
    const wrapped = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <title>${esc(post.title)}</title>
</head>
<body>
  <main data-pagefind-body>
    <article>
      <h1>${esc(post.title)}</h1>
      <p><time datetime="${esc(post.date)}">${esc(post.date)}</time></p>
      <p data-pagefind-meta="category:${esc(post.category)}"></p>
      <div>${htmlBody}</div>
    </article>
  </main>
</body>
</html>`;
    fs.writeFileSync(filePath, wrapped, "utf8");
  }

  try {
    execFileSync("npx", ["pagefind", "--site", tmpSite], {
      stdio: "inherit",
      cwd: root,
      env: process.env,
    });
  } catch (e) {
    console.error("pagefind 执行失败:", e);
    process.exit(1);
  }

  const generated = path.join(tmpSite, "pagefind");
  if (!fs.existsSync(generated)) {
    console.error("未找到生成的 pagefind 目录");
    process.exit(1);
  }

  const out = path.join(root, "public", "pagefind");
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.cpSync(generated, out, { recursive: true });
  console.log("Pagefind 索引已写入 public/pagefind");
}

void main();
