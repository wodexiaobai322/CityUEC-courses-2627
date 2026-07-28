window.MSEC_RECOMMENDATIONS = {
  sources: {
    overview: {
      title: "香港城市大学泛 CS / IS 系选课指北",
      url: "http://xhslink.cn/o/98wnU5Mazs0",
      platform: "小红书",
      note: "涵盖 MSEC 核心课、CS 学术向课程及 IS 课程的总体建议。"
    },
    ec_summary: {
      title: "EC Semester A 安全下车",
      url: "http://xhslink.cn/o/4QCGDGCwma0",
      platform: "小红书",
      note: "涉及 CS5187、CS5285、EC5001、IS5414 与 IS6335。"
    },
    ec_review: {
      title: "CityU EC Semester A 课程简评",
      url: "http://xhslink.cn/o/4Uxnptv3TGX",
      platform: "小红书",
      note: "记录考勤、作业、考试形式和主观推荐等级。"
    },
    cs_review: {
      title: "CityU CS 课程评价（一）",
      url: "http://xhslink.cn/o/8Bf4AHZNHAi",
      platform: "小红书",
      note: "涉及 CS5481、CS5222、CS5187 与 EC5001。"
    },
    ec_sharp: {
      title: "CityU EC Semester A 选课锐评（上）",
      url: "http://xhslink.cn/o/4kPz9LzXM7b",
      platform: "小红书",
      note: "详细记录 CS5222、CS5285 与 CS5481 的成绩构成。"
    },
    ec_update: {
      title: "CityU EC 选课分享（更新中）",
      url: "http://xhslink.cn/o/AW3uT4JVBvr",
      platform: "小红书",
      note: "涉及 AC5803、CS5285、CS5187 与 EC5001。"
    },
    fall_review: {
      title: "CityU 25 Fall 选课",
      url: "http://xhslink.cn/o/1hqntIeUFLd",
      platform: "小红书",
      note: "涉及 CS5481 与 EC5001 的考核构成。"
    },
    sem_b_review: {
      title: "CityU MSc CS Semester B 体验与攻略",
      url: "http://xhslink.cn/o/1QrUqYW1LQh",
      platform: "小红书",
      note: "包含 Intelligent Systems 的学习与考试体验。"
    },
    vision_review: {
      title: "CityU MSc CS Semester A 课程评价（下）",
      url: "http://xhslink.cn/o/9Gc21Gjjh6e",
      platform: "小红书",
      note: "对 CS5187 的课堂、项目、作业和考试分别评分。"
    },
    cs5187_guide: {
      title: "CityU CS 选课血泪史 2",
      url: "https://www.xiaohongshu.com/explore/68960125000000002501ac81",
      platform: "小红书",
      note: "来自本地 CityU-CS-Guide 数据，评价 CS5187 的课堂和项目。"
    },
    cs5486_guide: {
      title: "CityU CS 选课血泪史 3",
      url: "https://www.xiaohongshu.com/explore/6896d8f6000000002501cfe6",
      platform: "小红书",
      note: "来自本地 CityU-CS-Guide 数据，建议谨慎选择 CS5486。"
    },
    cs5488_guide: {
      title: "CityU CS Master Semester A",
      url: "https://www.xiaohongshu.com/explore/695c948d000000002102ad0b",
      platform: "小红书",
      note: "来自本地 CityU-CS-Guide 数据，提及 CS5488 的难度与考试形式。"
    },
    cs5489_guide: {
      title: "CS5489 课程体验",
      url: "https://www.xiaohongshu.com/explore/66bf27a800000000250322f8",
      platform: "小红书",
      note: "来自本地 CityU-CS-Guide 数据，涉及难度、作业量与给分。"
    },
    cs6382_guide: {
      title: "CS6382 课程体验",
      url: "https://www.xiaohongshu.com/explore/677bef1a000000001800eca7",
      platform: "小红书",
      note: "来自本地 CityU-CS-Guide 数据，提及课程难度与考试形式。"
    }
  },
  courses: {
    AC5511: {
      level: "unknown",
      verdict: "暂无评价",
      summary: "本地资料没有足够的学生经验，暂不对难度、给分或工作量下结论。",
      tags: [],
      sourceIds: []
    },
    AC5803: {
      level: "strong",
      verdict: "优先考虑",
      summary: "本地经验称其无期末考、无考勤，个人作业和小组任务相对直接；适合希望控制考试压力的同学。",
      tags: ["无期末考", "无考勤", "任务偏轻"],
      sourceIds: ["ec_update"]
    },
    CS5187: {
      level: "strong",
      verdict: "优先考虑",
      summary: "多份本地经验一致推荐。通常为两次作业加个人项目，期末开卷；多数评价认为考试友好、给分不错。",
      tags: ["难度较低", "期末开卷", "无考勤", "个人项目"],
      sourceIds: ["ec_summary", "ec_review", "cs_review", "ec_update", "vision_review", "cs5187_guide"]
    },
    CS5222: {
      level: "strong",
      verdict: "优先考虑",
      summary: "内容与本科计算机网络重合度较高，作业和 Wireshark 实验工作量可控；期末开卷，复习重点集中在 tutorial 与作业。",
      tags: ["难度适中", "期末开卷", "无考勤", "有回放"],
      sourceIds: ["ec_review", "cs_review", "ec_sharp"]
    },
    CS5285: {
      level: "core",
      verdict: "核心课 · 认真投入",
      summary: "密码学与安全协议内容较硬，但课程体系成熟、教师反馈友好。通常没有小组项目；期中开卷，期末可带一张 cheat sheet。",
      tags: ["难度较高", "核心课", "无小组项目", "考勤宽松"],
      sourceIds: ["ec_summary", "ec_review", "ec_sharp", "ec_update"]
    },
    CS5294: {
      level: "unknown",
      verdict: "暂无评价",
      summary: "本地资料只有零散提及，证据不足，暂不对课程体验作判断。",
      tags: [],
      sourceIds: []
    },
    CS5481: {
      level: "strong",
      verdict: "优先考虑",
      summary: "多份经验认为作业与项目难度可控，期末以 B+ 树、SQL、正则及概念应用为重点；考试通常闭卷。",
      tags: ["难度适中", "期末闭卷", "小组项目", "无考勤"],
      sourceIds: ["cs_review", "ec_sharp", "fall_review"]
    },
    CS5486: {
      level: "caution",
      verdict: "谨慎选择",
      summary: "历史评价认为数学推导较多、课件体量大，考试重点不够明确。对神经网络基础和线性代数不熟悉时压力可能较高。",
      tags: ["难度较高", "数学推导", "MATLAB", "无项目"],
      sourceIds: ["overview", "sem_b_review", "cs5486_guide"]
    },
    CS5488: {
      level: "research",
      verdict: "学术向",
      summary: "算法与大数据方向课程。现有本地评价较少，仅有来源提到难度偏高、考试闭卷；更适合想补算法基础的同学。",
      tags: ["难度较高", "算法方向", "期末闭卷"],
      sourceIds: ["cs5488_guide"]
    },
    CS5489: {
      level: "research",
      verdict: "学术向",
      summary: "机器学习与深度学习覆盖面广，偏应用但工作量不低。历史评价对难度说法不一，较适合准备科研或希望系统学习 ML 的同学。",
      tags: ["难度较高", "工作量较大", "有回放", "ML / DL"],
      sourceIds: ["overview", "cs5489_guide"]
    },
    CS6382: {
      level: "research",
      verdict: "学术向",
      summary: "算法分析与博弈论，先修要求较明确。少量历史评价认为难度偏高，适合有算法和数学基础、目标偏学术的同学。",
      tags: ["难度较高", "算法", "博弈论", "先修较强"],
      sourceIds: ["overview", "cs6382_guide"]
    },
    EC5001: {
      level: "core",
      verdict: "核心课 · 压力较低",
      summary: "课程偏商业与电子商务基础，历史经验普遍认为难度不高；前半学期可能有考勤与小组任务，期末通常闭卷。",
      tags: ["难度较低", "核心课", "前半学期考勤", "期末闭卷"],
      sourceIds: ["ec_summary", "ec_review", "cs_review", "ec_update", "fall_review"]
    },
    IS5414: {
      level: "core",
      verdict: "核心课 · 注意课堂互动",
      summary: "历史评价称小组作业和展示较多，期末闭卷，课堂可能频繁提问。当前教师与部分历史评价对应学期不同，体验可能变化。",
      tags: ["核心课", "小组项目", "课堂互动", "历史评价"],
      sourceIds: ["ec_summary", "ec_review"]
    },
    IS5540: {
      level: "good",
      verdict: "方向匹配可选",
      summary: "本地信息认为项目管理内容实用，对 PMP 备考可能有帮助；考勤相对严格，历史期末形式为开卷。",
      tags: ["项目管理", "考勤较严", "历史期末开卷"],
      sourceIds: ["overview"]
    },
    IS5740: {
      level: "good",
      verdict: "方向匹配可选",
      summary: "本地信息提到课程涉及 SAS 与数据分析，往届口碑较好，整体压力可能相对可控。",
      tags: ["商业智能", "数据分析", "评价较好"],
      sourceIds: ["overview"]
    },
    IS6335: {
      level: "good",
      verdict: "方向匹配可选",
      summary: "数据可视化课程，历史经验提到主要使用 R，作业与项目投入相对可控；不同班次教师可能带来差异。",
      tags: ["数据可视化", "R", "项目制", "压力适中"],
      sourceIds: ["overview", "ec_summary"]
    },
    IS6400: {
      level: "caution",
      verdict: "谨慎评估基础",
      summary: "本地经验将其描述为简化版机器学习，但仍是 IS 课程中相对较难的一门；已有 ML 基础时内容重合可能降低压力。",
      tags: ["相对较难", "机器学习", "数据分析"],
      sourceIds: ["overview"]
    },
    IS6523: {
      level: "unknown",
      verdict: "暂无评价",
      summary: "本地资料未提供足够的学生经验，暂不对课程体验作判断。",
      tags: [],
      sourceIds: []
    },
    LW5962: {
      level: "unknown",
      verdict: "暂无评价",
      summary: "本地资料未提供足够的学生经验。课程存在互斥课要求，请在详情中核对。",
      tags: [],
      sourceIds: []
    },
    MKT5644: {
      level: "unknown",
      verdict: "暂无评价",
      summary: "本地资料未提供足够的学生经验，暂不对课程体验作判断。",
      tags: [],
      sourceIds: []
    }
  }
};
