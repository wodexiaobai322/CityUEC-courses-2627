# MSEC 选课板

面向 CityU MSEC4 的 Semester A 2026/27 静态排课与选课参考网站。

## 功能

- 首页为交互式周课表，可搜索、添加或单独删除课程
- 课程列表直接展示可选星期和时间，并可切换主课 / tutorial 班次
- 自动标记时间冲突，选择保存在浏览器本地
- 悬停课表块可查看课程简介、时间地点和评价标签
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
- `data/raw/`：原始课表快照、`choice.txt` 和拆分前的整理数据，仅用于追溯

修改课程、班次或评价时，直接编辑对应课号的小文件即可。运行以下命令可从 `data/raw/` 重新生成结构化数据：

```powershell
pwsh -NoLogo -NoProfile -File scripts/split-data.ps1
```

课程名额与注册状态会变化；学生评价具有主观性，也可能因学期和教师变化而失效。选课请以 CityU 最新通知为准。
