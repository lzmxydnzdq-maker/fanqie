import { seedTasks } from "./data.js";
import { loadTasks, saveTasks, loadProfile, saveProfile, loadFocusMinutes } from "./storage.js";
import { renderOverview, renderTaskList, renderProfile } from "./render.js";
import { setActiveFilter } from "./filter.js";
import { matchesCategory } from "./search.js";
import { createFocusTimer } from "./timer.js";

let tasks = loadTasks(seedTasks);
if (!localStorage.getItem("focus-flow.tasks.v1")) saveTasks(tasks);
let profile = loadProfile();
let currentFilter = "all";
let currentCategory = "";
let toastTimer;

const $ = selector => document.querySelector(selector);
const todayISO = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const notify = message => {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
};
const refresh = () => {
  renderOverview(tasks);
  renderTaskList(tasks, currentFilter, $("#taskSearch").value);
  $("#focusStat").textContent = loadFocusMinutes();
};
const openModal = id => { $(`#${id}`).hidden = false; };
const closeModal = id => { $(`#${id}`).hidden = true; };

function switchView(view) {
  document.querySelectorAll(".view-panel").forEach(panel => panel.classList.toggle("active", panel.id === `${view}View`));
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.view === view));
  $("#breadcrumbCurrent").textContent = view.toUpperCase();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function openTaskModal(task = null) {
  $("#taskForm").reset();
  $("#taskId").value = task?.id || "";
  $("#taskModalTitle").textContent = task ? "编辑任务" : "创建新任务";
  $("#taskTitle").value = task?.title || "";
  $("#taskDescription").value = task?.description || "";
  $("#taskCategory").value = task?.category || currentCategory || "课程学习";
  $("#taskDate").value = task?.date || todayISO();
  openModal("taskModal");
  $("#taskTitle").focus();
}
function findTask(id) { return tasks.find(task => task.id === id); }

document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => switchView(button.dataset.view)));
$("#quickAddBtn").addEventListener("click", () => openTaskModal());
$("#tasksAddBtn").addEventListener("click", () => openTaskModal());
$("#emptyAddBtn").addEventListener("click", () => openTaskModal());
$("#viewAllTasks").addEventListener("click", () => switchView("tasks"));
$("#startFocusBtn").addEventListener("click", () => switchView("focus"));
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => closeModal(button.dataset.close)));
document.querySelectorAll(".modal-backdrop").forEach(backdrop => backdrop.addEventListener("click", event => {
  if (event.target === backdrop) closeModal(backdrop.id);
}));

$("#taskForm").addEventListener("submit", event => {
  event.preventDefault();
  const id = $("#taskId").value;
  const existing = id ? findTask(id) : null;
  const task = {
    id: id || crypto.randomUUID(),
    title: $("#taskTitle").value.trim(),
    description: $("#taskDescription").value.trim(),
    category: $("#taskCategory").value,
    date: $("#taskDate").value,
    completed: existing?.completed || false,
    createdAt: existing?.createdAt || Date.now()
  };
  if (!task.title || !task.date) return;
  if (existing) tasks = tasks.map(item => item.id === id ? task : item);
  else tasks.unshift(task);
  saveTasks(tasks);
  refresh();
  closeModal("taskModal");
  notify(existing ? "任务已更新" : "新任务已创建");
});

function handleTaskAction(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const row = button.closest("[data-task-id]");
  const task = findTask(row?.dataset.taskId);
  if (!task) return;
  const action = button.dataset.action;
  if (action === "toggle") {
    tasks = tasks.map(item => item.id === task.id ? { ...item, completed: !item.completed } : item);
    saveTasks(tasks); refresh();
    notify(task.completed ? "已恢复为进行中" : "完成得很棒！");
  } else if (action === "edit") openTaskModal(task);
  else if (action === "delete") {
    if (!confirm(`确定删除任务「${task.title}」吗？`)) return;
    tasks = tasks.filter(item => item.id !== task.id);
    saveTasks(tasks); refresh(); notify("任务已删除");
  }
}
$("#overviewTaskList").addEventListener("click", handleTaskAction);
$("#allTaskList").addEventListener("click", handleTaskAction);

document.querySelectorAll(".filter-tab").forEach(button => button.addEventListener("click", () => {
  currentFilter = button.dataset.filter;
  setActiveFilter(currentFilter);
  renderTaskList(tasks, currentFilter, $("#taskSearch").value);
}));
$("#taskSearch").addEventListener("input", () => renderTaskList(tasks, currentFilter, $("#taskSearch").value));

document.querySelectorAll(".category-item").forEach(button => button.addEventListener("click", () => {
  currentCategory = button.dataset.category;
  currentFilter = "all";
  setActiveFilter("all");
  $("#taskSearch").value = "";
  const filtered = tasks.filter(task => matchesCategory(task, currentCategory));
  renderTaskList(filtered, "all", "");
  switchView("tasks");
  notify(`已筛选：${currentCategory}`);
}));

function openProfileModal() { renderProfile(profile); openModal("profileModal"); }
$("#editProfileBtn").addEventListener("click", openProfileModal);
$("#topProfileBtn").addEventListener("click", openProfileModal);
$("#identityEditBtn").addEventListener("click", openProfileModal);
$("#profileForm").addEventListener("submit", event => {
  event.preventDefault();
  profile = { name: $("#studentName").value.trim(), studentNumber: $("#studentNumber").value.trim() };
  saveProfile(profile); renderProfile(profile); closeModal("profileModal"); notify("学生信息已保存");
});

const timer = createFocusTimer({
  onTick: (time, running) => {
    $("#miniTimer").textContent = time;
    $("#largeTimer").textContent = time;
    $("#timerToggle").textContent = running ? "暂停计时" : "开始计时";
  },
  onComplete: minutes => {
    refresh();
    notify(`太棒了！完成 ${minutes} 分钟专注`);
    $("#timerMode").textContent = "本轮完成 · 记得休息一下";
  }
});
$("#timerToggle").addEventListener("click", () => {
  if (timer.isRunning()) { timer.pause(); $("#timerMode").textContent = "计时已暂停"; }
  else { timer.start(); $("#timerMode").textContent = "专注时间 · 保持投入"; }
});
$("#timerReset").addEventListener("click", () => { timer.reset(); $("#timerMode").textContent = "专注时间 · 保持投入"; });
document.querySelectorAll(".duration-btn").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".duration-btn").forEach(item => item.classList.toggle("active", item === button));
  timer.setDuration(Number(button.dataset.minutes));
  $("#timerMode").textContent = "专注时间 · 保持投入";
}));

const now = new Date();
$("#todayLabel").textContent = now.toLocaleDateString("zh-CN", { month: "long", day: "numeric", weekday: "long" });
$("#welcomeText").textContent = `${now.getHours() < 12 ? "早上好" : now.getHours() < 18 ? "下午好" : "晚上好"}，把注意力放在当下，完成今天的小目标。`;
renderProfile(profile);
refresh();
