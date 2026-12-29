export function stripHtml(html) {
  if (!html || typeof html !== "string") return "";

  const element = document.createElement("div");
  element.innerHTML = html;

  return (element.textContent || element.innerText || "")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatDate(dateString, monthFormat = "short") {
  if (!dateString) return "";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-US", {
    month: monthFormat,
    day: "numeric",
    year: "numeric",
  });
}
