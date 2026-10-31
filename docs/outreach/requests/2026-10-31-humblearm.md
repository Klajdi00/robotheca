# Creator request 1: HumbleArm (posted 2026-10-31)

From the template docs/outreach/creator-request.md (OK'd 2026-10-30, with
the owner's three changes). **The owner's OK 2026-10-31; posted from the
owner's account (Klajdi00) the same day, 14:43 UTC:**
https://github.com/XiangxingZ/HumbleArm-Simplest-Desktop-Six-Axis-Robotic-Arm-/issues/1
(checked again just before: no issue, no licence, not archived). Signed
"Robotheca (contact@robotheca.org)": the owner gave no name for
"[your name]". No follow-up unless the creator answers.

## Why this robot first

- **One item missing, the one that matters most: a licence.** HumbleArm
  scores 83 and its only blocker is that it has no licence (audit
  2026-10-29, group C). Without one, Robotheca withholds its photo, shows
  "Well documented, no license", and nobody may safely reuse the design.
  Its cost (about ¥200) and a priced parts table are already in its
  README.
- **The pace checks, read through the GitHub API on 2026-10-31:** last
  commit 2026-08-23 (inside 12 months); not archived; issues open; no
  issue ever filed on the repository, so none from us; no licence file at
  the root (README.md, README_EN.md, Dockerfile, Hardware_files, Images,
  control, libraries, requirements.txt, sim, six_arm_ino, workspace).
- **The robot page is live and right:** robotheca.org/robots/humblearm
  (HTTP 200, "Well documented, no license", the creator's repository
  linked at commit 41cc364).
- **Language:** the README is Chinese first, with an English version
  (README_EN.md), so the issue is in English with a Chinese translation
  below it.
- **The personal sentence** uses only facts from the creator's README:
  Arduino UNO, a 16-channel I2C servo board, six servos, about ¥200, a
  slider GUI, an inverse-kinematics solver (control/end_control/
  ik_solver.py) and a Monte Carlo workspace analysis.

## The issue

On github.com/XiangxingZ/HumbleArm-Simplest-Desktop-Six-Axis-Robotic-Arm-/issues,
from the owner's GitHub account.

**Title:** A few details that would help people rebuild HumbleArm /
一些能帮助大家复刻 HumbleArm 的小建议

---

Hi XiangxingZ,

Thank you for sharing HumbleArm: it is listed on Robotheca, an open-source
robot library that shows builders the files, parts and costs of robots
they can rebuild: https://robotheca.org/robots/humblearm

A six-axis arm controlled from ROS with only an Arduino UNO, a 16-channel
I2C servo board and six hobby servos, for about ¥200, that still comes
with a slider GUI, an inverse-kinematics solver and a Monte Carlo
workspace analysis: that is a lot to learn from at that price.

People who want to build it would find it easier with one thing:

- **A licence file.** A `LICENSE` file says what others may do with your
  design and code. Without one, others can't tell whether they may reuse
  or share your design and code. Any open licence you choose works (for
  example CERN-OHL for hardware and MIT or GPL for code).

That's all: no account or form needed; we read the update from the
repository. If you'd rather not have HumbleArm on Robotheca, just say so
here and we will take the page down.

Thanks again for publishing it,
[your name], Robotheca (contact@robotheca.org)

---

你好 XiangxingZ，

感谢你分享 HumbleArm！它已收录在 Robotheca 上。Robotheca 是一个开源机器人资料库，向想要动手制作的人展示可以复刻的机器人的文件、零件和成本：https://robotheca.org/robots/humblearm

只用一块 Arduino UNO、一块 16 路 I2C 舵机驱动板和六个舵机，花大约 ¥200，就能通过 ROS 控制一台六轴机械臂，而且还配有滑块 GUI、逆运动学求解器和蒙特卡洛工作空间分析：这个价格下能学到的东西非常多。

想要动手制作的人，如果有下面这一项会更方便：

- **一个许可证文件。** `LICENSE` 文件说明别人可以如何使用你的设计和代码。没有它，别人无法确定是否可以复用或分享你的设计和代码。任何你选择的开源许可证都可以（例如硬件用 CERN-OHL，代码用 MIT 或 GPL）。

就这些：不需要注册账号或填写表单，我们会从仓库读取更新。如果你不希望 HumbleArm 出现在 Robotheca 上，直接在这里告诉我们，我们会下架该页面。

再次感谢你的开源分享，
[你的名字]，Robotheca（contact@robotheca.org）
