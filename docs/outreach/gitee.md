To: git@oschina.cn
Cc: (none)
Subject: May we use the Gitee Open API to read public open-hardware repositories? / 我们可以使用 Gitee Open API 读取公开的开源硬件仓库吗？

Hello,

I am Klajdi Haka, the founder of Robotheca (https://robotheca.org, open in public beta since October 2026, 270 robots so far), an open-source library of physical robots that links every robot to its creator's own repository.

Many Chinese open-hardware robots live on Gitee, and we would like to list them on Robotheca. Each gets an English page that credits its creator and Gitee and links back to the Gitee repository. To check a robot, we need its file list and a few files (license, parts list, robot description, 3D model) at a fixed commit. Your robots.txt disallows /api/v*, so we are asking before doing anything.

Would it be acceptable for us to read 65 public repositories through the Open API v5, with a personal access token, on these conditions?

- Each repository re-checked at most once a week, at most one request per second, with an honest user agent: RobothecaBot/1.0 (+https://robotheca.org/bot). That page explains what the bot reads today (GitHub only, nothing else until a platform agrees) and how to reach us.
- Read only, with no cloning of whole repositories. We never re-host source files: every download goes to Gitee. For robots whose license allows redistribution, we show a lightweight 3D preview converted from their files, crediting the creator and linking to the original.
- Each build guide that has a license is translated into English with an AI model, labelled "Machine-translated by Robotheca from the original in Chinese", with a link to the original and credit to its creator.
- Each repository's license is respected, and a translation or a project is removed quickly if its creator or Gitee asks, at contact@robotheca.org.

If you prefer another method, please tell us which one.

Thank you,

Klajdi Haka
Robotheca
contact@robotheca.org
https://robotheca.org

---

您好，

我是 Klajdi Haka，Robotheca（https://robotheca.org，已于 2026 年 10 月开放公开测试，目前收录 270 个机器人）的创始人。Robotheca 是一个开源实体机器人资料库，每个机器人都链接到创作者本人的仓库。

许多中国开源硬件机器人项目托管在 Gitee 上，我们希望在 Robotheca 上展示这些项目：每个项目有一个英文页面，注明创作者和 Gitee，并链接回 Gitee 仓库。为了核对一个机器人项目，我们需要在某个固定提交（commit）下读取它的文件列表和少量文件（许可协议、零件清单、机器人描述文件、3D 模型）。由于贵站的 robots.txt 禁止访问 /api/v*，我们在采取任何行动之前先向您咨询。

请问我们能否在以下条件下，使用个人访问令牌通过 Open API v5 读取 65 个公开仓库？

- 每个仓库最多每周复查一次，最多每秒一次请求，并使用如实标明身份的 User-Agent：RobothecaBot/1.0 (+https://robotheca.org/bot)。该页面说明了程序目前读取哪些内容（目前只读取 GitHub，在获得其他平台同意之前不读取任何其他平台）以及如何联系我们。
- 只读，不克隆整个仓库。我们绝不转存源文件，所有下载都指向 Gitee。对于许可协议允许再分发的机器人，我们会展示由其文件转换而来的轻量 3D 预览，注明创作者并链接到原仓库。
- 使用 AI 模型将每篇有许可协议的制作教程翻译成英文，明确标注"由 Robotheca 根据中文原文机器翻译"，附原文链接，并注明创作者。
- 遵守每个仓库的许可协议；如果创作者或 Gitee 提出要求，我们会尽快删除相关翻译或项目，联系邮箱：contact@robotheca.org。

如果您希望我们采用其他方式，请告诉我们。

谢谢！

Klajdi Haka
Robotheca
contact@robotheca.org
https://robotheca.org
