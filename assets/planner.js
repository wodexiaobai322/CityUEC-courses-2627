(function () {
  "use strict";

  const DAYS = ["M", "T", "W", "R", "F"];
  const START_HOUR = 9;
  const END_HOUR = 23;
  const COLORS = [
    ["#dceee6", "#145f49", "#0e4938"],
    ["#e1ecf4", "#275b83", "#204c6c"],
    ["#f8e9d7", "#a45b16", "#81440d"],
    ["#ebe6f3", "#65508d", "#514071"],
    ["#edf0d9", "#6d7b25", "#526018"],
    ["#f2e4e8", "#984a63", "#77364c"]
  ];

  let courses = [];
  let selections = MSEC.getStoredSelections();
  let searchTerm = "";
  let activeFilter = "all";
  let activeDay = "all";

  const listElement = document.getElementById("course-list");
  const selectedListElement = document.getElementById("selected-list");

  function courseByCode(code) {
    return courses.find((course) => course.code === code);
  }

  function filterCourses() {
    return courses.filter((course) => {
      const rec = MSEC.getRecommendation(course);
      const haystack = `${course.code} ${course.programme_title}`.toLowerCase();
      const matchesSearch = haystack.includes(searchTerm.toLowerCase());
      const matchesFilter = activeFilter === "all"
        || course.requirement_type === activeFilter
        || (activeFilter === "recommended" && ["strong", "good"].includes(rec.level));
      const primaryDays = course.eligible_sections
        .filter((section) => Number(section.credits) > 0)
        .flatMap(MSEC.sectionMeetings)
        .map((section) => section.day);
      const matchesDay = activeDay === "all" || primaryDays.includes(activeDay);
      return matchesSearch && matchesFilter && matchesDay;
    });
  }

  function renderCourseList() {
    const filtered = filterCourses();
    if (!filtered.length) {
      listElement.innerHTML = '<div class="empty-list">没有符合条件的课程</div>';
      return;
    }

    listElement.innerHTML = filtered.map((course) => {
      const rec = MSEC.getRecommendation(course);
      const isAdded = Boolean(selections[course.code]);
      const primaries = course.eligible_sections.filter((item) => Number(item.credits) > 0);
      const scheduleText = primaries.map(MSEC.formatTime).join(" / ");
      const selectedPrimary = selections[course.code]?.primaryCrn;
      return `
        <article class="course-row">
          <div class="course-row-main">
            <div class="course-code-line">
              <span class="course-code">${MSEC.escapeHtml(course.code)}</span>
              ${course.requirement_type === "core" ? '<span class="mini-badge core">核心</span>' : MSEC.recommendationBadge(rec, true)}
            </div>
            <a class="course-title-link" href="${MSEC.pageUrl("course.html", course.code)}">${MSEC.escapeHtml(course.programme_title)}</a>
            <div class="course-meta"><span>${MSEC.escapeHtml(MSEC.formatCredits(course))}</span><span>${primaries.length} 个主课班次</span></div>
            <div class="course-schedule" title="${MSEC.escapeHtml(scheduleText)}">${MSEC.escapeHtml(scheduleText)}</div>
            <div class="course-preview" aria-label="${MSEC.escapeHtml(course.code)} 课程预览">
              <p>${MSEC.escapeHtml(rec.summary)}</p>
              <div class="course-preview-tags">${rec.tags.slice(0, 3).map((tag) => `<span>${MSEC.escapeHtml(tag)}</span>`).join("") || `<span>${MSEC.escapeHtml(rec.verdict)}</span>`}</div>
            </div>
            ${primaries.length > 1 ? `<label class="quick-section-picker"><span>选择时间</span><select data-quick-section="${MSEC.escapeHtml(course.code)}" aria-label="选择 ${MSEC.escapeHtml(course.code)} 上课时间">${sectionOptions(primaries, selectedPrimary || MSEC.sectionKey(primaries[0]))}</select></label>` : ""}
          </div>
          ${isAdded ? `<span class="add-course is-added" aria-label="${MSEC.escapeHtml(course.code)} 已在课表">✓</span>` : `<button class="add-course" type="button" data-code="${MSEC.escapeHtml(course.code)}" aria-label="加入 ${MSEC.escapeHtml(course.code)}">+</button>`}
        </article>`;
    }).join("");
  }

  function sectionOptions(sections, selectedKey) {
    return sections.map((section) => {
      const key = MSEC.sectionKey(section);
      const webNote = section.web === "N" ? " · 非网页注册" : "";
      return `<option value="${MSEC.escapeHtml(key)}" ${String(selectedKey) === key ? "selected" : ""}>${MSEC.escapeHtml(MSEC.formatSection(section) + webNote)}</option>`;
    }).join("");
  }

  function renderSelectedList() {
    const selectedCourses = courses.filter((course) => selections[course.code]);
    if (!selectedCourses.length) {
      selectedListElement.innerHTML = '<div class="empty-list"><strong>还没有课程</strong><br>回到“浏览课程”开始排课</div>';
      return;
    }

    selectedListElement.innerHTML = selectedCourses.map((course) => {
      const selected = selections[course.code];
      const primaries = course.eligible_sections.filter((section) => Number(section.credits) > 0);
      const tutorials = course.eligible_sections.filter((section) => Number(section.credits) === 0);
      return `
        <article class="selected-course">
          <div class="selected-course-head">
            <div><a href="${MSEC.pageUrl("course.html", course.code)}">${MSEC.escapeHtml(course.code)}</a><small>${MSEC.escapeHtml(course.programme_title)}</small></div>
          </div>
          <div class="section-selects">
            <label>主课<select data-code="${MSEC.escapeHtml(course.code)}" data-kind="primary">${sectionOptions(primaries, selected.primaryCrn)}</select></label>
            ${tutorials.length ? `<label>Tutorial<select data-code="${MSEC.escapeHtml(course.code)}" data-kind="tutorial"><option value="">不选择</option>${sectionOptions(tutorials, selected.tutorialCrn)}</select></label>` : ""}
          </div>
        </article>`;
    }).join("");
  }

  function renderSelectedChips() {
    const selectedCourses = courses.filter((course) => selections[course.code]);
    const container = document.getElementById("selected-chips");
    if (!selectedCourses.length) {
      container.innerHTML = '<span class="selected-chips-empty">加入课程后，可点击课表块查看详情</span>';
      return;
    }
    container.innerHTML = selectedCourses.map((course) => `
      <span class="selected-chip">
        <a href="${MSEC.pageUrl("course.html", course.code)}">${MSEC.escapeHtml(course.code)}</a>
        <button type="button" data-remove="${MSEC.escapeHtml(course.code)}" aria-label="移除 ${MSEC.escapeHtml(course.code)}">×</button>
      </span>`).join("");
  }

  function minutes(time) {
    const [hours, mins] = time.split(":").map(Number);
    return hours * 60 + mins;
  }

  function selectedEvents() {
    const events = [];
    courses.forEach((course, courseIndex) => {
      const selected = selections[course.code];
      if (!selected) return;
      [selected.primaryCrn, selected.tutorialCrn].filter(Boolean).forEach((key) => {
        const section = MSEC.findSection(course, key);
        if (!section) return;
        MSEC.sectionMeetings(section).forEach((meeting, index) => {
          if (!meeting.time || !DAYS.includes(meeting.day)) return;
          const [startText, endText] = meeting.time.split(" - ");
          events.push({
            id: `${course.code}-${key}-${index}`,
            course,
            section: meeting,
            start: minutes(startText),
            end: minutes(endText),
            color: COLORS[courseIndex % COLORS.length],
            conflict: false,
            lane: 0,
            laneCount: 1
          });
        });
      });
    });

    events.forEach((event, index) => {
      events.slice(index + 1).forEach((other) => {
        if (event.section.day === other.section.day && event.start < other.end && other.start < event.end) {
          event.conflict = true;
          other.conflict = true;
        }
      });
    });

    DAYS.forEach((day) => {
      const dayEvents = events.filter((event) => event.section.day === day).sort((a, b) => a.start - b.start || a.end - b.end);
      const laneEnds = [];
      dayEvents.forEach((event) => {
        let lane = laneEnds.findIndex((end) => end <= event.start);
        if (lane === -1) lane = laneEnds.length;
        laneEnds[lane] = event.end;
        event.lane = lane;
      });
      const count = Math.max(1, laneEnds.length);
      dayEvents.forEach((event) => { event.laneCount = count; });
    });
    return events;
  }

  function renderTimeAxis() {
    const axis = document.getElementById("time-axis");
    axis.innerHTML = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, index) => {
      const hour = START_HOUR + index;
      return `<span class="time-label" style="top:${index * 60}px">${String(hour).padStart(2, "0")}:00</span>`;
    }).join("");
  }

  function renderTimetable() {
    const events = selectedEvents();
    const columns = document.getElementById("day-columns");
    columns.innerHTML = DAYS.map((day) => {
      const blocks = events.filter((event) => event.section.day === day).map((event) => {
        const top = ((event.start - START_HOUR * 60) / 60) * 60;
        const height = Math.max(34, ((event.end - event.start) / 60) * 60);
        const width = 100 / event.laneCount;
        const left = event.lane * width;
        const room = MSEC.formatLocation(event.section);
        const recommendation = MSEC.getRecommendation(event.course);
        const tooltipTags = recommendation.tags.slice(0, 3).map((tag) => `<span class="event-tooltip-tag">${MSEC.escapeHtml(tag)}</span>`).join("");
        return `<div class="course-event ${event.conflict ? "is-conflict" : ""} ${event.start >= 19 * 60 ? "tooltip-up" : ""} ${event.section.day === "F" ? "tooltip-left" : ""}" role="button" tabindex="0"
          data-event-code="${MSEC.escapeHtml(event.course.code)}"
          aria-label="查看 ${MSEC.escapeHtml(event.course.code)} 详情：${MSEC.escapeHtml(recommendation.verdict)}"
          style="top:${top}px;height:${height}px;left:calc(${left}% + 3px);width:calc(${width}% - 6px);--event-bg:${event.color[0]};--event-accent:${event.color[1]};--event-ink:${event.color[2]}">
          <span class="event-label"><strong>${MSEC.escapeHtml(event.course.code)} · ${MSEC.escapeHtml(event.section.section)}</strong>
            <span>${MSEC.escapeHtml(event.section.time)}</span>
            <span>${MSEC.escapeHtml(room)}</span>
          </span>
          <span class="event-overlay" role="tooltip">
            <span class="event-overlay-content"><strong>${MSEC.escapeHtml(event.course.programme_title)}</strong><span>${MSEC.escapeHtml(MSEC.DAY_NAMES[event.section.day])} · ${MSEC.escapeHtml(event.section.time)}</span><span>${MSEC.escapeHtml(room || "地点待定")}</span><span class="event-tooltip-tags">${tooltipTags || `<span class="event-tooltip-tag">${MSEC.escapeHtml(recommendation.verdict)}</span>`}</span></span>
            <span class="event-overlay-actions"><a href="${MSEC.pageUrl("course.html", event.course.code)}" data-event-link>详情</a><button type="button" data-event-remove="${MSEC.escapeHtml(event.course.code)}">删除</button></span>
          </span>
        </div>`;
      }).join("");
      return `<div class="day-column" data-day-column="${day}">${blocks}</div>`;
    }).join("");

    document.getElementById("empty-timetable").hidden = courses.some((course) => selections[course.code]);
    const conflicts = events.filter((event) => event.conflict);
    const status = document.getElementById("conflict-status");
    if (conflicts.length) {
      status.className = "conflict-status has-conflict";
      status.textContent = `${new Set(conflicts.map((event) => event.course.code)).size} 门课程冲突`;
    } else {
      status.className = "conflict-status is-clear";
      const pending = courses.filter((course) => selections[course.code]
        && !MSEC.findSection(course, selections[course.code].primaryCrn)?.time);
      status.textContent = pending.length ? `${pending.length} 门时间待定，未检查冲突` : "暂无冲突";
    }
  }

  function updateSummary() {
    const selectedCourses = courses.filter((course) => selections[course.code]);
    const coreCourses = selectedCourses.filter((course) => course.requirement_type === "core");
    const electiveCourses = selectedCourses.filter((course) => course.requirement_type === "elective");
    const sumCredits = (items) => items.reduce((sum, course) => sum + Number(course.schedule_credits ?? course.credits), 0);

    document.getElementById("core-count").textContent = coreCourses.length;
    document.getElementById("core-credit-count").textContent = sumCredits(coreCourses);
    document.getElementById("elective-count").textContent = electiveCourses.length;
    document.getElementById("elective-credit-count").textContent = sumCredits(electiveCourses);
    document.getElementById("selected-count").textContent = selectedCourses.length;
    document.getElementById("selected-tab-count").textContent = selectedCourses.length;
    document.getElementById("credit-count").textContent = sumCredits(selectedCourses);
  }

  function renderAll() {
    MSEC.saveSelections(selections);
    renderCourseList();
    renderSelectedList();
    renderSelectedChips();
    renderTimetable();
    updateSummary();
  }

  function selectionForPrimary(course, primaryCrn) {
    const selection = MSEC.makeDefaultSelection(course);
    if (!primaryCrn) return selection;
    selection.primaryCrn = primaryCrn;
    const tutorials = course.eligible_sections.filter((section) => Number(section.credits) === 0);
    const matching = MSEC.makeDefaultSelection({
      ...course,
      eligible_sections: [MSEC.findSection(course, primaryCrn), ...tutorials].filter(Boolean)
    });
    selection.tutorialCrn = matching.tutorialCrn;
    return selection;
  }

  function toggleCourse(code, primaryCrn) {
    const course = courseByCode(code);
    if (!course) return;
    if (selections[code]) {
      delete selections[code];
      MSEC.showToast(`已移除 ${code}`);
    } else {
      selections[code] = selectionForPrimary(course, primaryCrn);
      MSEC.showToast(`已加入 ${code}`);
    }
    renderAll();
  }

  function bindEvents() {
    document.getElementById("selected-chips").addEventListener("click", (event) => {
      const button = event.target.closest("[data-remove]");
      if (button) toggleCourse(button.dataset.remove);
    });

    document.getElementById("course-search").addEventListener("input", (event) => {
      searchTerm = event.target.value.trim();
      renderCourseList();
    });

    document.querySelectorAll(".filter-pill").forEach((button) => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;
        document.querySelectorAll(".filter-pill").forEach((item) => item.classList.toggle("active", item === button));
        renderCourseList();
      });
    });

    document.querySelectorAll(".day-filter-pill").forEach((button) => {
      button.addEventListener("click", () => {
        activeDay = button.dataset.dayFilter;
        document.querySelectorAll(".day-filter-pill").forEach((item) => item.classList.toggle("active", item === button));
        renderCourseList();
      });
    });

    document.querySelectorAll(".segment").forEach((button) => {
      button.addEventListener("click", () => {
        const selectedPanel = button.dataset.panel;
        document.querySelectorAll(".segment").forEach((item) => {
          const active = item === button;
          item.classList.toggle("active", active);
          item.setAttribute("aria-selected", String(active));
        });
        document.getElementById("browse-panel").hidden = selectedPanel !== "browse";
        document.getElementById("selected-panel").hidden = selectedPanel !== "selected";
      });
    });

    listElement.addEventListener("click", (event) => {
      const button = event.target.closest("[data-code]");
      if (!button) return;
      const row = button.closest(".course-row");
      const sectionSelect = row?.querySelector("[data-quick-section]");
      toggleCourse(button.dataset.code, sectionSelect?.value);
    });

    listElement.addEventListener("change", (event) => {
      const select = event.target.closest("[data-quick-section]");
      if (!select || !selections[select.dataset.quickSection]) return;
      const course = courseByCode(select.dataset.quickSection);
      selections[course.code] = selectionForPrimary(course, select.value);
      renderAll();
      MSEC.showToast(`已切换 ${course.code} 班次`);
    });

    selectedListElement.addEventListener("change", (event) => {
      const select = event.target.closest("select[data-code]");
      if (!select) return;
      const code = select.dataset.code;
      const course = courseByCode(code);
      if (!course || !selections[code]) return;
      if (select.dataset.kind === "primary") {
        selections[code] = selectionForPrimary(course, select.value);
      } else {
        selections[code].tutorialCrn = select.value || null;
      }
      renderAll();
    });

    document.getElementById("day-columns").addEventListener("click", (event) => {
      const removeButton = event.target.closest("[data-event-remove]");
      if (removeButton) {
        event.stopPropagation();
        toggleCourse(removeButton.dataset.eventRemove);
        return;
      }
      if (event.target.closest("[data-event-link]")) return;
      const block = event.target.closest("[data-event-code]");
      if (block) window.location.href = MSEC.pageUrl("course.html", block.dataset.eventCode);
    });

    document.getElementById("day-columns").addEventListener("keydown", (event) => {
      const block = event.target.closest("[data-event-code]");
      if (!block || (event.key !== "Enter" && event.key !== " ")) return;
      if (event.target.closest("[data-event-remove]") || event.target.closest("[data-event-link]")) return;
      event.preventDefault();
      window.location.href = MSEC.pageUrl("course.html", block.dataset.eventCode);
    });

    document.getElementById("clear-selection").addEventListener("click", () => {
      selections = {};
      renderAll();
      MSEC.showToast("课表已清空");
    });
  }

  MSEC.loadCourseData().then((data) => {
    if (!data.courses.length) return MSEC.renderEmptySemester();
    courses = data.courses;
    if (data.schedule_as_of) {
      document.getElementById("schedule-snapshot").textContent = `课表快照：${data.schedule_as_of}。`;
    }
    renderTimeAxis();
    bindEvents();
    renderAll();
  }).catch((error) => {
    listElement.innerHTML = `<div class="empty-list">${MSEC.escapeHtml(error.message)}<br>请通过本地服务器打开网站。</div>`;
  });
})();
