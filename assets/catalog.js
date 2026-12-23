(function () {
  "use strict";

  let courses = [];
  let searchTerm = "";
  let activeFilter = "all";
  let selections = MSEC.getStoredSelections();
  const grid = document.getElementById("catalog-grid");

  function visibleCourses() {
    return courses.filter((course) => {
      const rec = MSEC.getRecommendation(course);
      const instructors = course.eligible_sections.map((section) => section.instructor).join(" ");
      const haystack = `${course.code} ${course.programme_title} ${instructors}`.toLowerCase();
      const matchesSearch = haystack.includes(searchTerm.toLowerCase());
      const matchesFilter = activeFilter === "all"
        || (activeFilter === "core" && course.requirement_type === "core")
        || (activeFilter === "strong" && rec.level === "strong")
        || (activeFilter === "no-attendance" && rec.tags.includes("无考勤"))
        || (activeFilter === "no-final" && rec.tags.includes("无期末考"));
      return matchesSearch && matchesFilter;
    });
  }

  function render() {
    const filtered = visibleCourses();
    document.getElementById("catalog-result-count").textContent = `显示 ${filtered.length} / ${courses.length} 门课程`;
    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-list">没有符合条件的课程</div>';
      return;
    }

    grid.innerHTML = filtered.map((course) => {
      const rec = MSEC.getRecommendation(course);
      const primaries = course.eligible_sections.filter((section) => Number(section.credits) > 0);
      const schedule = primaries.map((section) => `${MSEC.DAY_NAMES[section.day]} ${section.time}`).join(" / ");
      const isAdded = Boolean(selections[course.code]);
      return `
        <article class="course-card">
          <div class="course-card-top">
            <div>
              <span class="course-code">${MSEC.escapeHtml(course.code)}</span>
              <h2><a href="${MSEC.pageUrl("course.html", course.code)}">${MSEC.escapeHtml(course.programme_title)}</a></h2>
            </div>
            ${course.requirement_type === "core" ? '<span class="verdict-badge core">必修课</span>' : MSEC.recommendationBadge(rec)}
          </div>
          <p class="course-card-summary">${MSEC.escapeHtml(rec.summary)}</p>
          <div class="tag-list">${rec.tags.map((tag) => `<span class="tag">${MSEC.escapeHtml(tag === "核心课" ? "必修课" : tag)}</span>`).join("")}</div>
          <div class="course-card-footer">
            <span>${course.credits} 学分 · ${primaries.length} 个主课班次<br>${MSEC.escapeHtml(schedule || "时间待定")}</span>
            <button class="button ${isAdded ? "button-quiet" : "button-primary"}" type="button" data-add="${MSEC.escapeHtml(course.code)}">${isAdded ? "已在课表" : "加入课表"}</button>
          </div>
        </article>`;
    }).join("");
  }

  document.getElementById("catalog-search").addEventListener("input", (event) => {
    searchTerm = event.target.value.trim();
    render();
  });

  document.querySelectorAll(".filter-pill").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      document.querySelectorAll(".filter-pill").forEach((item) => item.classList.toggle("active", item === button));
      render();
    });
  });

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (!button) return;
    const code = button.dataset.add;
    const course = courses.find((item) => item.code === code);
    if (!course) return;
    if (selections[code]) {
      window.location.href = MSEC.pageUrl("index.html");
      return;
    }
    selections[code] = MSEC.makeDefaultSelection(course);
    MSEC.saveSelections(selections);
    MSEC.showToast(`已加入 ${code}`);
    render();
  });

  MSEC.loadCourseData().then((data) => {
    if (!data.courses.length) return MSEC.renderEmptySemester();
    courses = data.courses;
    document.getElementById("catalog-total").textContent = `${courses.length} 门可选课程`;
    render();
  }).catch((error) => {
    grid.innerHTML = `<div class="error-state">${MSEC.escapeHtml(error.message)}</div>`;
  });
})();
