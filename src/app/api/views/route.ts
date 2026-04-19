import { incrementView, getViewCount } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const postId =
    typeof body === "object" && body !== null && "postId" in body
      ? (body as { postId: unknown }).postId
      : undefined;
  if (typeof postId !== "string" || !postId.trim()) {
    return Response.json({ error: "postId required" }, { status: 400 });
  }
  try {
    const count = incrementView(postId.trim());
    return Response.json({ count });
  } catch {
    return Response.json(
      { error: "数据库不可用，请在本机构建 better-sqlite3" },
      { status: 503 },
    );
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const postId = url.searchParams.get("postId");
  if (!postId?.trim()) {
    return Response.json({ error: "postId required" }, { status: 400 });
  }
  return Response.json({ count: getViewCount(postId.trim()) });
}
