const today = new Date();
const toISODate = (date) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const addDays = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return toISODate(date);
};

export const seedTasks = [
  { id: crypto.randomUUID(), title: "复习数据结构：树与二叉树", description: "整理二叉树遍历的核心知识点", category: "课程学习", date: toISODate(today), completed: false, createdAt: Date.now() },
  { id: crypto.randomUUID(), title: "完成 JavaScript 模块化练习", description: "理解 ES Module 的导入与导出", category: "编程实践", date: toISODate(today), completed: false, createdAt: Date.now() - 1000 },
  { id: crypto.randomUUID(), title: "阅读一篇技术文章", description: "记录三个值得复用的开发技巧", category: "阅读整理", date: toISODate(today), completed: true, createdAt: Date.now() - 2000 },
  { id: crypto.randomUUID(), title: "整理本周学习计划", description: "拆分目标，安排每天的学习时间", category: "其他事项", date: addDays(1), completed: false, createdAt: Date.now() - 3000 },
  { id: crypto.randomUUID(), title: "练习数组与链表相关题目", description: "完成两道基础算法题", category: "编程实践", date: addDays(-1), completed: true, createdAt: Date.now() - 4000 }
];

export const categories = ["课程学习", "编程实践", "阅读整理", "其他事项"];
