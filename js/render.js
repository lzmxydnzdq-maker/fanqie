const categoryClass = {
  "课程学习": "", "编程实践": "blue", "阅读整理": "orange", "其他事项": "green"
};
const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function taskMarkup(task, showDate = false) {
  return `<article class="task-row ${task.completed ? "is-complete" : ""}" data-task-id="${escapeHTML(task.id)}">
    <button class="task-check ${task.completed ? "checked" : ""}" data-action="toggle" aria-label="${task.completed ? "标记为未完成" : "标记为完成"}">${task.completed ? "✓" : ""}</button>
    <div class="task-copy"><strong>${escapeHTML(task.title)}</strong>${task.description ? `<p>${escapeHTML(task.description)}</p>` : ""}</div>
    <span class="task-tag ${categoryClass[task.category] || ""}">${escapeHTML(task.category)}</span>
    ${showDate ? `<span class="task-date">${escapeHTML(task.date)}</span>` : ""}
    <div class="row-actions"><button class="row-action" data-action="edit" aria-label="编辑任务" title="编辑">✎</button><button class="row-action" data-action="delete" aria-label="删除任务" title="删除">×</button></div>
  </article>`;
}

export function renderOverview(tasks) {
  const today = new Date().toLocaleDateString("en-CA");
  const todayTasks = tasks.filter(task => task.date === today);
  const completed = todayTasks.filter(task => task.completed).length;
  const percent = todayTasks.length ? Math.round(completed / todayTasks.length * 100) : 0;
  document.querySelector("#pendingStat").textContent = todayTasks.filter(task => !task.completed).length;
  document.querySelector("#completedStat").textContent = tasks.filter(task => task.completed).length;
  document.querySelector("#todayTaskCount").textContent = todayTasks.length;
  document.querySelector("#navTaskCount").textContent = tasks.filter(task => !task.completed).length;
  document.querySelector("#todayProgressBar").style.width = `${percent}%`;
  document.querySelector("#todayProgressText").textContent = `${percent}% 完成`;
  document.querySelector("#overviewTaskList").innerHTML = todayTasks.slice(0, 4).map(task => taskMarkup(task)).join("");
  document.querySelector("#overviewEmpty").hidden = todayTasks.length > 0;
  document.querySelector("#weekChart").innerHTML = buildWeekChart(tasks);
}
export function renderTaskList(tasks, filter = "all", query = "") {
  const normalized = query.trim().toLowerCase();
  const visible = tasks.filter(task => {
    const matchesFilter = filter === "all" || (filter === "active" && !task.completed) || (filter === "completed" && task.completed);
    const matchesQuery = !normalized || `${task.title} ${task.description} ${task.category}`.toLowerCase().includes(normalized);
    return matchesFilter && matchesQuery;
  }).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  document.querySelector("#allTaskList").innerHTML = visible.map(task => taskMarkup(task, true)).join("");
  document.querySelector("#allTasksEmpty").hidden = visible.length > 0;
}
function buildWeekChart(tasks) {
  const today = new Date();
  const days = ["日", "一", "二", "三", "四", "五", "六"];
  const points = [];
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    const key = date.toLocaleDateString("en-CA");
    points.push({ key, label: days[date.getDay()], count: tasks.filter(task => task.date === key && task.completed).length, today: offset === 0 });
  }
  const max = Math.max(3, ...points.map(point => point.count));
  return points.map(point => `<div class="chart-day ${point.today ? "today" : ""}"><div class="chart-bar-wrap"><div class="chart-bar" style="height:${Math.max(5, point.count / max * 100)}%" title="${point.count} 项已完成"></div></div><span>${point.label}${point.today ? " ·" : ""}</span></div>`).join("");
}
export function renderProfile(profile) {
  const name = profile.name || "同学你好";
  const initial = (profile.name || "同").trim().charAt(0) || "同";
  document.querySelector("#profileName").textContent = name;
  document.querySelector("#avatarInitial").textContent = initial;
  document.querySelector("#topProfileBtn").textContent = initial;
  document.querySelector("#identityLine").textContent = `姓名：${profile.name || "请填写姓名"}　　学号：${profile.studentNumber || "请填写学号"}`;
  document.querySelector("#studentName").value = profile.name || "";
  document.querySelector("#studentNumber").value = profile.studentNumber || "";
}
