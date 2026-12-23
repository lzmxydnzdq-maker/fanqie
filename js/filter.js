export function setActiveFilter(filter) {
  document.querySelectorAll(".filter-tab").forEach(button => {
    button.classList.toggle("active", button.dataset.filter === filter);
  });
}
