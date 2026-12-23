(function () {
  "use strict";

  const ACADEMIC_YEAR = "2026-27";
  const SEMESTERS = [
    { id: "a", name: "Semester A", directory: "semester-a" },
    { id: "b", name: "Semester B", directory: "semester-b" },
    { id: "summer", name: "Summer Term", directory: "summer-term" }
  ];
  const SEMESTER_KEY = `msec-planner-semester-${ACADEMIC_YEAR}`;
  const params = new URLSearchParams(window.location.search);
  let semesterId = params.get("semester");
  // Keep old course links tied to the original Semester A data.
  if (!semesterId && !params.has("code")) {
    try {
      semesterId = localStorage.getItem(SEMESTER_KEY);
    } catch {
      // The URL also carries the semester when storage is unavailable.
    }
  }
  const semester = SEMESTERS.find((item) => item.id === semesterId) || SEMESTERS[0];
  const semesterPath = `data/${ACADEMIC_YEAR}/${semester.directory}`;
  const semesterLabel = `${semester.name} ${ACADEMIC_YEAR.replace("-", "/")}`;
  // Preserve the original Semester A selections from before term switching.
  const STORAGE_KEY = ACADEMIC_YEAR === "2026-27" && semester.id === "a"
    ? "msec-planner-selections-v1"
    : `msec-planner-selections-v1-${ACADEMIC_YEAR}-${semester.id}`;
  const DAY_NAMES = { M: "周一", T: "周二", W: "周三", R: "周四", F: "周五" };
  let courseDataPromise;

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function pageUrl(page, code) {
    const query = new URLSearchParams();
    if (code) query.set("code", code);
    query.set("semester", semester.id);
    return `${page}?${query}`;
  }

  function semesterUrl(id) {
    const url = new URL(window.location.href);
    url.searchParams.set("semester", id);
    return url.href;
  }

  const picker = document.getElementById("semester-select");
  SEMESTERS.forEach(({ name, id }) => picker.add(new Option(name, id, id === semester.id, id === semester.id)));
  picker.addEventListener("change", () => {
    // Pin the previous semester so Back also works on links without a semester.
    if (!params.has("semester")) {
      history.replaceState(history.state, "", semesterUrl(semester.id));
    }
    window.location.href = semesterUrl(picker.value);
  });
  window.addEventListener("pageshow", () => {
    picker.value = semester.id;
    try {
      localStorage.setItem(SEMESTER_KEY, semester.id);
    } catch {
      // Navigation still works via the semester query parameter.
    }
  });
  document.title += ` · ${semesterLabel}`;
  document.querySelectorAll(".site-header a:not(.github-link)").forEach((link) => {
    link.href = pageUrl(link.getAttribute("href"));
  });

  function renderEmptySemester() {
    document.querySelector("main").innerHTML = `
      <section class="empty-semester">
        <p class="eyebrow">${semesterLabel}</p>
        <h1>本学期的课程数据尚未收录</h1>
        <p>切换学期不会影响已保存的课表。</p>
        <a class="button button-primary" href="${escapeHtml(semesterUrl("a"))}">切换到 Semester A</a>
      </section>`;
  }

  function loadCourseData() {
    if (!courseDataPromise) {
      courseDataPromise = fetchCourseData();
    }
    return courseDataPromise;
  }

  async function getJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`数据读取失败：${url}`);
    return response.json();
  }

  async function fetchCourseData() {
    const index = await getJson(`${semesterPath}/courses/index.json`);
    if (!index.courses.length) return index;
    const sources = await getJson("data/sources.json");
    const [courses, sourceReviewEntries] = await Promise.all([
      Promise.all(index.courses.map(async (course) => {
        const code = encodeURIComponent(course.code);
        const [eligibleSections, recommendation] = await Promise.all([
          getJson(`${semesterPath}/sections/${code}.json`),
          getJson(`data/reviews/${code}.json`)
        ]);
        return { ...course, eligible_sections: eligibleSections, recommendation };
      })),
      Promise.all(Object.keys(sources).map(async (sourceId) => {
        const review = await getJson(`data/source-reviews/${encodeURIComponent(sourceId)}.json`);
        return [sourceId, review];
      }))
    ]);
    return { ...index, sources, sourceReviews: Object.fromEntries(sourceReviewEntries), courses };
  }

  function getRecommendation(course) {
    return course?.recommendation || {
      level: "unknown",
      verdict: "暂无评价",
      summary: "本地资料没有足够信息，暂不作判断。",
      tags: [],
      source_ids: [],
      sourceIds: []
    };
  }

  function getStoredSelections() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveSelections(selections) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selections));
    } catch {
      showToast("浏览器无法保存课表，请检查本地存储设置");
    }
  }

  function sectionKey(section) {
    return String(section.crn || `${section.section}-${section.day}-${section.time}`);
  }

  function pickTutorial(primary, tutorials) {
    if (!tutorials.length) return null;
    // A standalone lecture (e.g. CS5487 C01) need not have a tutorial.
    const suffix = primary.section.slice(1);
    return tutorials.find((item) => item.section.slice(1) === suffix)
      || tutorials.find((item) => item.section[1] === suffix[0])
      || null;
  }

  function makeDefaultSelection(course) {
    const primaries = course.eligible_sections.filter((section) => Number(section.credits) > 0);
    const tutorials = course.eligible_sections.filter((section) => Number(section.credits) === 0);
    const primary = primaries[0] || course.eligible_sections[0];
    const tutorial = pickTutorial(primary, tutorials);
    return {
      primaryCrn: primary ? sectionKey(primary) : null,
      tutorialCrn: tutorial ? sectionKey(tutorial) : null
    };
  }

  function findSection(course, key) {
    return course.eligible_sections.find((section) => sectionKey(section) === String(key));
  }

  function sectionMeetings({ additional_meetings = [], ...first }) {
    return [first, ...additional_meetings.map((meeting) => ({ ...first, ...meeting }))];
  }

  function formatTime(section) {
    const meetings = sectionMeetings(section);
    const dayName = ({ day }) => DAY_NAMES[day] || day;
    if (section.time && meetings.every(({ day, time }) => day && time === section.time)) {
      return `${meetings.map(dayName).join("、")} ${section.time}`;
    }
    return meetings.map((meeting) => meeting.day && meeting.time
      ? `${dayName(meeting)} ${meeting.time}` : "时间待定").join("、");
  }

  function formatLocation(section) {
    return [section, ...(section.additional_locations || [])]
      .map((place) => [place.building, place.room].filter(Boolean).join(" "))
      .filter(Boolean).join(" / ") || "地点待定";
  }

  function formatCredits(course) {
    return course.schedule_credits == null
      ? `${course.credits} 学分`
      : `本学期 ${course.schedule_credits} 学分（课程共 ${course.credits} 学分）`;
  }

  function formatSection(section) {
    if (!section) return "";
    return `${section.section} · ${formatTime(section)}`;
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function recommendationBadge(rec, small = false) {
    const className = small ? "mini-badge" : "verdict-badge";
    return `<span class="${className} ${escapeHtml(rec.level)}">${escapeHtml(rec.verdict)}</span>`;
  }

  window.MSEC = {
    DAY_NAMES,
    STORAGE_KEY,
    escapeHtml,
    findSection,
    formatCredits,
    formatLocation,
    formatSection,
    formatTime,
    getRecommendation,
    getStoredSelections,
    loadCourseData,
    makeDefaultSelection,
    pageUrl,
    recommendationBadge,
    renderEmptySemester,
    semesterLabel,
    saveSelections,
    sectionKey,
    sectionMeetings,
    showToast
  };
})();
