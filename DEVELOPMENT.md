# MSEC 选课板开发与数据维护

本文面向维护课程、班次、评价与页面功能的开发者。项目使用原生 HTML、CSS 和 JavaScript，不需要安装依赖或执行构建，适合直接部署到 GitHub Pages。

## 1. 项目结构

```text
.
├── index.html                    # 首页：课程筛选、悬停预览和周课表
├── courses.html                  # 课程库
├── course.html                   # 课程详情页，通过 ?code=CS5187 指定课程
├── assets/
│   ├── shared.js                 # 数据加载、选课本地存储和通用工具
│   ├── planner.js                # 首页筛选、班次选择、冲突检测和课表渲染
│   ├── catalog.js                # 课程库筛选与卡片渲染
│   ├── course.js                 # 课程详情、班次和来源渲染
│   └── styles.css                # 全站样式及响应式布局
├── data/
│   ├── courses/index.json        # 项目信息和课程基本资料索引
│   ├── sections/<课程代码>.json  # 每门课的可选主课与 tutorial
│   ├── reviews/<课程代码>.json   # 每门课的推荐等级、摘要和标签
│   ├── sources.json              # 评价所引用的原始链接
│   ├── source-reviews/<来源ID>.json # 每个来源按课程拆分的评价原文
│   └── raw/                      # 原始课表和拆分前资料，只用于追溯或整体重生成
├── scripts/
│   ├── validate.ps1              # 数据关系、格式及关键页面功能校验
│   └── split-data.ps1            # 从 data/raw/ 整体重生成结构化数据
└── .github/workflows/pages.yml   # GitHub Pages 部署工作流
```

`assets/shared.js` 首先读取 `data/courses/index.json` 和 `data/sources.json`，再读取对应的班次、评价与来源原文文件，最终组合成页面使用的完整课程对象。因此，索引中的每门课程都必须同时存在同名的班次文件和评价文件；每个来源也必须存在同名的来源原文文件。

用户选择的课程和班次保存在浏览器 `localStorage` 中，键名为 `msec-planner-selections-v1`。修改课程代码或 CRN 后，旧的本地选择可能无法匹配；测试时可在页面点击“清空课表”，或在浏览器开发者工具中删除该键。

## 2. 本地运行与校验

由于页面使用 `fetch` 读取 JSON，不能直接双击 HTML 文件。请在项目根目录启动静态服务器：

```powershell
python -m http.server 4173
```

然后访问 <http://localhost:4173>。修改 HTML、CSS、JavaScript 或 JSON 后刷新页面即可，无需构建。

提交修改前运行：

```powershell
pwsh -NoLogo -NoProfile -File .\scripts\validate.ps1
git diff --check
```

校验脚本会检查课程与文件的对应关系、评价来源、CRN 唯一性、星期和时间格式，以及页面所需的关键交互标记。

> 当前 `scripts/validate.ps1` 固定要求 20 门课程和 50 个班次。增加或删除课程、班次时，需同步修改脚本中的这两个数量，否则校验会按预期失败。

## 3. 推荐的数据维护方式

日常增加或修改少量课程时，直接编辑 `data/courses/`、`data/sections/`、`data/reviews/`、`data/sources.json` 和 `data/source-reviews/`。这种方式文件较小，修改容易审查，也不会影响其他课程。

一次完整的新课程至少涉及三个位置：

1. 在 `data/courses/index.json` 的 `courses` 数组中增加课程。
2. 新建 `data/sections/<课程代码>.json`。
3. 新建 `data/reviews/<课程代码>.json`。

如果评价引用了新的资料，还要在 `data/sources.json` 增加来源。文件名和各处课程代码应完全一致，并统一使用大写，例如 `CS5187`。

## 4. 增加新课程

### 4.1 增加课程索引

在 `data/courses/index.json` 的 `courses` 数组加入：

```json
{
  "code": "XX5000",
  "requirement_type": "elective",
  "programme_title": "Example Course",
  "schedule_title": "Example Course",
  "title_changed": false,
  "credits": 3,
  "remarks": "CB",
  "prerequisites": "Nil",
  "exclusive_course": "Nil",
  "summary": {
    "web": "Y",
    "available": "60",
    "capacity": "60",
    "medium": "English"
  },
  "section_count": 2
}
```

| 字段 | 说明 |
| --- | --- |
| `code` | 唯一课程代码，也是班次和评价文件名 |
| `requirement_type` | `core` 表示核心课，`elective` 表示选修课 |
| `programme_title` | 培养方案中的课程名，页面主要显示此字段 |
| `schedule_title` | 官方课表中的课程名 |
| `title_changed` | 两个课程名是否不同，布尔值 |
| `credits` | 课程总学分 |
| `remarks` | 开课院系或官方备注的简写 |
| `prerequisites` | 先修要求；没有时写 `Nil` |
| `exclusive_course` | 互斥课程；没有时写 `Nil` |
| `summary` | 官方课表中汇总的注册方式、余量、容量和授课语言 |
| `section_count` | 对应班次文件内的对象总数，包括 0 学分 tutorial |

### 4.2 新建班次文件

新建 `data/sections/XX5000.json`。根节点必须始终是数组，即使只有一个班次：

```json
[
  {
    "crn": "19991",
    "section": "C01",
    "credits": 3,
    "web": "Y",
    "available": "60",
    "capacity": "60",
    "date": "31/08/2026 - 28/11/2026",
    "day": "M",
    "time": "09:00 - 10:50",
    "building": "LI",
    "room": "3508",
    "instructor": "Example Teacher",
    "medium": "English",
    "notes": [
      "only for Programme: MSEC4"
    ]
  },
  {
    "crn": "19992",
    "section": "T01",
    "credits": 0,
    "web": "Y",
    "available": "60",
    "capacity": "60",
    "date": "31/08/2026 - 28/11/2026",
    "day": "M",
    "time": "11:00 - 11:50",
    "building": "LI",
    "room": "3508",
    "instructor": "Example Teacher",
    "medium": "English",
    "notes": []
  }
]
```

| 字段 | 说明 |
| --- | --- |
| `crn` | 班次唯一标识；全站不能重复，建议保留为字符串 |
| `section` | 班次名称，如 `C01`、`C61`、`T01` |
| `credits` | 大于 0 时视为主课，等于 0 时视为 tutorial/附属班次 |
| `web` | `Y` 表示可网页注册，`N` 表示需要其他注册安排 |
| `available` / `capacity` | 课表快照中的余量和容量，可保留为字符串 |
| `date` | 授课日期范围，供详情页显示 |
| `day` | `M` 周一、`T` 周二、`W` 周三、`R` 周四、`F` 周五 |
| `time` | 必须为 `HH:mm - HH:mm`，例如 `09:00 - 10:50` |
| `building` / `room` | 教学楼和教室 |
| `instructor` | 教师姓名 |
| `medium` | 授课语言 |
| `notes` | 字符串数组，可为空数组 |

一门课程有多个可选时间时，把每个主课班次分别写成一个对象。首页会展示所有主课日期，并允许用户选择其中一个。Tutorial 同样逐个添加；现有代码会优先按班次数字后缀匹配主课与 tutorial，例如 `C01` 默认配对 `T01`。

当前数据模型的每条班次记录只支持一个 `day` 和一个 `time`，并要求 CRN 全站唯一。如果同一个 CRN 固定跨多个星期或时段上课，不能仅靠增加重复 CRN 的对象来表示，需要先扩展班次结构、课表渲染、冲突检测和校验脚本。

### 4.3 添加初始评价

每门索引课程都必须有评价文件。尚无可靠评价时，也要新建 `data/reviews/XX5000.json`：

```json
{
  "course_code": "XX5000",
  "level": "unknown",
  "verdict": "暂无评价",
  "summary": "本地资料没有足够信息，暂不作判断。",
  "tags": [],
  "source_ids": [],
  "last_updated": "2026-07-28"
}
```

最后更新 `scripts/validate.ps1` 中课程总数和班次总数，运行校验，并在首页、课程库和 `course.html?code=XX5000` 三处检查显示。

## 5. 增加或修改评价

评价文件位于 `data/reviews/<课程代码>.json`：

```json
{
  "course_code": "CS5187",
  "level": "strong",
  "verdict": "优先考虑",
  "summary": "多份本地经验一致推荐。通常为两次作业加个人项目，期末开卷。",
  "tags": [
    "难度较低",
    "期末开卷",
    "个人项目"
  ],
  "source_ids": [
    "ec_summary",
    "cs5187_guide"
  ],
  "last_updated": "2026-07-28"
}
```

| 字段 | 说明 |
| --- | --- |
| `course_code` | 必须与文件名及课程索引中的代码一致 |
| `level` | 控制评价徽标样式，取值见下表 |
| `verdict` | 简短结论，如“优先考虑”“谨慎选择” |
| `summary` | 对本地资料的综合摘要，应区分事实与主观体验 |
| `tags` | 简短、可扫读的评价标签数组；首页最多展示前三个 |
| `source_ids` | 所依据的来源 ID，必须存在于 `data/sources.json` |
| `last_updated` | 本次核对评价的日期，格式 `YYYY-MM-DD` |

现有界面支持的 `level`：

| 值 | 建议用途 |
| --- | --- |
| `strong` | 多个来源一致强烈推荐 |
| `good` | 整体推荐，但可能存在少量取舍 |
| `core` | 核心课相关的中性提示 |
| `research` | 偏研究、理论或学术导向 |
| `caution` | 有明显风险或多个来源建议谨慎 |
| `unknown` | 信息不足，暂不判断 |

更新评价时建议：

1. 先把新资料登记到 `data/sources.json`，并建立对应的来源原文文件，不要只在摘要中写链接。
2. 综合多条资料后再更新 `summary`、`tags` 和 `level`，避免把单一主观体验写成确定事实。
3. 课程考核、教师和给分可能随学期变化；摘要中保留必要的时间背景。
4. 同步更新 `source_ids` 和 `last_updated`。

## 6. 增加评价来源

`data/sources.json` 是以来源 ID 为键的对象。新增来源时选用稳定、简短且唯一的 ID：

```json
{
  "new_course_review": {
    "title": "XX5000 课程体验",
    "url": "https://example.com/original-post",
    "platform": "原始平台名称",
    "note": "说明该来源涉及的课程和信息范围。"
  }
}
```

实际编辑时把该字段合并到现有根对象中，不要用示例覆盖整个文件。随后新建 `data/source-reviews/new_course_review.json`：

```json
{
  "source_id": "new_course_review",
  "course_reviews": {
    "XX5000": "从原始帖子中提取的 XX5000 完整评价段落。只删除其他课程、话题标签和无关评论，不要改写成摘要。"
  }
}
```

一个来源涉及多门课程时，在 `course_reviews` 中继续增加课程代码字段。最后将 `new_course_review` 加到相应评价文件的 `source_ids` 数组。详情页会把链接与当前课程的原文摘录组合显示；校验脚本会拒绝不存在的来源 ID、缺少摘录文件或缺少当前课程摘录的引用。

原文摘录应遵循以下规则：

1. 保留与该课程有关的完整评价、考核构成和结论，不只摘一句推荐语。
2. 删除同一帖子中的其他课程内容、作者背景、推广口令、话题标签和无关评论。
3. 不把原文改写成项目维护者的判断；必要的空白、标点和大小写规范化应不改变原意。
4. 每个 `course_reviews` 字段必须能与评价文件中的 `source_ids` 一一对应。

来源应尽量指向原始内容，而不是搜索结果、转载或截图。官方课表链接不放在这里，它由 `data/courses/index.json` 根级的 `source_url` 统一管理。

## 7. 修改现有班次或增加新班次

只修改某门课的时间、教师、地点或名额时，编辑对应的 `data/sections/<课程代码>.json`，并同步更新课程索引中的：

- `section_count`：班次文件中的对象总数。
- `summary.available` 和 `summary.capacity`：如果官方汇总数据发生变化。
- `summary.web` 和 `summary.medium`：如果课程级汇总状态发生变化。
- 根级 `schedule_as_of`：本次官方课表快照时间。

增加或删除班次后还需同步调整 `scripts/validate.ps1` 中固定的班次总数。更改已有 CRN 会影响用户浏览器中保存的选课记录，发布说明中应提示用户重新选择该课程。

## 8. 从原始资料整体重生成

`data/raw/` 保留了本项目建立时使用的原始资料：

- `msec4_semester_a_2026_27_courses.json`：包含完整课程与 `eligible_sections` 的课表快照。
- `recommendations.js`：拆分前的评价和来源数据。
- `choice.txt`：最初收集的选课经验，仅用于追溯。

需要整体更新学期课表时，先维护前两个文件，再运行：

```powershell
pwsh -NoLogo -NoProfile -File .\scripts\split-data.ps1
```

> **覆盖警告：** `split-data.ps1` 会重写 `data/courses/index.json`、全部对应的 `data/sections/*.json`、`data/reviews/*.json` 和 `data/sources.json`。如果结构化文件中有尚未同步回 `data/raw/` 的手工修改，运行后会丢失。`data/source-reviews/` 不会被该脚本覆盖，但重生成后仍需检查新的 `source_ids` 是否都有对应摘录。执行前先检查 `git status` 和 `git diff`，执行后再次检查差异并运行校验。

脚本只会为原始课表中出现的课程写文件，不会自动清理已经不存在的旧课程文件；旧文件虽然不会被页面索引加载，但应人工确认是否需要保留。脚本还会把所有评价的 `last_updated` 写为脚本内固定日期，更新数据时应同步修改该日期逻辑。

## 9. 页面开发约定

- 三个页面都先加载 `assets/shared.js`，再加载各自的页面脚本。
- 课程详情页按“学生经验摘要 → 课程事实 → 可选班次 → 原始来源与评价原文”排列；来源板块保持在班次下方。
- 页面输出外部数据时使用 `MSEC.escapeHtml`，避免课程资料被当作 HTML 执行。
- 课程详情链接使用 `course.html?code=<课程代码>`。
- 星期显示统一使用 `MSEC.DAY_NAMES`，新增星期编码时需同时更新校验脚本和课表布局。
- 选课保存结构以课程代码为键，记录 `primaryCrn` 和 `tutorialCrn`；修改该结构时应更换 localStorage 键版本或提供迁移逻辑。
- 保持项目无构建依赖；新增静态资源时使用相对路径，确保 GitHub Pages 子路径部署可用。

## 10. 提交前检查清单

- 新课程已同时加入索引、班次文件和评价文件。
- `section_count` 等于班次文件中的对象数。
- 每门课至少有一个 `credits > 0` 的主课班次。
- 所有 CRN 唯一，星期代码和时间格式正确。
- 所有 `source_ids` 都能在 `data/sources.json` 中找到。
- 每个 `source_id` 都有同名来源原文文件，并包含当前课程的非空摘录。
- 原始链接可打开，评价摘要没有把主观经验写成官方事实。
- 首页可筛选并添加课程，多班次可以切换，课表时间位置正确。
- 课程库和详情页能显示评价、班次与来源。
- 桌面和窄屏下没有遮挡或溢出。
- `scripts/validate.ps1` 和 `git diff --check` 均通过。

GitHub Pages 工作流会在推送到 `main` 后部署静态文件。首次使用时，需要在仓库 **Settings → Pages → Source** 中选择 **GitHub Actions**。
