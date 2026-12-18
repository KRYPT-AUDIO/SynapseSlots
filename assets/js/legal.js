/* Shared script for the legal pages. */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".js-year").forEach(el => { el.textContent = new Date().getFullYear(); });
});
