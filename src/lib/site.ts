/** 站点绝对地址，用于 OG / 分享链接；部署时请设为正式域名 */
export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export const siteName = "张晓安的个人空间";
