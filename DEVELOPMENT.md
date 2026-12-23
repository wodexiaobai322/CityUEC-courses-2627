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
│   ├── 2026-27/                  # 学年
│   │   ├── semester-a/
│   │   │   ├── courses/index.json       # 本学期课程索引和课表快照
│   │   │   └── sections/<课程代码>.json # 本学期主课与 tutorial
│   │   ├── semester-b/           # 与 semester-a 结构相同
│   │   └── summer-term/          # 与 semester-a 结构相同
│   ├── reviews/<课程代码>.json   # 每门课的推荐等级、摘要和标签
│   ├── sources.json              # 评价所引用的原始链接
│   └── source-reviews/<来源ID>.json # 每个来源按课程拆分的评价原文
└── .github/workflows/pages.yml   # GitHub Pages 部署工作流
```

### 学期和数据目录

每学年使用一个目录，例如 `data/2026-27/`。每个学期独立维护 `courses/index.json` 和 `sections/`，即使课号相同，班次、名额和快照时间也可能不同。`assets/shared.js` 中的 `ACADEMIC_YEAR` 指定当前学年，`SEMESTERS` 将学期参数映射到子目录。以下维护示例均以 2026/27 学年的 Semester A 为例。

| 学期 | URL 参数 | 课程索引 | 班次目录 |
| --- | --- | --- | --- |
| Semester A | `semester=a` | `data/2026-27/semester-a/courses/index.json` | `data/2026-27/semester-a/sections/` |
| Semester B | `semester=b` | `data/2026-27/semester-b/courses/index.json` | `data/2026-27/semester-b/sections/` |
| Summer Term | `semester=summer` | `data/2026-27/summer-term/courses/index.json` | `data/2026-27/summer-term/sections/` |

新学期尚未收录数据时，保持索引中的 `courses` 为空数组，页面会显示提示。发布课表时，按下文格式填写该学期的课程索引和 `schedule_as_of`，在同一学期的 `sections/` 目录中添加各课号的班次文件。各学期共用 `data/reviews/`、`data/sources.json` 和 `data/source-reviews/`。每门课都需要同名评价文件，每个来源都需要同名原文文件。

浏览器使用 `localStorage` 的 `msec-planner-semester-2026-27` 记住学期。URL 中的学期参数优先，未带学期参数的旧课程详情链接仍打开 Semester A。Semester A 沿用 `msec-planner-selections-v1` 保存选课，另两个学期分别追加 `-2026-27-b` 和 `-2026-27-summer`。更改课号或 CRN 后，旧的本地选择可能无法匹配。页面上的“清空”只影响当前学期。

## 2. 本地运行与检查

由于页面使用 `fetch` 读取 JSON，不能直接双击 HTML 文件。请在项目根目录启动静态服务器：

```powershell
python -m http.server 4173
```

然后访问 <http://localhost:4173>。修改 HTML、CSS、JavaScript 或 JSON 后刷新页面即可，无需构建。

提交修改前运行格式检查：

```powershell
git diff --check
```

数据关系和页面行为按本文末尾的检查清单人工核对。

## 3. 推荐的数据维护方式

日常增加或修改少量课程时，直接编辑 `data/2026-27/semester-a/courses/`、`data/2026-27/semester-a/sections/`、`data/reviews/`、`data/sources.json` 和 `data/source-reviews/`。这种方式文件较小，修改容易审查，也不会影响其他课程。

一次完整的新课程至少涉及三个位置：

1. 在 `data/2026-27/semester-a/courses/index.json` 的 `courses` 数组中增加课程。
2. 新建 `data/2026-27/semester-a/sections/<课程代码>.json`。
3. 检查共享的 `data/reviews/<课程代码>.json`，仅在缺失时新建。

如果评价引用了新的资料，还要在 `data/sources.json` 增加来源。文件名和各处课程代码应完全一致，并统一使用大写，例如 `CS5187`。

## 4. 增加新课程

### 4.1 增加课程索引

在 `data/2026-27/semester-a/courses/index.json` 的 `courses` 数组加入：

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
| `credits` | 培养方案中的课程总学分 |
| `schedule_credits` | 本学期课表学分，和总学分不同时填写，排课合计优先使用此值 |
| `remarks` | 开课院系或官方备注的简写 |
| `prerequisites` | 先修要求；没有时写 `Nil` |
| `additional_requirements` | 可选，补充 Banweb 另列的 MSEC 修读条件，例如最低已修学分。详情页与先修要求一同展示 |
| `exclusive_course` | 互斥课程；没有时写 `Nil` |
| `summary` | 官方课表中汇总的注册方式、余量、容量和授课语言 |
| `section_count` | 对应班次文件内的对象总数，包括 0 学分 tutorial |

### 4.2 新建班次文件

新建 `data/2026-27/semester-a/sections/XX5000.json`。根节点必须始终是数组，即使只有一个班次：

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
| `crn` | 班次唯一标识，同一学期内不能重复，建议保留为字符串 |
| `section` | 班次名称，如 `C01`、`C61`、`T01` |
| `credits` | 大于 0 时视为主课，等于 0 时视为 tutorial/附属班次 |
| `web` | `Y` 表示可网页注册，`N` 表示需要其他注册安排 |
| `available` / `capacity` | 课表快照中的余量和容量，可保留为字符串 |
| `date` | 授课日期范围，供详情页显示 |
| `day` | `M` 周一、`T` 周二、`W` 周三、`R` 周四、`F` 周五 |
| `time` | 有排课时为 `HH:mm - HH:mm`，例如 `09:00 - 10:50` |
| `building` / `room` | 教学楼和教室 |
| `instructor` | 教师姓名 |
| `medium` | 授课语言 |
| `notes` | 字符串数组，可为空数组 |

只收录对 MSEC4 开放的班次。课程索引中的名额汇总沿用 Banweb 课程列表的数值，可能包含其他专业的名额。若 Banweb 未列时间，保留空的 `day` 和 `time`，页面显示“时间待定”并跳过冲突检查。同一班次同一时段有多个地点时，将其余地点写入 `additional_locations` 数组，每项包含 `building` 和 `room`。

一门课程有多个可选时间时，把每个主课班次分别写成一个对象。首页会展示所有主课日期，并允许用户选择其中一个。Tutorial 同样逐个添加。默认先匹配去掉首字母后的完整班次后缀，例如 `C01` 配对 `T01`，再尝试匹配班次的第二个字符。两者都不匹配时留空。

同一 CRN 每周有多个固定上课时段时，首个时段写在班次的 `day` 和 `time` 中，其余时段写入 `additional_meetings`，共用同一班次的日期范围、地点和教师。例如暑期 CS6290 C01 在周二和周三上课，首个时段为周二，另填 `"additional_meetings": [{"day": "W", "time": "15:00 - 16:50"}]`。星期筛选匹配主课的任一时段，课表渲染和冲突检测逐时段处理，选课仍按 CRN 保存，学分按课程计算一次。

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

最后在首页、课程库和 `course.html?code=XX5000` 三处检查显示。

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

来源可附上公开昵称 `author` 和笔记发布日期 `published_at`（`YYYY-MM-DD`）。详情页会将它们与平台名称一同显示。链接使用原帖固定地址，去掉临时访问参数。

一个来源涉及多门课程时，在 `course_reviews` 中继续增加课程代码字段。最后将 `new_course_review` 加到相应评价文件的 `source_ids` 数组。详情页会把链接与当前课程的原文摘录组合显示；维护时必须人工确认来源 ID 存在、摘录文件同名，并包含当前课程的非空摘录。

原文摘录应遵循以下规则：

1. 保留与该课程有关的完整评价、考核构成和结论，不只摘一句推荐语。
2. 删除同一帖子中的其他课程内容、作者背景、推广口令、话题标签和无关评论。
3. 不把原文改写成项目维护者的判断；必要的空白、标点和大小写规范化应不改变原意。
4. 每个 `course_reviews` 字段必须能与评价文件中的 `source_ids` 一一对应。

来源应尽量指向原始内容，而不是搜索结果、转载或截图。官方课表链接不放在这里，它由 `data/2026-27/semester-a/courses/index.json` 根级的 `source_url` 统一管理。

## 7. 修改现有班次或增加新班次

只修改某门课的时间、教师、地点或名额时，编辑对应的 `data/2026-27/semester-a/sections/<课程代码>.json`，并同步更新课程索引中的：

- `section_count`：班次文件中的对象总数。
- `summary.available` 和 `summary.capacity`：如果官方汇总数据发生变化。
- `summary.web` 和 `summary.medium`：如果课程级汇总状态发生变化。
- 根级 `schedule_as_of`：本次官方课表快照时间。

更改已有 CRN 会影响用户浏览器中保存的选课记录，发布说明中应提示用户重新选择该课程。

## 8. 页面开发约定

- 三个页面都先加载 `assets/shared.js`，再加载各自的页面脚本。
- 课程详情页按“学生经验摘要 → 课程事实 → 可选班次 → 原始来源与评价原文”排列；来源板块保持在班次下方。
- 页面输出外部数据时使用 `MSEC.escapeHtml`，避免课程资料被当作 HTML 执行。
- 站内链接通过 `MSEC.pageUrl` 保留当前学期，例如 `course.html?code=CS5187&semester=a`。
- 星期显示统一使用 `MSEC.DAY_NAMES`，新增星期编码时需同时更新课表布局。
- 选课保存结构以课程代码为键，记录 `primaryCrn` 和 `tutorialCrn`；修改该结构时应更换 localStorage 键版本或提供迁移逻辑。
- 保持项目无构建依赖；新增静态资源时使用相对路径，确保 GitHub Pages 子路径部署可用。

## 9. 提交前检查清单

- 新课程已同时加入索引、班次文件和评价文件。
- `section_count` 等于班次文件中的对象数。
- 每门课至少有一个 `credits > 0` 的主课班次。
- 同一学期内所有 CRN 唯一，星期代码和时间格式正确。
- 所有 `source_ids` 都能在 `data/sources.json` 中找到。
- 每个 `source_id` 都有同名来源原文文件，并包含当前课程的非空摘录。
- 原始链接可打开，评价摘要没有把主观经验写成官方事实。
- 三个页面可以切换学期，跳转和刷新后学期一致，切回原学期可恢复已选班次。
- 首页可筛选并添加课程，多班次可以切换，课表时间位置正确。
- 课程库和详情页能显示评价、班次与来源。
- 桌面和窄屏下没有遮挡或溢出。
- `git diff --check` 通过。

GitHub Pages 工作流会在推送到 `main` 后部署静态文件。首次使用时，需要在仓库 **Settings → Pages → Source** 中选择 **GitHub Actions**。
