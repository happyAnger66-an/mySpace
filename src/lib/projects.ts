import fs from "fs";
import path from "path";

export type ProjectItem = {
  name: string;
  /** 代码仓库或项目链接 */
  link: string;
  description?: string;
  /** 图标文件名，位于 public/icons/，如 search.png 或 @icons/search.png */
  icon?: string;
};

/** CSDN、知乎等个人主页 / 站外地址 */
export type ProfileLinkItem = {
  name: string;
  link: string;
  icon?: string;
};

const PROJECTS_FILE = path.join(process.cwd(), "content", "projects.json");

function readProjectsFile(): { projects: ProjectItem[]; profiles: ProfileLinkItem[] } {
  if (!fs.existsSync(PROJECTS_FILE)) {
    return { projects: [], profiles: [] };
  }
  try {
    const raw = fs.readFileSync(PROJECTS_FILE, "utf8");
    const data = JSON.parse(raw) as {
      projects?: unknown;
      profiles?: unknown;
    };

    const projects = Array.isArray(data.projects)
      ? data.projects.filter(
          (p): p is ProjectItem =>
            !!p &&
            typeof p === "object" &&
            typeof (p as ProjectItem).name === "string" &&
            typeof (p as ProjectItem).link === "string" &&
            (p as ProjectItem).name.trim() !== "" &&
            (p as ProjectItem).link.trim() !== "",
        )
      : [];

    const profiles = Array.isArray(data.profiles)
      ? data.profiles.filter(
          (p): p is ProfileLinkItem =>
            !!p &&
            typeof p === "object" &&
            typeof (p as ProfileLinkItem).name === "string" &&
            typeof (p as ProfileLinkItem).link === "string" &&
            (p as ProfileLinkItem).name.trim() !== "" &&
            (p as ProfileLinkItem).link.trim() !== "",
        )
      : [];

    return { projects, profiles };
  } catch {
    return { projects: [], profiles: [] };
  }
}

/**
 * 从 content/projects.json 读取项目列表；文件不存在或解析失败时返回 []。
 */
export function getProjects(): ProjectItem[] {
  return readProjectsFile().projects;
}

/**
 * 从 content/projects.json 的 profiles 字段读取站外主页（如 CSDN、知乎）。
 */
export function getProfileLinks(): ProfileLinkItem[] {
  return readProjectsFile().profiles;
}
