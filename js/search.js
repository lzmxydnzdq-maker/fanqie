export function matchesCategory(task, category) {
  return !category || task.category === category;
}
