# MSEC 选课板

面向 CityU MSEC4 的 2026/27 学年静态排课与选课参考网站。

## 功能

- 课程表、课程库和详情页均可切换 Semester A、Semester B 和 Summer Term，浏览器会记住上次选择的学期
- 各学期单独保存课程和班次。默认学期为 Semester A
- [Semester B](index.html?semester=b) 已收录 22 门课程、44 个 MSEC4 班次，快照时间为香港时间 2026 年 12 月 23 日 09:59。CS6521 和 EC6001 的培养方案学分均为 6，本学期各计 3 学分。CS6521 和 CS6534 时间待定，暂不参与冲突检查
- [Summer Term](index.html?semester=summer) 已收录 3 门选修课、4 个 MSEC4 班次，快照时间为香港时间 2026 年 12 月 23 日 14:38。CS6290 每周二、周三均有主课和 tutorial。CS6538 与 EC6001 互斥，均不可常规网页注册。CS6538 时间待定，暂不参与冲突检查。EC6001 共 6 学分，暑期计 3 学分
- 首页为交互式周课表；左侧悬停预览并添加，右侧课表覆盖层查看详情或删除
- 课程列表直接展示全部可选星期和时间，支持按星期筛选并切换主课 / tutorial 班次
- 自动标记时间冲突，选择保存在浏览器本地
- 左侧课程无需加入即可预览摘要、时段与评价标签
- 悬停右侧课表块可查看课程简介、时间地点和评价标签，并单独删除
- 独立课程库与详情页，展示先修、注册状态、教师及往届评价
- 每条学生经验保留原始链接，并与官方课表事实分开展示
- 原生 HTML / CSS / JavaScript，无依赖、无构建步骤

## 本地预览

在项目目录运行：

```powershell
python -m http.server 4173
```

然后打开 <http://localhost:4173>。

## GitHub Pages

仓库包含 `.github/workflows/pages.yml`。推送到 `main` 后，在仓库的 **Settings → Pages → Source** 选择 **GitHub Actions** 即可部署。

## 数据结构

课程按学年和学期存放。2026/27 学年包含三个目录，分别为 `data/2026-27/semester-a/`、`data/2026-27/semester-b/` 和 `data/2026-27/summer-term/`。

- `courses/index.json` 保存该学期的课程索引和课表快照时间
- `sections/<课号>.json` 保存该学期的可选班次

以下评价和来源由各学期共享。

- `data/reviews/<课号>.json`：每门课程独立的评价摘要和标签
- `data/sources.json`：学生经验的原始来源链接
- `data/source-reviews/<来源ID>.json`：从每个原始来源中按课程提取的评价原文

修改课程、班次或评价时，直接编辑对应课号的小文件即可。新增课程、评价来源与提交前检查的完整步骤见 [开发与数据维护文档](DEVELOPMENT.md)。

课程名额与注册状态会变化；学生评价具有主观性，也可能因学期和教师变化而失效。选课请以 CityU 最新通知为准。
