# Question to Gitee: reading public repositories through the Open API

Draft for the owner of Robotheca to send (Phase 7, docs/PLAN.md). Not sent.

**Why we ask:** gitee.com's robots.txt disallows the Open API (`/api/v*`),
file trees and raw files; repository pages are allowed (survey of
2026-10-05, `docs/surveys/china-2026-10-05.md`). Robotheca checks every
robot against its files at a pinned commit, so it needs the file list and a
few files. Projects that also have a GitHub copy are read from GitHub; this
question is for the others (65 projects in the survey).

**Where to send it:** Gitee's official support or feedback channel (the
address was not verified during the survey: check it on gitee.com).

**Before sending:** fill in your name, make sure contact@robotheca.org
receives mail, and put a page describing the bot online at
https://robotheca.org/bot (the address the letter gives).

---

**Subject:** May we use the Gitee Open API to read public open-hardware repositories?

Hello,

I am [your name], the founder of Robotheca (robotheca.org, launching soon),
an open-source library of physical robots that links every robot to its
creator's own repository.

Many Chinese open-hardware robots live on Gitee, and we would like to list
them, with an English page and a clear link back to Gitee. To check a robot,
we need to read its file list and a few small files (license, parts list,
robot description) at a fixed commit. Your robots.txt disallows `/api/v*`,
so we are asking before doing anything.

Would it be acceptable for us to use the Open API v5 with a personal access
token to read public repositories, under these conditions?

- 65 public repositories, each re-checked at most once a week.
- At most one request per second, and an honest user agent such as
  `RobothecaBot/1.0 (+https://robotheca.org/bot)`.
- Read only: no cloning of whole repositories, and files are never re-hosted.
  Downloads always go to Gitee.
- Each repository's license is respected; the creator and Gitee are always
  credited; a project is removed quickly if its creator or Gitee asks.

If you prefer another method, please tell us which one.

Thank you,
[your name]
Robotheca, contact@robotheca.org

---

**主题：** 我们可以使用 Gitee Open API 读取公开的开源硬件仓库吗？

您好，

我是 [您的姓名]，Robotheca（robotheca.org，即将上线）的创始人。Robotheca 是一个开源实体机器人资料库，每个机器人都链接到创作者本人的仓库。

许多中国开源硬件机器人项目托管在 Gitee 上，我们希望展示这些项目，提供英文页面，并清楚地链接回 Gitee。为了核对一个机器人项目，我们需要在某个固定提交（commit）下读取它的文件列表和少量小文件（许可协议、零件清单、机器人描述文件）。由于贵站的 robots.txt 禁止访问 `/api/v*`，我们在采取任何行动之前先向您咨询。

请问我们能否在以下条件下，使用个人访问令牌通过 Open API v5 读取公开仓库？

- 65 个公开仓库，每个仓库最多每周复查一次。
- 最多每秒一次请求，并使用如实标明身份的 User-Agent，例如 `RobothecaBot/1.0 (+https://robotheca.org/bot)`。
- 只读：不克隆整个仓库，也绝不转存文件。所有下载都指向 Gitee。
- 遵守每个仓库的许可协议；始终注明创作者和 Gitee；如果创作者或 Gitee 提出要求，我们会尽快删除相关项目。

如果您希望我们采用其他方式，请告诉我们。

谢谢！
[您的姓名]
Robotheca，contact@robotheca.org
