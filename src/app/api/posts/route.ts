import { getAllPosts } from "@/lib/posts";

export async function GET() {
  const posts = getAllPosts().map((p) => ({
    postId: p.postId,
    title: p.title,
    category: p.category,
    slug: p.slug,
    date: p.date,
    tags: p.tags,
    description: p.description,
  }));
  return Response.json({ posts });
}
