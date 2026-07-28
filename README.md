# MSEC 选课板

面向 CityU MSEC4 的 Semester A 2026/27 静态排课与选课参考网站。

## 功能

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

- `data/courses/index.json`：20 门课程的基本信息索引
- `data/sections/<课号>.json`：每门课程独立的可选班次
- `data/reviews/<课号>.json`：每门课程独立的评价摘要和标签
- `data/sources.json`：学生经验的原始来源链接
- `data/source-reviews/<来源ID>.json`：从每个原始来源中按课程提取的评价原文
- `data/raw/`：原始课表快照、`choice.txt` 和拆分前的整理数据，仅用于追溯

修改课程、班次或评价时，直接编辑对应课号的小文件即可。新增课程、评价来源、整体重生成与提交前校验的完整步骤见 [开发与数据维护文档](DEVELOPMENT.md)。

> `scripts/split-data.ps1` 会从 `data/raw/` 整体重写结构化数据。运行前请先阅读开发文档中的覆盖说明，避免丢失尚未同步回原始文件的手工修改。

课程名额与注册状态会变化；学生评价具有主观性，也可能因学期和教师变化而失效。选课请以 CityU 最新通知为准。
