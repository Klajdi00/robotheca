import type { Metadata } from "next";
import { h2, LegalPage, link, list } from "@/components/legal/legal-page";
import { BOT_USER_AGENT } from "@/lib/bot";
import { contactEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "RobothecaBot",
  description:
    "What RobothecaBot reads, where, and how to reach us. RobothecaBot 读取什么、从哪里读取，以及如何联系我们。",
};

const USER_AGENT = BOT_USER_AGENT;

const mail = (
  <a href={`mailto:${contactEmail}`} className={link}>
    {contactEmail}
  </a>
);

// The page RobothecaBot's user agent points to (site/bot/ until the move,
// 2026-10-15). It says what the bot does today, in English and Simplified
// Chinese: GitHub only, through its API and file servers (docs/SECURITY.md,
// CLAUDE.md "Sources"). Change it when a platform is added.
export default function BotPage() {
  return (
    <LegalPage title="RobothecaBot" updated="15 October 2026">
      <p>
        RobothecaBot is the program that lists open-source robot projects on
        Robotheca, an open-source library of physical robots. It identifies
        itself as <code className="text-text">{USER_AGENT}</code>.
      </p>

      <h2 className={h2}>What it reads</h2>
      <ul className={list}>
        <li>
          GitHub only: public repositories, through GitHub&apos;s official API
          and within its limits, and the few files it needs at a fixed version
          (license, parts list, robot description, 3D model, photos) from
          GitHub&apos;s file servers.
        </li>
        <li>
          Only the projects someone suggests or imports, or that Robotheca adds
          to its library. It does not crawl websites, never signs in to anyone
          else&apos;s account and never reads private projects.
        </li>
        <li>
          No other platform. Before reading one, we ask that platform and follow
          its terms and its robots.txt.
        </li>
      </ul>

      <h2 className={h2}>What Robotheca does with it</h2>
      <ul className={list}>
        <li>
          It never re-hosts source files: every download on Robotheca links back
          to the original project, at a fixed version.
        </li>
        <li>
          Where the license allows it, Robotheca shows a lightweight 3D preview
          converted from the files, the robot&apos;s photo, and a build guide
          machine-translated into English, always crediting the creator and
          linking to the original.
        </li>
      </ul>

      <h2 className={h2}>Contact, or remove a project</h2>
      <p>
        Write to {mail}. If you are a creator or a platform and want a project
        removed or the bot to stop, we do it quickly.
      </p>

      <div lang="zh-Hans" className="flex flex-col gap-5">
        <h2 className={h2}>RobothecaBot（简体中文）</h2>
        <p>
          RobothecaBot 是
          Robotheca（一个开源实体机器人资料库）用来收录开源机器人项目的程序。它的
          User-Agent 是 <code className="text-text">{USER_AGENT}</code>。
        </p>
        <ul className={list}>
          <li>
            目前只读取 GitHub：通过 GitHub 官方
            API（在其限额之内）读取公开仓库，并从 GitHub
            的文件服务器读取固定版本下的少量必要文件（许可协议、零件清单、机器人描述文件、3D
            模型、照片）。
          </li>
          <li>
            只读取有人推荐或导入、或由 Robotheca
            收录的项目。不爬取网站，从不登录他人账号，也从不读取私有项目。
          </li>
          <li>
            不读取任何其他平台。在读取某个平台之前，我们会先征得该平台同意，并遵守其使用条款和
            robots.txt。
          </li>
          <li>
            绝不转存源文件：Robotheca
            上的所有下载都链接回原项目的固定版本。在许可协议允许的情况下，Robotheca
            会展示轻量 3D
            预览、机器人照片以及机器翻译成英文的制作教程，并始终注明创作者、附上原文链接。
          </li>
        </ul>
        <p>
          联系我们，或要求删除某个项目：{mail}
          。如果创作者或平台提出要求，我们会尽快删除相关项目或停止访问。
        </p>
      </div>
    </LegalPage>
  );
}
