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
// Chinese: projects from GitHub only, through its API and file servers;
// once a day, GitHub's search and arXiv's official API (the scout, the
// owner's yes of 2026-11-08)
// (docs/SECURITY.md, CLAUDE.md "Sources"), and the weekly link check (the
// owner's yes of 2026-11-05, docs/BOT_LINK_CHECK_DRAFT.md), published before
// its first run. The English version prevails. Change it when a platform is
// added.
export default function BotPage() {
  return (
    <LegalPage title="RobothecaBot" updated="8 November 2026">
      <p>
        RobothecaBot is the program that lists open-source robot projects on
        Robotheca, an open-source library of physical robots. It identifies
        itself as <code className="text-text">{USER_AGENT}</code>.
      </p>

      <h2 className={h2}>What it reads</h2>
      <ul className={list}>
        <li>
          Projects from GitHub only: public repositories, through GitHub&apos;s
          official API and within its limits, and the few files it needs at a
          fixed version (license, parts list, robot description, 3D model,
          photos) from GitHub&apos;s file servers.
        </li>
        <li>
          Once a day, GitHub&apos;s search (through its API) for new public
          robot projects, and arXiv&apos;s official API for new robotics papers
          that link to hardware, both within their published limits; what it
          finds waits for a person, who decides whether it is added.
        </li>
        <li>
          Beyond that daily search, only the projects someone suggests or
          imports, or that Robotheca adds to its library. Besides the link check
          below, it does not visit websites, never signs in to anyone
          else&apos;s account and never reads private projects.
        </li>
        <li>
          It reads no other platform&apos;s projects. Before reading one, we ask
          that platform and follow its terms and its robots.txt.
        </li>
        <li>
          Once a week, whether the shop and project links on robot pages still
          work: one light request per link, without reading the page, at most
          one request per site every 10 seconds. It reads each site&apos;s
          robots.txt first and never asks a site that disallows RobothecaBot or
          AI crawlers, nor a site whose terms forbid it. It collects no prices
          and no content.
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
            项目目前只来自 GitHub：通过 GitHub 官方
            API（在其限额之内）读取公开仓库，并从 GitHub
            的文件服务器读取固定版本下的少量必要文件（许可协议、零件清单、机器人描述文件、3D
            模型、照片）。
          </li>
          <li>
            每天一次：通过 GitHub 的 API 搜索新的公开机器人项目，并通过 arXiv
            的官方 API
            查找附有硬件链接的新机器人论文，均在其公布的限额之内；找到的内容由人工审核，再决定是否收录。
          </li>
          <li>
            除上述每日搜索外，只读取有人推荐或导入、或由 Robotheca
            收录的项目。除下文所述的链接检查外，它不访问其他网站，从不登录他人账号，也从不读取私有项目。
          </li>
          <li>
            不读取任何其他平台上的项目。在读取某个平台之前，我们会先征得该平台同意，并遵守其使用条款和
            robots.txt。
          </li>
          <li>
            每周检查一次机器人页面上的商店和项目链接是否仍然有效：每个链接只发送一次轻量请求，不读取页面内容，对同一网站每
            10 秒最多发送一次请求。它会先读取每个网站的
            robots.txt；如果网站不允许 RobothecaBot 或 AI
            爬虫访问，或其使用条款禁止此类访问，它就不会访问该网站。它不收集价格，也不收集任何内容。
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
        <p>本节为英文内容的中文译文；如有出入，以英文版本为准。</p>
      </div>
    </LegalPage>
  );
}
